"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { seeded } from "@/components/roots/home/Street";
import { PhotoButton, PhotoSet, type ViewItem } from "@/components/roots/Viewer";
import { Xp, XpButton, XpStatus } from "@/components/roots/xp/Xp";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/**
 * Purple blossom over a Bangalore street — the tree she photographed at dusk on 6 January 2024, bare of leaves
 * and covered in flower, drawn as part of an avenue. Move across its branches (or touch them) and the clusters
 * nearest answer — they sway on their stems, resolve into single trumpet flowers, and now and then let a petal
 * go, which falls as a petal does (fluttering, turning, drifting) and stays on the road. Choose a cluster and a
 * single flower is drawn large, whole or opened to show its parts. A slider walks the year: each tree on the
 * avenue is a different kind and flowers in its own months — roughly; never one tree changing species.
 *
 * The identification is said as carefully as the photographs allow: leafless in January, flowers in dense
 * clusters at the branch tips — a pink trumpet tree (Tabebuia or Handroanthus), most likely; not a jacaranda.
 */

const n1 = (v: number) => +v.toFixed(1);
const n2 = (v: number) => +v.toFixed(2);
const W = 1600;
const H = 720;
const VP = { x: 700, y: 334 };

type SpeciesId = "pink" | "yellow" | "jacaranda" | "gulmohar" | "copper";
const SPECIES: Record<SpeciesId, { name: string; months: number[]; text: string; fl: string[]; lv: string[]; leavesInBloom: number; swatch: string }> = {
  pink: { name: "Pink trumpet tree", months: [1, 2, 3], text: "roughly January to March", fl: ["#c13d8c", "#ab2f7c", "#d457a1", "#9a2670", "#e27ab6", "#b8448f"], lv: ["#5e7c3a", "#6d8d43", "#4c6a31"], leavesInBloom: 0, swatch: "#c94592" },
  yellow: { name: "Yellow trumpet tree", months: [2, 3], text: "roughly February to March", fl: ["#f0c02c", "#e3a91b", "#f7d65a", "#d8961a"], lv: ["#62803c", "#718f46", "#55732f"], leavesInBloom: 0, swatch: "#eab626" },
  jacaranda: { name: "Jacaranda", months: [3, 4, 5], text: "roughly March to May", fl: ["#8a7fd2", "#776bc4", "#a196e0", "#6a5cb4"], lv: ["#6f9150", "#7fa05a", "#5d7f42"], leavesInBloom: 0.35, swatch: "#857ad0" },
  gulmohar: { name: "Gulmohar", months: [4, 5, 6], text: "roughly April to June", fl: ["#e0412a", "#ef5e2c", "#c82f1f", "#f5843a"], lv: ["#5d7f37", "#6b8e40", "#4f6f2e"], leavesInBloom: 0.85, swatch: "#e44c2b" },
  copper: { name: "Copper pod", months: [4, 5, 6], text: "roughly April to June", fl: ["#efc21a", "#e1ae10", "#f6d64a"], lv: ["#4f6e2f", "#5e7e37", "#43612a"], leavesInBloom: 0.9, swatch: "#e9bb18" },
};
const ORDER: SpeciesId[] = ["pink", "yellow", "jacaranda", "gulmohar", "copper"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const inBloom = (s: SpeciesId, m: number) => SPECIES[s].months.includes(m);
/** Her tree is not named: it flowers here when she remembers it flowering — December and January (her photographs: 6 January 2024). */
const HER_MONTHS = [12, 1];

/* ------------------------------------------------------------------ growing a tree */

type Tip = { x: number; y: number; px: number; py: number };
type Tree = { branches: { d: string; w: number }[]; tips: Tip[] };

function grow(seed: number, bx: number, by: number, s: number, o: { trunk: number; len: number; depth: number; spread: number; lean: number; w: number; flat?: number }): Tree {
  const r = seeded(seed);
  const branches: Tree["branches"] = [];
  const tips: Tip[] = [];
  const rec = (x: number, y: number, ang: number, len: number, w: number, lvl: number) => {
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    const bend = (r() - 0.5) * len * 0.34;
    const cx = (x + x2) / 2 + Math.cos(ang + Math.PI / 2) * bend;
    const cy = (y + y2) / 2 + Math.sin(ang + Math.PI / 2) * bend;
    branches.push({ d: `M${n1(x)} ${n1(y)}Q${n1(cx)} ${n1(cy)} ${n1(x2)} ${n1(y2)}`, w: n2(Math.max(0.6, w)) });
    if (lvl >= o.depth) {
      tips.push({ x: n1(x2), y: n1(y2), px: n1(x), py: n1(y) });
      return;
    }
    const k = lvl === 0 ? 3 : r() < 0.42 ? 3 : 2;
    for (let i = 0; i < k; i++) {
      const t = i / (k - 1) - 0.5;
      let a2 = ang + t * o.spread * (lvl === 0 ? 1.35 : 1) + (r() - 0.5) * 0.42;
      // A trumpet tree's crown spreads out and up, like an open umbrella: flatten toward the horizontal as it climbs.
      a2 = a2 + ((a2 < -Math.PI / 2 ? -Math.PI + 0.35 : -0.35) - a2) * (o.flat ?? 0.08) * lvl;
      a2 = Math.max(-Math.PI + 0.2, Math.min(-0.2, a2));
      rec(x2, y2, a2, len * (0.66 + r() * 0.16), w * 0.62, lvl + 1);
    }
  };
  const tx = bx + o.lean * o.trunk * s;
  const ty = by - o.trunk * s;
  branches.push({ d: `M${n1(bx)} ${n1(by)}Q${n1(bx + o.lean * o.trunk * s * 0.15)} ${n1(by - o.trunk * s * 0.55)} ${n1(tx)} ${n1(ty)}`, w: n2(o.w * s) });
  rec(tx, ty, -Math.PI / 2 + o.lean * 0.6, o.len * s, o.w * s * 0.72, 0);
  return { branches, tips };
}

type Blob = { cx: number; cy: number; r: number; c: string };
type Cluster = { x: number; y: number; ax: number; ay: number; R: number; blobs: Blob[]; glints: Blob[]; flowers: { x: number; y: number; s: number; a: number }[]; leaves: { cx: number; cy: number; rx: number; ry: number; a: number; c: string }[] };

/** The flowers of one branch tip: overlapping rounds of colour, lit from the low sun on the right; the leaves it has out of season. */
function clusters(seed: number, tips: Tip[], sp: SpeciesId, R0: number, nBlobs: number, detail: boolean): Cluster[] {
  const r = seeded(seed);
  const S = SPECIES[sp];
  return tips.map((t) => {
    const R = R0 * (0.78 + r() * 0.44);
    const x = n1(t.x + (r() - 0.5) * R * 0.5);
    const y = n1(t.y - R * 0.2);
    const blobs: Blob[] = [];
    for (let i = 0; i < nBlobs; i++) {
      const a = i * 2.39996 + r() * 0.6;
      const d = Math.sqrt((i + 0.5) / nBlobs) * R * 0.78;
      const cx = x + Math.cos(a) * d;
      const cy = y + Math.sin(a) * d * 0.82;
      // Lighter where the sun reaches (upper right), deeper underneath.
      const lit = (cx - x) / R - (cy - y) / R;
      const ci = lit > 0.35 ? (r() < 0.6 ? 4 : 2) : lit < -0.35 ? (r() < 0.6 ? 3 : 1) : Math.floor(r() * S.fl.length);
      blobs.push({ cx: n1(cx), cy: n1(cy), r: n1(R * (0.3 + r() * 0.2)), c: S.fl[Math.min(ci, S.fl.length - 1)] });
    }
    blobs.sort((p, q) => p.cy - q.cy);
    const glints = Array.from({ length: 3 }, () => ({ cx: n1(x + R * (0.1 + r() * 0.45)), cy: n1(y - R * (0.1 + r() * 0.4)), r: n1(R * (0.08 + r() * 0.07)), c: sp === "pink" ? "#f5c3df" : "#fff1c6" }));
    const flowers = detail ? Array.from({ length: 6 }, () => ({ x: n1(x + (r() - 0.5) * R * 1.3), y: n1(y + (r() - 0.5) * R * 1.05), s: n2((R / 26) * (0.5 + r() * 0.32)), a: Math.round(r() * 360) })) : [];
    const leaves = Array.from({ length: 3 }, (_, i) => ({ cx: n1(x + (r() - 0.5) * R), cy: n1(y + (r() - 0.5) * R * 0.7), rx: n1(R * (0.75 + r() * 0.3)), ry: n1(R * (0.45 + r() * 0.2)), a: Math.round(r() * 180), c: S.lv[i % S.lv.length] }));
    return { x, y, ax: t.px, ay: t.py, R: n1(R), blobs, glints, flowers, leaves };
  });
}

/* The avenue: the tree she photographed in front, others of other kinds receding along the street. */
const MAIN = grow(2024, 1092, 676, 1, { trunk: 215, len: 152, depth: 5, spread: 0.95, lean: -0.05, w: 30, flat: 0.1 });
const MAIN_CL = clusters(106, MAIN.tips, "pink", 27, 10, true);
const AVENUE: { id: string; sp: SpeciesId; x: number; y: number; s: number; seed: number; depth: number }[] = [
  { id: "far-r", sp: "pink", x: 812, y: 352, s: 0.24, seed: 31, depth: 4 },
  { id: "far-l", sp: "gulmohar", x: 594, y: 356, s: 0.25, seed: 37, depth: 4 },
  { id: "mid-l", sp: "jacaranda", x: 470, y: 398, s: 0.42, seed: 41, depth: 4 },
  { id: "mid-r", sp: "yellow", x: 900, y: 392, s: 0.4, seed: 43, depth: 4 },
  { id: "near-l", sp: "copper", x: 170, y: 560, s: 0.78, seed: 47, depth: 5 },
];
const AVE = AVENUE.map((t) => {
  const tree = grow(t.seed, t.x, t.y, t.s, { trunk: 205, len: 150, depth: t.depth, spread: t.sp === "gulmohar" ? 1.15 : 0.95, lean: 0, w: 28, flat: t.sp === "gulmohar" ? 0.16 : 0.1 });
  return { ...t, tree, cl: clusters(t.seed + 5, tree.tips, t.sp, 27 * t.s * (t.depth === 4 ? 1.35 : 1), t.s > 0.6 ? 8 : 6, false) };
});

/* Petals already on the road and footpath beneath her tree — a pink carpet, as under these trees in January. */
const CARPET = (() => {
  const r = seeded(77);
  return Array.from({ length: 170 }, () => {
    const y = 560 + Math.pow(r(), 0.8) * 158;
    const depth = (y - VP.y) / (H - VP.y);
    const x = 1092 + (r() - 0.5) * 760 * depth + (r() - 0.5) * 80;
    return { x: n1(x), y: n1(y), rx: n1(2.2 + depth * 3.4), ry: n1(1.2 + depth * 1.7), a: Math.round(r() * 180), c: SPECIES.pink.fl[Math.floor(r() * 6)], o: n2(0.55 + r() * 0.4) };
  });
})();

/* Sun through the canopy, on the road. */
const DAPPLE = (() => {
  const r = seeded(81);
  return Array.from({ length: 16 }, () => {
    const y = 548 + r() * 166;
    const depth = (y - VP.y) / (H - VP.y);
    return { x: n1(980 + (r() - 0.5) * 700 * depth), y: n1(y), rx: n1(14 + depth * 46 * (0.6 + r() * 0.6)), ry: n1(4 + depth * 9), o: n2(0.16 + r() * 0.2) };
  });
})();

/** A point a fraction t of the way from the vanishing point down to x at the foot of the picture. */
const toward = (x: number, t: number) => [n1(VP.x + (x - VP.x) * t), n1(VP.y + (H - VP.y) * t)] as const;

/* Houses along the left of the street, receding: [t0, t1, height at t=1, colour]. */
const HOUSES_L: [number, number, number, string][] = [
  [0.1, 0.22, 230, "#e7cfb0"],
  [0.22, 0.4, 260, "#cfdcc7"],
  [0.4, 0.62, 250, "#efd2c6"],
  [0.62, 1.0, 270, "#e9dcc0"],
];
const HOUSES_R: [number, number, number, string][] = [
  [0.1, 0.26, 240, "#efe0c2"],
  [0.26, 0.48, 280, "#d9cfe2"],
  [0.48, 0.78, 260, "#f1d8b8"],
];

/* ------------------------------------------------------------------ the flower, drawn large */

const LOBES = [0, 1, 2, 3, 4].map((k) => {
  // Five frilled lobes round the mouth, seen three-quarters on (two above, three below, as in the family).
  const a = (-90 + k * 72 + (k > 1 ? 8 : 0)) * (Math.PI / 180);
  const cx = 250 + Math.cos(a) * 78;
  const cy = 168 + Math.sin(a) * 64;
  const rot = (a * 180) / Math.PI + 90;
  return { cx: n1(cx), cy: n1(cy), rot: Math.round(rot) };
});
const LOBE = "M0 30 C-34 26 -48 -4 -40 -26 C-34 -40 -22 -36 -18 -46 C-10 -56 4 -52 8 -46 C18 -52 30 -46 32 -34 C44 -30 44 -6 34 8 C26 22 14 30 0 30Z";

function FlowerLarge({ open }: { open: boolean }) {
  return (
    <svg className="av-fl-art" viewBox="0 0 420 380" role="img" aria-label={open ? "A single trumpet-tree flower, opened: inside the tube, four stamens — two long and two short — and the style with its two-lipped stigma" : "A single trumpet-tree flower: a small calyx, a long tube, and five frilled lobes round a paler, lined throat"}>
      <defs>
        <linearGradient id="av-tube" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#8f2468" />
          <stop offset="0.55" stopColor="#c4448f" />
          <stop offset="1" stopColor="#e78bc0" />
        </linearGradient>
        <radialGradient id="av-lobe" cx="0.5" cy="0.85" r="0.9">
          <stop offset="0" stopColor="#f0a6d0" />
          <stop offset="0.5" stopColor="#d4579f" />
          <stop offset="1" stopColor="#b2347f" />
        </radialGradient>
        <radialGradient id="av-throat" cx="0.5" cy="0.6" r="0.6">
          <stop offset="0" stopColor="#fbe6a6" />
          <stop offset="0.55" stopColor="#f3c6d9" />
          <stop offset="1" stopColor="#d9649f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="av-calyx" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a5a3a" />
          <stop offset="1" stopColor="#4a3424" />
        </linearGradient>
      </defs>
      {/* the stalk and calyx */}
      <path d="M40 360 C70 330 98 312 118 300" stroke="#4d3a2a" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path className="av-part" data-part="calyx" d="M104 292 C112 276 134 270 148 282 C152 296 142 314 126 318 C114 316 104 306 104 292Z" fill="url(#av-calyx)" />
      {/* the tube: whole, or the near half cut away */}
      <g className="av-whole" data-on={!open || undefined}>
        <path d="M132 300 C170 270 196 236 214 214 L292 140 C268 150 236 170 208 196 C188 214 160 254 128 286Z" fill="url(#av-tube)" />
        {LOBES.map((l, i) => (
          <path key={i} className="av-lobe" d={LOBE} transform={`translate(${l.cx} ${l.cy}) rotate(${l.rot})`} fill="url(#av-lobe)" stroke="#a62f78" strokeOpacity="0.35" strokeWidth="1" />
        ))}
        <ellipse className="av-part" data-part="throat" cx="250" cy="170" rx="40" ry="32" fill="url(#av-throat)" />
        {[-34, -16, 0, 16, 34].map((d) => (
          <path key={d} d={`M${250 + d * 0.9} ${170 + Math.abs(d) * 0.2} L${n1(240 + d * 0.3)} ${n1(196 - Math.abs(d) * 0.1)}`} stroke="#a3346f" strokeWidth="1.2" strokeOpacity="0.55" strokeLinecap="round" />
        ))}
      </g>
      <g className="av-cut" data-on={open || undefined}>
        {/* the far wall of the tube, and its inside */}
        <path d="M132 300 C170 270 196 236 214 214 L300 132 C306 160 296 188 276 206 C246 232 196 268 140 304Z" fill="#f3c7dc" stroke="#c4448f" strokeWidth="2" />
        <path d="M300 132 C330 120 360 132 372 150 C352 154 330 168 314 186 C300 196 288 204 276 206 C296 188 306 160 300 132Z" fill="url(#av-lobe)" />
        <path d="M300 132 C292 104 300 76 320 64 C326 86 330 108 322 130Z" fill="url(#av-lobe)" opacity="0.9" />
        {/* the ovary at the base, the style up the middle, the two-lipped stigma near the mouth */}
        <g className="av-part" data-part="pistil">
          <ellipse cx="138" cy="290" rx="9" ry="7" fill="#9bb35a" />
          <path d="M144 286 C190 252 232 214 280 176" stroke="#c9d886" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M280 176 l12 -10 M280 176 l5 -14" stroke="#e9f0b8" strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* four stamens, two long and two short, fixed to the tube's wall; and the short sterile one */}
        <g className="av-part" data-part="stamens">
          {[
            [168, 278, 262, 196],
            [176, 284, 270, 206],
            [184, 276, 236, 222],
            [192, 282, 244, 232],
          ].map(([x1, y1, x2, y2], i) => (
            <g key={i}>
              <path d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 6} ${(y1 + y2) / 2 - 10} ${x2} ${y2}`} stroke="#f4e2ea" strokeWidth="1.8" fill="none" />
              <path d={`M${x2 - 6} ${y2 + 3} L${x2} ${y2} L${x2 + 6} ${y2 + 4}`} stroke="#e8c45a" strokeWidth="4" strokeLinecap="round" fill="none" />
            </g>
          ))}
          <path d="M200 270 Q212 256 220 250" stroke="#f4e2ea" strokeWidth="1.6" fill="none" strokeDasharray="0" />
        </g>
      </g>
    </svg>
  );
}

const PARTS_WHOLE = [
  { id: "corolla", label: "Corolla", text: "the trumpet: five frilled lobes joined into a long tube", x: 74, y: 8 },
  { id: "throat", label: "Throat", text: "paler inside, finely lined", x: 70, y: 44 },
  { id: "calyx", label: "Calyx", text: "the small cup that held the bud", x: 10, y: 74 },
];
const PARTS_OPEN = [
  { id: "stamens", label: "Stamens", text: "four, two long and two short, kept inside the tube", x: 62, y: 70 },
  { id: "pistil", label: "Style and stigma", text: "up the middle; the stigma at its tip has two lips", x: 64, y: 22 },
  { id: "calyx", label: "Ovary", text: "at the base, inside the calyx", x: 8, y: 74 },
];

/* ------------------------------------------------------------------ the experience */

const PHOTOS: ViewItem[] = (["blr-tree-bloom", "blr-tree-bloom-2", "blr-tree-bloom-3"] as const).map((id) => ({ id, caption: id === "blr-tree-bloom" ? "The tree, 6 January 2024" : id === "blr-tree-bloom-2" ? "Its blossom over the street" : "As the sky turns", place: "Bangalore" }));

type Petal = { x: number; y: number; vx: number; vy: number; rot: number; vr: number; f: number; vf: number; s: number; c: string; land: number; ph: number; vt: number };
type Landed = { x: number; y: number; s: number; rot: number; c: string };

const petalPath = (g: CanvasRenderingContext2D, s: number, flip: number, c: string) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(0, 0, s * Math.max(0.18, Math.abs(flip)), s * 0.62, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "rgba(255, 214, 236, 0.35)";
  g.beginPath();
  g.ellipse(-s * 0.18 * flip, -s * 0.12, s * 0.32 * Math.max(0.18, Math.abs(flip)), s * 0.22, 0, 0, Math.PI * 2);
  g.fill();
};

export function FloweringAvenue() {
  const a = useAtlas();
  const enhanced = useEnhancedMotion();
  const [month, setMonth] = useState(1);
  const [focus, setFocus] = useState<number | null>(null);
  const [cut, setCut] = useState(false);
  const [status, setStatus] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const mainSvg = useRef<SVGSVGElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const ground = useRef<HTMLCanvasElement>(null);
  const groups = useRef<(SVGGElement | null)[]>([]);
  const theta = useRef(new Float32Array(MAIN_CL.length));
  const omega = useRef(new Float32Array(MAIN_CL.length));
  const near = useRef(new Uint8Array(MAIN_CL.length));
  const petals = useRef<Petal[]>([]);
  const landed = useRef<Landed[]>([]);
  const raf = useRef(0);
  const last = useRef(0);
  const ptr = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastSpawn = useRef(0);
  const visible = useRef(false);
  const explored = useRef(false);
  const map = useRef({ k: 1, ox: 0, oy: 0, w: 0, h: 0, dpr: 1 });
  const mainBloom = HER_MONTHS.includes(month);

  const touched = useCallback(() => {
    if (explored.current) return;
    explored.current = true;
    a.explore("flowering-avenue");
  }, [a]);

  const stamp = useCallback((p: Landed) => {
    const g = ground.current?.getContext("2d");
    if (!g) return;
    const { k, ox, oy, dpr } = map.current;
    g.save();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.translate(ox + p.x * k, oy + p.y * k);
    g.rotate(p.rot);
    g.scale(k, k * 0.55);
    g.globalAlpha = 0.9;
    petalPath(g, p.s, 1, p.c);
    g.restore();
  }, []);
  const redrawGround = useCallback(() => {
    const c = ground.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    g.clearRect(0, 0, c.width, c.height);
    landed.current.forEach(stamp);
  }, [stamp]);

  // The drawing's units → the stage's pixels (the SVG is "slice"-fitted, so read it from the SVG itself).
  const measure = useCallback(() => {
    const svg = mainSvg.current;
    const st = stage.current;
    if (!svg || !st) return;
    const m = svg.getScreenCTM();
    const r = st.getBoundingClientRect();
    if (!m) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    map.current = { k: m.a, ox: m.e - r.left, oy: m.f - r.top, w: r.width, h: r.height, dpr };
    for (const c of [sky.current, ground.current]) {
      if (!c) continue;
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
    }
    redrawGround();
  }, [redrawGround]);

  const spawn = useCallback((i: number) => {
    const c = MAIN_CL[i];
    if (!c || petals.current.length > 46) return;
    const r = Math.random;
    const land = 570 + r() * 146;
    const depth = (land - VP.y) / (H - VP.y);
    petals.current.push({
      x: c.x + (r() - 0.5) * c.R,
      y: c.y + (r() - 0.3) * c.R * 0.6,
      vx: (r() - 0.5) * 20,
      vy: 6,
      rot: r() * Math.PI * 2,
      vr: (r() - 0.5) * 3,
      f: r() * Math.PI * 2,
      vf: 3 + r() * 4,
      s: 3.2 + depth * 3.4,
      c: SPECIES.pink.fl[Math.floor(r() * 6)],
      land,
      ph: r() * Math.PI * 2,
      vt: 42 + r() * 26,
    });
  }, []);

  // One loop for the swaying clusters and the falling petals; it sleeps when nothing moves.
  const tick = useCallback(function animate(now: number) {
    const dt = Math.min(1 / 30, (now - (last.current || now)) / 1000);
    last.current = now;
    let moving = false;
    const th = theta.current;
    const om = omega.current;
    for (let i = 0; i < th.length; i++) {
      if (th[i] === 0 && om[i] === 0) continue;
      // A stem's spring: stiff enough to come back in about a second, a little over-swung on the way.
      om[i] += (-70 * th[i] - 5.5 * om[i]) * dt;
      th[i] += om[i] * dt;
      if (Math.abs(th[i]) < 0.015 && Math.abs(om[i]) < 0.04) {
        th[i] = 0;
        om[i] = 0;
      } else moving = true;
      const g = groups.current[i];
      const c = MAIN_CL[i];
      if (g) g.setAttribute("transform", th[i] ? `rotate(${th[i].toFixed(2)} ${c.ax} ${c.ay})` : "");
    }
    const ps = petals.current;
    const cv = sky.current;
    const g = cv?.getContext("2d");
    if (g && cv) {
      const { k, ox, oy, dpr } = map.current;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let j = ps.length - 1; j >= 0; j--) {
        const p = ps[j];
        // Falling as a petal falls: quickly at its slow terminal speed, fluttering side to side, a light breeze to the left.
        p.vy += (p.vt - p.vy) * dt * 2.6;
        const flutter = Math.sin(now / 1000 * 2.6 + p.ph) * 38;
        p.vx += (flutter - 10 - p.vx) * dt * 1.8;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.f += p.vf * dt;
        if (p.y >= p.land) {
          const l = { x: p.x, y: p.land, s: p.s, rot: p.rot, c: p.c };
          landed.current.push(l);
          if (landed.current.length > 240) {
            landed.current.splice(0, 40);
            redrawGround();
          } else stamp(l);
          ps.splice(j, 1);
          continue;
        }
        g.save();
        g.translate(ox + p.x * k, oy + p.y * k);
        g.rotate(p.rot);
        g.scale(k, k);
        petalPath(g, p.s, Math.cos(p.f), p.c);
        g.restore();
      }
      if (ps.length) moving = true;
    }
    raf.current = moving ? requestAnimationFrame(animate) : 0;
  }, [redrawGround, stamp]);
  const wake = useCallback(() => {
    if (!raf.current) {
      last.current = 0;
      raf.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  useEffect(() => {
    measure();
    const st = stage.current;
    if (!st) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(st);
    const io = new IntersectionObserver(([e]) => (visible.current = !!e?.isIntersecting), { rootMargin: "100px" });
    io.observe(st);
    const onScroll = () => measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [measure]);

  // Now and then, while the street is in view, a petal lets go on its own.
  useEffect(() => {
    if (!enhanced || !mainBloom) return;
    let t = 0;
    const next = () => {
      t = window.setTimeout(() => {
        if (visible.current && !document.hidden) {
          spawn(Math.floor(Math.random() * MAIN_CL.length));
          wake();
        }
        next();
      }, 3200 + Math.random() * 3800);
    };
    next();
    return () => window.clearTimeout(t);
  }, [enhanced, mainBloom, spawn, wake]);

  // The pointer over the branches: the nearest clusters sway with its movement and show their single flowers.
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!enhanced) return;
    const svg = mainSvg.current;
    const m = svg?.getScreenCTM();
    if (!m) return;
    const x = (e.clientX - m.e) / m.a;
    const y = (e.clientY - m.f) / m.d;
    const now = performance.now();
    const p = ptr.current;
    ptr.current = { x, y, t: now };
    if (!p) return;
    const dt = Math.max(8, now - p.t) / 1000;
    const vx = (x - p.x) / dt;
    const vy = (y - p.y) / dt;
    const speed = Math.hypot(vx, vy);
    let any = false;
    for (let i = 0; i < MAIN_CL.length; i++) {
      const c = MAIN_CL[i];
      const d = Math.hypot(c.x - x, c.y - y);
      const isNear = d < 120 ? 1 : 0;
      if (isNear !== near.current[i]) {
        near.current[i] = isNear;
        groups.current[i]?.toggleAttribute("data-near", !!isNear);
      }
      if (d > 110 || !mainBloom) continue;
      const fall = 1 - d / 110;
      omega.current[i] += Math.max(-46, Math.min(46, vx * 0.03 * fall + vy * 0.008 * fall));
      any = true;
      if (speed > 260 && now - lastSpawn.current > 70 && Math.random() < 0.05 * fall) {
        lastSpawn.current = now;
        spawn(i);
      }
    }
    if (any) {
      touched();
      wake();
    }
  };
  const onLeave = () => {
    ptr.current = null;
    near.current.forEach((v, i) => {
      if (v) groups.current[i]?.removeAttribute("data-near");
      near.current[i] = 0;
    });
  };

  const breeze = () => {
    touched();
    if (!mainBloom) {
      setStatus("A breeze through the leaves — this is not the tree's flowering month. Try December or January.");
    } else setStatus("A breeze along the street; a few petals let go.");
    if (a.audio) chime("rustle");
    if (!enhanced) return;
    const th = omega.current;
    MAIN_CL.forEach((c, i) => {
      // A gust travels across the crown from the right, where the wind comes from.
      window.setTimeout(() => {
        th[i] += -26 - Math.random() * 18;
        wake();
      }, (1600 - c.x) * 0.9);
    });
    if (mainBloom) for (let k = 0; k < 14; k++) window.setTimeout(() => (spawn(Math.floor(Math.random() * MAIN_CL.length)), wake()), 200 + k * 140 + Math.random() * 300);
  };

  // A cluster to look at closely: the one chosen, or (from the keyboard) the next of a few well-placed ones.
  const PICKS = useMemo(() => {
    const idx = MAIN_CL.map((c, i) => ({ i, c })).filter(({ c }) => c.y > 60 && c.y < 420 && c.x > 640);
    return [0.15, 0.4, 0.6, 0.85].map((q) => idx[Math.floor(q * (idx.length - 1))]?.i ?? 0);
  }, []);
  const choose = (i: number) => {
    touched();
    setFocus(i);
    setCut(false);
    a.open("avenue-flower");
    setStatus(mainBloom ? "One cluster, chosen — and a single trumpet flower, drawn large: the kind its clusters look like." : "A single trumpet flower, drawn large — the kind its clusters look like in December and January.");
    if (enhanced && mainBloom) {
      omega.current[i] += 30;
      wake();
    }
  };
  const nextPick = () => {
    const k = focus === null ? -1 : PICKS.indexOf(focus);
    choose(PICKS[(k + 1) % PICKS.length]);
  };
  const onStageClick = (e: RMouseEvent<HTMLDivElement>) => {
    const svg = mainSvg.current;
    const m = svg?.getScreenCTM();
    if (!m || !mainBloom) return;
    const x = (e.clientX - m.e) / m.a;
    const y = (e.clientY - m.f) / m.d;
    let best = -1;
    let bd = 70;
    MAIN_CL.forEach((c, i) => {
      const d = Math.hypot(c.x - x, c.y - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best >= 0) choose(best);
  };
  // Touch: a finger dragged across the branches does what the pointer does; a tap chooses.
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") ptr.current = null;
  };

  const setM = (m: number) => {
    touched();
    setMonth(m);
    const out = [...(HER_MONTHS.includes(m) ? ["the tree I photographed"] : []), ...ORDER.filter((s) => inBloom(s, m)).map((s) => SPECIES[s].name.toLowerCase())];
    setStatus(`${MONTHS[m - 1]}: ${out.length ? `in flower along the street, roughly — ${out.join(", ")}.` : "no tree on this street in flower — they are all in leaf."}`);
  };

  const focused = focus !== null ? MAIN_CL[focus] : null;
  const parts = cut ? PARTS_OPEN : PARTS_WHOLE;

  const art = (
    <div className="av-wrap">
    <div
      ref={stage}
      className="av-stage"
      data-month={month}
      data-focus={focus !== null || undefined}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerDown={onDown}
      onClick={onStageClick}
    >
      <svg className="av-back" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id="av-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9fa9c9" />
            <stop offset="0.42" stopColor="#c9c2d6" />
            <stop offset="0.72" stopColor="#ecc9c4" />
            <stop offset="1" stopColor="#f6d9bf" />
          </linearGradient>
          <radialGradient id="av-sun" cx="0.86" cy="0.4" r="0.5">
            <stop offset="0" stopColor="#fff2d4" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#ffd9b0" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffd9b0" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="av-road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b9aaa7" />
            <stop offset="1" stopColor="#6f6563" />
          </linearGradient>
          <linearGradient id="av-path" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c9b7a6" />
            <stop offset="1" stopColor="#9a8574" />
          </linearGradient>
          <radialGradient id="av-dapple">
            <stop offset="0" stopColor="#ffe9c4" stopOpacity="1" />
            <stop offset="1" stopColor="#ffe9c4" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="av-haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6d9bf" stopOpacity="0" />
            <stop offset="1" stopColor="#f6d9bf" stopOpacity="0.75" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#av-sky)" />
        <rect width={W} height={H} fill="url(#av-sun)" />
        {/* houses along both sides, receding */}
        {HOUSES_L.map(([t0, t1, hh, c], i) => {
          const [x0, y0] = toward(-700, t0);
          const [x1, y1] = toward(-700, t1);
          const h0 = hh * t0;
          const h1 = hh * t1;
          return (
            <g key={`l${i}`}>
              <path d={`M${x0} ${y0}L${x1} ${y1}L${x1} ${n1(y1 - h1)}L${x0} ${n1(y0 - h0)}Z`} fill={c} />
              <path d={`M${x0} ${n1(y0 - h0)}L${x1} ${n1(y1 - h1)}L${x1} ${n1(y1 - h1 - 10 * t1)}L${x0} ${n1(y0 - h0 - 10 * t0)}Z`} fill="#fff6e8" opacity="0.8" />
              {[0.25, 0.62].map((u) => {
                const xa = x0 + (x1 - x0) * (u - 0.08);
                const xb = x0 + (x1 - x0) * (u + 0.08);
                const ta = t0 + (t1 - t0) * (u - 0.08);
                const tb = t0 + (t1 - t0) * (u + 0.08);
                const ya = VP.y + (H - VP.y) * ta;
                const yb = VP.y + (H - VP.y) * tb;
                return <path key={u} d={`M${n1(xa)} ${n1(ya - hh * ta * 0.42)}L${n1(xb)} ${n1(yb - hh * tb * 0.42)}L${n1(xb)} ${n1(yb - hh * tb * 0.72)}L${n1(xa)} ${n1(ya - hh * ta * 0.72)}Z`} fill="#5a4b48" opacity="0.55" />;
              })}
            </g>
          );
        })}
        {HOUSES_R.map(([t0, t1, hh, c], i) => {
          const [x0, y0] = toward(2100, t0);
          const [x1, y1] = toward(2100, t1);
          const h0 = hh * t0;
          const h1 = hh * t1;
          return (
            <g key={`r${i}`}>
              <path d={`M${x0} ${y0}L${x1} ${y1}L${x1} ${n1(y1 - h1)}L${x0} ${n1(y0 - h0)}Z`} fill={c} />
              <path d={`M${x0} ${n1(y0 - h0)}L${x1} ${n1(y1 - h1)}L${x1} ${n1(y1 - h1 - 10 * t1)}L${x0} ${n1(y0 - h0 - 10 * t0)}Z`} fill="#fff6e8" opacity="0.7" />
            </g>
          );
        })}
        {/* compound walls, footpaths, the road with its painted kerb */}
        <path d={`M${VP.x - 6} ${VP.y}L${toward(-300, 1).join(" ")}L-10 ${H}L-10 ${n1(VP.y + 40)}Z`} fill="url(#av-path)" />
        <path d={`M${VP.x + 6} ${VP.y}L${toward(1800, 1).join(" ")}L${W + 10} ${H}L${W + 10} ${n1(VP.y + 40)}Z`} fill="url(#av-path)" />
        <path d={`M${VP.x - 4} ${VP.y}L${VP.x + 4} ${VP.y}L${toward(1390, 1).join(" ")}L${toward(10, 1).join(" ")}Z`} fill="url(#av-road)" />
        {Array.from({ length: 22 }, (_, i) => {
          // The kerb, painted in alternating bands, as along many Bangalore roads.
          const t0 = 0.08 + (i / 22) * 0.92;
          const t1 = t0 + 0.92 / 22;
          const [xa, ya] = toward(10, t0);
          const [xb, yb] = toward(10, t1);
          const [xc, yc] = toward(1390, t0);
          const [xd, yd] = toward(1390, t1);
          const hk0 = 7 * t0;
          const hk1 = 7 * t1;
          const fill = i % 2 ? "#e9c34c" : "#2c2826";
          return (
            <g key={i} opacity="0.85">
              <path d={`M${xa} ${ya}L${xb} ${yb}L${xb} ${n1(yb - hk1)}L${xa} ${n1(ya - hk0)}Z`} fill={fill} />
              <path d={`M${xc} ${yc}L${xd} ${yd}L${xd} ${n1(yd - hk1)}L${xc} ${n1(yc - hk0)}Z`} fill={fill} />
            </g>
          );
        })}
        {/* the wires her photographs cross under */}
        <path d={`M-20 196 Q520 262 1620 150`} stroke="#3a3238" strokeWidth="1.4" fill="none" opacity="0.6" />
        <path d={`M-20 226 Q600 300 1620 196`} stroke="#3a3238" strokeWidth="1.1" fill="none" opacity="0.5" />
        <path d={`M${VP.x - 30} ${VP.y - 70}L-20 120`} stroke="#3a3238" strokeWidth="1" fill="none" opacity="0.45" />
        <path d={`M${VP.x - 30} ${VP.y - 70}L${n1(VP.x - 30)} ${VP.y + 6}`} stroke="#4a4044" strokeWidth="2" opacity="0.6" />
        {/* the avenue's other trees, far to near */}
        {AVE.map((t) => {
          const bloom = inBloom(t.sp, month);
          const lv = bloom ? SPECIES[t.sp].leavesInBloom : 1;
          return (
            <g key={t.id} className="av-tree" data-sp={t.sp} data-bloom={bloom || undefined} style={{ "--lv": lv } as CSSProperties}>
              {t.tree.branches.map((b, i) => (
                <path key={i} d={b.d} stroke="#3f302d" strokeWidth={b.w} strokeLinecap="round" fill="none" />
              ))}
              <g className="av-leaves">
                {t.cl.map((c, i) => c.leaves.map((l, j) => <ellipse key={`${i}-${j}`} cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} transform={`rotate(${l.a} ${l.cx} ${l.cy})`} fill={l.c} />))}
              </g>
              <g className="av-flowers">
                {t.cl.map((c, i) => (
                  <g key={i}>
                    {c.blobs.map((b, j) => (
                      <circle key={j} cx={b.cx} cy={b.cy} r={b.r} fill={b.c} />
                    ))}
                  </g>
                ))}
              </g>
            </g>
          );
        })}
        <rect y={VP.y - 60} width={W} height="120" fill="url(#av-haze)" opacity="0.55" />
        {/* light through the canopy, on the road; the carpet of fallen petals */}
        <g className="av-dapple">
          {DAPPLE.map((d, i) => (
            <ellipse key={i} cx={d.x} cy={d.y} rx={d.rx} ry={d.ry} fill="url(#av-dapple)" opacity={d.o} />
          ))}
        </g>
        <g className="av-carpet" data-on={mainBloom || undefined}>
          {CARPET.map((p, i) => (
            <ellipse key={i} cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} transform={`rotate(${p.a} ${p.x} ${p.y})`} fill={p.c} opacity={p.o} />
          ))}
        </g>
      </svg>
      <canvas ref={ground} className="av-ground" aria-hidden />
      {/* her tree, on its own layer so its swaying repaints only itself */}
      <svg
        ref={mainSvg}
        className="av-main"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`A drawing of the tree she photographed: ${mainBloom ? "bare of leaves and covered in dense clusters of purple-pink flowers" : "in leaf, out of its flowering months"}, over a street of houses and a painted kerb`}
        data-bloom={mainBloom || undefined}
      >
        <defs>
          <linearGradient id="av-bark" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2c201d" />
            <stop offset="0.6" stopColor="#47362f" />
            <stop offset="1" stopColor="#6a5144" />
          </linearGradient>
          <g id="av-glyph">
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} cx="0" cy="-5.2" rx="4.4" ry="5.6" transform={`rotate(${r})`} fill="#d65aa2" stroke="#9a2670" strokeWidth="0.6" />
            ))}
            <circle r="2.6" fill="#f7dba0" />
            <circle r="1" fill="#a3346f" />
          </g>
        </defs>
        {MAIN.branches.map((b, i) => (
          <path key={i} d={b.d} stroke="url(#av-bark)" strokeWidth={b.w} strokeLinecap="round" fill="none" />
        ))}
        {MAIN_CL.map((c, i) => (
          <g
            key={i}
            ref={(el) => {
              groups.current[i] = el;
            }}
            className="av-cl"
            data-pick={focus === i || undefined}
          >
            <path d={`M${c.ax} ${c.ay}L${c.x} ${c.y}`} stroke="#4a3830" strokeWidth="1.6" />
            <g className="av-leaves">
              {c.leaves.map((l, j) => (
                <ellipse key={j} cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} transform={`rotate(${l.a} ${l.cx} ${l.cy})`} fill={l.c} />
              ))}
            </g>
            <g className="av-blossom">
              {c.blobs.map((b, j) => (
                <circle key={j} cx={b.cx} cy={b.cy} r={b.r} fill={b.c} />
              ))}
              {c.glints.map((b, j) => (
                <circle key={`g${j}`} cx={b.cx} cy={b.cy} r={b.r} fill={b.c} opacity="0.7" />
              ))}
              <g className="av-detail">
                {c.flowers.map((f, j) => (
                  <use key={j} href="#av-glyph" transform={`translate(${f.x} ${f.y}) rotate(${f.a}) scale(${f.s})`} />
                ))}
              </g>
            </g>
            {focus === i && <circle className="av-ring" cx={c.x} cy={c.y} r={n1(c.R * 1.25)} />}
          </g>
        ))}
      </svg>
      <canvas ref={sky} className="av-petals" aria-hidden />
      <span className="av-beams" aria-hidden />
    </div>
      {focused && (
        <div className="av-loupe" role="group" aria-label="A single flower, drawn large">
          <p className="av-loupe-note">Drawn — a trumpet flower, as these clusters look; my photographs are too far away to show a single flower.</p>
          <FlowerLarge open={cut} />
          <ul className="av-parts">
            {parts.map((p, i) => (
              <li key={p.label} style={{ "--i": i } as CSSProperties}>
                <b>{p.label}</b> {p.text}
              </li>
            ))}
          </ul>
          <div className="av-loupe-btns">
            <XpButton pressed={cut} onClick={() => (setCut((v) => !v), setStatus(cut ? "The flower, whole." : "Opened: the near half of the tube taken away to show what is inside."))}>
              {cut ? "Close it" : "Open it"}
            </XpButton>
            <XpButton onClick={() => (setFocus(null), setStatus("Back to the street."))} aria-label="Back to the street">
              Back to the street
            </XpButton>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <PhotoSet items={PHOTOS} tone="night">
      <Xp
        id="flowering-avenue"
        className="xp-avenue"
        kicker="Bangalore · early January"
        title="Purple blossom over the street"
        lead="The blossom I remember from December and January. I photographed this tree early one evening, on 6 January 2024 — bare of leaves, and covered in flower. Move across its branches, or touch them; choose a cluster to see a single flower."
        prov="illustration"
        provText="Illustration · with my photographs"
        tone="botanical"
        layout="wide"
        stage={art}
        links={[
          { href: "#home-city", label: "The streets, in photographs" },
          { href: "#festival-street", label: "A festival street, at evening" },
          { href: "#home-garden", label: "Thatha's garden" },
        ]}
      >
        <div className="av-w1">
        <div className="xp-btns">
          <XpButton primary onClick={breeze}>
            A breeze
          </XpButton>
          <XpButton onClick={nextPick} disabled={!mainBloom && focus !== null}>
            {focus === null ? "Look closer at a flower" : "Another flower"}
          </XpButton>
        </div>
        <XpStatus>{status}</XpStatus>
        </div>
        <div className="av-w2 av-season">
          <label className="rwin-weather-label" htmlFor="av-month">
            Through the year, roughly
          </label>
          <input
            id="av-month"
            className="rwin-range"
            type="range"
            min={1}
            max={12}
            step={1}
            value={month}
            aria-valuetext={MONTHS[month - 1]}
            onChange={(e) => setM(Number(e.currentTarget.value))}
            style={{ "--v": (month - 1) / 11 } as CSSProperties}
          />
          <output className="av-month" htmlFor="av-month">
            {MONTHS[month - 1]}
            {month === 1 ? " — when I photographed it" : ""}
          </output>
          <ul className="av-legend" aria-label="The trees along this street, and roughly when each flowers">
            <li data-on={mainBloom || undefined}>
              <i style={{ background: SPECIES.pink.swatch }} aria-hidden />
              <span className="av-legend-name">The tree I photographed</span>
              <span className="av-legend-when">December and January, as I remember it</span>
            </li>
            {ORDER.map((s) => (
              <li key={s} data-on={inBloom(s, month) || undefined}>
                <i style={{ background: SPECIES[s].swatch }} aria-hidden />
                <span className="av-legend-name">{SPECIES[s].name}</span>
                <span className="av-legend-when">{SPECIES[s].text}</span>
              </li>
            ))}
          </ul>
          <p className="xp-note">Each tree on this street is a different kind, flowering in its own months — approximate, and they shift from year to year. The street is drawn; it is not a map of one road.</p>
        </div>
        <div className="av-w3">
        <details className="av-id">
          <summary>What tree is it?</summary>
          <p>
            It isn&rsquo;t named here. In my photographs it is bare of leaves in early January, its purple-pink flowers in dense, rounded clusters at the ends of the branches — the look of a trumpet tree (a Tabebuia or a Handroanthus), but the photographs are too far away to show a single flower, so that is a guess, not a name. It is not a jacaranda: their flowers are blue-violet, and in Bangalore they come later, roughly March to May. The single flower drawn here is a trumpet-tree flower — not one taken from the photographs.
          </p>
        </details>
        <ul className="av-photos" aria-label="My photographs of the tree">
          {PHOTOS.map((p) => (
            <li key={p.id}>
              <span className="av-photo">
                <PhotoButton id={p.id} caption={p.caption} sizes="(min-width: 1024px) 14vw, 30vw" />
              </span>
              <span className="av-photo-cap">{p.caption}</span>
            </li>
          ))}
        </ul>
        </div>
      </Xp>
    </PhotoSet>
  );
}
