"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { PhotoSet, type ViewItem } from "@/components/roots/Viewer";
import { rootsPhotos } from "@/content/media";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";
import { Xp } from "./Xp";
import * as G from "./bananaGeo";
import { ALL_PHOTOS, DESTINATIONS, LENSES, PART_INFO, PartDetail, Photos, type Lens } from "./BananaUses";

/**
 * The whole banana plant, from the corm underground to the tips of its leaves — one botanical plate to explore.
 * Touch a part and the view closes in on it: the young leaf unrolls from the heart of the plant, the purple bud
 * lifts its bracts one by one over rows of florets, the stem is cut across to show its rings and the tender core,
 * a sucker rises from the corm and carries the plant on. Beside it, what the part is and how it is used — with
 * something to do: clean a floret, cut the core, slice chips, ripen a hand for the offering tray, peel one for the
 * compost, twist fibre into string for jasmine. Lenses light the parts by where they are used, and the last one
 * draws every part out to where it leads in the house. An illustration of the plant — not any one plant — with
 * her own photographs as the payoff. Not every part is food, and nothing here is medicine.
 */

const PART_IDS = Object.keys(G.PARTS) as G.PartId[];
const W = G.VB.w;
const H = G.VB.h;
const LEAF_TONES = {
  0: { near: "#c3df7e", mid: "#8fbf4f", far: "#5f9a34" },
  1: { near: "#9fca5c", mid: "#5f9a36", far: "#3c7326" },
  2: { near: "#b7b451", mid: "#8a8a33", far: "#7a5f2a" },
} as const;

const VIEW_ITEMS: ViewItem[] = ALL_PHOTOS.map((id) => ({ id, caption: rootsPhotos[id].caption, place: `${rootsPhotos[id].place} · The banana plant` }));

function zoomFor(part: G.PartId | null, lens: Lens) {
  if (!part || lens === "uses") return { z: 1, tx: 0, ty: 0 };
  const [x, y, w, h] = G.PARTS[part].focus;
  const z = Math.min(2.6, Math.min(W / w, H / h) * 0.92);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const clamp = (v: number) => Math.min(0, Math.max(1 - z, v));
  return { z: Math.round(z * 1000) / 1000, tx: Math.round(clamp(0.5 - (z * cx) / W) * 10000) / 100, ty: Math.round(clamp(0.5 - (z * cy) / H) * 10000) / 100 };
}

export function BananaPlant() {
  const a = useAtlas();
  const motion = useEnhancedMotion();
  const [part, setPart] = useState<G.PartId | null>(null);
  const [lens, setLens] = useState<Lens>("whole");
  const [cycle, setCycle] = useState(0);
  const bracts = !!a.opened["bp-bracts"];
  const unrolled = !!a.opened["bp-leaf-unrolled"];
  const plate = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  // The leaves sway only while the plate is on screen.
  useEffect(() => {
    const el = plate.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pick = (p: G.PartId | null) => {
    setPart(p);
    if (p !== "corm") setCycle(0);
    if (lens === "uses" || (p && lens !== "whole" && lens !== "anatomy" && !lensHas(lens, p))) setLens("whole");
    if (!p) return;
    a.explore("banana-plant");
    if (p === "leaf" && !unrolled) {
      a.open("bp-leaf-unrolled");
      if (a.audio) chime("rustle");
    }
  };
  const chooseLens = (l: Lens) => {
    setLens(l);
    if (l === "uses" || l === "whole") setPart(null);
    if (l !== "whole") a.explore("banana-plant");
    setCycle(0);
  };
  const setB = (v: boolean) => {
    a.open("bp-bracts", v);
    if (v && a.audio) chime("rustle");
  };

  const { z, tx, ty } = zoomFor(part, lens);
  const lensLine = LENSES.find((l) => l.id === lens)!.line;
  const status = part ? `${PART_INFO[part].name}${PART_INFO[part].local ? ` — ${PART_INFO[part].local}` : ""}.` : lensLine;

  return (
    <PhotoSet items={VIEW_ITEMS}>
      <Xp
        id="banana-plant"
        kicker="In the garden · The banana plant"
        title="One plant, from root to leaf"
        lead="From the corm underground to the tip of the leaf — touch any part to see what it is and how it is used, in the kitchen, the house, the pooja and the field."
        prov="illustration"
        tone="botanical"
        className="bp"
        stage={
          <div
            ref={plate}
            className="bp-plate"
            data-lens={lens}
            data-part={part ?? undefined}
            data-cycle={cycle}
            data-bracts={bracts || undefined}
            data-unrolled={unrolled || undefined}
            data-motion={(motion && inView) || undefined}
          >
            <div className="bp-frame">
            <div className="bp-zoom" style={{ transform: `translate(${tx}%, ${ty}%) scale(${z})`, "--z": z } as CSSProperties}>
              <Plate onPick={pick} part={part} />
              <div className="bp-pins">
                {PART_IDS.map((id) => {
                  const [x, y] = G.PARTS[id].pin;
                  return (
                    <button
                      key={id}
                      type="button"
                      tabIndex={-1}
                      aria-hidden
                      className="bp-pin"
                      data-on={part === id || undefined}
                      data-in={PART_INFO[id].lenses}
                      style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}
                      onClick={() => pick(part === id ? null : id)}
                    >
                      <span className="bp-pin-dot" />
                      <span className="bp-pin-name">{PART_INFO[id].short}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {lens === "uses" && (
              <ul className="bp-dest" aria-label="Where the plant leads in the house">
                {DESTINATIONS.map((d) => (
                  <li key={d.id} style={{ left: `${d.at[0] * 100}%`, top: `${d.at[1] * 100}%` }}>
                    <a href={d.href} className="bp-dest-card" onClick={d.id === "soil" ? (e) => (e.preventDefault(), pick("corm")) : undefined}>
                      <span className="bp-dest-label">{d.label}</span>
                      <span className="bp-dest-from">{d.from.map((f) => PART_INFO[f].short).join(" · ")}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            </div>
            {part && (
              <button type="button" className="bp-out xp-btn" onClick={() => pick(null)}>
                <span aria-hidden>⤢</span> The whole plant
              </button>
            )}
          </div>
        }
      >
        <div className="bp-lenses" role="group" aria-label="See the plant">
          {LENSES.map((l) => (
            <button key={l.id} type="button" className="bp-chip" aria-pressed={lens === l.id && (l.id !== "whole" || !part)} onClick={() => chooseLens(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
        <div className="bp-parts" role="group" aria-label="Its parts">
          {PART_IDS.map((id) => (
            <button key={id} type="button" className="bp-chip bp-chip-part" aria-pressed={part === id} onClick={() => pick(part === id ? null : id)}>
              {PART_INFO[id].short}
            </button>
          ))}
        </div>
        <p className="xp-status bp-status" aria-live="polite">
          {status}
        </p>
        {part && lens !== "uses" ? (
          <PartDetail part={part} cycle={cycle} setCycle={setCycle} bracts={bracts} setBracts={setB} onPick={pick} />
        ) : lens === "uses" ? (
          <ul className="bp-dest-list">
            {DESTINATIONS.map((d) => (
              <li key={d.id}>
                {d.id === "soil" ? (
                  <button type="button" className="xp-link" onClick={() => pick("corm")}>
                    {d.label} <span aria-hidden>→</span>
                  </button>
                ) : (
                  <a href={d.href} className="xp-link">
                    {d.label} <span aria-hidden>→</span>
                  </a>
                )}
                <span className="bp-dest-from">from the {d.from.map((f) => PART_INFO[f].short.toLowerCase()).join(", ")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Photos ids={["blr-banana-pot", "blr-banana-pot-2", "thiruvanaikaval-bananas", "blr-pooja-lamps"]} />
        )}
      </Xp>
    </PhotoSet>
  );
}

const lensHas = (l: Lens, p: G.PartId) => {
  const key = LENSES.find((x) => x.id === l)?.key;
  return !key || PART_INFO[p].lenses.split(" ").includes(key);
};

/* =============================================================================== the plate */

function LeafShape({ g }: { g: G.LeafGeo }) {
  const t = LEAF_TONES[g.age];
  return (
    <g className="bp-leaf" style={{ transformOrigin: `${g.base[0]}px ${g.base[1]}px`, "--d": `${(g.base[0] % 7) * -0.6}s` } as CSSProperties}>
      {g.halves.map((h, i) => (
        <g key={i}>
          <defs>
            <linearGradient id={`bp-l-${g.id}-${i}`} gradientUnits="userSpaceOnUse" x1={h.grad.x1} y1={h.grad.y1} x2={h.grad.x2} y2={h.grad.y2}>
              <stop offset="0" stopColor={t.near} />
              <stop offset="0.5" stopColor={i ? t.mid : t.near} />
              <stop offset="0.92" stopColor={t.far} />
              <stop offset="1" stopColor={g.age === 2 ? "#6b4f24" : t.far} />
            </linearGradient>
          </defs>
          {h.strips.map((d, k) => (
            <path key={k} d={d} fill={`url(#bp-l-${g.id}-${i})`} stroke={`url(#bp-l-${g.id}-${i})`} strokeWidth="0.8" strokeLinejoin="round" />
          ))}
          <path d={h.veins} className="bp-vein" />
        </g>
      ))}
      <path d={g.midrib} className="bp-midrib" />
    </g>
  );
}

function Plate({ onPick, part }: { onPick: (p: G.PartId) => void; part: G.PartId | null }) {
  const on = (p: G.PartId) => ({
    className: "bp-part",
    "data-part": p,
    "data-in": PART_INFO[p].lenses,
    "data-on": part === p || undefined,
    onClick: () => onPick(p),
  });
  const back = G.LEAVES.filter((l) => l.back);
  const front = G.LEAVES.filter((l) => !l.back);
  return (
    <svg className="bp-art" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A drawing of a whole banana plant: its leaves, the pseudostem of wrapped leaf sheaths, the flower stalk with hands of green bananas and the purple bud, a ripe hand and a peeled banana at its foot, dried fibre, and, in the soil cut away beneath, the corm with its roots and two suckers">
      <defs>
        <linearGradient id="bp-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={G.GROUND}>
          <stop offset="0" stopColor="#f6f2de" />
          <stop offset="0.7" stopColor="#eef1da" />
          <stop offset="1" stopColor="#e2e8c8" />
        </linearGradient>
        <radialGradient id="bp-sun" gradientUnits="userSpaceOnUse" cx="192" cy="58" r="660">
          <stop offset="0" stopColor="#fff7d6" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#fff2c4" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff2c4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bp-soil" gradientUnits="userSpaceOnUse" x1="0" y1={G.GROUND} x2="0" y2={H}>
          <stop offset="0" stopColor="#4c3121" />
          <stop offset="0.16" stopColor="#6a3c22" />
          <stop offset="0.55" stopColor="#874726" />
          <stop offset="1" stopColor="#6a321b" />
        </linearGradient>
        <linearGradient id="bp-stem" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3f5f26" />
          <stop offset="0.3" stopColor="#7ea24a" />
          <stop offset="0.52" stopColor="#a4c46a" />
          <stop offset="0.78" stopColor="#6c8e3c" />
          <stop offset="1" stopColor="#3d5a24" />
        </linearGradient>
        {["#8fb258", "#7fa04c", "#9bbd62", "#86a652"].map((c, i) => (
          <linearGradient key={i} id={`bp-sh-${i}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={c} stopOpacity="0.95" />
            <stop offset="0.5" stopColor="#c3d98e" stopOpacity="0.9" />
            <stop offset="1" stopColor={c} stopOpacity="0.95" />
          </linearGradient>
        ))}
        <linearGradient id="bp-dry" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6b4a26" />
          <stop offset="0.5" stopColor="#a47a44" />
          <stop offset="1" stopColor="#6e4c28" />
        </linearGradient>
        <linearGradient id="bp-ped" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6f8a3a" />
          <stop offset="1" stopColor="#4d6326" />
        </linearGradient>
        <linearGradient id="bp-raw" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a6c85a" />
          <stop offset="0.45" stopColor="#6f9a33" />
          <stop offset="1" stopColor="#47701f" />
        </linearGradient>
        <radialGradient id="bp-bud" cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#b2486a" />
          <stop offset="0.45" stopColor="#7d2342" />
          <stop offset="1" stopColor="#3f0f22" />
        </radialGradient>
        <linearGradient id="bp-bloom" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9a7bd" stopOpacity="0.5" />
          <stop offset="0.6" stopColor="#c48aa4" stopOpacity="0.12" />
          <stop offset="1" stopColor="#c48aa4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="bp-bract-in" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d65a6e" />
          <stop offset="1" stopColor="#9b2d47" />
        </linearGradient>
        <radialGradient id="bp-corm" cx="0.42" cy="0.36" r="0.75">
          <stop offset="0" stopColor="#c9a27a" />
          <stop offset="0.55" stopColor="#8d6440" />
          <stop offset="1" stopColor="#4f3420" />
        </radialGradient>
        <linearGradient id="bp-ripe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8dc58" />
          <stop offset="0.6" stopColor="#e9bd2c" />
          <stop offset="1" stopColor="#c48e1c" />
        </linearGradient>
        <linearGradient id="bp-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ecd28e" />
          <stop offset="1" stopColor="#b8924a" />
        </linearGradient>
        <radialGradient id="bp-cut" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fbfbe8" />
          <stop offset="0.35" stopColor="#eef2cf" />
          <stop offset="1" stopColor="#c9d89a" />
        </radialGradient>
        <clipPath id="bp-cut-clip">
          <circle cx={G.STEM_CUT.cx} cy={G.STEM_CUT.cy} r={G.STEM_CUT.r} />
        </clipPath>
      </defs>

      {/* The garden air: warm light from the upper left, haze of other trees behind. The air and the soil run on
          past the plate's frame, so the stage is full whatever its shape. */}
      <rect x={-W} y={-H} width={W * 3} height={H + G.GROUND + 4} fill="url(#bp-sky)" />
      <rect x={-W} y={G.GROUND} width={W * 3} height={H * 2} fill="url(#bp-soil)" />
      <path d={`M${-W} ${G.GROUND + 1} H${W * 2}`} stroke="#7d5a36" strokeWidth="3" />
      <ellipse cx="190" cy="430" rx="250" ry="200" fill="#d5e0b4" opacity="0.45" />
      <ellipse cx="1040" cy="380" rx="230" ry="230" fill="#d8e2b8" opacity="0.4" />
      <ellipse cx="1130" cy="560" rx="160" ry="160" fill="#cbd8a6" opacity="0.35" />
      <rect x={-W} y={-H} width={W * 3} height={H + G.GROUND + 4} fill="url(#bp-sun)" />

      {/* Leaves behind the stem, then the young leaf rising from the heart. */}
      <g {...on("leaf")}>
        {back.map((l) => (
          <LeafShape key={l.id} g={l} />
        ))}
        <g className="bp-scroll">
          <path d={G.SCROLL.body} fill="#b9d779" stroke="#8fb24e" strokeWidth="0.8" />
          <path d={G.SCROLL.rings} stroke="#8fb24e" strokeWidth="0.9" fill="none" />
        </g>
        <g transform="translate(584 262) rotate(-83)">
          <g className="bp-opened">
            <LeafShape g={G.OPENED} />
          </g>
        </g>
      </g>

      {/* The pseudostem: sheaths wrapped round one another, the oldest dried brown at the foot. */}
      <g {...on("stem")}>
        <path d={G.STEM.body} fill="url(#bp-stem)" />
        {G.STEM.sheaths.map((s, i) => (
          <path key={i} d={s.d} fill={`url(#bp-sh-${s.tone})`} stroke="#d9e7ae" strokeOpacity="0.55" strokeWidth="1" />
        ))}
        {G.STEM.blotches.map((b, i) => (
          <ellipse key={i} cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fill="#4a2a2a" opacity={b.o * 0.6} />
        ))}
        <path d="M584 300 C590 420 590 560 586 716" stroke="#f4f8dc" strokeOpacity="0.28" strokeWidth="7" fill="none" strokeLinecap="round" />
        {G.STEM.dry.map((d, i) => (
          <path key={i} d={d} fill="url(#bp-dry)" stroke="#5a3d1e" strokeWidth="0.6" />
        ))}
      </g>

      {/* The leaves in front. */}
      <g {...on("leaf")}>
        {front.map((l) => (
          <LeafShape key={l.id} g={l} />
        ))}
      </g>

      {/* After the harvest: the old stem cut down to a stump. */}
      <g className="bp-stump" aria-hidden>
        <path d="M531 742 L534 694 C556 688 600 688 618 692 L619 742Z" fill="url(#bp-stem)" />
        <ellipse cx="576" cy="692" rx="43" ry="9" fill="url(#bp-cut)" stroke="#9fb466" />
        <path d="M528 692 L626 690" stroke="#fdf6dc" strokeWidth="2.4" strokeDasharray="6 5" />
      </g>

      {/* The flower stalk, the hands of green fruit, and the bud at its end. */}
      <g {...on("raw")}>
        <path d={G.PEDUNCLE} stroke="url(#bp-ped)" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d={G.PEDUNCLE} stroke="#a7bf6e" strokeOpacity="0.45" strokeWidth="3" fill="none" transform="translate(-2 -2)" />
        {[476, 462, 448].map((y) => (
          <ellipse key={y} cx="823" cy={y} rx="6" ry="2.4" fill="#5d4a28" opacity="0.6" />
        ))}
        {G.HANDS.map((h) => (
          <g key={h.y}>
            {h.fingers.map((f, i) => (
              <g key={i}>
                <path d={f.d} fill="url(#bp-raw)" stroke="#3f5f1c" strokeWidth="0.7" />
                <path d={f.ridge} stroke="#cfe28f" strokeOpacity="0.55" strokeWidth="1.3" fill="none" />
                <circle cx={f.tip[0]} cy={f.tip[1]} r="2.2" fill="#2f3a18" />
              </g>
            ))}
            <ellipse cx={821} cy={h.y + 3} rx="10" ry="5" fill="#5f7a2e" />
          </g>
        ))}
      </g>
      <g {...on("flower")}>
        <path d={G.BUD.body} fill="url(#bp-bud)" />
        {G.BUD.florets.map((row, k) => (
          <g key={k} className="bp-florets" data-row={k}>
            {row.map((f, i) => (
              <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${f.a})`}>
                <path d={`M-1.6 0 L-1.4 ${-f.h} Q0 ${-f.h - 3} 1.4 ${-f.h} L1.6 0Z`} fill="#f0dc9a" stroke="#c9a85a" strokeWidth="0.4" />
                <ellipse cy={-f.h - 1} rx="1.8" ry="1.4" fill="#e7a43a" />
              </g>
            ))}
          </g>
        ))}
        {G.BUD.bracts.map((b) => (
          <g key={b.id} className="bp-bract" data-b={b.id} style={{ transformOrigin: `${b.pivot[0]}px ${b.pivot[1]}px`, "--dir": b.dir } as CSSProperties}>
            <path d={b.d} fill="url(#bp-bud)" stroke="#2e0a18" strokeWidth="0.6" />
            <path d={b.d} fill="url(#bp-bloom)" />
          </g>
        ))}
        <path d={G.BUD.body} fill="url(#bp-bloom)" pointerEvents="none" />
        <path d="M823 480 C832 500 834 540 828 590" stroke="#2e0a18" strokeOpacity="0.4" strokeWidth="1" fill="none" />
      </g>

      {/* The ground, cut away beneath. */}
      <g className="bp-ground">
        <path d={G.SOIL.face} fill="url(#bp-soil)" />
        {G.SOIL.specks.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity="0.7" />
        ))}
        {G.SOIL.stones.map((s, i) => (
          <ellipse key={i} cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} fill={s.c} opacity="0.85" />
        ))}
        <path d={G.SOIL.surface} stroke="#7d5a36" strokeWidth="3" fill="none" />
      </g>
      <g {...on("roots")}>
        {G.ROOTS.map((r, i) => (
          <path key={i} d={r.d} stroke="#dcc8a2" strokeWidth={r.w} fill="none" strokeLinecap="round" opacity="0.92" />
        ))}
      </g>
      <g {...on("corm")}>
        <path d={G.SUCKER.link} stroke="#9a7048" strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d={G.PEEPER.link} stroke="#9a7048" strokeWidth="8" fill="none" strokeLinecap="round" />
        <ellipse cx={G.CORM.cx} cy={G.CORM.cy} rx={G.CORM.rx} ry={G.CORM.ry} fill="url(#bp-corm)" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${G.CORM.cx - 80 + i * 6} ${G.CORM.cy - 22 + i * 15} Q${G.CORM.cx} ${G.CORM.cy - 34 + i * 15} ${G.CORM.cx + 80 - i * 6} ${G.CORM.cy - 22 + i * 15}`} stroke="#5d3f24" strokeOpacity="0.5" strokeWidth="1.4" fill="none" />
        ))}
        {[
          [520, 776],
          [636, 790],
          [600, 828],
        ].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="7" ry="5" fill="#e3c99a" opacity="0.8" />
        ))}
        <g className="bp-sword" style={{ transformOrigin: `${G.SUCKER.base[0]}px ${G.SUCKER.base[1]}px` }}>
          <path d={G.SUCKER.stem} fill="url(#bp-stem)" />
          {G.SUCKER.leaves.map((l) => (
            <LeafShape key={l.id} g={l} />
          ))}
        </g>
        <path className="bp-peeper" d={G.PEEPER.d} fill="#9cbf5a" stroke="#6f8f3a" style={{ transformOrigin: "720px 740px" }} />
      </g>
      <path d={G.SOIL.grass} stroke="#6f8f3a" strokeWidth="1.3" fill="none" strokeLinecap="round" className="bp-grass" />

      {/* At its foot: dried fibre and a strip of sheath; a ripe hand, harvested, and one peeled. */}
      <g {...on("fibre")}>
        <path d={G.FIBRE.loops} stroke="url(#bp-gold)" strokeWidth="2.2" fill="none" />
        <path d={G.FIBRE.sheath} fill="#dfe6b8" stroke="#a9b67a" strokeWidth="0.8" />
        <path d={G.FIBRE.strands} stroke="#c8d29a" strokeWidth="0.7" fill="none" />
      </g>
      <g {...on("ripe")}>
        <path d={G.HARVEST.leaf} fill="#4f8a2f" />
        <path d="M886 714 C960 706 1040 704 1100 712" stroke="#cfe39a" strokeWidth="2" fill="none" />
        {G.HARVEST.fingers.map((f, i) => (
          <g key={i}>
            <path d={f.d} fill="url(#bp-ripe)" stroke="#9a6e16" strokeWidth="0.8" />
            <circle cx={f.tip[0]} cy={f.tip[1]} r="2.2" fill="#4a3a1e" />
          </g>
        ))}
        <path d="M900 712 C906 704 916 700 922 706 L918 718 C910 718 902 716 900 712Z" fill="#7a6a2a" />
      </g>
      <g {...on("peel")}>
        <path d={G.HARVEST.peeled.fruit} fill="#fbf1cf" stroke="#d9c58a" strokeWidth="0.8" />
        {G.HARVEST.peeled.strips.map((d, i) => (
          <path key={i} d={d} fill={i === 2 ? "#e2b92e" : "#efc53a"} stroke="#9a7416" strokeWidth="0.7" />
        ))}
      </g>

      {/* The stem cut across: its rings of sheath, and the core. */}
      <g className="bp-callout" style={{ transformOrigin: `${G.STEM_CUT.cx}px ${G.STEM_CUT.cy}px` }} aria-hidden>
        <path d={`M${G.STEM_CUT.from[0]} ${G.STEM_CUT.from[1]} L${G.STEM_CUT.cx + G.STEM_CUT.r * 0.7} ${G.STEM_CUT.cy + G.STEM_CUT.r * 0.7}`} stroke="#fdf6dc" strokeWidth="2.4" />
        <circle cx={G.STEM_CUT.cx} cy={G.STEM_CUT.cy} r={G.STEM_CUT.r + 6} fill="#fdf8e6" stroke="#9cbf5a" strokeWidth="2" />
        <g clipPath="url(#bp-cut-clip)">
          {G.STEM_RINGS.rings.map((r, i) => (
            <circle key={i} cx={G.STEM_CUT.cx} cy={G.STEM_CUT.cy} r={r.r} fill={i === 0 ? "#6c8e3c" : r.tone ? "#d8e4a8" : "#c4d58c"} stroke="#9fb466" strokeWidth="1" />
          ))}
          <circle cx={G.STEM_CUT.cx} cy={G.STEM_CUT.cy} r="20" fill="url(#bp-cut)" />
          {G.STEM_RINGS.pores.map((p, i) => (
            <circle key={i} cx={G.STEM_CUT.cx + p.x} cy={G.STEM_CUT.cy + p.y} r={p.r} fill="#9fb466" opacity="0.6" />
          ))}
        </g>
        <text x={G.STEM_CUT.cx} y={G.STEM_CUT.cy + G.STEM_CUT.r + 30} className="bp-label" textAnchor="middle">
          the core — vazhaithandu
        </text>
      </g>

      {/* The anatomy plate's names. */}
      <g className="bp-anatomy" aria-hidden>
        {PART_IDS.map((id) => {
          const p = G.PARTS[id];
          return (
            <g key={id}>
              <path d={`M${p.labelAt[0]} ${p.labelAt[1] + 4} L${p.pin[0]} ${p.pin[1]}`} className="bp-leader" />
              <text x={p.labelAt[0]} y={p.labelAt[1]} className="bp-label" textAnchor={p.labelAt[0] > p.pin[0] ? "start" : "end"}>
                {p.label}
              </text>
            </g>
          );
        })}
        {G.EXTRA_LABELS.map(([x, y, t, ax, ay]) => (
          <g key={t}>
            <path d={`M${x} ${y + 4} L${ax} ${ay}`} className="bp-leader" />
            <text x={x} y={y} className="bp-label" textAnchor={x > ax ? "start" : "end"}>
              {t}
            </text>
          </g>
        ))}
      </g>

      {/* One plant, many uses: every part drawn out to where it leads. */}
      <g className="bp-threads" aria-hidden>
        {DESTINATIONS.flatMap((d) =>
          d.from.map((f) => {
            const [x, y] = G.PARTS[f].pin;
            const ex = d.at[0] * W;
            const ey = d.at[1] * H;
            return <path key={`${d.id}-${f}`} d={`M${x} ${y} Q${Math.round((x + ex) / 2)} ${Math.round(Math.min(y, ey) - 60)} ${Math.round(ex)} ${Math.round(ey)}`} className="bp-thread" pathLength={1} />;
          }),
        )}
      </g>
    </svg>
  );
}
