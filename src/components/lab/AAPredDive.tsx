"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useDiscovery } from "@/components/lab/discovery";
import { hash01, stable } from "@/lib/stable";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/*
 * Inside AAPred — a descent through the model, from the molecule to the
 * evidence. Architecture and results are the case study's verified text
 * (projects.ts → aapred): sequence via frozen 650M ESM-2 embeddings;
 * structure via residue-level Cα graphs, GatedGCN + Mamba; physicochemistry
 * via AAindex descriptors + PCA; cross-attention fusing sequence and
 * structure; a regression head for binding free energy; 10-fold GroupKFold by
 * PDB identity on 577 SAbDab complexes — RMSE 1.824 ± 0.139 kcal/mol, Pearson
 * 0.507 ± 0.078. The molecule, residues, attention weights and family groupings
 * drawn here are conceptual, and labelled so.
 */

const LEVELS = ["The complex", "Three views", "Fusion & prediction", "Is it real?"] as const;
type View = "all" | "seq" | "struct" | "phys";
const AA = "ACDEFGHIKLMNPQRSTVWY";
/** Kyte–Doolittle hydropathy (an AAindex entry) — colours the physicochemistry lane. */
const KD: Record<string, number> = { A: 1.8, C: 2.5, D: -3.5, E: -3.5, F: 2.8, G: -0.4, H: -3.2, I: 4.5, K: -3.9, L: 3.8, M: 1.9, N: -3.5, P: -1.6, Q: -3.5, R: -4.5, S: -0.8, T: -0.7, V: 4.2, W: -0.9, Y: -1.3 };

type Res = { i: number; chain: "H" | "L" | "G"; aa: string; x0: number; y0: number };
const lerp = (a: { x: number; y: number }, b: { x: number; y: number }, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** Residues on a conceptual antibody (heavy + light chain on one arm) and its antigen. */
const RESIDUES: Res[] = (() => {
  const out: Res[] = [];
  const add = (chain: Res["chain"], p: { x: number; y: number }) => {
    const i = out.length;
    out.push({ i, chain, aa: AA[Math.floor(hash01(i * 13 + 5) * AA.length)], x0: stable(p.x, 1), y0: stable(p.y, 1) });
  };
  const stem = { a: { x: 300, y: 480 }, b: { x: 300, y: 346 } };
  const arm = { a: { x: 300, y: 340 }, b: { x: 402, y: 190 } };
  for (let k = 0; k < 6; k++) add("H", lerp(stem.a, stem.b, k / 5));
  for (let k = 1; k <= 8; k++) add("H", lerp(arm.a, arm.b, k / 8));
  const off = { x: 26 * 0.832, y: 26 * 0.555 };
  for (let k = 0; k < 10; k++) {
    const p = lerp({ x: arm.a.x + 12, y: arm.a.y - 20 }, arm.b, k / 9);
    add("L", { x: p.x + off.x, y: p.y + off.y });
  }
  for (let k = 0; k < 12; k++) {
    const a = Math.PI + (k / 12) * Math.PI * 2;
    add("G", { x: 566 + Math.cos(a) * 60, y: 196 + Math.sin(a) * 52 });
  }
  add("G", { x: 552, y: 186 });
  add("G", { x: 582, y: 206 });
  return out;
})();
const N = RESIDUES.length;

/** Contacts in the conceptual complex — the structure lane's graph. */
const EDGES: [number, number][] = (() => {
  const e: [number, number][] = [];
  for (let a = 0; a < N; a++)
    for (let b = a + 1; b < N; b++) {
      const d = Math.hypot(RESIDUES[a].x0 - RESIDUES[b].x0, RESIDUES[a].y0 - RESIDUES[b].y0);
      if (d < 36 || (b === a + 1 && RESIDUES[a].chain === RESIDUES[b].chain)) e.push([a, b]);
    }
  return e;
})();
/** The binding interface: arm-tip residues to the antigen's near side. */
const INTERFACE: [number, number][] = [
  [13, 24],
  [12, 25],
  [23, 24],
  [22, 35],
  [21, 26],
];

/* Positions per level. */
const SEQ_X = (i: number) => 64 + (i / (N - 1)) * 832;
const posAt = (r: Res, level: number, view: View) => {
  if (level === 0) return { x: r.x0, y: r.y0, o: 1 };
  if (level === 1) {
    const lane = view === "struct" ? 1 : view === "phys" ? 2 : view === "seq" ? 0 : 0;
    if (view === "all" || lane === 0) return { x: SEQ_X(r.i), y: 112, o: 1 };
    if (lane === 1) return { x: stable(150 + (r.x0 - 200) * 1.6, 1), y: stable(230 + (r.y0 - 186) * 0.62, 1), o: 1 };
    return { x: SEQ_X(r.i), y: 438, o: 1 };
  }
  if (level === 2) {
    const slot = r.i % 4 === 0 ? r.i / 4 : -1; // ten representative tokens
    return slot >= 0 && slot < 10 ? { x: 196, y: 130 + slot * 23, o: 1 } : { x: 196, y: 245, o: 0 };
  }
  return { x: 480, y: 270, o: 0 };
};

/* Level 3 — complexes grouped into families (each dot ≈ 6 of the 577). */
const FAMILY_SIZES = [12, 10, 9, 8, 8, 7, 7, 6, 6, 5, 4, 4, 3, 3, 2, 2];
const DOTS = FAMILY_SIZES.flatMap((n, f) => Array.from({ length: n }, (_, k) => ({ f, k })));
const GROUPED_FOLD = (() => {
  const load = Array(10).fill(0);
  const famFold = FAMILY_SIZES.map((n) => {
    const fold = load.indexOf(Math.min(...load));
    load[fold] += n;
    return fold;
  });
  return DOTS.map((d) => famFold[d.f]);
})();
const RANDOM_FOLD = DOTS.map((_, i) => Math.floor(hash01(i * 7 + 3) * 10));
const dotXY = (fold: number, slot: number) => ({ x: 128 + fold * 72 + (slot % 3) * 15, y: 448 - Math.floor(slot / 3) * 15 });

function Gauge({ level, onChange }: { level: number; onChange: (l: number) => void }) {
  const set = (l: number) => onChange(Math.max(0, Math.min(3, l)));
  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    set(Math.round(((e.clientY - r.top) / r.height) * 3));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") set(level + 1);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") set(level - 1);
    else if (e.key === "Home") set(0);
    else if (e.key === "End") set(3);
    else return;
    e.preventDefault();
  };
  return (
    <div className="dive-gauge">
      <div
        className="dive-gauge-track"
        role="slider"
        tabIndex={0}
        aria-label="Depth into the model"
        aria-valuemin={0}
        aria-valuemax={3}
        aria-valuenow={level}
        aria-valuetext={LEVELS[level]}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e)}
        onKeyDown={onKey}
        data-cursor="Dive"
      >
        <span className="dive-gauge-rail" aria-hidden />
        <motion.span className="dive-gauge-fill" aria-hidden initial={false} animate={{ scaleY: level / 3 }} />
        <motion.span className="dive-gauge-handle" aria-hidden initial={false} animate={{ top: `${(level / 3) * 100}%` }} transition={{ type: "spring", stiffness: 300, damping: 26 }} />
      </div>
      <ol className="dive-stops">
        {LEVELS.map((l, i) => (
          <li key={l}>
            <button type="button" className="dive-stop" aria-current={i === level ? "step" : undefined} onClick={() => set(i)}>
              <span className="tabular-nums">0{i + 1}</span> {l}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function AAPredDive() {
  const { discover } = useDiscovery();
  const enhanced = useEnhancedMotion();
  const [level, setLevel] = useState(0);
  const [view, setView] = useState<View>("all");
  const [grouped, setGrouped] = useState(true);
  const [spread, setSpread] = useState(false);
  const [hover, setHover] = useState<[number, number] | null>(null);

  const go = (l: number) => {
    setLevel(l);
    if (l >= 2) discover("define");
    if (l === 3) discover("fair");
  };
  const tokens = Array.from({ length: 10 }, (_, s) => RESIDUES[s * 4]);
  const nodes = Array.from({ length: 10 }, (_, s) => RESIDUES[(s * 4 + 2) % N]);
  const att = (r: number, c: number) => 0.15 + 0.85 * Math.pow(hash01(r * 31 + c * 7 + 11), 2.2);
  const testFold = 0;
  const folds = grouped ? GROUPED_FOLD : RANDOM_FOLD;
  const slots = new Map<number, number>();
  const placed = DOTS.map((d, i) => {
    const fold = folds[i];
    const slot = slots.get(fold) ?? 0;
    slots.set(fold, slot + 1);
    return { ...d, i, fold, ...dotXY(fold, slot) };
  });
  const testFamilies = new Set(placed.filter((p) => p.fold === testFold).map((p) => p.f));
  const leaks = placed.filter((p) => p.fold !== testFold && testFamilies.has(p.f)).slice(0, 14);
  const testDotFor = (f: number) => placed.find((p) => p.fold === testFold && p.f === f)!;

  const caption = (() => {
    if (level === 0) return "An antibody binding its antigen. AAPred predicts how strongly — the binding free energy — from three kinds of information about the pair.";
    if (level === 1) {
      if (view === "seq") return "Sequence — frozen 650M-parameter ESM-2 protein-language embeddings capture evolutionary and contextual signal per residue.";
      if (view === "struct") return "Structure — residue-level Cα graphs, processed by GatedGCN for local message passing, with a Mamba selective state-space module for long-range context.";
      if (view === "phys") return "Physicochemistry — AAindex descriptors reduced by PCA, encoding amino-acid properties the first two branches don't directly see.";
      return "Three representations of one molecule. Select a view to see what each contributes.";
    }
    if (level === 2) return "Cross-attention fuses sequence and structure — weighting one against the other rather than concatenating blindly. A regression head predicts binding free energy.";
    return grouped
      ? "Complexes grouped by PDB identity: a family lands in one fold only, so the test fold shares nothing with training."
      : "A random split scatters each family across folds — test complexes have relatives in training, and the score flatters the model.";
  })();

  const lanes: { id: Exclude<View, "all">; label: string; y: number }[] = [
    { id: "seq", label: "Sequence · ESM-2", y: 78 },
    { id: "struct", label: "Structure · GatedGCN + Mamba", y: 196 },
    { id: "phys", label: "Physicochemistry · AAindex + PCA", y: 404 },
  ];

  return (
    <div className="lab-room dive" aria-labelledby="lab-dive-title">
      <header className="lab-room-head">
        <p className="lab-kicker">NTU · final-year project · AAPred</p>
        <h3 id="lab-dive-title" className="lab-room-title">
          Inside a multimodal model
        </h3>
        <p className="lab-room-lead">Go down through it — from the molecule, through what the model sees, to the question that mattered most: is the result real?</p>
      </header>

      <div className="dive-bench">
        <Gauge level={level} onChange={go} />

        <div className="dive-stage">
          <svg viewBox="0 0 960 520" className="dive-svg" aria-hidden>
            {/* Level 0: the conceptual complex. */}
            <motion.g initial={false} animate={{ opacity: level === 0 ? 1 : 0 }} transition={{ duration: 0.5 }}>
              <path d="M300 480 L300 346 M300 340 L198 190 M300 340 L402 190" className="dive-outline" />
              <circle cx={470} cy={196} r={70} className="dive-site" />
              {INTERFACE.map(([a, b]) => (
                <line key={`${a}-${b}`} x1={RESIDUES[a].x0} y1={RESIDUES[a].y0} x2={RESIDUES[b].x0} y2={RESIDUES[b].y0} className="dive-contact" />
              ))}
              <text x={300} y={512} textAnchor="middle" className="dive-tag">
                antibody
              </text>
              <text x={566} y={290} textAnchor="middle" className="dive-tag">
                antigen
              </text>
              <text x={930} y={510} textAnchor="end" className="dive-note">
                conceptual drawing — not an actual structure
              </text>
            </motion.g>

            {/* Level 1: three lanes. */}
            <motion.g initial={false} animate={{ opacity: level === 1 ? 1 : 0 }} transition={{ duration: 0.5 }} style={{ pointerEvents: level === 1 ? "auto" : "none" }}>
              {lanes.map((l) => (
                <g key={l.id} opacity={view === "all" || view === l.id ? 1 : 0.18}>
                  <text x={64} y={l.y} className="dive-lane">
                    {l.label}
                  </text>
                </g>
              ))}
              {/* ESM-2 embeddings — one column per residue (illustrative values). */}
              <g opacity={view === "all" || view === "seq" ? 1 : 0.15}>
                {RESIDUES.map((r) =>
                  Array.from({ length: 5 }, (_, c) => (
                    <rect
                      key={`${r.i}-${c}`}
                      x={stable(SEQ_X(r.i) - 7)}
                      y={132 + c * 9}
                      width={14}
                      height={7}
                      rx={2}
                      className="dive-emb"
                      opacity={stable(0.2 + 0.8 * hash01(r.i * 5 + c), 2)}
                    />
                  )),
                )}
              </g>
              {/* Cα graph edges. */}
              <g opacity={view === "all" || view === "struct" ? 1 : 0.15}>
                {EDGES.map(([a, b]) => {
                  const pa = posAt(RESIDUES[a], 1, "struct");
                  const pb = posAt(RESIDUES[b], 1, "struct");
                  return <line key={`${a}-${b}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} className="dive-edge" />;
                })}
                {RESIDUES.map((r) => {
                  const p = posAt(r, 1, "struct");
                  return <circle key={r.i} cx={p.x} cy={p.y} r={6} className={`dive-node dive-${r.chain}`} />;
                })}
                {enhanced && level === 1 && (
                  <circle r={5} className="dive-pulse">
                    <animateMotion dur="2.4s" repeatCount="indefinite" path={`M${posAt(RESIDUES[0], 1, "struct").x},${posAt(RESIDUES[0], 1, "struct").y} ${RESIDUES.slice(1, 14).map((r) => `L${posAt(r, 1, "struct").x},${posAt(r, 1, "struct").y}`).join(" ")}`} />
                  </circle>
                )}
              </g>
              {/* AAindex property per residue, then three PCA components. */}
              <g opacity={view === "all" || view === "phys" ? 1 : 0.15}>
                {RESIDUES.map((r) => (
                  <rect
                    key={r.i}
                    x={stable(SEQ_X(r.i) - 8)}
                    y={430}
                    width={16}
                    height={16}
                    rx={4}
                    fill={`hsl(${stable(200 - (KD[r.aa] + 4.5) * 18, 1)} 70% 56%)`}
                  />
                ))}
                {[0.9, 0.6, 0.35].map((h, c) => (
                  <rect key={c} x={stable(860 + c * 22)} y={stable(500 - h * 50)} width={16} height={stable(h * 50)} rx={3} className="dive-pca" />
                ))}
                <text x={893} y={512} textAnchor="middle" className="dive-tag">
                  PCA
                </text>
              </g>
            </motion.g>

            {/* Level 2: fusion and prediction. */}
            <motion.g initial={false} animate={{ opacity: level === 2 ? 1 : 0 }} transition={{ duration: 0.5 }} style={{ pointerEvents: level === 2 ? "auto" : "none" }}>
              <text x={240} y={98} className="dive-lane">
                cross-attention · sequence × structure
              </text>
              {tokens.map((t, r) =>
                nodes.map((n, c) => {
                  const on = hover ? hover[0] === r || hover[1] === c : false;
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={240 + c * 23}
                      y={119 + r * 23}
                      width={21}
                      height={21}
                      rx={4}
                      className="dive-att"
                      opacity={stable(on ? 1 : att(r, c), 2)}
                      onPointerEnter={() => setHover([r, c])}
                      onPointerLeave={() => setHover(null)}
                    />
                  );
                }),
              )}
              {nodes.map((n, c) => (
                <circle key={n.i} cx={250 + c * 23} cy={108} r={5} className={`dive-node dive-${n.chain}`} opacity={hover && hover[1] === c ? 1 : 0.6} />
              ))}
              <path d="M480 236 C540 236 560 236 610 236" className="dive-flow" />
              <path d="M240 400 C420 400 560 300 612 252" className="dive-flow dive-flow-phys" />
              <text x={240} y={420} className="dive-tag">
                physicochemistry joins before the head
              </text>
              <circle cx={650} cy={236} r={36} className="dive-head" />
              <text x={650} y={232} textAnchor="middle" className="dive-head-label">
                regression
              </text>
              <text x={650} y={248} textAnchor="middle" className="dive-head-label">
                head
              </text>
              <path d="M686 236 L746 236" className="dive-flow" />
              <path d="M760 280 A88 88 0 0 1 936 280" className="dive-gauge-arc" />
              <motion.line
                x1={848}
                y1={280}
                x2={848}
                y2={206}
                className="dive-needle"
                initial={false}
                animate={{ rotate: level === 2 ? -28 : -80 }}
                style={{ originX: 0.5, originY: 1 }}
                transition={{ type: "spring", stiffness: 60, damping: 9 }}
              />
              <text x={848} y={312} textAnchor="middle" className="dive-head-label">
                ΔG · binding free energy
              </text>
              <text x={848} y={330} textAnchor="middle" className="dive-note">
                illustrative needle
              </text>
            </motion.g>

            {/* Residues travel between levels. */}
            {RESIDUES.map((r) => {
              const p = posAt(r, level, view);
              return (
                <motion.g key={r.i} initial={false} animate={{ x: p.x, y: p.y, opacity: p.o }} transition={{ type: "spring", stiffness: 90, damping: 16, delay: (r.i % 12) * 0.012 }}>
                  <circle r={9} className={`dive-res dive-${r.chain}`} />
                  <text y={3.5} textAnchor="middle" className="dive-aa">
                    {r.aa}
                  </text>
                </motion.g>
              );
            })}

            {/* Level 3: is it real? */}
            <motion.g initial={false} animate={{ opacity: level === 3 ? 1 : 0 }} transition={{ duration: 0.5 }} style={{ pointerEvents: level === 3 ? "auto" : "none" }}>
              <rect x={116} y={296} width={60} height={168} rx={10} className="dive-testfold" />
              <text x={146} y={288} textAnchor="middle" className="dive-tag">
                test fold
              </text>
              {Array.from({ length: 10 }, (_, f) => (
                <text key={f} x={146 + f * 72} y={486} textAnchor="middle" className="dive-fold">
                  {f + 1}
                </text>
              ))}
              {!grouped &&
                leaks.map((p) => {
                  const t = testDotFor(p.f);
                  return <line key={p.i} x1={t.x} y1={t.y} x2={p.x} y2={p.y} className="dive-leak" />;
                })}
              {placed.map((p) => (
                <motion.circle
                  key={p.i}
                  r={5.5}
                  fill={`hsl(${p.f * 22.5} 72% 60%)`}
                  initial={false}
                  animate={{ cx: p.x, cy: p.y, opacity: level === 3 ? 1 : 0 }}
                  transition={{ type: "spring", stiffness: 120, damping: 18, delay: (p.i % 16) * 0.01 }}
                />
              ))}
              <text x={846} y={500} textAnchor="end" className="dive-note">
                each dot ≈ 6 of the 577 complexes · families illustrative
              </text>
              <g transform="translate(118 64)">
                <text className="dive-metric-k">RMSE · 10-fold GroupKFold</text>
                <text y={36} className="dive-metric">
                  1.824 <tspan className="dive-metric-pm">± 0.139</tspan> <tspan className="dive-metric-u">kcal/mol</tspan>
                </text>
                <text x={420} className="dive-metric-k">
                  Pearson correlation
                </text>
                <text x={420} y={36} className="dive-metric">
                  0.507 <tspan className="dive-metric-pm">± 0.078</tspan>
                </text>
              </g>
              {spread && (
                <g transform="translate(118 132)">
                  <line x1={0} x2={380} y1={20} y2={20} className="dive-axis" />
                  <motion.rect x={stable(((1.824 - 0.139 - 1.4) / 0.9) * 380)} y={10} height={20} rx={10} className="dive-band" initial={{ width: 0 }} animate={{ width: stable((0.278 / 0.9) * 380) }} />
                  <circle cx={stable(((1.824 - 1.4) / 0.9) * 380)} cy={20} r={6} className="dive-mean" />
                  <text x={0} y={48} className="dive-note">
                    1.4
                  </text>
                  <text x={380} y={48} textAnchor="end" className="dive-note">
                    2.3 kcal/mol
                  </text>
                  <text x={190} y={48} textAnchor="middle" className="dive-note">
                    mean ± one standard deviation across folds
                  </text>
                </g>
              )}
            </motion.g>
          </svg>

          {/* Level-specific controls sit on the stage, as real buttons. */}
          {level === 1 && (
            <div className="dive-views" role="radiogroup" aria-label="View">
              {(["all", "seq", "struct", "phys"] as const).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={view === v} className="dive-view" onClick={() => setView(v)}>
                  {view === v && <motion.span layoutId="dive-view-pill" className="lab-mode-pill" />}
                  <span className="relative">{v === "all" ? "All three" : v === "seq" ? "Sequence" : v === "struct" ? "Structure" : "Physicochemistry"}</span>
                </button>
              ))}
            </div>
          )}
          {level === 3 && (
            <div className="dive-views">
              <button
                type="button"
                role="switch"
                aria-checked={grouped}
                className="lab-switch"
                onClick={() => {
                  setGrouped((g) => !g);
                  discover("leak");
                }}
              >
                <span className="lab-switch-track" aria-hidden>
                  <motion.span className="lab-switch-dot" layout transition={{ type: "spring", stiffness: 500, damping: 32 }} />
                </span>
                Grouped by PDB identity
              </button>
              <button
                type="button"
                className="dive-view"
                aria-pressed={spread}
                onClick={() => {
                  setSpread((s) => !s);
                  discover("tail");
                }}
              >
                <span className="relative">{spread ? "Hide the spread" : "Show the spread"}</span>
              </button>
              <button type="button" className="dive-view" onClick={() => discover("repro")} title="What was written down with the results">
                <span className="relative">The protocol</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.p key={`${level}:${view}:${grouped}`} className="lab-readout" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} aria-live="polite">
          {caption}
        </motion.p>
      </AnimatePresence>
      {level === 3 && (
        <p className="lab-note">
          Documented with the results: commands, hyperparameters and caveats. The work developed into the co-authored GEPBind manuscript submitted to ECCB 2026,
          which strengthened evaluation with antigen-cluster-aware splitting, an independent holdout and controlled ablations.
        </p>
      )}
    </div>
  );
}
