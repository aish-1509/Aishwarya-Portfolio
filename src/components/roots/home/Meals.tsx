"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";

/**
 * The rest of Paati's kitchen, to touch — the tempering pan, her rasam, her dal khichdi, dal with jeera rice,
 * a banana-leaf meal, filter coffee and omapodi from the press. Rasam, dal khichdi and dal with jeera rice are
 * her own memories of Paati's cooking; the leaf, the coffee, the tempering and the omapodi are drawn
 * illustrations of the tradition around them, not records of any particular meal. Everything is vegetarian.
 * Each piece works alone and keeps its state for the visit; every drag has a button beside it; the calm
 * modes show each step's end at once.
 */

const css = (v: Record<string, string | number>) => v as CSSProperties;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A repeatable random sequence (an integer LCG), so the server and the browser draw the same grains. */
function seq(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type Dot = { x: number; y: number; a: number; k: number };
/** Points scattered inside an ellipse, by rejection — plain arithmetic, identical on every engine. */
function scatter(seed: number, n: number, cx: number, cy: number, rx: number, ry: number): Dot[] {
  const r = seq(seed);
  const out: Dot[] = [];
  while (out.length < n) {
    const u = r() * 2 - 1;
    const v = r() * 2 - 1;
    if (u * u + v * v > 1) continue;
    out.push({ x: r1(cx + u * rx), y: r1(cy + v * ry), a: Math.round(r() * 360), k: r() });
  }
  return out;
}

/** Reduced motion, or the site's Focus mode: sequences go straight to their end. */
const calm = () => typeof window !== "undefined" && (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.mode === "focus");

/** Timeouts for a sequence, cleared if the piece unmounts part-way through. */
function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => {
    const list = ids.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  }, []);
}

/** A short-lived flag for the step just taken, so its one-off motion plays then, not on every revisit. */
function useFresh(ms: number) {
  const later = useLater();
  const [fresh, setFresh] = useState<string | null>(null);
  const mark = useCallback(
    (id: string) => {
      setFresh(id);
      later(() => setFresh((f) => (f === id ? null : f)), ms);
    },
    [later, ms],
  );
  return [fresh, mark, () => setFresh(null)] as const;
}

/* Small things drawn the same way everywhere: rice grains, cumin, mustard seeds, a curry leaf. */
const RICE = ["#fbf5e4", "#f4e8c9", "#f8efd6", "#efe2bf"];
function Grains({ dots, rx = 2.3, ry = 0.95, squash = 0.7, colors = RICE }: { dots: Dot[]; rx?: number; ry?: number; squash?: number; colors?: string[] }) {
  return (
    <g>
      {dots.map((d, i) => (
        <ellipse key={i} rx={rx} ry={ry} fill={colors[Math.floor(d.k * colors.length)]} transform={`translate(${d.x} ${d.y}) scale(1 ${squash}) rotate(${d.a})`} />
      ))}
    </g>
  );
}
function Cumin({ dots, squash = 0.75 }: { dots: Dot[]; squash?: number }) {
  return (
    <g>
      {dots.map((d, i) => (
        <g key={i} transform={`translate(${d.x} ${d.y}) scale(1 ${squash}) rotate(${d.a})`}>
          <ellipse rx="1.9" ry="0.62" fill="#7b5a31" />
          <path d="M-1.5 0 H1.5" stroke="#4e3519" strokeWidth="0.3" />
        </g>
      ))}
    </g>
  );
}
function Seeds({ dots, r = 1.3 }: { dots: Dot[]; r?: number }) {
  return (
    <g>
      {dots.map((d, i) => (
        <g key={i} transform={`translate(${d.x} ${d.y})`}>
          <circle r={r} fill="#2a1912" />
          <circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.32} fill="#8d6d52" />
        </g>
      ))}
    </g>
  );
}
/** A curry leaf, base at the origin, pointing up: a glossy blade and its midrib. */
const CURRY = "M0 0 C4 -3 7 -9 6.4 -15 C5.8 -19.5 2.6 -22.6 0 -24.5 C-2.6 -22.6 -5.8 -19.5 -6.4 -15 C-7 -9 -4 -3 0 0Z";
function CurryLeaf({ x, y, r, s = 1, className }: { x: number; y: number; r: number; s?: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} className={className}>
      <path d={CURRY} fill="#3f7f2b" />
      <path d="M0 -1 L0 -23" stroke="#a9cf7c" strokeOpacity="0.6" strokeWidth="0.7" />
    </g>
  );
}
/** A wisp of steam: soft, rising, gone. */
function Steam({ x, y, n = 3, spread = 10, className, filter }: { x: number; y: number; n?: number; spread?: number; className: string; filter?: string }) {
  return (
    <g className={className} filter={filter}>
      {Array.from({ length: n }, (_, i) => {
        const dx = (i - (n - 1) / 2) * spread;
        return <path key={i} className="meal-wisp" style={css({ "--i": i })} d={`M${x + dx} ${y} C${x + dx - 7} ${y - 12} ${x + dx + 7} ${y - 22} ${x + dx} ${y - 34} C${x + dx - 6} ${y - 44} ${x + dx + 4} ${y - 52} ${x + dx} ${y - 60}`} />;
      })}
    </g>
  );
}

/* ================================================================== the tempering */

const TADKA_SEEDS = scatter(11, 26, 120, 106, 42, 25);
const TADKA_SPITS = scatter(37, 10, 120, 104, 46, 27);
const TADKA_DAL = scatter(23, 14, 120, 106, 38, 23);
const TADKA_LEAVES = [
  { x: 98, y: 108, r: -38 },
  { x: 120, y: 96, r: 14 },
  { x: 142, y: 110, r: 68 },
  { x: 110, y: 124, r: -112 },
  { x: 134, y: 124, r: 142 },
];
type TadkaStep = "oil" | "mustard" | "dal" | "leaves";

export function TemperingPan({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const [fresh, mark, unmark] = useFresh(3800);
  const has = (k: TadkaStep) => !!a.opened[`tadka-${k}`];
  const oil = has("oil");
  const mustard = has("mustard");
  const dal = has("dal");
  const leaves = has("leaves");
  const add = (k: TadkaStep) => {
    if (has(k)) return;
    a.open(`tadka-${k}`);
    a.explore("tempering");
    mark(k);
    if (a.audio && (k === "mustard" || k === "leaves")) chime("sizzle");
  };
  const again = () => {
    (["oil", "mustard", "dal", "leaves"] as const).forEach((k) => a.open(`tadka-${k}`, false));
    unmark();
  };
  const status = leaves ? "Curry leaves in — the tempering is ready." : dal ? "The urad dal turns golden." : mustard ? "The mustard seeds crackle and jump." : oil ? "The oil is warming." : "A small kadai, waiting.";
  return (
    <figure className="home-card meal-tadka" data-oil={oil || undefined} data-mustard={mustard || undefined} data-dal={dal || undefined} data-leaves={leaves || undefined} data-fresh={fresh ?? undefined}>
      <svg className="meal-art" viewBox="0 0 240 186" aria-hidden>
        <defs>
          <radialGradient id="tadka-iron" cx="0.42" cy="0.34" r="0.78">
            <stop offset="0" stopColor="#4f4a45" />
            <stop offset="0.55" stopColor="#272422" />
            <stop offset="1" stopColor="#121110" />
          </radialGradient>
          <linearGradient id="tadka-rim" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#918a82" />
            <stop offset="0.35" stopColor="#3e3a37" />
            <stop offset="1" stopColor="#171615" />
          </linearGradient>
          <radialGradient id="tadka-oil" cx="0.4" cy="0.36" r="0.72">
            <stop offset="0" stopColor="#ffe9a3" stopOpacity="0.95" />
            <stop offset="0.5" stopColor="#e2ad40" stopOpacity="0.86" />
            <stop offset="1" stopColor="#9a6418" stopOpacity="0.72" />
          </radialGradient>
          <radialGradient id="tadka-heat" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.72" stopColor="#ff8a3c" stopOpacity="0" />
            <stop offset="0.88" stopColor="#ff8a3c" stopOpacity="0.3" />
            <stop offset="1" stopColor="#ff8a3c" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="tadka-shadow">
            <stop offset="0" stopColor="#2a1608" stopOpacity="0.3" />
            <stop offset="1" stopColor="#2a1608" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="160" rx="104" ry="17" fill="url(#tadka-shadow)" />
        <ellipse className="tadka-glow" cx="120" cy="96" rx="118" ry="80" fill="url(#tadka-heat)" />
        {/* Two loop handles, the rim, and the seasoned iron inside. */}
        <path className="tadka-handle" d="M30 86 C11 80 9 108 30 103" />
        <path className="tadka-handle" d="M210 86 C229 80 231 108 210 103" />
        <ellipse cx="120" cy="92" rx="94" ry="64" fill="url(#tadka-rim)" />
        <ellipse cx="120" cy="94" rx="86" ry="57" fill="url(#tadka-iron)" />
        <path className="tadka-sheen" d="M52 74 C78 46 162 46 188 74" />
        <g className="tadka-oil-layer">
          <ellipse cx="120" cy="104" rx="56" ry="35" fill="url(#tadka-oil)" />
          <ellipse className="tadka-shimmer" cx="104" cy="94" rx="20" ry="6.5" />
        </g>
        <g className="tadka-dal">
          {TADKA_DAL.map((d, i) => (
            <ellipse key={i} className="tadka-dal-bit" cx={d.x} cy={d.y} rx="2.7" ry="1.7" transform={`rotate(${d.a} ${d.x} ${d.y})`} />
          ))}
        </g>
        <g className="tadka-seeds">
          {TADKA_SEEDS.map((s, i) => (
            <g key={i} transform={`translate(${s.x} ${s.y})`}>
              <g className="tadka-seed" style={css({ "--d": `${Math.round(s.k * 900)}ms`, "--jx": `${r1((s.k - 0.5) * 8)}px`, "--jy": `${-r1(3 + s.k * 6)}px` })}>
                <circle r="1.75" fill="#2a1912" />
                <circle cx="-0.55" cy="-0.6" r="0.55" fill="#9b7a5c" />
              </g>
            </g>
          ))}
        </g>
        <g className="tadka-spits">
          {TADKA_SPITS.map((s, i) => (
            <circle key={i} className="tadka-spit" cx={s.x} cy={s.y} r="0.9" style={css({ "--d": `${Math.round(s.k * 1200)}ms`, "--sx": `${r1((s.x - 120) * 0.45)}px`, "--sy": `${-r1(10 + s.k * 14)}px` })} />
          ))}
        </g>
        <g className="tadka-leaves">
          {TADKA_LEAVES.map((l, i) => (
            <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.r})`}>
              <g className="tadka-leaf" style={css({ "--d": `${i * 80}ms` })}>
                <path className="tadka-blade" d={CURRY} />
                <path className="tadka-rib" d="M0 -1 L0 -22" />
              </g>
            </g>
          ))}
          <g className="tadka-fizz">
            {TADKA_LEAVES.flatMap((l, i) =>
              [0, 1, 2].map((k) => <circle key={`${i}-${k}`} cx={l.x + (k - 1) * 6} cy={l.y - 4 - k * 3} r={1.1 + k * 0.4} style={css({ "--d": `${(i * 3 + k) * 110}ms` })} />),
            )}
          </g>
        </g>
      </svg>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" aria-pressed={oil} onClick={() => add("oil")}>
            Warm the oil
          </button>
          <button type="button" className="bath-btn" aria-pressed={mustard} disabled={!oil} onClick={() => add("mustard")}>
            Mustard seeds
          </button>
          <button type="button" className="bath-btn" aria-pressed={dal} disabled={!mustard} onClick={() => add("dal")}>
            Urad dal
          </button>
          <button type="button" className="bath-btn" aria-pressed={leaves} disabled={!mustard} onClick={() => add("leaves")}>
            Curry leaves
          </button>
          <button type="button" className="bath-btn" onClick={again}>
            Again
          </button>
        </span>
        <span className="meal-status" aria-live="polite">
          {status}
        </span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}

/* ======================================================================= rasam */

const RASAM_LIFT = 62;
const RASAM_PEPPER = scatter(41, 16, 122, 95, 50, 8);
const RASAM_CUMIN = scatter(43, 12, 118, 95, 48, 7.5);
const RASAM_BUBBLES = [
  { x: 70, y: 96 },
  { x: 92, y: 101 },
  { x: 150, y: 101 },
  { x: 170, y: 95 },
  { x: 136, y: 89 },
];

export function RasamPot({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const lifted = !!a.opened["rasam-ladle"];
  const [fresh, mark, unmark] = useFresh(2900);
  const [pull, setPull] = useState<number | null>(null);
  const grab = useRef<{ y: number; k: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);

  const set = (up: boolean) => {
    a.open("rasam-ladle", up);
    a.explore("rasam");
    if (up && !calm()) mark("pour");
    else unmark();
    if (up && a.audio) chime("pour");
  };
  // The mouse and pen can drag the ladle up or down; a tap (or the button) lifts or lowers it.
  const onDown = (e: RPointerEvent<SVGPathElement>) => {
    if (e.pointerType === "touch") return;
    const box = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
    if (!box) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { y: e.clientY, k: 254 / box.height, moved: false };
  };
  const onMove = (e: RPointerEvent<SVGPathElement>) => {
    const g = grab.current;
    if (!g) return;
    const dy = (e.clientY - g.y) * g.k;
    if (Math.abs(dy) > 3) g.moved = true;
    if (g.moved) setPull(lifted ? Math.max(0, Math.min(RASAM_LIFT, dy)) : Math.max(-RASAM_LIFT, Math.min(0, dy)));
  };
  const onUp = () => {
    const g = grab.current;
    grab.current = null;
    const p = pull ?? 0;
    setPull(null);
    if (!g?.moved) return;
    skipClick.current = true;
    if (!lifted && p < -RASAM_LIFT * 0.35) set(true);
    else if (lifted && p > RASAM_LIFT * 0.35) set(false);
  };
  const onClick = () => {
    if (skipClick.current) {
      skipClick.current = false;
      return;
    }
    set(!lifted);
  };

  const y = (lifted ? -RASAM_LIFT : 0) + (pull ?? 0);
  const status = fresh === "pour" ? "Lifted — and it pours back into the pot." : lifted ? "The ladle is up." : "Simmering, the ladle in.";
  return (
    <figure className="home-card meal-rasam" data-lifted={lifted || undefined} data-pouring={fresh === "pour" || undefined} data-drag={pull !== null || undefined}>
      <svg className="meal-art" viewBox="0 -44 240 254" aria-hidden>
        <defs>
          <linearGradient id="rasam-steel" x1="0" x2="1">
            <stop offset="0" stopColor="#5e636b" />
            <stop offset="0.22" stopColor="#c8cdd4" />
            <stop offset="0.42" stopColor="#f8f4ec" />
            <stop offset="0.62" stopColor="#adb3bb" />
            <stop offset="1" stopColor="#4d5259" />
          </linearGradient>
          <radialGradient id="rasam-liquid" cx="0.42" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#d7733a" />
            <stop offset="0.55" stopColor="#b2481e" />
            <stop offset="1" stopColor="#772910" />
          </radialGradient>
          <linearGradient id="rasam-stream" x1="0" x2="1">
            <stop offset="0" stopColor="#8f3414" />
            <stop offset="0.5" stopColor="#d76d3c" />
            <stop offset="1" stopColor="#8f3414" />
          </linearGradient>
          <filter id="rasam-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
          <radialGradient id="rasam-shadow">
            <stop offset="0" stopColor="#2a1608" stopOpacity="0.3" />
            <stop offset="1" stopColor="#2a1608" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="196" rx="80" ry="10" fill="url(#rasam-shadow)" />
        <Steam className="rasam-steam" x={124} y={84} n={3} spread={16} filter="url(#rasam-blur)" />
        {/* The pot: its body, the rolled lip, and the rasam inside. */}
        <path d="M54 92 C50 128 58 168 78 186 C92 196 148 196 162 186 C182 168 190 128 186 92Z" fill="url(#rasam-steel)" />
        <path className="rasam-band" d="M57 124 C92 134 148 134 183 124" />
        <ellipse cx="120" cy="92" rx="66" ry="15" fill="url(#rasam-steel)" />
        <ellipse cx="120" cy="93" rx="60" ry="12" fill="#3c3f44" />
        <ellipse cx="120" cy="95" rx="58" ry="10.5" fill="url(#rasam-liquid)" />
        <g className="rasam-life">
          <ellipse className="rasam-ripple" cx="120" cy="95" rx="40" ry="7" />
          <ellipse className="rasam-ripple rasam-ripple-2" cx="120" cy="95" rx="40" ry="7" />
          <ellipse className="rasam-glint" cx="106" cy="92.5" rx="12" ry="1.8" />
        </g>
        <Seeds dots={RASAM_PEPPER} r={1} />
        <Cumin dots={RASAM_CUMIN} squash={0.6} />
        <CurryLeaf x={146} y={98} r={64} s={0.55} />
        <CurryLeaf x={88} y={92} r={-70} s={0.5} />
        <CurryLeaf x={128} y={100} r={150} s={0.45} />
        {/* Coriander, two sprigs. */}
        {[
          [100, 98, 20],
          [160, 92, -30],
        ].map(([x, yy, r], i) => (
          <g key={i} transform={`translate(${x} ${yy}) rotate(${r}) scale(1 0.6)`}>
            <path d="M0 0 C-4 -2 -5 -6 -2 -7 C-1 -9 2 -9 3 -7 C6 -6 5 -2 0 0Z" fill="#5c9a3a" />
          </g>
        ))}
        {RASAM_BUBBLES.map((b, i) => (
          <circle key={i} className="rasam-bubble" cx={b.x} cy={b.y} r="2.2" style={css({ "--d": `${i * 0.62}s` })} />
        ))}
        <g className="rasam-splash">
          <ellipse cx="80.5" cy="95.5" rx="5" ry="1.4" />
          <ellipse cx="80.5" cy="95.5" rx="5" ry="1.4" style={css({ "--d": "0.35s" })} />
        </g>
        {/* The ladle — dipped, or lifted with the rasam running back off it. */}
        <g className="rasam-ladle" style={pull !== null ? { transform: `translate(0px, ${y}px) rotate(${(y * 4) / RASAM_LIFT}deg)` } : undefined}>
          <path className="rasam-handle" d="M122 92 C150 70 180 46 210 25" />
          <path className="rasam-handle-hi" d="M123.5 90.5 C151 69 180 46 209 25.5" />
          <circle cx="212" cy="23" r="3.4" fill="url(#rasam-steel)" />
          <path className="rasam-under" d="M82 96 C83 113 125 113 126 96Z" fill="url(#rasam-steel)" />
          <ellipse cx="104" cy="96" rx="22" ry="5" fill="url(#rasam-steel)" />
          <ellipse cx="104" cy="96.4" rx="19.5" ry="3.9" fill="#4b4f55" />
          <ellipse className="rasam-ladle-fill" cx="104" cy="96.6" rx="19" ry="3.7" fill="url(#rasam-liquid)" />
          <path className="rasam-grip" d="M90 96 H118 M122 92 C150 70 180 46 210 25" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClick={onClick} />
        </g>
        <path className="rasam-stream" d="M82 37 C81 56 80 74 80.5 93" />
        <path className="rasam-stream-flow" d="M82 37 C81 56 80 74 80.5 93" />
      </svg>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" aria-pressed={lifted} onClick={() => set(!lifted)}>
            {lifted ? "Lower the ladle" : "Lift the ladle"}
          </button>
        </span>
        <span className="meal-status" aria-live="polite">
          {status}
        </span>
        <span className="bath-note">{note}</span>
        {a.explored.includes("rasam") && (
          <a className="hw-ahead" href="#banana-leaf">
            Served on the banana leaf <span aria-hidden>↓</span>
          </a>
        )}
      </figcaption>
    </figure>
  );
}

/* =============================================================== dal khichdi */

const KHICHDI_GRAINS = scatter(51, 120, 120, 97, 60, 9.5);
const KHICHDI_DAL = scatter(53, 44, 120, 97, 58, 9);
const KHICHDI_CUMIN = scatter(57, 12, 120, 96, 52, 8);

export function KhichdiBowl({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const open = !!a.opened["khichdi-lid"];
  const ghee = !!a.opened["khichdi-ghee"];
  const [fresh, mark] = useFresh(2600);
  const lid = (v: boolean) => {
    a.open("khichdi-lid", v);
    a.explore("khichdi");
    if (v) mark("lid");
    if (a.audio) chime("lid");
  };
  const addGhee = () => {
    if (ghee || !open) return;
    a.open("khichdi-ghee");
    a.explore("khichdi");
    mark("ghee");
  };
  const status = !open ? "The lid is on." : ghee ? "A little ghee, melting in." : "Dal khichdi — soft, and steaming.";
  return (
    <figure className="home-card meal-khichdi" data-open={open || undefined} data-ghee={ghee || undefined} data-fresh={fresh ?? undefined}>
      <svg className="meal-art meal-tap" viewBox="0 -44 240 236" aria-hidden onClick={() => lid(!open)}>
        <defs>
          <linearGradient id="khichdi-steel" x1="0" x2="1">
            <stop offset="0" stopColor="#5b6068" />
            <stop offset="0.2" stopColor="#c5cad1" />
            <stop offset="0.4" stopColor="#fbf7ef" />
            <stop offset="0.62" stopColor="#aab0b8" />
            <stop offset="1" stopColor="#4b5057" />
          </linearGradient>
          <radialGradient id="khichdi-base" cx="0.45" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#f6dc8a" />
            <stop offset="0.65" stopColor="#e6bd5a" />
            <stop offset="1" stopColor="#c9963a" />
          </radialGradient>
          <radialGradient id="khichdi-ghee" cx="0.4" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#fff6c8" stopOpacity="0.95" />
            <stop offset="0.6" stopColor="#f2c24a" stopOpacity="0.7" />
            <stop offset="1" stopColor="#e0a52c" stopOpacity="0" />
          </radialGradient>
          <filter id="khichdi-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <radialGradient id="khichdi-shadow">
            <stop offset="0" stopColor="#2a1608" stopOpacity="0.3" />
            <stop offset="1" stopColor="#2a1608" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="180" rx="88" ry="10" fill="url(#khichdi-shadow)" />
        {/* The serving vessel. */}
        <path d="M40 100 C42 142 76 172 120 174 C164 172 198 142 200 100Z" fill="url(#khichdi-steel)" />
        <path className="khichdi-band" d="M47 126 C90 140 150 140 193 126" />
        <ellipse cx="120" cy="100" rx="80" ry="17" fill="url(#khichdi-steel)" />
        <ellipse cx="120" cy="101" rx="73" ry="13.5" fill="#44474c" />
        {/* The khichdi: soft dal through the rice, a few cumin seeds, mounded a little. */}
        <g className="khichdi-food">
          <ellipse cx="120" cy="102" rx="70" ry="12" fill="url(#khichdi-base)" />
          <path d="M58 101 C70 90 100 86 120 86 C142 86 170 90 182 101 C170 110 70 110 58 101Z" fill="url(#khichdi-base)" />
          <Grains dots={KHICHDI_GRAINS} rx={2.2} ry={0.9} squash={0.6} colors={["#fbf3dc", "#f4e6bf", "#f7ecd0", "#f0dfb2"]} />
          {KHICHDI_DAL.map((d, i) => (
            <ellipse key={i} cx={d.x} cy={d.y} rx="1.25" ry="0.8" fill={d.k > 0.5 ? "#e8af38" : "#d99a26"} />
          ))}
          <Cumin dots={KHICHDI_CUMIN} squash={0.55} />
        </g>
        <g className="khichdi-ghee">
          <ellipse cx="118" cy="95" rx="21" ry="4.4" fill="url(#khichdi-ghee)" />
          <ellipse cx="111" cy="94" rx="7" ry="1.1" fill="#fffbe6" opacity="0.75" />
        </g>
        <circle className="khichdi-drop" cx="118" cy="30" r="2.6" />
        <Steam className="khichdi-steam" x={120} y={88} n={4} spread={14} filter="url(#khichdi-blur)" />
        {/* The lid: a steel dome, lifted off and held up. */}
        <g className="khichdi-lid">
          <path d="M36 100 C40 66 84 50 120 50 C156 50 200 66 204 100 A84 17 0 0 1 36 100Z" fill="url(#khichdi-steel)" />
          <path d="M36 100 A84 17 0 0 0 204 100" fill="none" stroke="#3d4147" strokeOpacity="0.45" strokeWidth="1.2" />
          <path d="M52 86 C70 66 96 58 120 57" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M150 60 C170 65 186 74 194 88" fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="2" strokeLinecap="round" />
          <path d="M111 51 C111 41 129 41 129 51Z" fill="url(#khichdi-steel)" />
          <ellipse cx="120" cy="41.5" rx="11" ry="3.4" fill="url(#khichdi-steel)" />
        </g>
      </svg>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" aria-pressed={open} onClick={() => lid(!open)}>
            {open ? "Put the lid back" : "Lift the lid"}
          </button>
          <button type="button" className="bath-btn" aria-pressed={ghee} disabled={!open} onClick={addGhee}>
            A little ghee
          </button>
        </span>
        <span className="meal-status" aria-live="polite">
          {status}
        </span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}

/* ============================================================ dal and jeera rice */

const JEERA_GRAINS = scatter(61, 150, 86, 94, 40, 24);
const JEERA_CUMIN = scatter(63, 22, 86, 93, 36, 21);
const JEERA_SPECKS = scatter(65, 30, 162, 99, 30, 19);
const JEERA_MUSTARD = scatter(67, 9, 166, 96, 18, 10);
const JEERA_TOP_CUMIN = scatter(69, 6, 158, 100, 18, 10);

export function JeeraRiceDal({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const rice = !!a.opened["jeera-rice"];
  const dal = !!a.opened["jeera-dal"];
  const [fresh, mark, unmark] = useFresh(2000);
  const serve = (k: "rice" | "dal") => {
    const id = k === "rice" ? "jeera-rice" : "jeera-dal";
    if (a.opened[id]) return;
    a.open(id);
    a.explore("jeera-rice");
    mark(k);
    if (k === "dal" && a.audio) chime("pour");
  };
  const again = () => {
    a.open("jeera-rice", false);
    a.open("jeera-dal", false);
    unmark();
  };
  const status = rice && dal ? "Dal and jeera rice, side by side." : rice ? "Jeera rice — the cumin toasted through it." : dal ? "Dal, tempered on top." : "An empty plate.";
  return (
    <figure className="home-card meal-jeera" data-rice={rice || undefined} data-dal={dal || undefined} data-fresh={fresh ?? undefined}>
      <svg className="meal-art" viewBox="0 0 240 176" aria-hidden>
        <defs>
          <radialGradient id="jeera-plate" cx="0.42" cy="0.32" r="0.8">
            <stop offset="0" stopColor="#fbfaf7" />
            <stop offset="0.45" stopColor="#c9ced5" />
            <stop offset="0.8" stopColor="#8e949c" />
            <stop offset="1" stopColor="#6a7078" />
          </radialGradient>
          <radialGradient id="jeera-well" cx="0.45" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#eef0f2" />
            <stop offset="0.6" stopColor="#b8bdc4" />
            <stop offset="1" stopColor="#9097a0" />
          </radialGradient>
          <radialGradient id="jeera-rice" cx="0.45" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#fffdf6" />
            <stop offset="0.7" stopColor="#f1e8d2" />
            <stop offset="1" stopColor="#d9ccac" />
          </radialGradient>
          <radialGradient id="jeera-dal" cx="0.42" cy="0.38" r="0.68">
            <stop offset="0" stopColor="#f2c85a" />
            <stop offset="0.65" stopColor="#dfa437" />
            <stop offset="1" stopColor="#bd8222" />
          </radialGradient>
          <linearGradient id="jeera-steel" x1="0" x2="1">
            <stop offset="0" stopColor="#5e636b" />
            <stop offset="0.45" stopColor="#f2f1ec" />
            <stop offset="1" stopColor="#5e636b" />
          </linearGradient>
          <radialGradient id="jeera-shadow">
            <stop offset="0" stopColor="#2a1608" stopOpacity="0.28" />
            <stop offset="1" stopColor="#2a1608" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="160" rx="110" ry="12" fill="url(#jeera-shadow)" />
        {/* A steel plate, its lathe rings catching the light. */}
        <ellipse cx="120" cy="92" rx="112" ry="70" fill="url(#jeera-plate)" />
        <ellipse cx="120" cy="94" rx="96" ry="58" fill="url(#jeera-well)" />
        {[88, 74, 58].map((rx, i) => (
          <ellipse key={rx} cx="120" cy="94" rx={rx} ry={rx * 0.6} fill="none" stroke={i % 2 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.22)"} strokeWidth="0.8" />
        ))}
        <g className="jeera-rice">
          <ellipse cx="86" cy="98" rx="44" ry="28" fill="#2a1608" opacity="0.08" />
          <ellipse cx="86" cy="95" rx="43" ry="27" fill="url(#jeera-rice)" />
          <Grains dots={JEERA_GRAINS} rx={2.5} ry={0.95} squash={0.78} />
          <Cumin dots={JEERA_CUMIN} />
        </g>
        <g className="jeera-dal">
          <path d="M126 97 C126 77 150 71 166 73 C186 75 200 87 198 103 C196 121 176 129 158 127 C138 125 126 115 126 97Z" fill="url(#jeera-dal)" />
          <path d="M126 97 C126 77 150 71 166 73 C186 75 200 87 198 103 C196 121 176 129 158 127 C138 125 126 115 126 97Z" fill="none" stroke="#9a6514" strokeOpacity="0.35" strokeWidth="1.2" />
          {JEERA_SPECKS.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={0.6 + d.k * 0.5} fill={d.k > 0.5 ? "rgba(255,240,180,0.55)" : "rgba(170,110,20,0.4)"} />
          ))}
          <g className="jeera-tadka">
            <Seeds dots={JEERA_MUSTARD} r={1.15} />
            <Cumin dots={JEERA_TOP_CUMIN} />
            <CurryLeaf x={174} y={104} r={-48} s={0.62} />
            <path d="M150 90 C153 87 160 88 161 91 C158 93 152 93 150 90Z" fill="#a8261a" />
            <ellipse cx="156" cy="84" rx="9" ry="1.6" fill="#fff8de" opacity="0.6" />
          </g>
        </g>
        {/* The ladle, only while it pours. */}
        <g className="jeera-ladle">
          <path d="M184 52 C196 40 210 30 226 22" stroke="url(#jeera-steel)" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          <path d="M160 52 C161 66 189 66 190 52Z" fill="url(#jeera-steel)" />
          <ellipse cx="175" cy="52" rx="15" ry="4" fill="url(#jeera-steel)" />
          <ellipse cx="175" cy="52.3" rx="12.5" ry="2.8" fill="url(#jeera-dal)" />
        </g>
        <path className="jeera-stream" d="M161.5 59 C161 68 160.5 78 161 88" />
      </svg>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" aria-pressed={rice} onClick={() => serve("rice")}>
            Jeera rice
          </button>
          <button type="button" className="bath-btn" aria-pressed={dal} onClick={() => serve("dal")}>
            Dal
          </button>
          <button type="button" className="bath-btn" onClick={again}>
            Serve again
          </button>
        </span>
        <span className="meal-status" aria-live="polite">
          {status}
        </span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}

/* ============================================================ a banana-leaf meal */

/* The dishes, laid out the way a leaf is served: the narrow tip to the left with the banana, pickle beside it,
   the poriyal, kootu, curd and payasam along the far side; appalam and vadai at the near left; the rice in the
   middle with paruppu and ghee, the sambar poured beside; the rasam in its own cup. */
const DISHES = [
  { id: "rice", label: "Rice" },
  { id: "paruppu", label: "Paruppu and ghee" },
  { id: "sambar", label: "Sambar" },
  { id: "rasam", label: "Rasam" },
  { id: "poriyal", label: "Poriyal" },
  { id: "kootu", label: "Kootu" },
  { id: "appalam", label: "Appalam" },
  { id: "vadai", label: "Vadai" },
  { id: "pickle", label: "Pickle" },
  { id: "curd", label: "Curd" },
  { id: "payasam", label: "Payasam" },
  { id: "banana", label: "Banana" },
] as const;
type Dish = (typeof DISHES)[number]["id"];

/* The leaf: its narrow tip to the left, the midrib along the top, torn a little along the veins at the bottom. */
const LEAF =
  "M16 56 C80 40 210 26 348 20 L350 198 L291 198 L289.5 193 L288 198 L213 197 L211.5 192 L210 197 L128 195 L126.5 190 L125 195 C84 193 44 186 20 176 C6 150 4 84 16 56Z";
const leafMid = (x: number) => (x < 100 ? 61 - (x - 16) * (14 / 84) : x < 200 ? 47 - (x - 100) * 0.1 : 37 - (x - 200) * (10 / 148));
const leafEdge = (x: number) => (x < 125 ? 176 + (x - 20) * (19 / 105) : 195 + (x - 125) * (3 / 225));
const LEAF_VEINS = Array.from({ length: 82 }, (_, i) => {
  const x = 18 + i * 4;
  const t = leafMid(x) + 2.5;
  const b = leafEdge(x + 10) + 2;
  return `M${x} ${r1(t)} C${x + 2} ${r1(t + (b - t) * 0.35)} ${x + 6} ${r1(t + (b - t) * 0.7)} ${x + 10} ${r1(b)}`;
});
/** A closed, gently wandering outline round the origin — nothing on a leaf is a true circle. */
function wavy(seed: number, r: number, wobble: number, n = 36) {
  const rnd = seq(seed);
  const k = Array.from({ length: 4 }, () => ({ a: rnd() * wobble, f: 2 + Math.floor(rnd() * 5), p: rnd() * 6.28 }));
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const rr = r + k.reduce((acc, w) => acc + w.a * Math.sin(w.f * t + w.p), 0);
    return [r1(Math.cos(t) * rr), r1(Math.sin(t) * rr)];
  });
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    d += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`;
  }
  return d + "Z";
}
const LEAF_RICE = scatter(71, 300, 0, -2, 47, 20);
const LEAF_PORIYAL = scatter(75, 54, 0, -0.5, 16, 7.6);
const LEAF_COCONUT = scatter(77, 34, 0, -0.5, 16, 7.4);
const LEAF_MUSTARD = scatter(78, 12, 0, -0.5, 15, 7);
const LEAF_KOOTU = scatter(79, 30, 0, 0, 14, 7);
const LEAF_RASAM = scatter(81, 9, 0, 0.5, 10, 2.2);
const LEAF_VADAI = scatter(85, 46, 0, 0, 14, 12.4);
const AP_EDGE = wavy(87, 27, 2.2, 44);
/** The appalam's blisters: small domes, larger toward its rim where the oil reached first. */
const AP_BLISTERS = scatter(89, 70, 0, 0, 24, 24)
  .filter((d) => d.x * d.x + d.y * d.y < 560)
  .map((d) => ({ x: d.x, y: d.y, r: r1(1 + d.k * (Math.hypot(d.x, d.y) > 14 ? 2.6 : 1.7)) }));
const AP_GOLD = scatter(91, 6, 0, 0, 20, 20).map((d) => ({ ...d, rx: r1(4 + d.k * 6), ry: r1(2.5 + d.k * 3) }));
const VADAI_EDGE = wavy(93, 15.5, 1, 30);
const VADAI_HOLE = wavy(95, 3.8, 0.4, 14);

export function BananaLeafMeal({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  // What was cooked in the kitchen comes to the leaf by itself — the sambar once stirred, the rasam once ladled —
  // unless it has been served or taken off by hand since; the leaf's own buttons always have the last word.
  const cooked = (d: Dish) => (d === "sambar" && !!a.opened["sambar-stirred"]) || (d === "rasam" && a.explored.includes("rasam"));
  const fromKitchen = (d: Dish) => a.opened[`leaf-${d}`] === undefined && cooked(d);
  const on = (d: Dish) => a.opened[`leaf-${d}`] ?? cooked(d);
  const [fresh, mark, unmark] = useFresh(1600);
  const [said, setSaid] = useState<string | null>(null);
  const served = DISHES.filter((d) => on(d.id)).length;
  const kitchenNames = DISHES.filter((d) => fromKitchen(d.id)).map((d) => d.label);
  const toggle = (d: Dish, label: string) => {
    const v = !on(d);
    a.open(`leaf-${d}`, v);
    a.explore("banana-leaf");
    setSaid(v ? `${label} served.` : `${label} taken off.`);
  };
  const all = () => {
    DISHES.forEach((d) => a.open(`leaf-${d.id}`));
    a.explore("banana-leaf");
    mark("all");
    setSaid("Everything served.");
  };
  const clear = () => {
    DISHES.forEach((d) => a.open(`leaf-${d.id}`, false));
    unmark();
    setSaid(null);
  };
  const dish = (d: Dish, i: number, x: number, y: number, art: ReactNode, s = 1.3, rot = 0) => (
    <g key={d} className="leaf-dish" data-dish={d} data-on={on(d) || undefined} data-from={(fromKitchen(d) && "kitchen") || undefined} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g className="leaf-dish-in" style={css({ "--i": i })}>
        {art}
        {fromKitchen(d) && (
          <g className="leaf-steam" aria-hidden>
            <path d="M-5 -10 C-9 -16 -1 -20 -5 -27" />
            <path d="M4 -11 C0 -18 8 -22 4 -30" />
          </g>
        )}
      </g>
    </g>
  );
  /** A steel katori: its rim, its inside, and what is in it. */
  const cup = (inside: ReactNode, r = 15) => (
    <>
      <ellipse cy={r * 0.62} rx={r * 1.08} ry={r * 0.32} fill="#122a0f" opacity="0.28" filter="url(#leaf-blur)" />
      <path d={`M${-r} 0 C${-r * 0.93} ${r * 0.8} ${-r * 0.53} ${r * 1.07} 0 ${r * 1.07} C${r * 0.53} ${r * 1.07} ${r * 0.93} ${r * 0.8} ${r} 0Z`} fill="url(#leaf-steel)" />
      <ellipse rx={r} ry={r * 0.27} fill="url(#leaf-steel-rim)" />
      {inside}
    </>
  );
  return (
    <figure id="banana-leaf" className="home-card meal-leaf" data-fresh={fresh ?? undefined} data-served={served}>
      <svg className="meal-art" viewBox="0 0 360 214" role="img" aria-label={`A banana leaf${served ? `, ${served} of ${DISHES.length} dishes served` : ", fresh and empty"}`}>
        <defs>
          <linearGradient id="leaf-green" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#62ad4b" />
            <stop offset="0.45" stopColor="#3b8935" />
            <stop offset="1" stopColor="#246628" />
          </linearGradient>
          <linearGradient id="leaf-gloss" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0.12" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.4" stopColor="#fff" stopOpacity="0.2" />
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          {/* The leaf's grain: fine streaks along its veins, a little darker and lighter. */}
          <filter id="leaf-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.32 0.018" numOctaves="2" seed="4" />
            <feColorMatrix values="0 0 0 0 0.06  0 0 0 0 0.22  0 0 0 0 0.04  0 0 0 1.1 -0.38" />
          </filter>
          <filter id="leaf-blur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
          <clipPath id="leaf-clip">
            <path d={LEAF} />
          </clipPath>
          <radialGradient id="leaf-rice" cx="0.42" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#fffef9" />
            <stop offset="0.65" stopColor="#f2ead6" />
            <stop offset="1" stopColor="#d2c4a2" />
          </radialGradient>
          <radialGradient id="leaf-dal" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#f7d25a" />
            <stop offset="0.7" stopColor="#e4ae2e" />
            <stop offset="1" stopColor="#bf861a" />
          </radialGradient>
          <radialGradient id="leaf-ghee" cx="0.5" cy="0.45" r="0.6">
            <stop offset="0" stopColor="#fff2b0" stopOpacity="0.95" />
            <stop offset="0.6" stopColor="#ffd45c" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffcf4a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="leaf-sambar" cx="0.42" cy="0.38" r="0.7">
            <stop offset="0" stopColor="#e0913c" />
            <stop offset="0.65" stopColor="#bd5f1d" />
            <stop offset="1" stopColor="#8b3d12" />
          </radialGradient>
          <radialGradient id="leaf-appalam" cx="0.42" cy="0.36" r="0.72">
            <stop offset="0" stopColor="#fffbef" />
            <stop offset="0.6" stopColor="#f7ead0" />
            <stop offset="1" stopColor="#e9d3a6" />
          </radialGradient>
          <radialGradient id="leaf-blister" cx="0.36" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#fffef8" />
            <stop offset="0.7" stopColor="#f5e6c4" />
            <stop offset="1" stopColor="#d9bd86" />
          </radialGradient>
          <radialGradient id="leaf-vadai" cx="0.42" cy="0.36" r="0.7">
            <stop offset="0" stopColor="#e6a24c" />
            <stop offset="0.55" stopColor="#c47a2c" />
            <stop offset="1" stopColor="#8a4614" />
          </radialGradient>
          <linearGradient id="leaf-banana" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fbe27a" />
            <stop offset="0.5" stopColor="#efc232" />
            <stop offset="1" stopColor="#c58e17" />
          </linearGradient>
          <linearGradient id="leaf-steel" x1="0" x2="1">
            <stop offset="0" stopColor="#5e636b" />
            <stop offset="0.3" stopColor="#d3d7dc" />
            <stop offset="0.5" stopColor="#fbf8f1" />
            <stop offset="0.75" stopColor="#a9afb7" />
            <stop offset="1" stopColor="#555a61" />
          </linearGradient>
          <linearGradient id="leaf-steel-rim" x1="0" x2="1">
            <stop offset="0" stopColor="#8b9098" />
            <stop offset="0.45" stopColor="#ffffff" />
            <stop offset="1" stopColor="#7b8088" />
          </linearGradient>
          <radialGradient id="leaf-shadow">
            <stop offset="0" stopColor="#1d2a12" stopOpacity="0.3" />
            <stop offset="1" stopColor="#1d2a12" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="182" cy="204" rx="176" ry="10" fill="url(#leaf-shadow)" />
        <path d={LEAF} fill="url(#leaf-green)" />
        <g clipPath="url(#leaf-clip)">
          <rect x="0" y="0" width="360" height="214" filter="url(#leaf-grain)" opacity="0.55" />
          {LEAF_VEINS.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={i % 3 === 1 ? "rgba(225,255,200,0.14)" : "rgba(16,58,18,0.24)"} strokeWidth={i % 3 === 1 ? 0.7 : 0.45} />
          ))}
          <path d={LEAF} fill="url(#leaf-gloss)" />
          {/* The midrib, pale along the top. */}
          <path d="M10 63 C80 47 210 33 352 27" fill="none" stroke="#cfdd8f" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M10 61.6 C80 45.6 210 31.6 352 25.6" fill="none" stroke="#f0f6c8" strokeOpacity="0.6" strokeWidth="1.2" />
        </g>
        {/* Tears, along the veins. */}
        {[
          [126.5, 190, 121, 173],
          [211.5, 192, 206, 177],
          [289.5, 193, 285, 180],
        ].map(([x1, y1, x2, y2], i) => (
          <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} stroke="#1d4f1f" strokeOpacity="0.55" strokeWidth="1" />
        ))}
        <path d={LEAF} fill="none" stroke="#1f5a22" strokeOpacity="0.5" strokeWidth="1" />

        {dish(
          "banana",
          11,
          42,
          120,
          <>
            <path d="M-25 4 C-15 12 10 12 25 1 C21 9 3 16 -12 14 C-20 12 -25 8 -25 4Z" fill="#122a0f" opacity="0.3" filter="url(#leaf-blur)" />
            <path d="M-26 1 C-17 9 9 10 25 -2 C27 -3.6 26.4 -6.4 24 -6.6 C10 2 -12 2.4 -24 -3.6 C-26.4 -3 -27.2 -0.6 -26 1Z" fill="url(#leaf-banana)" />
            <path d="M-23 -1.2 C-12 4.6 8 4.6 23 -4.4" fill="none" stroke="#c98f16" strokeOpacity="0.55" strokeWidth="0.6" />
            <path d="M-22 -2.4 C-10 0.8 8 0.6 22 -5.4" fill="none" stroke="#fff6c4" strokeOpacity="0.7" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M-27 -0.5 C-27.8 -1.6 -26.6 -3.4 -25 -3.4 L-24 0.6Z" fill="#3e2a12" />
            <path d="M24 -6.4 L30.5 -10.2 L32 -7.8 L25.6 -3.6Z" fill="#7d6a2c" />
            <path d="M30.5 -10.2 L32 -7.8" stroke="#3e3214" strokeWidth="1.2" />
            {[
              [-12, 3.4],
              [-4, 5.2],
              [6, 3.6],
              [14, 0.8],
              [0, 6.2],
            ].map(([x, y], k) => (
              <circle key={k} cx={x} cy={y} r={0.45 + (k % 2) * 0.3} fill="#8a5a17" opacity="0.55" />
            ))}
          </>,
          1.18,
          -66,
        )}
        {dish(
          "pickle",
          8,
          78,
          84,
          <>
            <ellipse cy="2" rx="14" ry="7.5" fill="#d9532a" opacity="0.32" filter="url(#leaf-blur)" />
            <path d="M-10 2 C-11 -6.6 -2 -10.6 4.6 -8.6 C11.8 -6.4 12.8 2 7.6 6.4 C2.4 9.6 -8.8 8.6 -10 2Z" fill="#b13a17" />
            <path d="M-7.4 1 l4.4 -3.2 l3.2 2.2 l-2.2 4.2Z M-1.2 -5.4 l5.4 -1 l1.1 4.3 l-4.3 1.1Z M2.2 1 l5.4 0 l-1.1 4.3 l-4.3 0Z M-5.4 4.2 l3.2 -1 l1.1 2.2 l-3.2 1Z" fill="#e3884a" />
            <path d="M-6 -1 l2 -1.4 M0 -3.6 l2.4 -0.4 M3.6 2.4 l2.4 0" stroke="#ffc58a" strokeOpacity="0.7" strokeWidth="0.5" />
            <ellipse cx="-2" cy="-5.4" rx="5" ry="1.2" fill="#ffd1a8" opacity="0.45" />
            <circle cx="5.8" cy="-3.2" r="0.7" fill="#4a1308" />
            <circle cx="-3.8" cy="-1.6" r="0.55" fill="#4a1308" />
            <circle cx="1" cy="5.6" r="0.5" fill="#4a1308" />
          </>,
        )}
        {dish(
          "poriyal",
          4,
          124,
          82,
          <>
            <ellipse cy="2" rx="18" ry="8.8" fill="#163a12" opacity="0.3" filter="url(#leaf-blur)" />
            <ellipse cy="0.5" rx="17.4" ry="8.6" fill="#7aa246" />
            {LEAF_PORIYAL.map((d, i) => (
              <g key={i} transform={`translate(${d.x} ${d.y}) rotate(${d.a})`}>
                <rect x="-2.7" y="-1.15" width="5.4" height="2.3" rx="1.15" fill={d.k > 0.88 ? "#e0782c" : d.k > 0.45 ? "#67a43c" : "#4a8a2c"} />
                <path d="M-2 -0.6 H2" stroke="#c8ec9a" strokeOpacity="0.5" strokeWidth="0.4" />
              </g>
            ))}
            {LEAF_COCONUT.map((d, i) => (
              <path key={i} d={`M${d.x} ${d.y} l1.5 -0.8 l0.8 1.2 l-1.6 0.7Z`} fill="#fffaf0" />
            ))}
            <Seeds dots={LEAF_MUSTARD} r={0.55} />
          </>,
        )}
        {dish(
          "kootu",
          5,
          180,
          74,
          <>
            <ellipse cy="3" rx="19" ry="9" fill="#163a12" opacity="0.3" filter="url(#leaf-blur)" />
            <path d="M-17.6 2 C-17.6 -8.4 -6.2 -12.4 3 -11.4 C14.4 -10.4 19.6 -3 17.6 5.2 C15.6 11.4 2 13.4 -6.2 11.4 C-13.4 9.4 -17.6 7.2 -17.6 2Z" fill="#cdbd66" />
            <path d="M-17.6 2 C-17.6 -8.4 -6.2 -12.4 3 -11.4 C14.4 -10.4 19.6 -3 17.6 5.2 C15.6 11.4 2 13.4 -6.2 11.4 C-13.4 9.4 -17.6 7.2 -17.6 2Z" fill="none" stroke="#8d8a3a" strokeOpacity="0.4" />
            {LEAF_KOOTU.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={0.8 + d.k * 1} fill={d.k > 0.62 ? "#8db158" : d.k > 0.3 ? "#e8d68c" : "#b49a4a"} />
            ))}
            <ellipse cx="-4" cy="-6" rx="6.4" ry="1.5" fill="#fffbe0" opacity="0.5" />
            <CurryLeaf x={12} y={-2} r={118} s={0.3} />
          </>,
        )}
        {dish(
          "curd",
          9,
          240,
          64,
          cup(
            <>
              <ellipse cy="0.5" rx="12.8" ry="3" fill="#fbfaf4" />
              <ellipse cx="-3" cy="-0.2" rx="6" ry="1.2" fill="#ffffff" />
              <path d="M2 0.8 c2 -0.6 4 0.4 6 -0.2" stroke="#e6e2d6" strokeWidth="0.5" fill="none" />
            </>,
          ),
          1.25,
        )}
        {dish(
          "payasam",
          10,
          298,
          60,
          cup(
            <>
              <ellipse cy="0.6" rx="13" ry="3" fill="#ead09a" />
              <path d="M-10 1 c3 -1 6 1 9 0 M-2 2.2 c3 -1 6 1 9 -0.5 M-8 -0.6 c2 -1 5 0 7 -1 M2 -1 c2 0.8 5 -0.4 7 0.6" stroke="#fbf1dc" strokeOpacity="0.85" strokeWidth="0.6" fill="none" strokeLinecap="round" />
              <ellipse rx="1.9" ry="0.85" fill="#f6e3b8" stroke="#d2ad6f" strokeWidth="0.3" transform="translate(-5.5 0.6) rotate(-24)" />
              <ellipse rx="1.7" ry="0.8" fill="#f6e3b8" stroke="#d2ad6f" strokeWidth="0.3" transform="translate(6.5 1.4) rotate(38)" />
              <ellipse rx="1.5" ry="0.75" fill="#f6e3b8" stroke="#d2ad6f" strokeWidth="0.3" transform="translate(1 -1.2) rotate(8)" />
              <ellipse cx="9.5" cy="-0.6" rx="0.75" ry="0.55" fill="#5a2a1c" />
              <ellipse cx="-9" cy="0.4" rx="0.7" ry="0.5" fill="#5a2a1c" />
            </>,
          ),
          1.25,
        )}
        {dish(
          "appalam",
          6,
          84,
          152,
          <>
            <path d={AP_EDGE} fill="#122a0f" opacity="0.32" transform="translate(1.5 2.6)" filter="url(#leaf-blur)" />
            <path d={AP_EDGE} fill="url(#leaf-appalam)" stroke="#dcc08a" strokeWidth="0.5" />
            {AP_GOLD.map((g, k) => (
              <ellipse key={k} cx={g.x} cy={g.y} rx={g.rx} ry={g.ry} transform={`rotate(${g.a} ${g.x} ${g.y})`} fill="#ddaa58" opacity="0.3" filter="url(#leaf-blur)" />
            ))}
            {AP_BLISTERS.map((b, k) => (
              <g key={k}>
                <circle cx={r1(b.x + b.r * 0.25)} cy={r1(b.y + b.r * 0.38)} r={b.r} fill="#c9a96e" opacity="0.5" />
                <circle cx={b.x} cy={b.y} r={b.r} fill="url(#leaf-blister)" />
              </g>
            ))}
          </>,
          1.24,
        )}
        {dish(
          "vadai",
          7,
          134,
          142,
          <>
            <ellipse cx="1.4" cy="3" rx="16.4" ry="15" fill="#122a0f" opacity="0.34" filter="url(#leaf-blur)" />
            <path d={`${VADAI_EDGE} ${VADAI_HOLE}`} fill="url(#leaf-vadai)" fillRule="evenodd" />
            {LEAF_VADAI.filter((d) => Math.hypot(d.x, d.y) > 5).map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={0.35 + d.k * 0.75} fill={d.k > 0.7 ? "#f2b768" : d.k > 0.25 ? "#7b3c10" : "#2a1408"} opacity={d.k > 0.25 ? 0.55 : 0.8} />
            ))}
            <path d="M-11 -6 C-8 -11 -1 -13.4 5 -12" fill="none" stroke="#ffd79a" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" />
            <path d={VADAI_HOLE} fill="none" stroke="#5a2a0a" strokeOpacity="0.6" strokeWidth="0.8" />
            <CurryLeaf x={-6} y={8} r={-40} s={0.18} />
          </>,
          1.28,
        )}
        {dish(
          "rice",
          0,
          214,
          150,
          <>
            <ellipse cy="5" rx="54" ry="25" fill="#10300f" opacity="0.3" filter="url(#leaf-blur)" />
            <ellipse rx="51" ry="23.5" fill="url(#leaf-rice)" />
            <Grains dots={LEAF_RICE} rx={2.5} ry={0.95} squash={0.72} />
            <ellipse cx="-14" cy="-9" rx="22" ry="5.5" fill="#ffffff" opacity="0.35" filter="url(#leaf-blur)" />
          </>,
          1.3,
        )}
        {dish(
          "paruppu",
          1,
          190,
          140,
          <>
            <path d="M-15 2 C-16 -6.6 -7.4 -11 1 -10 C10.6 -9 16 -3.4 15 3 C14 8.6 4.6 11 -3 10 C-10.6 9 -15 7.4 -15 2Z" fill="url(#leaf-dal)" />
            <path d="M-15 2 C-16 -6.6 -7.4 -11 1 -10 C10.6 -9 16 -3.4 15 3 C14 8.6 4.6 11 -3 10 C-10.6 9 -15 7.4 -15 2Z" fill="none" stroke="#b9821a" strokeOpacity="0.45" strokeWidth="0.6" />
            <ellipse cx="-1" cy="-2" rx="10" ry="4.6" fill="url(#leaf-ghee)" />
            <ellipse cx="-5" cy="-5.4" rx="4.4" ry="1.1" fill="#fffbe4" opacity="0.9" />
            <circle cx="5" cy="-1" r="0.9" fill="#fff6c8" opacity="0.8" />
          </>,
          1.15,
        )}
        {dish(
          "sambar",
          2,
          240,
          152,
          <>
            <path d="M-24 1 C-24 -8 -10 -13 2 -12 C16 -11 25 -5 24 3 C23 10 10 14 -2 13 C-14 12 -24 9 -24 1Z" fill="url(#leaf-sambar)" />
            <circle cx="-13" cy="-1" r="2.4" fill="none" stroke="#6f8f3a" strokeWidth="1.3" />
            <rect x="-3.5" y="-1.4" width="9" height="2.8" rx="1.3" fill="#6f8f3a" transform="translate(9 6) rotate(-28)" />
            <path d="M-2 -8 l4.5 -1 l2 3.5 l-3.5 2 l-3.5 -1.5Z" fill="#c3311f" opacity="0.9" />
            <ellipse cx="-5" cy="6.5" rx="2.4" ry="1.4" fill="#d8a4a0" />
            <ellipse cx="4" cy="-3" rx="2" ry="1.2" fill="#d8a4a0" />
            <CurryLeaf x={17} y={-3} r={105} s={0.36} />
            <ellipse cx="-8" cy="-7" rx="7" ry="1.3" fill="#ffd9a0" opacity="0.45" />
          </>,
          1.12,
        )}
        {dish(
          "rasam",
          3,
          310,
          150,
          cup(
            <>
              <ellipse cy="0.5" rx="12.4" ry="2.9" fill="#b04620" />
              <ellipse cx="-3" cy="-0.2" rx="5" ry="0.9" fill="#ffb07a" opacity="0.4" />
              {LEAF_RASAM.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y} r="0.55" fill="#2a1912" />
              ))}
              <CurryLeaf x={4} y={1.5} r={70} s={0.32} />
            </>,
            14.5,
          ),
          1.3,
        )}
      </svg>
      <figcaption className="tray-cap meal-leaf-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          {DISHES.map((d) => (
            <button key={d.id} type="button" className="bath-btn" aria-pressed={on(d.id)} onClick={() => toggle(d.id, d.label)}>
              {d.label}
            </button>
          ))}
        </span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" onClick={all}>
            Serve everything
          </button>
          <button type="button" className="bath-btn" onClick={clear}>
            Clear the leaf
          </button>
        </span>
        <span className="meal-status" aria-live="polite">
          {said ??
            (served === DISHES.length
              ? "A full leaf."
              : kitchenNames.length
                ? `${kitchenNames.join(" and ")}, from the kitchen — ${served} of ${DISHES.length} served.`
                : served
                  ? `${served} of ${DISHES.length} served.`
                  : "A fresh leaf.")}
        </span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}

/* =============================================================== filter coffee */

type CoffeePhase = "idle" | "lift" | "pour" | "settle";
const FROTH = scatter(83, 14, 0, 0, 15, 2.4);

export function FilterCoffee({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const later = useLater();
  const [fresh, mark] = useFresh(3200);
  const served = !!a.opened["coffee-poured"];
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<CoffeePhase>("idle");
  const grab = useRef<{ y: number; k: number } | null>(null);
  const dragged = useRef(false);

  // Three pours, the coffee starting in the davara: into the tumbler, back into the davara, into the tumbler.
  const p = served ? 3 : count;
  const from = p % 2 === 0 ? "davara" : "tumbler";
  const busy = phase !== "idle";
  const flowing = phase === "pour" || phase === "settle";
  const where = flowing ? (from === "davara" ? "tumbler" : "davara") : from;
  const froth = flowing ? p + 1 : p;

  const pour = () => {
    if (busy || p >= 3) return;
    a.explore("filter-coffee");
    const done = () => {
      const n = p + 1;
      setCount(n);
      setPhase("idle");
      if (n >= 3) {
        a.open("coffee-poured");
        mark("served");
      }
    };
    if (calm()) return done();
    setPhase("lift");
    later(() => {
      setPhase("pour");
      if (a.audio) chime("pour");
    }, 600);
    later(() => setPhase("settle"), 1900);
    later(done, 2500);
  };
  const again = () => {
    if (busy) return;
    setCount(0);
    a.open("coffee-poured", false);
  };

  // A tap on the vessel that holds the coffee pours it; with a mouse or pen, lifting it (dragging up) does too.
  const onDown = (e: RPointerEvent<SVGSVGElement>) => {
    dragged.current = false;
    if (e.pointerType === "touch" || !(e.target as Element).closest(".coffee-src")) return;
    grab.current = { y: e.clientY, k: 240 / e.currentTarget.getBoundingClientRect().height };
  };
  const onMove = (e: RPointerEvent<SVGSVGElement>) => {
    const g = grab.current;
    if (!g || e.buttons === 0) return;
    if ((e.clientY - g.y) * g.k < -18) {
      grab.current = null;
      dragged.current = true;
      pour();
    }
  };
  const onClick = (e: RMouseEvent<SVGSVGElement>) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if ((e.target as Element).closest(".coffee-src")) pour();
  };

  const status = served
    ? "Frothy, in its davara, and settling."
    : busy
      ? from === "davara"
        ? "Into the tumbler…"
        : "Back into the davara…"
      : p === 0
        ? "Coffee in the davara, ready to pour."
        : p === 1
          ? "Once — and the froth begins."
          : "Twice. Once more.";
  const src = (v: "davara" | "tumbler") => (!served && !busy && from === v ? "coffee-src" : "");
  return (
    <figure
      className="home-card meal-coffee"
      data-lift={phase === "lift" || phase === "pour" ? from : undefined}
      data-stream={phase === "pour" ? (from === "davara" ? "dt" : "td") : undefined}
      data-coffee={where}
      data-served={(served && !busy) || undefined}
      data-fresh={fresh ?? undefined}
      style={css({ "--froth": froth })}
    >
      <svg className="meal-art" viewBox="0 0 240 240" aria-hidden onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => (grab.current = null)} onClick={onClick}>
        <defs>
          <linearGradient id="coffee-steel" x1="0" x2="1">
            <stop offset="0" stopColor="#575c63" />
            <stop offset="0.18" stopColor="#b9bec5" />
            <stop offset="0.36" stopColor="#fff8ec" />
            <stop offset="0.5" stopColor="#d8dce1" />
            <stop offset="0.74" stopColor="#8d939b" />
            <stop offset="0.9" stopColor="#e9d7bf" />
            <stop offset="1" stopColor="#4f545b" />
          </linearGradient>
          <radialGradient id="coffee-liquid" cx="0.42" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#a8724a" />
            <stop offset="0.6" stopColor="#7b4a2a" />
            <stop offset="1" stopColor="#4f2c16" />
          </radialGradient>
          <radialGradient id="coffee-froth" cx="0.45" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#f3e2c6" />
            <stop offset="0.7" stopColor="#d9b88f" />
            <stop offset="1" stopColor="#b58c60" />
          </radialGradient>
          <linearGradient id="coffee-stream" x1="0" x2="1">
            <stop offset="0" stopColor="#5a321a" />
            <stop offset="0.5" stopColor="#b98458" />
            <stop offset="1" stopColor="#5a321a" />
          </linearGradient>
          <linearGradient id="coffee-glint" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff4dc" stopOpacity="0.85" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="coffee-tclip">
            <path d="M156 124 L160 208 C160 213 192 213 192 208 L196 124Z" />
          </clipPath>
          <filter id="coffee-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
          <radialGradient id="coffee-shadow">
            <stop offset="0" stopColor="#2a1608" stopOpacity="0.3" />
            <stop offset="1" stopColor="#2a1608" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse className="coffee-dshadow" cx="86" cy="224" rx="60" ry="7" fill="url(#coffee-shadow)" />
        <ellipse className="coffee-tshadow" cx="176" cy="216" rx="26" ry="5" fill="url(#coffee-shadow)" />

        {/* The davara, behind: its lip, the inside, and coffee when it holds it. */}
        <g className={`coffee-davara ${src("davara")}`}>
          <ellipse cx="86" cy="178" rx="50" ry="11" fill="url(#coffee-steel)" />
          <ellipse cx="86" cy="178.6" rx="46" ry="8.8" fill="#43464b" />
          <g className="coffee-d-liquid">
            <ellipse cx="86" cy="180" rx="44" ry="7.6" fill="url(#coffee-liquid)" />
            <ellipse className="coffee-froth" cx="86" cy="179.8" rx="41" ry="6.6" fill="url(#coffee-froth)" />
            <g className="coffee-bubbles" transform="translate(86 179.6) scale(2.4 1.8)">
              {FROTH.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y} r={0.35 + d.k * 0.4} fill="#fbf1de" />
              ))}
            </g>
          </g>
        </g>

        {/* The tumbler. */}
        <g className={`coffee-tumbler ${src("tumbler")}`}>
          <path d="M156 124 L160 208 C160 213 192 213 192 208 L196 124Z" fill="url(#coffee-steel)" />
          <path d="M157.4 152 C166 155 186 155 194.6 152" fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="1.4" />
          <path d="M157.6 154.2 C166 157 186 157 194.4 154.2" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.8" />
          <g clipPath="url(#coffee-tclip)">
            <rect className="coffee-glint" x="150" y="118" width="12" height="100" fill="url(#coffee-glint)" />
          </g>
          <ellipse cx="176" cy="209" rx="16" ry="3" fill="#000" opacity="0.16" />
          <ellipse cx="176" cy="124" rx="20" ry="4.6" fill="url(#coffee-steel)" />
          <ellipse cx="176" cy="124.4" rx="18" ry="3.7" fill="#43464b" />
          <g className="coffee-t-liquid">
            <ellipse cx="176" cy="125.3" rx="17.4" ry="3.2" fill="url(#coffee-liquid)" />
            <ellipse className="coffee-froth" cx="176" cy="125.1" rx="16.4" ry="2.8" fill="url(#coffee-froth)" />
            <g className="coffee-bubbles" transform="translate(176 125) scale(1 1.1)">
              {FROTH.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y * 0.9} r={0.3 + d.k * 0.35} fill="#fbf1de" />
              ))}
            </g>
          </g>
          <Steam className="coffee-steam" x={176} y={116} n={2} spread={9} filter="url(#coffee-blur)" />
        </g>

        {/* The davara's near wall, in front — so a tumbler can stand inside it. */}
        <g className={`coffee-davara ${src("davara")}`}>
          <path d="M36 178 A50 11 0 0 0 136 178 C134 200 122 214 108 218 L64 218 C50 214 38 200 36 178Z" fill="url(#coffee-steel)" />
          <path d="M36 178 A50 11 0 0 0 136 178" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.4" />
          <path d="M44 198 C60 206 112 206 128 198" fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="1.2" />
          <ellipse cx="86" cy="218" rx="22" ry="3.4" fill="#000" opacity="0.14" />
        </g>

        <path className="coffee-stream coffee-stream-dt" d="M166 70 C169 84 172 100 173 122" />
        <path className="coffee-flow coffee-stream-dt" d="M166 70 C169 84 172 100 173 122" />
        <path className="coffee-stream coffee-stream-td" d="M100 104 C96 126 92 150 90 176" />
        <path className="coffee-flow coffee-stream-td" d="M100 104 C96 126 92 150 90 176" />
      </svg>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" onClick={pour} disabled={served}>
            Pour
          </button>
          <button type="button" className="bath-btn" onClick={again} disabled={!served && p === 0}>
            Make another
          </button>
        </span>
        <span className="meal-status" aria-live="polite">
          {status}
        </span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}

/* ==================================================================== omapodi */

/** An Archimedean spiral, flattened into the plane of the oil — the coil the press lays down. */
function coil(cx: number, cy: number, r0: number, r1: number, turns: number, squash: number) {
  const n = 220;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * turns * Math.PI * 2;
    const r = r0 + ((r1 - r0) * i) / n;
    d += `${i ? "L" : "M"}${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t) * squash).toFixed(1)}`;
  }
  return d;
}
const OMA_COIL = [-1.7, 0, 1.7].map((o) => coil(94 + o, 186 + o * 0.3, 5, 52, 4.25, 0.28));
const OMA_BUBBLES = Array.from({ length: 18 }, (_, i) => {
  const t = (i / 18) * 4.25 * Math.PI * 2 + 0.7;
  const r = 5 + (47 * i) / 18 + 3;
  return { x: r1(94 + r * Math.cos(t)), y: r1(186 + r * Math.sin(t) * 0.28), d: (i * 0.23) % 1.1 };
});
const OMA_HOLES = Array.from({ length: 7 }, (_, i) => 86 + i * 2.7);

export function OmapodiPress({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const pressed = !!a.opened["omapodi-pressed"];
  const out = !!a.opened["omapodi-out"];
  const [fresh, mark, unmark] = useFresh(7600);
  const grab = useRef<{ y: number; k: number } | null>(null);
  const dragged = useRef(false);

  const press = () => {
    if (pressed) return;
    a.open("omapodi-pressed");
    a.explore("omapodi");
    if (!calm()) mark("press");
    if (a.audio) chime("sizzle");
  };
  const lift = () => {
    if (!pressed || out) return;
    a.open("omapodi-out");
    a.explore("omapodi");
    if (!calm()) mark("out");
  };
  const again = () => {
    a.open("omapodi-pressed", false);
    a.open("omapodi-out", false);
    unmark();
  };
  // Press the handle down with a mouse or pen, or tap the press.
  const onDown = (e: RPointerEvent<SVGGElement>) => {
    dragged.current = false;
    if (e.pointerType === "touch" || pressed) return;
    const box = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
    if (box) grab.current = { y: e.clientY, k: 236 / box.height };
  };
  const onMove = (e: RPointerEvent<SVGGElement>) => {
    const g = grab.current;
    if (!g || e.buttons === 0) return;
    if ((e.clientY - g.y) * g.k > 14) {
      grab.current = null;
      dragged.current = true;
      press();
    }
  };
  const onClick = () => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    press();
  };

  const status = out ? "Lifted out — crisp, golden omapodi." : fresh === "press" ? "Pressing — fine strands into the oil, frying golden." : pressed ? "Golden, and ready to lift out." : "Dough in the press; the oil is hot.";
  return (
    <figure className="home-card meal-omapodi" data-pressed={pressed || undefined} data-out={out || undefined} data-fresh={fresh ?? undefined}>
      <svg className="meal-art" viewBox="0 0 240 236" aria-hidden>
        <defs>
          <linearGradient id="omapodi-brass" x1="0" x2="1">
            <stop offset="0" stopColor="#6f511b" />
            <stop offset="0.3" stopColor="#c99636" />
            <stop offset="0.48" stopColor="#f7df9c" />
            <stop offset="0.7" stopColor="#b9862f" />
            <stop offset="1" stopColor="#5d4316" />
          </linearGradient>
          <linearGradient id="omapodi-iron" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#8f8880" />
            <stop offset="0.35" stopColor="#3b3835" />
            <stop offset="1" stopColor="#151413" />
          </linearGradient>
          <radialGradient id="omapodi-oil" cx="0.42" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#ffe7a0" stopOpacity="0.95" />
            <stop offset="0.55" stopColor="#dca23c" stopOpacity="0.85" />
            <stop offset="1" stopColor="#8f5c16" stopOpacity="0.8" />
          </radialGradient>
          <linearGradient id="omapodi-steel" x1="0" x2="1">
            <stop offset="0" stopColor="#5e636b" />
            <stop offset="0.45" stopColor="#f2f1ec" />
            <stop offset="1" stopColor="#5e636b" />
          </linearGradient>
          <radialGradient id="omapodi-shadow">
            <stop offset="0" stopColor="#2a1608" stopOpacity="0.3" />
            <stop offset="1" stopColor="#2a1608" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="222" rx="92" ry="10" fill="url(#omapodi-shadow)" />
        {/* The tray, waiting on the right. */}
        <ellipse cx="210" cy="214" rx="28" ry="5" fill="url(#omapodi-shadow)" />
        <ellipse cx="208" cy="206" rx="30" ry="8.5" fill="url(#omapodi-steel)" />
        <ellipse cx="208" cy="205.6" rx="25" ry="6.4" fill="#c4c9cf" />
        {/* The kadai of oil. */}
        <path className="omapodi-handle" d="M16 178 C2 172 1 196 16 192" />
        <path className="omapodi-handle" d="M172 178 C184 173 185 194 172 191" />
        <ellipse cx="94" cy="182" rx="82" ry="25" fill="url(#omapodi-iron)" />
        <ellipse cx="94" cy="184" rx="74" ry="20" fill="#1b1a19" />
        <ellipse cx="94" cy="186" rx="67" ry="16" fill="url(#omapodi-oil)" />
        <ellipse className="omapodi-shimmer" cx="78" cy="182" rx="17" ry="3" />
        {/* The coil of strands: laid into the oil, frying golden, then lifted onto the tray. */}
        <g className="omapodi-coil">
          {OMA_COIL.map((d, i) => (
            <g key={i}>
              <path className="omapodi-strand-under" d={d} pathLength={1} />
              <path className="omapodi-strand" d={d} pathLength={1} />
            </g>
          ))}
        </g>
        <g className="omapodi-bubbles">
          {OMA_BUBBLES.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r="1.6" style={css({ "--d": `${b.d.toFixed(2)}s` })} />
          ))}
        </g>
        {/* The slotted ladle, only while it lifts the coil. */}
        <g className="omapodi-ladle">
          <path d="M144 186 C166 170 190 150 218 132" stroke="url(#omapodi-steel)" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          <ellipse cx="94" cy="188" rx="34" ry="9.5" fill="url(#omapodi-steel)" opacity="0.92" />
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={70 + i * 6} cy={188 + ((i % 2) - 0.5) * 3} r="1.1" fill="#3c3f44" />
          ))}
        </g>
        {/* The strands as they fall from the press. */}
        <g className="omapodi-fall">
          {OMA_HOLES.slice(1, 6).map((x, i) => (
            <path key={i} d={`M${x + 1} 124 C${x + 1} 140 ${x - 1} 160 ${x - 3 + i} 180`} />
          ))}
        </g>
        {/* The brass press: a cylinder of dough, a perforated plate below, the plunger and its handle above. */}
        <g className="omapodi-press meal-tap" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => (grab.current = null)} onClick={onClick}>
          <g className="omapodi-plunger">
            <rect x="91" y="20" width="6" height="44" rx="2" fill="url(#omapodi-brass)" />
            <rect x="66" y="16" width="56" height="8" rx="4" fill="url(#omapodi-brass)" />
            <circle cx="66" cy="20" r="5" fill="url(#omapodi-brass)" />
            <circle cx="122" cy="20" r="5" fill="url(#omapodi-brass)" />
          </g>
          <path d="M76 58 L76 116 C76 123 112 123 112 116 L112 58Z" fill="url(#omapodi-brass)" />
          <path d="M76 74 H112 M76 100 H112" stroke="#5d4316" strokeOpacity="0.35" strokeWidth="1.2" />
          <ellipse cx="94" cy="58" rx="18" ry="4.4" fill="url(#omapodi-brass)" />
          <ellipse cx="94" cy="58" rx="13" ry="2.8" fill="#6f511b" />
          <ellipse cx="94" cy="121" rx="15" ry="3.6" fill="#5d4316" />
          {OMA_HOLES.map((x) => (
            <circle key={x} cx={x} cy="121.4" r="0.7" fill="#24180a" />
          ))}
          <rect x="62" y="10" width="64" height="118" fill="transparent" />
        </g>
      </svg>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" aria-pressed={pressed} onClick={press}>
            Press
          </button>
          <button type="button" className="bath-btn" aria-pressed={out} disabled={!pressed} onClick={lift}>
            Lift out
          </button>
          <button type="button" className="bath-btn" onClick={again}>
            Again
          </button>
        </span>
        <span className="meal-status" aria-live="polite">
          {status}
        </span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}
