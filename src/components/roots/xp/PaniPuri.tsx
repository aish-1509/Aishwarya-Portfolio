"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { ProvTag } from "@/components/roots/home/Prov";
import { seeded } from "@/components/roots/home/Street";
import { PhotoButton, PhotoSet, type ViewItem } from "@/components/roots/Viewer";
import { Xp, XpButton, XpStatus, XpSteps } from "@/components/roots/xp/Xp";
import { rootsPhotos } from "@/content/media";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/**
 * Pani puri, at a Bangalore stall after dark — drawn, not any one stall; her own photographs are the real thing.
 * A steel plate of puris under a hanging bulb, five small bowls of filling, the green teekha pani in its steel
 * handi and the brown meetha beside it. Choose a puri; a tap on its top and the thin shell gives; fill it from the
 * bowls; the ladle lifts pani out of the handi and pours it in, and the level rises to the brim; eat it in one bite.
 * "Another, the same way" makes the next one by itself. Vegetarian, as everything here.
 *
 * Drawn in layers, so the heavy parts are painted once: the stall (static), the puri being made (its crust and its
 * contents on layers of their own, moved as wholes), and a light foreground for the spoon, the ladle and the pour.
 * On a phone the view is a camera that follows the hands — the plate, the puri, the pani. Every drawn detail is
 * seeded and rounded, so the server and the browser draw the same stall.
 */

const n1 = (v: number) => +v.toFixed(1);
const n2 = (v: number) => +v.toFixed(2);
const W = 1400;
const H = 720;
const pc = (v: number, of: number) => `${n2((v / of) * 100)}%`;
type Pt = readonly [number, number];

/** A smooth closed outline through the points (Catmull-Rom as cubic Béziers). */
function closed(P: readonly Pt[]) {
  let d = `M${n1(P[0][0])} ${n1(P[0][1])}`;
  for (let i = 0; i < P.length; i++) {
    const p0 = P[(i - 1 + P.length) % P.length];
    const p1 = P[i];
    const p2 = P[(i + 1) % P.length];
    const p3 = P[(i + 2) % P.length];
    d += `C${n1(p1[0] + (p2[0] - p0[0]) / 6)} ${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)} ${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])} ${n1(p2[1])}`;
  }
  return `${d}Z`;
}

/* ------------------------------------------------------------------ the puris */

/** A puffed puri, seen from a little above: round, a touch lopsided, its underside flatter where it sits. */
function puriPath(seed: number, cx: number, cy: number, rx: number, ry: number) {
  const r = seeded(seed);
  const w = [r() * 6.28, r() * 6.28, r() * 6.28];
  return closed(
    Array.from({ length: 30 }, (_, i) => {
      const t = (i / 30) * Math.PI * 2;
      const f = 1 + Math.sin(t * 2 + w[0]) * 0.021 + Math.sin(t * 3 + w[1]) * 0.015 + Math.sin(t * 5 + w[2]) * 0.007;
      const s = Math.sin(t);
      return [cx + Math.cos(t) * rx * f, cy + (s > 0 ? s * (1 - 0.07 * s) : s) * ry * f] as const;
    }),
  );
}

type Blister = { x: number; y: number; rx: number; ry: number; a: number; o: number };
/** Small raised bubbles where the dough puffed in the oil — more of them on the crown, a few toward the edge. */
function blisters(seed: number, cx: number, cy: number, rx: number, ry: number, n: number, k: number): Blister[] {
  const r = seeded(seed);
  return Array.from({ length: n }, () => {
    const t = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.7;
    const d = 0.18 + Math.sqrt(r()) * 0.7;
    const s = (1.5 + r() * 2.2) * k;
    return { x: n1(cx + Math.cos(t) * rx * d), y: n1(cy + Math.sin(t) * ry * d - ry * 0.06), rx: n1(s), ry: n1(s * (0.62 + r() * 0.2)), a: Math.round((r() - 0.5) * 60), o: n2(0.55 + r() * 0.45) };
  });
}
function Blisters({ list }: { list: readonly Blister[] }) {
  return (
    <>
      {list.map((b, i) => (
        <g key={i} transform={`rotate(${b.a} ${b.x} ${b.y})`} opacity={b.o}>
          <ellipse cx={n1(b.x + b.rx * 0.32)} cy={n1(b.y + b.ry * 0.5)} rx={b.rx} ry={b.ry} fill="#7a3d10" opacity="0.32" />
          <ellipse cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fill="#efc27a" opacity="0.5" />
          <ellipse cx={n1(b.x - b.rx * 0.34)} cy={n1(b.y - b.ry * 0.38)} rx={n1(b.rx * 0.42)} ry={n1(b.ry * 0.34)} fill="#fff4d8" opacity="0.62" />
        </g>
      ))}
    </>
  );
}

const PLATE = { cx: 252, cy: 520, rx: 224, ry: 112 };
const SLOTS = [
  [176, 462, 0.92],
  [252, 456, 0.92],
  [328, 463, 0.92],
  [138, 512, 0.98],
  [214, 507, 0.98],
  [290, 509, 0.98],
  [366, 515, 0.98],
  [174, 566, 1.04],
  [252, 562, 1.04],
  [330, 567, 1.04],
].map(([x, y, s], i) => ({ i, x, y, rx: n1(38 * s), ry: n1(33 * s), d: puriPath(101 + i, x, y, 38 * s, 33 * s), b: blisters(201 + i, x, y, 38 * s, 33 * s, 8, 1) }));

/** The puri being made, drawn large on its own small plate. */
const WORK = { cx: 700, cy: 528, rx: 108, ry: 92 };
const WPLATE = { cx: 700, cy: 606, rx: 168, ry: 48 };
/** The puri's own layer: its box in the drawing. */
const WBOX = { x: 572, y: 420, w: 256, h: 230 };
const BIG = puriPath(707, WORK.cx, WORK.cy, WORK.rx, WORK.ry);
const BIG_B = blisters(708, WORK.cx, WORK.cy, WORK.rx, WORK.ry, 30, 2.3);
const HOLE = { cx: 700, cy: 474, rx: 52, ry: 27 };
const rh = seeded(55);
/** The opening: a ragged edge where the shell broke. */
const HOLE_PATH = closed(
  Array.from({ length: 16 }, (_, k) => {
    const t = (k / 16) * Math.PI * 2;
    const f = 0.88 + rh() * 0.22;
    return [HOLE.cx + Math.cos(t) * HOLE.rx * f, HOLE.cy + Math.sin(t) * HOLE.ry * f] as const;
  }),
);
/** The near lip of the break — the cut edge of a thin shell, pale where the light finds it. */
const LIP = `M${HOLE.cx - HOLE.rx * 0.97} ${HOLE.cy + 1} C${HOLE.cx - HOLE.rx * 0.62} ${n1(HOLE.cy + HOLE.ry * 1.08)} ${HOLE.cx + HOLE.rx * 0.62} ${n1(HOLE.cy + HOLE.ry * 1.08)} ${HOLE.cx + HOLE.rx * 0.97} ${HOLE.cy + 1}`;
const FAR = `M${HOLE.cx - HOLE.rx * 0.9} ${HOLE.cy - 2} C${HOLE.cx - HOLE.rx * 0.55} ${n1(HOLE.cy - HOLE.ry * 1.02)} ${HOLE.cx + HOLE.rx * 0.55} ${n1(HOLE.cy - HOLE.ry * 1.02)} ${HOLE.cx + HOLE.rx * 0.9} ${HOLE.cy - 2}`;
/** Hairline cracks running out from the break. */
const CRACKS = [
  [-0.95, 0.1, -1.32, 0.42, -1.5, 0.36],
  [0.62, 0.78, 0.86, 1.32, 1.02, 1.44],
  [0.92, -0.32, 1.28, -0.5, 1.4, -0.38],
  [-0.4, 0.92, -0.52, 1.36, -0.72, 1.58],
].map(([a, b, c, d, e, f]) => `M${n1(HOLE.cx + a * HOLE.rx)} ${n1(HOLE.cy + b * HOLE.ry)} L${n1(HOLE.cx + c * HOLE.rx)} ${n1(HOLE.cy + d * HOLE.ry)} L${n1(HOLE.cx + e * HOLE.rx)} ${n1(HOLE.cy + f * HOLE.ry)}`);
/** The few small pieces that fall when it is opened: from the rim, onto the plate. */
const CRUMBS = [
  { x: 652, y: 482, dx: -52, dy: 128, r: 34, s: 1 },
  { x: 748, y: 484, dx: 52, dy: 136, r: -48, s: 0.8 },
  { x: 700, y: 450, dx: 38, dy: 170, r: 70, s: 0.62 },
].map((c, i) => {
  const r = seeded(300 + i);
  const pts = Array.from({ length: 6 }, (_, k) => {
    const t = (k / 6) * Math.PI * 2 + r();
    const d = (3.6 + r() * 3.2) * c.s;
    return `${n1(Math.cos(t) * d)},${n1(Math.sin(t) * d * 0.7)}`;
  }).join(" ");
  return { ...c, pts };
});

/* ------------------------------------------------------------------ the fillings */

const FILLINGS = [
  { id: "potato", label: "Masala potato", short: "potato" },
  { id: "chana", label: "Chickpeas", short: "chickpeas" },
  { id: "ragda", label: "Hot ragda", short: "hot ragda", gloss: "white peas" },
  { id: "boondi", label: "Boondi", short: "boondi" },
  { id: "onion", label: "Onion", short: "onion" },
] as const;
type FillingId = (typeof FILLINGS)[number]["id"];
const BOWLS: Record<FillingId, { x: number; y: number }> = {
  potato: { x: 450, y: 352 },
  chana: { x: 575, y: 338 },
  ragda: { x: 700, y: 332 },
  boondi: { x: 825, y: 338 },
  onion: { x: 950, y: 352 },
};
const BRX = 52;
const BRY = 17.5;
const BD = 30;

type Bit = { x: number; y: number; a: number; s: number; v: number; pts: string };
/** Pieces scattered over an ellipse, back to front; each a little irregular. */
function scatter(seed: number, n: number, rx: number, ry: number, size: number, corners = 0): Bit[] {
  const r = seeded(seed);
  return Array.from({ length: n }, () => {
    const t = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const pts = corners
      ? Array.from({ length: corners }, (_, k) => {
          const u = (k / corners) * Math.PI * 2 + r() * 0.5;
          const f = size * (0.78 + r() * 0.4);
          return `${n1(Math.cos(u) * f)},${n1(Math.sin(u) * f * 0.86)}`;
        }).join(" ")
      : "";
    return { x: n1(Math.cos(t) * rx * d), y: n1(Math.sin(t) * ry * d), a: Math.round(r() * 360), s: n2(0.8 + r() * 0.42), v: n2(r()), pts };
  }).sort((p, q) => p.y - q.y);
}

const POTATO_TONES = ["#efcf6e", "#e7c35c", "#f2d888", "#e0b64e"];
const CHANA_TONES = ["#dcb37a", "#d2a66b", "#e3c08c"];
const ONION_TONES = ["#f7eef1", "#f1e2e8", "#faf4f6"];

/** What each filling looks like, drawn around (0, 0): in its bowl, and a spoonful of it in the puri. */
function Bits({ id, bits, k = 1 }: { id: FillingId; bits: readonly Bit[]; k?: number }) {
  if (id === "potato")
    return (
      <>
        {bits.map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.a}) scale(${n2(b.s * k)})`}>
            <polygon points={b.pts} fill="#a77a28" transform="translate(0.6 1.6)" />
            <polygon points={b.pts} fill={POTATO_TONES[i % 4]} />
            <polygon points={b.pts} fill="url(#pp-g-potato)" />
            {i % 3 === 0 && <circle cx="1.6" cy="-1" r="0.9" fill="#a8341a" opacity="0.8" />}
            {i % 4 === 1 && <path d="M-2.6 1.2 l1.6 -1.4 l1.2 1.1 z" fill="#3f7d2a" />}
            {i % 5 === 2 && <ellipse cx="-1.4" cy="-1.8" rx="1.1" ry="0.45" fill="#5b3a14" />}
          </g>
        ))}
      </>
    );
  if (id === "chana")
    return (
      <>
        {bits.map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.a}) scale(${n2(b.s * k)})`}>
            <path d="M-5 0.6 C-5 -3.6 -1.6 -5.4 1.6 -5 C4.4 -4.6 5.6 -2 5.2 0.8 C4.8 3.8 2 5.4 -0.8 5.2 C-1.6 6.4 -3.2 6.4 -3.4 5 C-4.6 4 -5 2.4 -5 0.6Z" fill={CHANA_TONES[i % 3]} />
            <path d="M-5 0.6 C-5 -3.6 -1.6 -5.4 1.6 -5 C4.4 -4.6 5.6 -2 5.2 0.8 C4.8 3.8 2 5.4 -0.8 5.2 C-1.6 6.4 -3.2 6.4 -3.4 5 C-4.6 4 -5 2.4 -5 0.6Z" fill="url(#pp-g-pea)" />
            <path d="M-1.4 -4.4 C0.4 -2 0.6 1.2 -0.8 4.6" stroke="#8c6234" strokeWidth="0.8" fill="none" opacity="0.7" />
            <ellipse cx="-2" cy="-2.2" rx="1.6" ry="0.9" fill="#fff6e0" opacity="0.55" />
          </g>
        ))}
      </>
    );
  if (id === "ragda")
    return (
      <>
        {bits.map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${b.y}) scale(${n2(b.s * k)})`}>
            <ellipse rx="4.4" ry="3.7" fill="#efe3b6" />
            <ellipse rx="4.4" ry="3.7" fill="url(#pp-g-pea)" opacity="0.7" />
            <path d="M-4.4 0.6 Q0 2.6 4.4 0.6 L4.4 3.8 L-4.4 3.8Z" fill="#d6b762" opacity="0.72" />
            <ellipse cx="-1.4" cy="-1.5" rx="1.3" ry="0.8" fill="#fffbea" opacity={i % 2 ? 0.85 : 0.6} />
          </g>
        ))}
      </>
    );
  if (id === "boondi")
    return (
      <>
        {bits.map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${b.y}) scale(${n2(b.s * k)})`}>
            <circle r="2.7" fill={i % 3 ? "#d9862a" : "#e49a3a"} />
            <circle r="2.7" fill="url(#pp-g-boondi)" />
            <circle cx="-0.9" cy="-1" r="0.7" fill="#ffe2a0" opacity="0.85" />
          </g>
        ))}
      </>
    );
  return (
    <>
      {bits.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.a}) scale(${n2(b.s * k)})`}>
          <polygon points={b.pts} fill={ONION_TONES[i % 3]} opacity="0.94" />
          {i % 3 === 0 && <polygon points={b.pts} fill="none" stroke="#a5527f" strokeWidth="0.9" opacity="0.7" />}
          <path d="M-2 -1.2 h3" stroke="#fff" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}

const IN_BOWL: Record<FillingId, Bit[]> = {
  potato: scatter(31, 30, 42, 11, 4.6, 5),
  chana: scatter(32, 30, 42, 11.5, 0),
  ragda: scatter(33, 30, 41, 11, 0),
  boondi: scatter(34, 96, 44, 12, 0),
  onion: scatter(35, 40, 42, 11.5, 3.4, 4),
};
/** A spoonful of each, in the puri, where it settles inside the opening. */
const IN_PURI: Record<FillingId, Bit[]> = {
  potato: scatter(41, 13, 36, 10, 4.6, 5),
  chana: scatter(42, 12, 34, 10, 0),
  ragda: scatter(43, 14, 36, 10, 0),
  boondi: scatter(44, 34, 38, 11, 0),
  onion: scatter(45, 16, 36, 10, 3.4, 4),
};
const FLOAT = scatter(46, 11, 36, 10, 0);
const BASE: Record<FillingId, string> = { potato: "#c99a3c", chana: "#a47a45", ragda: "url(#pp-g-ragda)", boondi: "#b2661c", onion: "#e2cdd5" };

/* ------------------------------------------------------------------ the panis */

const PANIS = [
  { id: "teekha", label: "Teekha", gloss: "mint, coriander, green chilli" },
  { id: "meetha", label: "Meetha", gloss: "tamarind, jaggery or dates" },
  { id: "both", label: "Both", gloss: "a little meetha, then teekha" },
] as const;
type PaniChoice = (typeof PANIS)[number]["id"];
type Pani = "teekha" | "meetha";

const HANDI = { cx: 1155, my: 372, mrx: 98, mry: 29 };
const MEETHA = { cx: 1012, my: 628, mrx: 76, mry: 22, d: 38 };
/** Where each ladle rests (in its own vessel), where it is lifted to, and where it pours from above the puri. */
const UTENSIL = {
  teekha: { rest: [1182, 386, 14], lift: [1152, 262, 0], over: [788, 352, 0], tilt: -50, scale: 1 },
  meetha: { rest: [1034, 632, 8], lift: [1012, 556, 0], over: [776, 374, 0], tilt: -54, scale: 0.7 },
} as const;

/** The pour: a tapered stream from the ladle's lip into the opening, thinning as it falls. */
function stream(p: Pani) {
  const u = UTENSIL[p];
  const t = (u.tilt * Math.PI) / 180;
  const lx = u.over[0] + -30 * u.scale * Math.cos(t);
  const ly = u.over[1] + -30 * u.scale * Math.sin(t);
  const P: Pt[] = [
    [lx, ly],
    [lx - 15, ly + 6],
    [HOLE.cx + 6, ly + 26],
    [HOLE.cx + 3, HOLE.cy + 6],
  ];
  const at = (s: number): Pt => {
    const m = 1 - s;
    return [m * m * m * P[0][0] + 3 * m * m * s * P[1][0] + 3 * m * s * s * P[2][0] + s * s * s * P[3][0], m * m * m * P[0][1] + 3 * m * m * s * P[1][1] + 3 * m * s * s * P[2][1] + s * s * s * P[3][1]];
  };
  const N = 14;
  const left: string[] = [];
  const right: string[] = [];
  const core: string[] = [];
  const w0 = p === "teekha" ? 8.6 : 6.4;
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const a = at(Math.max(0, s - 0.02));
    const b = at(Math.min(1, s + 0.02));
    const c = at(s);
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    const w = (w0 * (1 - 0.48 * Math.sqrt(s)) + Math.sin(s * 9) * 0.35) / 2;
    left.push(`${n1(c[0] + nx * w)} ${n1(c[1] + ny * w)}`);
    right.unshift(`${n1(c[0] - nx * w)} ${n1(c[1] - ny * w)}`);
    core.push(`${n1(c[0] + nx * w * 0.35)} ${n1(c[1] + ny * w * 0.35)}`);
  }
  return { shape: `M${left.join(" L")} L${right.join(" L")}Z`, core: `M${core.join(" L")}`, top: n1(ly - 4), bottom: n1(HOLE.cy + 10), lx: n1(lx), ly: n1(ly) };
}
const STREAM = { teekha: stream("teekha"), meetha: stream("meetha") };

/* ------------------------------------------------------------------ the stall around it */

const rb = seeded(77);
const BOKEH = Array.from({ length: 16 }, () => ({
  x: n1(rb() * W),
  y: n1(26 + rb() * 190),
  r: n1(10 + rb() * 30),
  o: n2(0.14 + rb() * 0.3),
  g: rb() > 0.82 ? "pp-bk-cool" : rb() > 0.4 ? "pp-bk-warm" : "pp-bk-white",
}));
const FLECKS = Array.from({ length: 44 }, () => {
  const t = rb() * Math.PI * 2;
  const d = Math.sqrt(rb());
  return { x: n1(HANDI.cx + Math.cos(t) * HANDI.mrx * 0.84 * d), y: n1(HANDI.my + 4 + Math.sin(t) * HANDI.mry * 0.72 * d), r: n2(0.9 + rb() * 1.5), c: rb() > 0.9 ? "#b8341a" : rb() > 0.5 ? "#2c5014" : "#3f6c1c", a: Math.round(rb() * 180) };
});
/** A clear bag of puris, as stalls keep them, at the back of the counter. */
const BAG = Array.from({ length: 12 }, (_, i) => ({ x: n1(62 + (i % 4) * 46 + (Math.floor(i / 4) % 2) * 22 + rb() * 6), y: n1(286 - Math.floor(i / 4) * 32 + rb() * 6), r: n1(23 + rb() * 3) }));

const STEPS = [
  { id: "choose", label: "Choose a puri" },
  { id: "open", label: "Open it" },
  { id: "fill", label: "Fill it" },
  { id: "pani", label: "The pani" },
  { id: "eat", label: "Eat" },
] as const;

const PHOTO_IDS = ["blr-pani-puri-set", "blr-pani-puri", "blr-chaat-stall"] as const;
const PHOTOS: ViewItem[] = PHOTO_IDS.map((id) => ({ id, caption: rootsPhotos[id].caption, place: "Bangalore" }));

/** On a phone, where the camera looks (the middle of its window, as a share of the drawing's width). */
const CAM = { plate: 0.243, puri: 0.5, pani: 0.671 };

type Pour = { pani: Pani; phase: "lift" | "over" | "pour" | "back" };
type Plan = { fill: FillingId[]; pani: PaniChoice };

export function PaniPuri({ title, lead }: { title: string; lead: string }) {
  const a = useAtlas();
  const enhanced = useEnhancedMotion();
  const [stage, setStage] = useState(0);
  const [left, setLeft] = useState<number[]>(() => SLOTS.map((s) => s.i));
  const [sel, setSel] = useState<number | null>(null);
  const [fly, setFly] = useState<{ dx: number; dy: number; s: number } | null>(null);
  const [opening, setOpening] = useState<"closed" | "cracking" | "open">("closed");
  const [fill, setFill] = useState<FillingId[]>([]);
  const [spoon, setSpoon] = useState<FillingId | null>(null);
  const [poured, setPoured] = useState<Pani[]>([]);
  const [pour, setPour] = useState<Pour | null>(null);
  const [level, setLevel] = useState(0);
  const [eaten, setEaten] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);
  const timers = useRef<number[]>([]);
  const sound = useRef(a.audio);
  useEffect(() => {
    sound.current = a.audio;
  }, [a.audio]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const after = useCallback((ms: number) => new Promise<void>((res) => timers.current.push(window.setTimeout(res, ms))), []);
  const play = (s: "crunch" | "pour") => {
    if (sound.current) chime(s);
  };
  /** Durations: real ones, or none at all when motion is reduced. */
  const T = (ms: number) => (enhanced ? ms : 0);

  const reset = () => {
    setOpening("closed");
    setFill([]);
    setPoured([]);
    setLevel(0);
    setEaten(false);
    setHover(null);
  };
  const flyIn = async (i: number, ms: number) => {
    const s = SLOTS[i];
    if (!enhanced) return;
    setFly({ dx: n2(((s.x - WORK.cx) / WBOX.w) * 100), dy: n2(((s.y - WORK.cy) / WBOX.h) * 100), s: n2(s.rx / WORK.rx) });
    await after(40);
    setFly(null);
    await after(ms);
  };
  const choose = async (i: number) => {
    if (busy || !left.includes(i)) return;
    setBusy(true);
    reset();
    setSel(i);
    setLeft((l) => l.filter((x) => x !== i));
    setStage(1);
    a.explore("pani-puri");
    await flyIn(i, 640);
    setBusy(false);
  };
  const crack = async () => {
    if (busy || opening !== "closed" || sel === null) return;
    setBusy(true);
    setOpening("cracking");
    play("crunch");
    await after(T(520));
    setOpening("open");
    setStage(2);
    setBusy(false);
  };
  const addFilling = async (f: FillingId) => {
    if (busy || stage !== 2 || fill.includes(f)) return;
    setBusy(true);
    setSpoon(f);
    await after(T(600));
    setFill((x) => [...x, f]);
    setSpoon(null);
    setBusy(false);
  };
  const pourOne = async (p: Pani, to: number, quick: boolean) => {
    const k = quick ? 0.62 : 1;
    setPour({ pani: p, phase: "lift" });
    await after(T(520 * k));
    setPour({ pani: p, phase: "over" });
    await after(T(700 * k));
    setPour({ pani: p, phase: "pour" });
    play("pour");
    await after(T(420));
    setPoured((x) => (x.includes(p) ? x : [...x, p]));
    setLevel(to);
    await after(T(1300 * k));
    setPour({ pani: p, phase: "back" });
    await after(T(640 * k));
    setPour(null);
  };
  const addPani = async (choice: PaniChoice, quick = false, fl = fill) => {
    if (busy && !quick) return;
    if (!quick && ((stage !== 2 && stage !== 3) || !fill.length)) return;
    setBusy(true);
    setStage(3);
    if (choice === "both") {
      await pourOne("meetha", 0.46, quick);
      await pourOne("teekha", 1, quick);
    } else await pourOne(choice, 1, quick);
    setPlan({ fill: fl, pani: choice });
    setStage(4);
    setBusy(false);
  };
  const eat = async () => {
    if (busy || stage !== 4 || eaten) return;
    setBusy(true);
    play("crunch");
    setEaten(true);
    setCount((c) => c + 1);
    a.open("pani-puri-eaten");
    await after(T(700));
    setBusy(false);
  };
  /** Another: the same way (every step again, quickly, by itself), or a fresh start at the plate. */
  const another = async (same: boolean) => {
    if (busy) return;
    const pool = left.length ? left : SLOTS.map((s) => s.i);
    if (!left.length) setLeft(pool);
    if (!same || !plan) {
      setSel(null);
      setStage(0);
      reset();
      return;
    }
    const next = pool[Math.floor(pool.length / 2)];
    setBusy(true);
    reset();
    setSel(next);
    setLeft(pool.filter((x) => x !== next));
    setStage(1);
    await flyIn(next, 560);
    setOpening("cracking");
    play("crunch");
    await after(T(420));
    setOpening("open");
    setStage(2);
    for (const f of plan.fill) {
      setSpoon(f);
      await after(T(420));
      setFill((x) => [...x, f]);
      setSpoon(null);
      await after(T(60));
    }
    await addPani(plan.pani, true, plan.fill);
  };
  const back = (i: number) => {
    if (busy) return;
    if (i === 0 && stage === 1 && sel !== null && opening === "closed") {
      // Put it back on the plate.
      setLeft((l) => [...l, sel].sort((x, y) => x - y));
      setSel(null);
      setStage(0);
    } else if (i === 2 && stage === 3 && !poured.length) setStage(2);
  };

  const done = eaten ? 5 : stage;
  const fillNames = fill.map((f) => FILLINGS.find((x) => x.id === f)?.short ?? f);
  const list = fillNames.length > 1 ? `${fillNames.slice(0, -1).join(", ")} and ${fillNames[fillNames.length - 1]}` : (fillNames[0] ?? "");
  const pani = (p: Pani) => (p === "teekha" ? "teekha pani" : "meetha");
  const status = eaten
    ? count > 1
      ? "Gone in one bite, like the last. The plate is waiting."
      : "Gone in one bite — a crunch, then all of it at once."
    : stage === 0
      ? left.length === SLOTS.length
        ? "Choose a puri from the plate — any one."
        : "Another from the plate — any one."
      : stage === 1
        ? busy
          ? "Onto its own small plate."
          : "Make the opening: a tap on the top, and the thin shell gives."
        : stage === 2
          ? spoon
            ? `A spoonful of ${FILLINGS.find((x) => x.id === spoon)?.short}…`
            : fill.length
              ? `${list.charAt(0).toUpperCase()}${list.slice(1)}. A little more, or the pani.`
              : "Now the filling — a little of anything."
          : stage === 3
            ? pour
              ? pour.phase === "pour"
                ? `Pouring the ${pani(pour.pani)}, up to the brim…`
                : pour.phase === "back"
                  ? "Full."
                  : `The ladle, from the ${pour.pani === "teekha" ? "handi" : "bowl"}…`
              : "Now the pani: teekha, meetha, or both."
            : "Full to the brim. Eat it now, in one bite — before it softens.";

  const ladle = (p: Pani): CSSProperties => {
    const u = UTENSIL[p];
    const at = pour && pour.pani === p ? pour.phase : "rest";
    const [x, y, r] = at === "back" ? u.rest : at === "lift" ? u.lift : u.over;
    const rot = at === "pour" ? u.tilt : r;
    return { transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${u.scale})` };
  };
  const pouring = pour?.phase === "pour" ? pour.pani : null;
  const surface: "teekha" | "meetha" | "both" | null = poured.length > 1 ? "both" : (poured[0] ?? null);
  const fillDepth = Math.min(fill.length, 5);
  const cam = stage === 0 || (stage === 4 && eaten) ? CAM.plate : stage === 3 ? CAM.pani : CAM.puri;
  const working = sel !== null;
  const canPani = (stage === 2 || stage === 3) && fill.length > 0 && !busy;

  return (
    <Xp
      id="pani-puri"
      className="xp-panipuri"
      tone="play"
      layout="wide"
      kicker="Bangalore, after dark"
      title={title}
      lead={lead}
      prov="illustration"
      provText="Illustration · with my photographs"
      links={[
        { href: "#butta", label: "Hot butta, on the coals" },
        { href: "#masala-puri", label: "Masala puri" },
        { href: "#street-food", label: "Street food, in my photographs" },
      ]}
      stage={
        <div
          className="pp"
          data-stage={stage}
          data-opening={opening}
          data-eaten={eaten || undefined}
          data-calm={!enhanced || undefined}
          data-pouring={pouring ?? undefined}
          data-phase={pour?.phase}
          data-pani={pour?.pani}
          data-level={level >= 1 ? "full" : level > 0 ? "part" : undefined}
        >
          <div className="pp-cam" style={{ "--fx": cam } as CSSProperties}>
            <svg className="pp-back" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A drawing of a pani puri stall at night: a steel plate of puris, five small bowls of filling, and the teekha and meetha pani in steel vessels, under a hanging bulb">
              <defs>
                <linearGradient id="pp-night" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#0d0708" />
                  <stop offset="0.7" stopColor="#24130d" />
                  <stop offset="1" stopColor="#3a1f13" />
                </linearGradient>
                {[
                  ["pp-bk-warm", "#ffb35c"],
                  ["pp-bk-white", "#ffe8c4"],
                  ["pp-bk-cool", "#9fd6ff"],
                ].map(([id, c]) => (
                  <radialGradient key={id} id={id} cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor={c} stopOpacity="0.9" />
                    <stop offset="0.62" stopColor={c} stopOpacity="0.5" />
                    <stop offset="0.86" stopColor={c} stopOpacity="0.16" />
                    <stop offset="1" stopColor={c} stopOpacity="0" />
                  </radialGradient>
                ))}
                <radialGradient id="pp-bulb-glow" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0" stopColor="#ffe6b0" stopOpacity="0.8" />
                  <stop offset="0.22" stopColor="#ffbf66" stopOpacity="0.32" />
                  <stop offset="0.6" stopColor="#ff9a3a" stopOpacity="0.08" />
                  <stop offset="1" stopColor="#ff9a3a" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="pp-awning" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#1c0d09" />
                  <stop offset="0.7" stopColor="#4a2014" />
                  <stop offset="1" stopColor="#6b2f19" />
                </linearGradient>
                <linearGradient id="pp-counter" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#3b3632" />
                  <stop offset="0.1" stopColor="#6a6159" />
                  <stop offset="0.45" stopColor="#4a433d" />
                  <stop offset="1" stopColor="#1c1916" />
                </linearGradient>
                <radialGradient id="pp-counter-light" cx="0.54" cy="0.08" r="0.6">
                  <stop offset="0" stopColor="#ffd9a6" stopOpacity="0.6" />
                  <stop offset="0.45" stopColor="#ffb870" stopOpacity="0.16" />
                  <stop offset="1" stopColor="#ffb870" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="pp-streak" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#fff2d8" stopOpacity="0" />
                  <stop offset="0.5" stopColor="#fff2d8" stopOpacity="0.22" />
                  <stop offset="1" stopColor="#fff2d8" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="pp-refl" cx="0.5" cy="0.3" r="0.6">
                  <stop offset="0" stopColor="#f3ece0" stopOpacity="0.26" />
                  <stop offset="1" stopColor="#f3ece0" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="pp-edge" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#e9e2d6" stopOpacity="0.5" />
                  <stop offset="0.2" stopColor="#8a8178" stopOpacity="0.5" />
                  <stop offset="1" stopColor="#0c0a09" stopOpacity="0.9" />
                </linearGradient>
                <pattern id="pp-brush" width="420" height="6" patternUnits="userSpaceOnUse">
                  <path d="M0 1.2 H420 M0 3.6 H250 M290 3.6 H420 M30 5.4 H330" stroke="#fff" strokeOpacity="0.06" strokeWidth="0.6" />
                </pattern>
                <radialGradient id="pp-vignette" cx="0.5" cy="0.48" r="0.74">
                  <stop offset="0.6" stopColor="#000" stopOpacity="0" />
                  <stop offset="1" stopColor="#090403" stopOpacity="0.66" />
                </radialGradient>
                {/* Steel: bright bands and dark reflections, warmed by the bulb. */}
                <linearGradient id="pp-steel" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#363b3f" />
                  <stop offset="0.1" stopColor="#9fa6aa" />
                  <stop offset="0.2" stopColor="#f4efe6" />
                  <stop offset="0.3" stopColor="#8b9297" />
                  <stop offset="0.52" stopColor="#555c61" />
                  <stop offset="0.68" stopColor="#cdd0ce" />
                  <stop offset="0.78" stopColor="#fff4e2" />
                  <stop offset="0.9" stopColor="#787f84" />
                  <stop offset="1" stopColor="#30353a" />
                </linearGradient>
                <linearGradient id="pp-steel-v" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#000" stopOpacity="0" />
                  <stop offset="0.55" stopColor="#000" stopOpacity="0.08" />
                  <stop offset="1" stopColor="#000" stopOpacity="0.5" />
                </linearGradient>
                <linearGradient id="pp-steel-in" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#3a4044" />
                  <stop offset="0.45" stopColor="#c4c8c9" />
                  <stop offset="0.62" stopColor="#767d82" />
                  <stop offset="1" stopColor="#2c3135" />
                </linearGradient>
                <radialGradient id="pp-plate" cx="0.45" cy="0.4" r="0.62">
                  <stop offset="0" stopColor="#dcdcd6" />
                  <stop offset="0.45" stopColor="#a2a7a8" />
                  <stop offset="0.82" stopColor="#6a7074" />
                  <stop offset="1" stopColor="#474c50" />
                </radialGradient>
                <PuriDefs id="pp" freq={0.085} scale={0.8} />
                <linearGradient id="pp-g-potato" x1="0" x2="0.4" y1="0" y2="1">
                  <stop offset="0" stopColor="#fff3c4" stopOpacity="0.55" />
                  <stop offset="0.5" stopColor="#fff3c4" stopOpacity="0" />
                  <stop offset="1" stopColor="#7a5112" stopOpacity="0.3" />
                </linearGradient>
                <radialGradient id="pp-g-pea" cx="0.36" cy="0.32" r="0.75">
                  <stop offset="0" stopColor="#fff8e4" stopOpacity="0.5" />
                  <stop offset="0.5" stopColor="#fff8e4" stopOpacity="0" />
                  <stop offset="1" stopColor="#5e3c14" stopOpacity="0.45" />
                </radialGradient>
                <radialGradient id="pp-g-boondi" cx="0.36" cy="0.32" r="0.72">
                  <stop offset="0" stopColor="#ffd486" stopOpacity="0.6" />
                  <stop offset="0.55" stopColor="#ffd486" stopOpacity="0" />
                  <stop offset="1" stopColor="#6e3608" stopOpacity="0.6" />
                </radialGradient>
                <radialGradient id="pp-g-ragda" cx="0.44" cy="0.36" r="0.7">
                  <stop offset="0" stopColor="#ecd690" />
                  <stop offset="0.7" stopColor="#d3b25e" />
                  <stop offset="1" stopColor="#ad8a3c" />
                </radialGradient>
                <PaniDefs id="pp" />
                {/* Where a resting ladle goes under the surface of its vessel. */}
                <mask id="pp-under" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                  <rect width={W} height={H} fill="#fff" />
                  <ellipse cx={HANDI.cx} cy={HANDI.my + 4} rx={HANDI.mrx * 0.92} ry={HANDI.mry * 0.84} fill="#000" />
                  <ellipse cx={MEETHA.cx} cy={MEETHA.my + 3} rx={MEETHA.mrx * 0.9} ry={MEETHA.mry * 0.82} fill="#000" />
                </mask>
                <filter id="pp-soft" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3" />
                </filter>
                <filter id="pp-blur8" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="8" />
                </filter>
              </defs>

              {/* The street beyond, after dark: lights out of focus, an awning, the bulb on its wire. */}
              <rect width={W} height="252" fill="url(#pp-night)" />
              <g className="pp-bokeh">
                {BOKEH.map((b, i) => (
                  <circle key={i} className="pp-bokeh-dot" cx={b.x} cy={b.y} r={b.r} fill={`url(#${b.g})`} opacity={b.o} style={{ "--i": i } as CSSProperties} />
                ))}
              </g>
              <path d="M0 0 H1400 V34 C1300 46 1200 30 1100 42 C1000 52 900 34 800 44 C700 54 600 36 500 46 C400 54 300 36 200 44 C120 50 60 40 0 46Z" fill="url(#pp-awning)" />
              <path d="M0 46 C60 40 120 50 200 44 C300 36 400 54 500 46 C600 36 700 54 800 44 C900 34 1000 52 1100 42 C1200 30 1300 46 1400 34" stroke="#c0643a" strokeOpacity="0.45" strokeWidth="1.6" fill="none" />
              <path d="M760 40 V44" stroke="#120806" strokeWidth="2.2" />
              <circle className="pp-glow" cx="760" cy="62" r="360" fill="url(#pp-bulb-glow)" />
              <path d="M760 44 V50" stroke="#1a0d08" strokeWidth="2.4" />
              <rect x="752" y="44" width="16" height="11" rx="2" fill="#2e2622" />
              <ellipse cx="760" cy="66" rx="13" ry="15" fill="#fff6d8" />
              <path d="M755 62 q5 7 10 0" stroke="#ffcf6a" strokeWidth="1.2" fill="none" />
              <ellipse cx="760" cy="64" rx="26" ry="28" fill="#ffd27a" opacity="0.32" filter="url(#pp-soft)" />

              <rect y="250" width={W} height={H - 250} fill="url(#pp-counter)" />
              <rect y="250" width={W} height={H - 250} fill="url(#pp-brush)" />
              <rect y="250" width={W} height={H - 250} fill="url(#pp-counter-light)" />
              <rect x="690" y="250" width="140" height={H - 250} fill="url(#pp-streak)" opacity="0.8" />
              <path d="M0 251 H1400" stroke="#d9d2c4" strokeOpacity="0.55" strokeWidth="1.4" />
              {/* Soft reflections in the counter's steel, and its rolled front edge. */}
              <ellipse cx={HANDI.cx} cy="672" rx="150" ry="34" fill="url(#pp-refl)" />
              <ellipse cx={PLATE.cx} cy="650" rx="200" ry="26" fill="url(#pp-refl)" opacity="0.7" />
              <ellipse cx={WPLATE.cx} cy="668" rx="150" ry="20" fill="url(#pp-refl)" opacity="0.7" />
              <rect y="702" width={W} height="18" fill="url(#pp-edge)" />
              <g className="pp-bag" opacity="0.92">
                <path d="M40 300 C36 250 50 206 92 198 L232 198 C262 206 270 252 264 300Z" fill="#f5e9d6" opacity="0.12" />
                {BAG.map((p, i) => (
                  <g key={i}>
                    <circle cx={p.x} cy={p.y} r={p.r} fill="url(#pp-crust-fill)" opacity="0.7" />
                    <circle cx={p.x} cy={p.y} r={p.r} fill="url(#pp-dome)" opacity="0.7" />
                  </g>
                ))}
                <path d="M40 300 C36 250 50 206 92 198 L232 198 C262 206 270 252 264 300Z" fill="#fffaf0" opacity="0.1" />
                <path d="M60 290 C54 254 62 220 90 210 M240 214 C254 230 256 262 252 292" stroke="#fffaf0" strokeOpacity="0.5" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                <path d="M140 198 C150 186 160 184 166 176 C172 184 178 188 186 198" stroke="#fffaf0" strokeOpacity="0.4" strokeWidth="1.6" fill="none" />
              </g>

              {/* A stack of clean plates, at the far end. */}
              {[0, 1, 2, 3, 4].map((k) => (
                <g key={k}>
                  <ellipse cx="1350" cy={n1(660 - k * 6.5)} rx="74" ry="21" fill="#3d4347" />
                  <ellipse cx="1350" cy={n1(657 - k * 6.5)} rx="74" ry="20" fill="url(#pp-steel)" />
                  {k === 4 && <ellipse cx="1350" cy={n1(658 - k * 6.5)} rx="58" ry="14" fill="url(#pp-plate)" />}
                </g>
              ))}

              {/* The five bowls of filling. */}
              {FILLINGS.map((f) => {
                const b = BOWLS[f.id];
                return (
                  <g key={f.id} className="pp-bowl" data-on={stage === 2 && !fill.includes(f.id) && !busy ? "" : undefined} data-used={fill.includes(f.id) || undefined}>
                    <ellipse cx={b.x + 6} cy={b.y + BD + 2} rx={BRX * 0.9} ry="8" fill="url(#pp-shadow)" />
                    <path d={`M${b.x - BRX} ${b.y} C${b.x - BRX} ${b.y + BD} ${b.x - BRX * 0.55} ${b.y + BD + 5} ${b.x} ${b.y + BD + 5} C${b.x + BRX * 0.55} ${b.y + BD + 5} ${b.x + BRX} ${b.y + BD} ${b.x + BRX} ${b.y}Z`} fill="url(#pp-steel)" />
                    <path d={`M${b.x - BRX} ${b.y} C${b.x - BRX} ${b.y + BD} ${b.x - BRX * 0.55} ${b.y + BD + 5} ${b.x} ${b.y + BD + 5} C${b.x + BRX * 0.55} ${b.y + BD + 5} ${b.x + BRX} ${b.y + BD} ${b.x + BRX} ${b.y}Z`} fill="url(#pp-steel-v)" />
                    <ellipse cx={b.x} cy={b.y} rx={BRX} ry={BRY} fill="url(#pp-steel-in)" />
                    <g transform={`translate(${b.x} ${b.y + 2})`}>
                      <ellipse rx={BRX * 0.88} ry={BRY * 0.74} fill={BASE[f.id]} />
                      <Bits id={f.id} bits={IN_BOWL[f.id]} />
                      <ellipse className="pp-dent" cx="8" cy="1" rx="15" ry="4.6" fill="#2a1606" opacity="0" />
                    </g>
                    <ellipse cx={b.x} cy={b.y} rx={BRX} ry={BRY} fill="none" stroke="#f6f1e6" strokeOpacity="0.8" strokeWidth="2.2" />
                    <path d={`M${b.x - BRX + 6} ${b.y + 10} C${b.x - 20} ${b.y + 20} ${b.x + 20} ${b.y + 20} ${b.x + BRX - 6} ${b.y + 10}`} stroke="#fff" strokeOpacity="0.3" strokeWidth="1.6" fill="none" />
                    <ellipse className="pp-bowl-ring" cx={b.x} cy={b.y} rx={BRX + 7} ry={BRY + 6} fill="none" stroke="#ffe7b0" strokeWidth="2" />
                    {f.id === "ragda" && (
                      <g className="pp-steam" fill="none" stroke="#fff4e0" strokeWidth="3.2" strokeLinecap="round" filter="url(#pp-soft)">
                        {[-20, 2, 22].map((dx, k) => (
                          <path key={k} style={{ "--i": k } as CSSProperties} d={`M${b.x + dx} ${b.y - 6} c-6 -12 6 -20 0 -32 c-5 -10 4 -18 0 -28`} />
                        ))}
                      </g>
                    )}
                  </g>
                );
              })}

              {/* The steel plate of puris. */}
              <ellipse cx={PLATE.cx + 10} cy={PLATE.cy + 24} rx={PLATE.rx} ry={PLATE.ry * 0.64} fill="url(#pp-shadow)" />
              <ellipse cx={PLATE.cx} cy={PLATE.cy + 6} rx={PLATE.rx} ry={PLATE.ry} fill="#383d41" />
              <ellipse cx={PLATE.cx} cy={PLATE.cy} rx={PLATE.rx} ry={PLATE.ry} fill="url(#pp-steel)" />
              <ellipse cx={PLATE.cx} cy={PLATE.cy + 3} rx={PLATE.rx * 0.85} ry={PLATE.ry * 0.81} fill="url(#pp-plate)" />
              <ellipse cx={PLATE.cx - 30} cy={PLATE.cy - 30} rx={PLATE.rx * 0.4} ry={PLATE.ry * 0.14} fill="#fff8e8" opacity="0.16" />
              {SLOTS.map((s) => (
                <g key={s.i} className="pp-slot" data-gone={!left.includes(s.i) || undefined} data-hover={hover === s.i || undefined} style={{ transformOrigin: `${s.x}px ${s.y}px` }}>
                  <ellipse cx={n1(s.x + 4)} cy={n1(s.y + s.ry * 0.8)} rx={n1(s.rx * 1.04)} ry={n1(s.ry * 0.36)} fill="url(#pp-shadow)" />
                  <path d={s.d} fill="url(#pp-crust-fill)" filter="url(#pp-crust)" />
                  <Blisters list={s.b} />
                  <path d={s.d} fill="url(#pp-dome)" />
                </g>
              ))}

              {/* The small plate the puri is made on. */}
              <ellipse cx={WPLATE.cx + 8} cy={WPLATE.cy + 14} rx={WPLATE.rx} ry={WPLATE.ry * 0.8} fill="url(#pp-shadow)" />
              <ellipse cx={WPLATE.cx} cy={WPLATE.cy + 5} rx={WPLATE.rx} ry={WPLATE.ry} fill="#383d41" />
              <ellipse cx={WPLATE.cx} cy={WPLATE.cy} rx={WPLATE.rx} ry={WPLATE.ry} fill="url(#pp-steel)" />
              <ellipse cx={WPLATE.cx} cy={WPLATE.cy + 2} rx={WPLATE.rx * 0.83} ry={WPLATE.ry * 0.76} fill="url(#pp-plate)" />

              {/* The meetha, in its steel bowl, and the handi of teekha pani. */}
              <ellipse cx={HANDI.cx + 12} cy="646" rx="156" ry="24" fill="url(#pp-shadow)" />
              <path
                d={`M${HANDI.cx - HANDI.mrx} ${HANDI.my} C${HANDI.cx - HANDI.mrx - 8} ${HANDI.my + 40} ${HANDI.cx - 144} ${HANDI.my + 66} ${HANDI.cx - 144} ${HANDI.my + 124} C${HANDI.cx - 144} ${HANDI.my + 206} ${HANDI.cx - 78} ${HANDI.my + 262} ${HANDI.cx} ${HANDI.my + 262} C${HANDI.cx + 78} ${HANDI.my + 262} ${HANDI.cx + 144} ${HANDI.my + 206} ${HANDI.cx + 144} ${HANDI.my + 124} C${HANDI.cx + 144} ${HANDI.my + 66} ${HANDI.cx + HANDI.mrx + 8} ${HANDI.my + 40} ${HANDI.cx + HANDI.mrx} ${HANDI.my}Z`}
                fill="url(#pp-steel)"
              />
              <path
                d={`M${HANDI.cx - HANDI.mrx} ${HANDI.my} C${HANDI.cx - HANDI.mrx - 8} ${HANDI.my + 40} ${HANDI.cx - 144} ${HANDI.my + 66} ${HANDI.cx - 144} ${HANDI.my + 124} C${HANDI.cx - 144} ${HANDI.my + 206} ${HANDI.cx - 78} ${HANDI.my + 262} ${HANDI.cx} ${HANDI.my + 262} C${HANDI.cx + 78} ${HANDI.my + 262} ${HANDI.cx + 144} ${HANDI.my + 206} ${HANDI.cx + 144} ${HANDI.my + 124} C${HANDI.cx + 144} ${HANDI.my + 66} ${HANDI.cx + HANDI.mrx + 8} ${HANDI.my + 40} ${HANDI.cx + HANDI.mrx} ${HANDI.my}Z`}
                fill="url(#pp-steel-v)"
              />
              <path d={`M${HANDI.cx - 136} ${HANDI.my + 118} C${HANDI.cx - 60} ${HANDI.my + 150} ${HANDI.cx + 60} ${HANDI.my + 150} ${HANDI.cx + 136} ${HANDI.my + 118}`} stroke="#fff" strokeOpacity="0.2" strokeWidth="3" fill="none" />
              <ellipse cx={HANDI.cx - 70} cy={HANDI.my + 132} rx="14" ry="62" fill="#fff6e4" opacity="0.18" filter="url(#pp-soft)" />
              <ellipse cx={HANDI.cx} cy={HANDI.my} rx={HANDI.mrx + 7} ry={HANDI.mry + 5} fill="url(#pp-steel-in)" />

              {/* The ladles at rest, each in its vessel, under the surface where it is dipped. */}
              {(["teekha", "meetha"] as const).map((p) => (
                <g key={p} mask="url(#pp-under)" className="pp-rest" data-away={pour?.pani === p ? "" : undefined}>
                  <g transform={`translate(${UTENSIL[p].rest[0]} ${UTENSIL[p].rest[1]}) rotate(${UTENSIL[p].rest[2]}) scale(${UTENSIL[p].scale})`}>
                    <Ladle pani={p} full={false} />
                  </g>
                </g>
              ))}

              {/* The surfaces of the panis. */}
              <ellipse cx={HANDI.cx} cy={HANDI.my + 4} rx={HANDI.mrx * 0.93} ry={HANDI.mry * 0.85} fill="url(#pp-teekha-top)" />
              <g className="pp-flecks">
                {FLECKS.map((f, i) => (
                  <ellipse key={i} cx={f.x} cy={f.y} rx={f.r} ry={n2(f.r * 0.55)} transform={`rotate(${f.a} ${f.x} ${f.y})`} fill={f.c} opacity="0.8" />
                ))}
              </g>
              <ellipse className="pp-sheen" cx={HANDI.cx - 30} cy={HANDI.my - 2} rx="40" ry="6" fill="#fffbea" opacity="0.32" />
              <ellipse cx={HANDI.cx} cy={HANDI.my} rx={HANDI.mrx + 7} ry={HANDI.mry + 5} fill="none" stroke="#f6f1e6" strokeOpacity="0.72" strokeWidth="5" />

              <ellipse cx={MEETHA.cx + 8} cy={MEETHA.my + MEETHA.d + 8} rx={MEETHA.mrx * 0.92} ry="11" fill="url(#pp-shadow)" />
              <path d={`M${MEETHA.cx - MEETHA.mrx} ${MEETHA.my} C${MEETHA.cx - MEETHA.mrx} ${MEETHA.my + MEETHA.d} ${MEETHA.cx - MEETHA.mrx * 0.5} ${MEETHA.my + MEETHA.d + 8} ${MEETHA.cx} ${MEETHA.my + MEETHA.d + 8} C${MEETHA.cx + MEETHA.mrx * 0.5} ${MEETHA.my + MEETHA.d + 8} ${MEETHA.cx + MEETHA.mrx} ${MEETHA.my + MEETHA.d} ${MEETHA.cx + MEETHA.mrx} ${MEETHA.my}Z`} fill="url(#pp-steel)" />
              <path d={`M${MEETHA.cx - MEETHA.mrx} ${MEETHA.my} C${MEETHA.cx - MEETHA.mrx} ${MEETHA.my + MEETHA.d} ${MEETHA.cx - MEETHA.mrx * 0.5} ${MEETHA.my + MEETHA.d + 8} ${MEETHA.cx} ${MEETHA.my + MEETHA.d + 8} C${MEETHA.cx + MEETHA.mrx * 0.5} ${MEETHA.my + MEETHA.d + 8} ${MEETHA.cx + MEETHA.mrx} ${MEETHA.my + MEETHA.d} ${MEETHA.cx + MEETHA.mrx} ${MEETHA.my}Z`} fill="url(#pp-steel-v)" />
              <ellipse cx={MEETHA.cx} cy={MEETHA.my} rx={MEETHA.mrx} ry={MEETHA.mry} fill="url(#pp-steel-in)" />
              <ellipse cx={MEETHA.cx} cy={MEETHA.my + 3} rx={MEETHA.mrx * 0.9} ry={MEETHA.mry * 0.82} fill="url(#pp-meetha-top)" />
              <ellipse cx={MEETHA.cx} cy={MEETHA.my + 3} rx={MEETHA.mrx * 0.9} ry={MEETHA.mry * 0.82} fill="none" stroke="#c98a5a" strokeOpacity="0.5" strokeWidth="1.4" />
              <path className="pp-sheen" d={`M${MEETHA.cx - 46} ${MEETHA.my - 1} q30 -8 62 -3`} stroke="#f2c49c" strokeOpacity="0.55" strokeWidth="3" fill="none" strokeLinecap="round" />
              <ellipse cx={MEETHA.cx} cy={MEETHA.my} rx={MEETHA.mrx} ry={MEETHA.mry} fill="none" stroke="#f5f0e6" strokeOpacity="0.74" strokeWidth="3.4" />

              <g className="pp-ripples pp-ripples-handi">
                {[0, 1].map((k) => (
                  <ellipse key={k} cx={HANDI.cx + 22} cy={HANDI.my + 8} rx="30" ry="8" fill="none" stroke="#e4f3b6" strokeOpacity="0.32" strokeWidth="1.2" style={{ "--i": k * 1.6, transformOrigin: `${HANDI.cx + 22}px ${HANDI.my + 8}px` } as CSSProperties} />
                ))}
              </g>
              <rect width={W} height={H} fill="url(#pp-vignette)" pointerEvents="none" />
            </svg>

            {/* The puri being made: its crust and its contents, each a layer of its own, moved as one. */}
            {working && (
              <div
                key={sel}
                className="pp-work"
                data-fly={fly ? "" : undefined}
                style={{
                  left: pc(WBOX.x, W),
                  top: pc(WBOX.y, H),
                  width: pc(WBOX.w, W),
                  height: pc(WBOX.h, H),
                  ...(fly ? ({ "--fx2": `${fly.dx}%`, "--fy2": `${fly.dy}%`, "--fs": fly.s } as CSSProperties) : null),
                }}
              >
                <svg className="pp-work-crust" viewBox={`${WBOX.x} ${WBOX.y} ${WBOX.w} ${WBOX.h}`} aria-hidden>
                  <defs>
                    <PuriDefs id="pp-big" freq={0.03} scale={2.3} />
                  </defs>
                  <ellipse cx={WORK.cx + 10} cy={WORK.cy + WORK.ry * 0.82} rx={WORK.rx * 1.06} ry={WORK.ry * 0.3} fill="url(#pp-big-shadow)" />
                  <path d={BIG} fill="url(#pp-big-crust-fill)" filter="url(#pp-big-crust)" />
                  <Blisters list={BIG_B} />
                  <path d={BIG} fill="url(#pp-big-dome)" />
                </svg>
                <svg className="pp-work-in" viewBox={`${WBOX.x} ${WBOX.y} ${WBOX.w} ${WBOX.h}`} aria-hidden>
                  <defs>
                    <radialGradient id="pp-hollow" cx="0.5" cy="0.12" r="0.98">
                      <stop offset="0" stopColor="#d9a35c" />
                      <stop offset="0.4" stopColor="#99602a" />
                      <stop offset="0.8" stopColor="#4a250c" />
                      <stop offset="1" stopColor="#24110a" />
                    </radialGradient>
                    <linearGradient id="pp-cap" x1="0.2" x2="0.8" y1="0" y2="1">
                      <stop offset="0" stopColor="#f0c37a" />
                      <stop offset="1" stopColor="#c27f38" />
                    </linearGradient>
                    <clipPath id="pp-hole-clip">
                      <path d={HOLE_PATH} />
                    </clipPath>
                    <PaniDefs id="pp-in" />
                  </defs>
                  <g className="pp-cracks" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {CRACKS.map((d, i) => (
                      <g key={i}>
                        <path d={d} stroke="#fbe6b8" strokeOpacity="0.5" strokeWidth="1.6" transform="translate(0.6 0.8)" />
                        <path d={d} stroke="#4a240b" strokeOpacity="0.85" strokeWidth="1.1" />
                      </g>
                    ))}
                  </g>
                  <g className="pp-hole">
                    <path d={HOLE_PATH} fill="url(#pp-hollow)" />
                    <g clipPath="url(#pp-hole-clip)">
                      {/* The filling, settling inside; each spoonful raises it a little. */}
                      <g className="pp-contents" style={{ transform: `translateY(${n1(20 - fillDepth * 4.2)}px)` }}>
                        {fill.map((f, k) => (
                          <g key={f} className="pp-in" transform={`translate(${HOLE.cx + (k % 2 ? 7 : -6)} ${HOLE.cy + 6 - k * 2.2})`}>
                            <Bits id={f} bits={IN_PURI[f]} k={0.95} />
                          </g>
                        ))}
                      </g>
                      {/* The pani: its surface rising inside the shell to the brim, catching the bulb. */}
                      <g className="pp-liquid" data-pani={surface ?? undefined} style={{ "--lv": level } as CSSProperties}>
                        <ellipse cx={HOLE.cx} cy={HOLE.cy + 2} rx={HOLE.rx * 1.42} ry={HOLE.ry * 1.5} fill={surface === "meetha" ? "url(#pp-in-meetha-surf)" : surface === "both" ? "url(#pp-in-both-surf)" : "url(#pp-in-teekha-surf)"} opacity="0.9" />
                        <ellipse cx={HOLE.cx} cy={HOLE.cy - HOLE.ry * 1.2} rx={HOLE.rx * 1.3} ry={HOLE.ry * 0.5} fill="#16200a" opacity="0.3" />
                        {surface !== "meetha" && (
                          <g className="pp-surface-bits">
                            {[-24, -9, 6, 19, 30, -16, 13].map((x, i) => (
                              <ellipse key={i} cx={HOLE.cx + x} cy={HOLE.cy + 2 + ((i * 5) % 11) - 4} rx={i % 2 ? 1.6 : 2.2} ry="0.9" fill={i === 4 ? "#b8341a" : "#2c5014"} opacity="0.85" />
                            ))}
                          </g>
                        )}
                        {fill.includes("boondi") && (
                          <g className="pp-float" transform={`translate(${HOLE.cx} ${HOLE.cy + 1})`}>
                            <Bits id="boondi" bits={FLOAT} k={0.9} />
                          </g>
                        )}
                        <ellipse className="pp-glint" cx={HOLE.cx - 14} cy={HOLE.cy - 3} rx="12" ry="2.6" fill="#fffbea" />
                        <ellipse className="pp-glint pp-glint-b" cx={HOLE.cx + 16} cy={HOLE.cy + 4} rx="5" ry="1.4" fill="#fffbea" />
                        <g className="pp-ripples" data-on={pouring ? "" : undefined}>
                          {[0, 1, 2].map((k) => (
                            <ellipse key={k} cx={HOLE.cx + 3} cy={HOLE.cy + 4} rx="14" ry="4" fill="none" stroke="#fffbe8" strokeOpacity="0.62" strokeWidth="1.2" style={{ "--i": k, transformOrigin: `${HOLE.cx + 3}px ${HOLE.cy + 4}px` } as CSSProperties} />
                          ))}
                        </g>
                      </g>
                      {/* Inside, the near wall's shadow. */}
                      <path d={LIP} transform="translate(0 -5)" stroke="#1d0d04" strokeOpacity="0.42" strokeWidth="9" fill="none" filter="url(#pp-in-blur)" />
                    </g>
                    <path className="pp-meniscus" d={HOLE_PATH} fill="none" stroke="#f4f8dc" strokeOpacity="0.55" strokeWidth="1.4" />
                    <path d={HOLE_PATH} fill="none" stroke="#5c2f0c" strokeWidth="1.3" strokeOpacity="0.6" />
                    <path d={FAR} fill="none" stroke="#f7dca6" strokeWidth="1.2" strokeOpacity="0.7" strokeLinecap="round" />
                    <path d={LIP} fill="none" stroke="#f9e3b0" strokeWidth="2.6" strokeLinecap="round" />
                    <path d={LIP} transform="translate(0 2.2)" fill="none" stroke="#7a3f14" strokeOpacity="0.5" strokeWidth="1" strokeLinecap="round" />
                  </g>
                  {/* The cap of shell, giving way: it drops in. */}
                  <path className="pp-cap" d={HOLE_PATH} fill="url(#pp-cap)" style={{ transformOrigin: `${HOLE.cx}px ${HOLE.cy}px` }} />
                  {/* Where to tap, until it is opened. */}
                  <ellipse className="pp-hint" cx={HOLE.cx} cy={HOLE.cy} rx={HOLE.rx * 0.95} ry={HOLE.ry * 0.95} fill="none" stroke="#fff3cf" strokeWidth="2" />
                </svg>
              </div>
            )}

            {/* The foreground: what falls from the opening, the spoon, the ladles and the pour. */}
            <svg className="pp-fore" viewBox={`0 0 ${W} ${H}`} aria-hidden>
              <defs>
                <PaniDefs id="pp-f" />
                <mask id="pp-f-under" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                  <rect width={W} height={H} fill="#fff" />
                  <ellipse cx={HANDI.cx} cy={HANDI.my + 4} rx={HANDI.mrx * 0.92} ry={HANDI.mry * 0.84} fill="#000" />
                  <ellipse cx={MEETHA.cx} cy={MEETHA.my + 3} rx={MEETHA.mrx * 0.9} ry={MEETHA.mry * 0.82} fill="#000" />
                </mask>
              </defs>
              <g className="pp-crumbs" data-on={working && opening !== "closed" ? "" : undefined}>
                {CRUMBS.map((c, i) => (
                  <g key={i} transform={`translate(${c.x} ${c.y})`}>
                    <g className="pp-crumb" style={{ "--dx": `${c.dx}px`, "--dy": `${c.dy}px`, "--r": `${c.r}deg`, "--i": i } as CSSProperties}>
                      <polygon points={c.pts} fill="#e0a75a" stroke="#93531b" strokeWidth="0.6" />
                      <polygon points={c.pts} fill="#fff1c8" opacity="0.3" transform="translate(-0.6 -0.8) scale(0.6)" />
                    </g>
                  </g>
                ))}
              </g>
              {eaten && <ellipse className="pp-drop" cx="742" cy="622" rx="9" ry="3" fill={surface === "meetha" ? "#7b3a18" : "#5f8a28"} opacity="0.7" />}

              {spoon && (
                <g transform={`translate(${HOLE.cx} ${HOLE.cy - 12})`}>
                 <g className="pp-spoon" style={{ "--sx": `${BOWLS[spoon].x - HOLE.cx}px` } as CSSProperties}>
                  <g className="pp-spoon-y" style={{ "--sy": `${BOWLS[spoon].y - HOLE.cy + 8}px` } as CSSProperties}>
                    <path d="M10 -2 L70 -46" stroke="#4a5054" strokeWidth="5" strokeLinecap="round" />
                    <path d="M10 -2 L70 -46" stroke="url(#pp-f-lsteel)" strokeWidth="3.4" strokeLinecap="round" />
                    <ellipse rx="17" ry="7" fill="url(#pp-f-lsteel)" />
                    <g transform="translate(0 -2)">
                      <Bits id={spoon} bits={IN_PURI[spoon].slice(0, 7)} k={0.85} />
                    </g>
                  </g>
                 </g>
                </g>
              )}

              {(["teekha", "meetha"] as const).map((p) => (
                <g key={p} mask="url(#pp-f-under)">
                <g className="pp-ladle" data-on={pour?.pani === p ? "" : undefined} data-phase={pour && pour.pani === p ? pour.phase : "rest"} style={pour?.pani === p ? ladle(p) : { transform: `translate(${UTENSIL[p].rest[0]}px, ${UTENSIL[p].rest[1]}px) rotate(${UTENSIL[p].rest[2]}deg) scale(${UTENSIL[p].scale})` }}>
                  <Ladle pani={p} full prefix="pp-f" />
                  <g className="pp-drips">
                    {[-8, 6].map((x, i) => (
                      <circle key={i} cx={x} cy="22" r="2.2" fill={p === "teekha" ? "#6b9a30" : "#7b3a18"} style={{ "--i": i } as CSSProperties} />
                    ))}
                  </g>
                </g>
                </g>
              ))}

              {(["teekha", "meetha"] as const).map((p) => {
                const s = STREAM[p];
                return (
                  <g key={p} className={`pp-stream pp-stream-${p}`} data-on={pouring === p ? "" : undefined}>
                    <clipPath id={`pp-stream-${p}`}>
                      <path d={s.shape} />
                    </clipPath>
                    <g clipPath={`url(#pp-stream-${p})`}>
                      <g className="pp-stream-body" style={{ "--h": `${n1(s.bottom - s.top)}px` } as CSSProperties}>
                        <rect x={HOLE.cx - 90} y={s.top} width="200" height={n1(s.bottom - s.top)} fill={`url(#pp-f-${p}-stream)`} />
                      </g>
                    </g>
                    <g className="pp-stream-shine">
                      <path d={s.core} stroke="#fffbe8" strokeWidth="1.5" strokeLinecap="round" fill="none" strokeDasharray="7 9" opacity="0.7" />
                      <path d={s.core} stroke="#fffbe8" strokeWidth="1.5" strokeLinecap="round" fill="none" strokeDasharray="7 9" strokeDashoffset="8" opacity="0.7" />
                    </g>
                    <g className="pp-splash">
                      {[-7, 8].map((x, i) => (
                        <circle key={i} cx={HOLE.cx + 3 + x} cy={HOLE.cy - 2} r="1.8" fill={p === "teekha" ? "#9cc65a" : "#a65a2c"} style={{ "--i": i } as CSSProperties} />
                      ))}
                    </g>
                  </g>
                );
              })}
            </svg>

            {/* What a pointer or a finger touches on the drawing. The controls beside it do all of the same. */}
            <div className="pp-hits">
              {stage === 0 &&
                !busy &&
                SLOTS.filter((s) => left.includes(s.i)).map((s) => (
                  <button
                    key={s.i}
                    type="button"
                    tabIndex={-1}
                    aria-hidden
                    className="pp-hit pp-hit-puri"
                    style={{ left: pc(s.x - s.rx, W), top: pc(s.y - s.ry, H), width: pc(s.rx * 2, W), height: pc(s.ry * 2, H) }}
                    onPointerEnter={() => setHover(s.i)}
                    onPointerLeave={() => setHover(null)}
                    onClick={() => choose(s.i)}
                  />
                ))}
              {working && ((stage === 1 && opening === "closed" && !busy) || (stage === 4 && !eaten && !busy)) && (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  className="pp-hit pp-hit-work"
                  style={{ left: pc(WORK.cx - WORK.rx, W), top: pc(WORK.cy - WORK.ry, H), width: pc(WORK.rx * 2, W), height: pc(WORK.ry * 2, H) }}
                  onClick={() => (stage === 1 ? crack() : eat())}
                />
              )}
              {stage === 2 &&
                !busy &&
                FILLINGS.filter((f) => !fill.includes(f.id)).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    tabIndex={-1}
                    aria-hidden
                    className="pp-hit pp-hit-bowl"
                    style={{ left: pc(BOWLS[f.id].x - BRX - 6, W), top: pc(BOWLS[f.id].y - BRY - 18, H), width: pc(BRX * 2 + 12, W), height: pc(BRY * 2 + BD + 22, H) }}
                    onClick={() => addFilling(f.id)}
                  />
                ))}
              {canPani && (
                <>
                  <button type="button" tabIndex={-1} aria-hidden className="pp-hit pp-hit-vessel" style={{ left: pc(HANDI.cx - 144, W), top: pc(HANDI.my - 40, H), width: pc(288, W), height: pc(300, H) }} onClick={() => addPani("teekha")} />
                  <button type="button" tabIndex={-1} aria-hidden className="pp-hit pp-hit-vessel" style={{ left: pc(MEETHA.cx - MEETHA.mrx, W), top: pc(MEETHA.my - 30, H), width: pc(MEETHA.mrx * 2, W), height: pc(MEETHA.d + 44, H) }} onClick={() => addPani("meetha")} />
                </>
              )}
            </div>
          </div>
        </div>
      }
    >
      <XpSteps steps={STEPS} at={Math.min(stage, 4)} done={done} onPick={back} label="Making a pani puri" />
      <XpStatus>{status}</XpStatus>
      <div className="pp-controls">
        <div className="xp-btns pp-act">
          {stage === 0 && (
            <XpButton primary onClick={() => left.length && choose(left[Math.floor(left.length / 2)])} disabled={busy}>
              Take a puri
            </XpButton>
          )}
          {stage === 1 && (
            <XpButton primary onClick={crack} disabled={busy || opening !== "closed"}>
              Make the opening
            </XpButton>
          )}
          {stage === 4 && !eaten && (
            <XpButton primary onClick={eat} disabled={busy}>
              Eat it, in one bite
            </XpButton>
          )}
          {stage === 4 && eaten && (
            <>
              <XpButton primary onClick={() => another(true)} disabled={busy}>
                Another, the same way
              </XpButton>
              <XpButton onClick={() => another(false)} disabled={busy}>
                A fresh one
              </XpButton>
            </>
          )}
        </div>
        <div className="pp-group" role="group" aria-label="The filling">
          <span className="pp-group-label">The filling</span>
          <div className="xp-btns">
            {FILLINGS.map((f) => (
              <XpButton key={f.id} className="pp-chip" onClick={() => addFilling(f.id)} pressed={fill.includes(f.id)} disabled={busy || stage !== 2 || fill.includes(f.id)} aria-label={"gloss" in f ? `${f.label} — ${f.gloss}` : f.label}>
                {f.label}
                {"gloss" in f && <span className="pp-gloss">{f.gloss}</span>}
              </XpButton>
            ))}
          </div>
        </div>
        <div className="pp-group" role="group" aria-label="The pani">
          <span className="pp-group-label">The pani</span>
          <div className="xp-btns">
            {PANIS.map((p) => (
              <XpButton key={p.id} className="pp-chip" onClick={() => addPani(p.id)} disabled={!canPani} pressed={!!plan && stage === 4 && plan.pani === p.id} aria-label={`${p.label} — ${p.gloss}`}>
                {p.label}
                <span className="pp-gloss">{p.gloss}</span>
              </XpButton>
            ))}
          </div>
        </div>
      </div>
      <PhotoSet items={PHOTOS} tone="night">
        <div className="pp-photos">
          <ProvTag kind="photo" text="My photographs" />
          <ul>
            {PHOTOS.map((p) => (
              <li key={p.id}>
                <span className="pp-photo">
                  <PhotoButton id={p.id} caption={p.caption} sizes="(min-width: 1024px) 12vw, 30vw" />
                </span>
                <span className="pp-photo-cap">{p.caption}</span>
              </li>
            ))}
          </ul>
        </div>
      </PhotoSet>
      <p className="xp-note">Drawn: the kind of stall found all over Bangalore after dark, not any one of them. Many Bangalore stalls serve hot ragda of white peas with it. The photographs are mine.</p>
    </Xp>
  );
}

/** The crust of a puri: golden-brown, deeper at the edge; a fine relief of bubbles lit by the bulb; darker where the oil was hottest. */
function PuriDefs({ id, freq, scale }: { id: string; freq: number; scale: number }) {
  return (
    <>
      <radialGradient id={`${id}-crust-fill`} cx="0.42" cy="0.34" r="0.74">
        <stop offset="0" stopColor="#f4ca7e" />
        <stop offset="0.38" stopColor="#e2a756" />
        <stop offset="0.74" stopColor="#c8873c" />
        <stop offset="1" stopColor="#9a5a24" />
      </radialGradient>
      <radialGradient id={`${id}-dome`} cx="0.38" cy="0.28" r="0.8">
        <stop offset="0" stopColor="#fff6dc" stopOpacity="0.36" />
        <stop offset="0.3" stopColor="#fff6dc" stopOpacity="0.05" />
        <stop offset="0.66" stopColor="#3a1806" stopOpacity="0" />
        <stop offset="0.9" stopColor="#3a1806" stopOpacity="0.26" />
        <stop offset="1" stopColor="#2c1204" stopOpacity="0.5" />
      </radialGradient>
      <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#120804" stopOpacity="0.62" />
        <stop offset="1" stopColor="#120804" stopOpacity="0" />
      </radialGradient>
      <filter id={`${id}-crust`} x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="2" seed="7" result="bump" />
        <feDiffuseLighting in="bump" surfaceScale={scale} diffuseConstant="1.1" lightingColor="#ffffff" result="diff">
          <feDistantLight azimuth="235" elevation="56" />
        </feDiffuseLighting>
        <feBlend in="SourceGraphic" in2="diff" mode="multiply" result="lit" />
        <feTurbulence type="fractalNoise" baseFrequency={n2(freq * 0.24)} numOctaves="2" seed="11" result="lo" />
        <feColorMatrix in="lo" type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.2  0 0 0 0 0.05  0 0 0 3.4 -1.62" result="patch" />
        <feMerge result="m">
          <feMergeNode in="lit" />
          <feMergeNode in="patch" />
        </feMerge>
        <feSpecularLighting in="bump" surfaceScale={scale} specularConstant="0.42" specularExponent="26" lightingColor="#fff3d6" result="spec">
          <feDistantLight azimuth="235" elevation="56" />
        </feSpecularLighting>
        <feComposite in="m" in2="spec" operator="arithmetic" k2="1" k3="0.5" result="out" />
        <feComposite in="out" in2="SourceAlpha" operator="in" />
      </filter>
    </>
  );
}

/** The two panis' colours: in their vessels, in the stream, and on the surface inside the puri. */
function PaniDefs({ id }: { id: string }) {
  return (
    <>
      <radialGradient id={`${id}-teekha-top`} cx="0.4" cy="0.36" r="0.7">
        <stop offset="0" stopColor="#93bd52" />
        <stop offset="0.6" stopColor="#628f2b" />
        <stop offset="1" stopColor="#3a6418" />
      </radialGradient>
      <radialGradient id={`${id}-meetha-top`} cx="0.4" cy="0.36" r="0.7">
        <stop offset="0" stopColor="#9c5428" />
        <stop offset="0.6" stopColor="#6c3114" />
        <stop offset="1" stopColor="#3c1808" />
      </radialGradient>
      {[
        ["teekha", "#3d6219", "#5f8c28", "#a6cc68"],
        ["meetha", "#43190a", "#7a3818", "#b06a3c"],
        ["both", "#3f4e15", "#667a26", "#a8b85e"],
      ].map(([k, far, mid, near]) => (
        <linearGradient key={k} id={`${id}-${k}-surf`} x1="0" x2="0.2" y1="0" y2="1">
          <stop offset="0" stopColor={far} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={near} />
        </linearGradient>
      ))}
      {[
        ["teekha", "#4f7c1f", "#86b443"],
        ["meetha", "#5a240d", "#9c552a"],
      ].map(([k, a, b]) => (
        <linearGradient key={k} id={`${id}-${k}-stream`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.3" stopColor={a} />
          <stop offset="0.48" stopColor={b} />
          <stop offset="0.6" stopColor={a} />
        </linearGradient>
      ))}
      <linearGradient id={`${id}-lsteel`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#3a3f43" />
        <stop offset="0.2" stopColor="#f1ece2" />
        <stop offset="0.45" stopColor="#6d7479" />
        <stop offset="0.75" stopColor="#e9e6de" />
        <stop offset="1" stopColor="#3a3f43" />
      </linearGradient>
      <filter id={`${id}-blur`} x="-30%" y="-60%" width="160%" height="220%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
    </>
  );
}

/** A steel ladle — a deep round cup on a long handle; full, it carries its pani. */
function Ladle({ pani, full, prefix = "pp" }: { pani: Pani; full: boolean; prefix?: string }) {
  const steel = prefix === "pp" ? "url(#pp-steel)" : `url(#${prefix}-lsteel)`;
  return (
    <>
      <path d="M12 -6 L152 -86" stroke="#3a3f43" strokeWidth="9" strokeLinecap="round" />
      <path d="M12 -6 L152 -86" stroke={steel} strokeWidth="6.4" strokeLinecap="round" />
      <path d="M-30 0 C-30 26 30 26 30 0Z" fill={steel} />
      <path d="M-30 0 C-30 26 30 26 30 0Z" fill="#000" opacity="0.18" />
      <ellipse rx="30" ry="10" fill={prefix === "pp" ? "url(#pp-steel-in)" : "#5d6468"} />
      {full && (
        <g className="pp-ladle-fill">
          <ellipse rx="26" ry="8" cy="0.8" fill={pani === "teekha" ? `url(#${prefix}-teekha-top)` : `url(#${prefix}-meetha-top)`} />
          <ellipse cx="-7" cy="-1.2" rx="8" ry="1.7" fill="#fffbe8" opacity="0.55" />
        </g>
      )}
      <ellipse rx="30" ry="10" fill="none" stroke="#f3eee4" strokeOpacity="0.75" strokeWidth="1.6" />
    </>
  );
}
