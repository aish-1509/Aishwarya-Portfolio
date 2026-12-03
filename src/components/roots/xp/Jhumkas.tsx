"use client";

import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { PhotoButton, PhotoSet, type ViewItem } from "@/components/roots/Viewer";
import { chosenSaree, sareeImage } from "./silk";
import { useEnhancedMotion, useHydrated } from "@/lib/useEnhancedMotion";
import { rootsPhotos } from "@/content/media";
import { Xp, XpButton, XpStatus } from "./Xp";

/**
 * Jhumkas and jimikkis — a jewellery box that opens on ten pairs, and a stand where the chosen pair hangs in a
 * pool of lamplight. Every earring is modelled, not pictured: its dome is a surface of revolution (in panels,
 * for some), lit from a light the visitor can move; its fringe of pearls, beads, stones or tiny bells hangs
 * round the rim in real 3D, so turning the pair carries the drops round behind the dome and the lotuses on its
 * panels round the curve. The pair sways from the stand as a damped pendulum, the drops a beat behind.
 *
 * One pair is drawn from her own photograph (the blue enamel jhumkas on their card) and that photograph is the
 * payoff; the other nine are illustrations of well-known styles. No virtual try-on: she has not approved a
 * photograph for one, so none is offered.
 */

/* ------------------------------------------------------------------ the styles */

type Mat = "gold" | "silver" | "enamel";
type DropKind = "pearl" | "gold" | "silver" | "kemp" | "bell" | "sbell";
type Motif = "lotus" | "relief-lotus" | "relief-mango" | "filigree" | "rings" | "none";
type DomeSpec = {
  r: number;
  h: number;
  /** How round the shoulder is (lower = rounder). */
  round: number;
  flare: number;
  /** 0 for a smooth bell; otherwise the number of panels, with ribs between them. */
  panels: number;
  bulge: number;
  /** How far each panel's lower edge rises between the ribs. */
  scallop: number;
  mat: Mat;
  enamel?: string;
  motif: Motif;
  /** Rows of gold granules, as fractions down the dome. */
  granules?: number[];
  kemp?: "red" | "green" | "both";
  pearls?: boolean;
};
type Fringe = { kind: DropKind; n: number; len: number; size: number; strings: number; loops?: boolean; alt?: DropKind };
type Top = { kind: "wire" } | { kind: "stud"; face: "flower" | "kemp" | "pearl"; r: number };
export type JhumkaStyle = {
  id: string;
  name: string;
  kind: string;
  text: string;
  metal: "gold" | "silver";
  top: Top;
  tier?: DomeSpec;
  dome: DomeSpec;
  fringe: Fringe;
  /** Drawn from her photograph (the one real pair). */
  hers?: boolean;
};

const D = (d: Partial<DomeSpec>): DomeSpec => ({ r: 28, h: 28, round: 0.62, flare: 0.18, panels: 0, bulge: 1, scallop: 0, mat: "gold", motif: "none", ...d });

export const JHUMKAS: readonly JhumkaStyle[] = [
  {
    id: "hers",
    name: "The blue pair",
    kind: "Enamel jhumkas — from my photograph",
    text: "Drawn from the pair in my photograph, on their card: blue enamel over a gold-toned dome in panels, a red-and-yellow lotus on each, and a fringe of pearl drops on little gold loops.",
    metal: "gold",
    hers: true,
    top: { kind: "wire" },
    dome: D({ r: 30, h: 27, round: 0.9, flare: 0.08, panels: 4, bulge: 0.42, scallop: 0.1, mat: "enamel", enamel: "#1d3c9c", motif: "lotus" }),
    fringe: { kind: "pearl", n: 16, len: 3.5, size: 3.6, strings: 1, loops: true },
  },
  {
    id: "jimikki",
    name: "Gold jimikki",
    kind: "Jimikki",
    text: "Jimikki is the South Indian name for the bell-shaped earring: a stud at the ear, the bell hanging below it, and a fringe of small gold beads.",
    metal: "gold",
    top: { kind: "stud", face: "flower", r: 9 },
    dome: D({ r: 26, h: 29, flare: 0.24, motif: "none", granules: [0.36, 0.62, 0.86] }),
    fringe: { kind: "gold", n: 18, len: 5, size: 2.7, strings: 1 },
  },
  {
    id: "temple",
    name: "Temple jhumka",
    kind: "Temple jewellery",
    text: "Temple jewellery was first made to adorn the deities of South Indian temples, and later worn by Bharatanatyam dancers and brides: deep gold relief — here a lotus on every side — red kemp stones, and pearls.",
    metal: "gold",
    top: { kind: "stud", face: "kemp", r: 10 },
    dome: D({ r: 31, h: 30, flare: 0.2, motif: "relief-lotus", kemp: "red", granules: [0.9] }),
    fringe: { kind: "pearl", n: 14, len: 7, size: 3.9, strings: 1, alt: "gold" },
  },
  {
    id: "bell",
    name: "Bell jhumka",
    kind: "The bell",
    text: "The jhumka at its simplest: a smooth gold bell, its edge hung with tiny bells.",
    metal: "gold",
    top: { kind: "wire" },
    dome: D({ r: 24, h: 36, round: 0.5, flare: 0.5, motif: "rings" }),
    fringe: { kind: "bell", n: 11, len: 6, size: 3.3, strings: 1 },
  },
  {
    id: "pearl",
    name: "Pearl jhumka",
    kind: "Pearl-accented",
    text: "A band of small pearls round the dome and strings of pearls below it — soft beside silk.",
    metal: "gold",
    top: { kind: "stud", face: "pearl", r: 8 },
    dome: D({ r: 27, h: 27, flare: 0.16, pearls: true, granules: [0.88] }),
    fringe: { kind: "pearl", n: 16, len: 4, size: 2.9, strings: 2 },
  },
  {
    id: "oxidised",
    name: "Oxidised silver jhumka",
    kind: "Oxidised silver",
    text: "Silver, or silver-toned metal, darkened on purpose so the raised scrollwork stands out bright. Light, and often worn with cotton and handloom.",
    metal: "silver",
    top: { kind: "wire" },
    dome: D({ r: 30, h: 30, round: 0.7, flare: 0.14, panels: 8, bulge: 0.78, mat: "silver", motif: "filigree", granules: [0.9] }),
    fringe: { kind: "sbell", n: 13, len: 6, size: 3.2, strings: 1, alt: "silver" },
  },
  {
    id: "kemp",
    name: "Kemp jhumka",
    kind: "Stone-studded",
    text: "Kemp — the deep red and green stones set in South Indian temple jewellery — close round the dome in gold, with red drops.",
    metal: "gold",
    top: { kind: "stud", face: "kemp", r: 10.5 },
    dome: D({ r: 28, h: 28, flare: 0.14, kemp: "both", granules: [0.18, 0.9] }),
    fringe: { kind: "kemp", n: 12, len: 6, size: 3.4, strings: 1, alt: "pearl" },
  },
  {
    id: "festive",
    name: "Two-tier festive jhumka",
    kind: "Ornate, for festivals",
    text: "For weddings and festivals: a small dome above a larger one, both edged with granules and kemp, and a heavy fringe that sways when you turn.",
    metal: "gold",
    top: { kind: "stud", face: "kemp", r: 9 },
    tier: D({ r: 15, h: 13, round: 0.55, flare: 0.3, granules: [0.85] }),
    dome: D({ r: 33, h: 30, flare: 0.22, motif: "relief-mango", kemp: "red", granules: [0.9] }),
    fringe: { kind: "pearl", n: 20, len: 6, size: 3.2, strings: 2, alt: "gold" },
  },
  {
    id: "everyday",
    name: "Everyday jhumka",
    kind: "Simple, for every day",
    text: "Small, light and plain — the pair for wearing all day, to college or to work.",
    metal: "gold",
    top: { kind: "wire" },
    dome: D({ r: 16, h: 17, flare: 0.2, motif: "rings" }),
    fringe: { kind: "gold", n: 11, len: 3, size: 2.2, strings: 1 },
  },
  {
    id: "statement",
    name: "Statement jhumka",
    kind: "Statement",
    text: "Made to be noticed: an oversized dome in relief, a band of green kemp, and long strings of pearls that reach toward the shoulder.",
    metal: "gold",
    top: { kind: "stud", face: "flower", r: 12 },
    dome: D({ r: 40, h: 36, flare: 0.22, motif: "relief-lotus", kemp: "green", granules: [0.92] }),
    fringe: { kind: "pearl", n: 22, len: 7, size: 3.3, strings: 3, alt: "gold" },
  },
];
export type JhumkaId = (typeof JHUMKAS)[number]["id"];
export const jhumka = (id: string) => JHUMKAS.find((s) => s.id === id) ?? JHUMKAS[0];

/* ------------------------------------------------------------------ the geometry */

type V3 = [number, number, number];
const TAU = Math.PI * 2;
const f1 = (v: number) => Math.round(v * 10) / 10;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c: number[]) => `rgb(${Math.round(clamp(c[0], 0, 255))},${Math.round(clamp(c[1], 0, 255))},${Math.round(clamp(c[2], 0, 255))})`;
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/** The view: a turn about the vertical axis (yaw), looking slightly down (pitch), a light that can be moved. */
type Cam = { cy: number; sy: number; cp: number; sp: number; L: V3; H: V3 };
export function makeCam(yaw: number, light: number, pitch = 0.3): Cam {
  const e = 0.62;
  const L = norm([Math.sin(light) * Math.cos(e), -Math.sin(e), Math.cos(light) * Math.cos(e)]);
  return { cy: Math.cos(yaw), sy: Math.sin(yaw), cp: Math.cos(pitch), sp: Math.sin(pitch), L, H: norm([L[0], L[1], L[2] + 1]) };
}
const rot = (c: Cam, p: V3): V3 => {
  const x1 = p[0] * c.cy + p[2] * c.sy;
  const z1 = -p[0] * c.sy + p[2] * c.cy;
  return [x1, p[1] * c.cp + z1 * c.sp, -p[1] * c.sp + z1 * c.cp];
};

const METAL = {
  gold: { f0: [255, 196, 92], dark: [26, 13, 3] },
  silver: { f0: [226, 228, 236], dark: [8, 8, 10] },
};
const WINDOW: V3 = norm([0.72, -0.34, 0.6]);
const smooth01 = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/**
 * What polished metal shows is the room: here a lamp (the light the visitor moves), a bright window to one side,
 * a warm lit room above and dark velvet below. The reflection of the eye in the surface looks it up; gold tints
 * what it reflects, silver doesn't (and oxidised silver is darkened). Toward the edges it reflects more (Fresnel).
 */
function room(r: V3, c: Cam) {
  const rl = Math.max(0, dot(r, c.L));
  const rw = Math.max(0, dot(r, WINDOW));
  const up = smooth01((0.25 - r[1]) / 1.05);
  return 0.06 + 0.62 * up + 0.28 * Math.pow(rl, 5) + 1.9 * Math.pow(rl, 90) + 0.55 * Math.pow(rw, 26) + 0.12 * Math.pow(rw, 3);
}
function metal(kind: "gold" | "silver", n: V3, c: Cam, boost = 0) {
  const m = METAL[kind];
  const r: V3 = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1];
  const fres = Math.pow(1 - Math.max(0, n[2]), 4);
  let e = room(r, c) * (kind === "silver" ? 0.78 : 1) + boost * 0.45;
  e = Math.max(0, e);
  const tint = m.f0.map((v) => v / 255);
  const col = tint.map((t, i) => {
    const refl = t + (1 - t) * fres;
    const lin = m.dark[i] / 255 + refl * e;
    return 255 * (lin > 1 ? 1 - (1 - 1 / lin) * 0.15 + (lin - 1) * 0.12 : lin);
  });
  return rgb(col);
}
/** Glossy enamel: its own colour, lit, under a clear glaze that reflects the room — strongly toward the edges. */
function enamel(base: number[], n: V3, c: Cam) {
  const d = Math.max(0, dot(n, c.L));
  const r: V3 = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1];
  const fres = 0.04 + 0.96 * Math.pow(1 - Math.max(0, n[2]), 5);
  const e = room(r, c);
  const glaze = Math.min(1.4, fres * e * 0.9 + Math.pow(Math.max(0, dot(r, c.L)), 140) * 1.6 + Math.pow(Math.max(0, dot(r, WINDOW)), 60) * 0.5);
  return rgb(base.map((v) => v * (0.22 + 0.78 * d) + 255 * glaze));
}

/** A point on a dome: angle a round the axis (0 = facing front), t from apex (0) to rim (1). */
function domePoint(d: DomeSpec, y0: number, a: number, t: number): V3 {
  const neck = 0.12;
  let r = d.r * (neck + (1 - neck) * Math.pow(Math.sin(clamp(t) * Math.PI * 0.5), d.round)) * (1 + d.flare * t * t * t);
  let y = y0 + d.h * t;
  if (d.panels) {
    const seg = TAU / d.panels;
    const del = ((((a + seg / 2) % seg) + seg) % seg) - seg / 2;
    const f = Math.cos(seg / 2) / Math.cos(del);
    r *= f + (1 - f) * d.bulge;
    const mid = 1 - Math.abs(del) / (seg / 2);
    y -= d.h * d.scallop * mid * mid * Math.pow(t, 4);
  }
  return [r * Math.sin(a), y, r * Math.cos(a)];
}
function domeNormal(d: DomeSpec, y0: number, a: number, t: number): V3 {
  const e = 0.004;
  const pa = domePoint(d, y0, a + e, t);
  const pb = domePoint(d, y0, a - e, t);
  const t0 = clamp(t - e, 0.001, 1);
  const t1 = clamp(t + e, 0.001, 1);
  const pc = domePoint(d, y0, a, t1);
  const pd = domePoint(d, y0, a, t0);
  return norm(cross([pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]], [pc[0] - pd[0], pc[1] - pd[1], pc[2] - pd[2]]));
}

type Item = { z: number; node: ReactNode };

/** The gradients a drawing needs, keyed to its light: pearls, gold and silver beads, kemp. */
function Defs({ p, c }: { p: string; c: Cam }) {
  const fx = f1(50 + c.L[0] * 30);
  const fy = f1(50 + c.L[1] * 34);
  const rg = (id: string, stops: [number, string][]) => (
    <radialGradient id={p + id} cx="50%" cy="50%" r="55%" fx={`${fx}%`} fy={`${fy}%`}>
      {stops.map(([o, col]) => (
        <stop key={o} offset={o} stopColor={col} />
      ))}
    </radialGradient>
  );
  return (
    <defs>
      {rg("pearl", [
        [0, "#fffefa"],
        [0.22, "#f6efe1"],
        [0.62, "#dccdb4"],
        [0.88, "#b9a98c"],
        [1, "#9d8b70"],
      ])}
      {rg("gball", [
        [0, "#fffbe4"],
        [0.16, "#ffe28e"],
        [0.48, "#d6a13a"],
        [0.82, "#87560f"],
        [1, "#4f3008"],
      ])}
      {rg("sball", [
        [0, "#ffffff"],
        [0.18, "#e7e9ed"],
        [0.5, "#979aa2"],
        [0.85, "#3d3f45"],
        [1, "#1e1f23"],
      ])}
      {rg("kred", [
        [0, "#ffb3a6"],
        [0.14, "#e8323b"],
        [0.55, "#a40c1d"],
        [1, "#3c0207"],
      ])}
      {rg("kgreen", [
        [0, "#b8f0c6"],
        [0.14, "#26a35a"],
        [0.55, "#0c6a33"],
        [1, "#032412"],
      ])}
      <radialGradient id={p + "iri"} cx="50%" cy="50%" r="50%">
        <stop offset="0.72" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.9" stopColor="#d9c8ff" stopOpacity="0.22" />
        <stop offset="1" stopColor="#ffd2dc" stopOpacity="0.28" />
      </radialGradient>
    </defs>
  );
}

/** One bead or drop, at (x, y), radius s. */
function Bead({ kind, x, y, s, p, c, dim }: { kind: DropKind; x: number; y: number; s: number; p: string; c: Cam; dim?: boolean }) {
  const op = dim ? 0.62 : 1;
  const hx = f1(x + c.L[0] * s * 0.45);
  const hy = f1(y + c.L[1] * s * 0.5);
  if (kind === "kemp") {
    const d = `M${f1(x)} ${f1(y - s)} C${f1(x + s * 0.95)} ${f1(y - s * 0.15)} ${f1(x + s * 0.9)} ${f1(y + s * 0.95)} ${f1(x)} ${f1(y + s * 1.3)} C${f1(x - s * 0.9)} ${f1(y + s * 0.95)} ${f1(x - s * 0.95)} ${f1(y - s * 0.15)} ${f1(x)} ${f1(y - s)}Z`;
    return (
      <g opacity={op}>
        <path d={d} fill={`url(#${p}kred)`} stroke="#6b3d0c" strokeWidth="0.5" />
        <ellipse cx={hx} cy={f1(hy - s * 0.1)} rx={f1(s * 0.22)} ry={f1(s * 0.32)} fill="#fff" opacity="0.75" />
        <path d={`M${f1(x - s * 0.5)} ${f1(y - s * 0.75)} Q${f1(x)} ${f1(y - s * 1.25)} ${f1(x + s * 0.5)} ${f1(y - s * 0.75)}`} stroke="#e7b24a" strokeWidth="0.9" fill="none" />
      </g>
    );
  }
  if (kind === "bell" || kind === "sbell") {
    const g = kind === "bell" ? "gball" : "sball";
    return (
      <g opacity={op}>
        <circle cx={f1(x)} cy={f1(y)} r={f1(s)} fill={`url(#${p}${g})`} />
        <path d={`M${f1(x - s * 0.62)} ${f1(y + s * 0.36)} Q${f1(x)} ${f1(y + s * 0.66)} ${f1(x + s * 0.62)} ${f1(y + s * 0.36)}`} stroke={kind === "bell" ? "#3d2405" : "#0d0d10"} strokeWidth={f1(s * 0.22)} strokeLinecap="round" fill="none" />
        <circle cx={f1(x)} cy={f1(y - s * 1.05)} r={f1(s * 0.3)} fill="none" stroke={kind === "bell" ? "#c99238" : "#a5a8ae"} strokeWidth="0.6" />
      </g>
    );
  }
  const fill = kind === "pearl" ? "pearl" : kind === "gold" ? "gball" : "sball";
  return (
    <g opacity={op}>
      <circle cx={f1(x)} cy={f1(y)} r={f1(s)} fill={`url(#${p}${fill})`} />
      {kind === "pearl" && <circle cx={f1(x)} cy={f1(y)} r={f1(s)} fill={`url(#${p}iri)`} />}
      {kind === "pearl" && <ellipse cx={hx} cy={hy} rx={f1(s * 0.26)} ry={f1(s * 0.2)} fill="#fff" opacity="0.8" />}
    </g>
  );
}

/** Polygon points in a panel's own coordinates (u across, −1…1; v down, 0…1), mapped onto the dome and seen. */
function panelPath(d: DomeSpec, y0: number, c: Cam, ac: number, half: number, t0: number, t1: number, pts: [number, number][]) {
  return pts
    .map(([u, v], i) => {
      const q = rot(c, domePoint(d, y0, ac + u * half, t0 + v * (t1 - t0)));
      return `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`;
    })
    .join("") + "Z";
}
/** A petal from base to tip, w wide, sampled along two curves. */
function petal(bx: number, by: number, tx: number, ty: number, w: number): [number, number][] {
  const out: [number, number][] = [];
  const nx = -(ty - by);
  const ny = tx - bx;
  const l = Math.hypot(nx, ny) || 1;
  for (let i = 0; i <= 8; i++) {
    const s = i / 8;
    const bulge = Math.sin(Math.PI * Math.pow(s, 0.8)) * w;
    out.push([bx + (tx - bx) * s + (nx / l) * bulge, by + (ty - by) * s + (ny / l) * bulge]);
  }
  for (let i = 7; i >= 1; i--) {
    const s = i / 8;
    const bulge = Math.sin(Math.PI * Math.pow(s, 0.8)) * w;
    out.push([bx + (tx - bx) * s - (nx / l) * bulge, by + (ty - by) * s - (ny / l) * bulge]);
  }
  return out;
}
const MANGO: [number, number][] = Array.from({ length: 22 }, (_, i) => {
  // A paisley (mango): a teardrop whose tip curls to one side.
  const s = (i / 22) * TAU;
  const r = 0.5 + 0.5 * Math.cos(s / 2) ** 2;
  return [0.42 * r * Math.sin(s) + 0.18 * Math.sin(s) ** 3, 0.5 - 0.4 * r * Math.cos(s)];
});

/** A dome, seen: its shaded skin in strips (each a gradient down the dome), its decoration, ribs and rim. */
function Dome({ d, y0, c, p, metalKind, items, uid, lod = 1 }: { d: DomeSpec; y0: number; c: Cam; p: string; metalKind: "gold" | "silver"; items: Item[]; uid: string; lod?: number }) {
  const K = lod < 1 ? (d.panels ? d.panels * 5 : 20) : d.panels ? d.panels * 14 : 52;
  const T = lod < 1 ? [0, 0.12, 0.3, 0.55, 0.8, 0.9, 0.9001, 1] : [0, 0.04, 0.08, 0.13, 0.2, 0.28, 0.37, 0.47, 0.57, 0.67, 0.76, 0.84, 0.9, 0.9001, 0.95, 1];
  const bodyCol = (n: V3, t: number) => {
    const rim = t >= 0.9 || t < 0.08;
    if (d.mat === "enamel" && !rim) return enamel(hex(d.enamel ?? "#1d3c9c"), n, c);
    return metal(d.mat === "silver" ? "silver" : metalKind, n, c, rim && d.mat === "enamel" ? 0.08 : 0);
  };
  const strips: Item[] = [];
  const grads: ReactNode[] = [];
  for (let i = 0; i < K; i++) {
    const a0 = (i / K) * TAU;
    const a1 = ((i + 1) / K) * TAU;
    const am = (a0 + a1) / 2;
    const rows = T.map((t) => {
      const n = rot(c, domeNormal(d, y0, am, Math.max(t, 0.02)));
      return { t, l: rot(c, domePoint(d, y0, a0, t)), r: rot(c, domePoint(d, y0, a1, t)), m: rot(c, domePoint(d, y0, am, t)), n, col: bodyCol(n, t) };
    });
    const vis = rows.filter((r) => r.n[2] > -0.02);
    if (vis.length < 2) continue;
    const top = vis[0].m[1];
    const bot = vis[vis.length - 1].m[1];
    if (bot - top < 0.5) continue;
    const gid = `${p}${uid}s${i}`;
    grads.push(
      <linearGradient key={gid} id={gid} gradientUnits="userSpaceOnUse" x1={f1(vis[0].m[0])} y1={f1(top)} x2={f1(vis[vis.length - 1].m[0])} y2={f1(bot)}>
        {vis.map((r, k) => (
          <stop key={k} offset={clamp((r.m[1] - top) / (bot - top)).toFixed(4)} stopColor={r.col} />
        ))}
      </linearGradient>,
    );
    const poly = [...vis.map((r) => r.l), ...vis.map((r) => r.r).reverse()];
    const dd = poly.map((q, k) => `${k ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join("") + "Z";
    strips.push({ z: rows[Math.floor(rows.length / 2)].m[2], node: <path key={gid} d={dd} fill={`url(#${gid})`} stroke={`url(#${gid})`} strokeWidth="0.55" strokeLinejoin="round" /> });
  }
  strips.sort((a, b) => a.z - b.z);
  const deco: ReactNode[] = [];
  const facing = (a: number, t: number) => rot(c, domeNormal(d, y0, a, t))[2];
  // Panels' decoration.
  if (d.panels && (d.motif === "lotus" || d.motif === "filigree")) {
    const seg = TAU / d.panels;
    for (let k = 0; k < d.panels; k++) {
      const ac = k * seg;
      const f = facing(ac, 0.55);
      if (f < 0.08) continue;
      const op = clamp((f - 0.08) / 0.3);
      const n = rot(c, domeNormal(d, y0, ac, 0.55));
      const half = (seg / 2) * 0.86;
      if (d.motif === "lotus") {
        const pth = (pts: [number, number][]) => panelPath(d, y0, c, ac, half, 0.24, 0.9, pts);
        deco.push(
          <g key={`lo${k}`} opacity={f1(op * 10) / 10}>
            <path d={pth(petal(-0.05, 0.86, -0.82, 0.58, 0.16))} fill={enamel([38, 132, 62], n, c)} />
            <path d={pth(petal(0.05, 0.86, 0.82, 0.58, 0.16))} fill={enamel([38, 132, 62], n, c)} />
            <path d={pth(petal(-0.1, 0.8, -0.56, 0.2, 0.2))} fill={enamel([214, 30, 46], n, c)} />
            <path d={pth(petal(0.1, 0.8, 0.56, 0.2, 0.2))} fill={enamel([214, 30, 46], n, c)} />
            <path d={pth(petal(0, 0.82, 0, 0.04, 0.24))} fill={enamel([246, 186, 40], n, c)} />
            <path d={pth(petal(0, 0.8, 0, 0.3, 0.1))} fill={enamel([232, 84, 40], n, c)} opacity="0.7" />
            <path d={pth(petal(-0.3, 0.86, 0.3, 0.86, 0.06))} fill={metal("gold", n, c, 0.15)} />
          </g>,
        );
      } else {
        const pth = (pts: [number, number][]) => panelPath(d, y0, c, ac, half, 0.18, 0.88, pts);
        const curl = (cx: number, cy: number, s: number, dir: number): [number, number][] =>
          Array.from({ length: 14 }, (_, i) => {
            const th = (i / 13) * TAU * 0.85;
            const rr = s * (1 - i / 17);
            return [cx + dir * rr * Math.cos(th), cy + rr * Math.sin(th) * 0.5] as [number, number];
          });
        const line = (pts: [number, number][]) => pts.map(([u, v], i) => {
          const q = rot(c, domePoint(d, y0, ac + u * half, 0.18 + v * 0.7));
          return `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`;
        }).join("");
        const col = metal("silver", n, c, 0.55);
        deco.push(
          <g key={`fi${k}`} opacity={f1(op * 10) / 10} fill="none" stroke={col} strokeWidth="0.9" strokeLinecap="round">
            <path d={line(curl(-0.3, 0.3, 0.32, 1))} />
            <path d={line(curl(0.3, 0.3, 0.32, -1))} />
            <path d={line(curl(-0.3, 0.72, 0.28, 1))} />
            <path d={line(curl(0.3, 0.72, 0.28, -1))} />
            <path d={pth(petal(0, 0.98, 0, 0.5, 0.18))} fill={col} stroke="none" />
          </g>,
        );
      }
    }
  }
  // Relief: lotuses or mangoes raised from the gold, their shadow cast away from the light.
  if (d.motif === "relief-lotus" || d.motif === "relief-mango") {
    const count = 6;
    const half = (TAU / count / 2) * 0.86;
    for (let k = 0; k < count; k++) {
      const ac = (k / count) * TAU;
      const f = facing(ac, 0.52);
      if (f < 0.1) continue;
      const op = clamp((f - 0.1) / 0.3);
      const n = rot(c, domeNormal(d, y0, ac, 0.52));
      const shape =
        d.motif === "relief-lotus"
          ? [petal(0, 0.95, 0, 0.1, 0.26), petal(-0.06, 0.92, -0.62, 0.36, 0.2), petal(0.06, 0.92, 0.62, 0.36, 0.2)]
          : [MANGO.map(([u, v]) => [u * 1.15, v * 0.9 + 0.05] as [number, number])];
      const sx = -c.L[0] * 0.9;
      const sy = -c.L[1] * 0.9;
      deco.push(
        <g key={`re${k}`} opacity={f1(op * 10) / 10}>
          {shape.map((s, j) => (
            <path key={`s${j}`} d={panelPath(d, y0, c, ac, half, 0.3, 0.84, s)} fill={metal(metalKind, n, c, -0.35)} transform={`translate(${f1(sx)} ${f1(sy)})`} />
          ))}
          {shape.map((s, j) => (
            <path key={`r${j}`} d={panelPath(d, y0, c, ac, half, 0.3, 0.84, s)} fill={metal(metalKind, n, c, 0.22)} />
          ))}
        </g>,
      );
    }
  }
  // Engraved rings.
  if (d.motif === "rings") {
    [0.4, 0.66, 0.82].forEach((t, j) => {
      const seg: string[] = [];
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * TAU;
        const q = rot(c, domePoint(d, y0, a, t));
        const vis = facing(a, t) > 0;
        seg.push(vis ? `${seg.length && seg[seg.length - 1] !== "|" ? "L" : "M"}${f1(q[0])} ${f1(q[1])}` : "|");
      }
      const dd = seg.filter((s) => s !== "|").join("");
      deco.push(<path key={`ri${j}`} d={dd} fill="none" stroke="#5a3608" strokeOpacity="0.55" strokeWidth="0.6" />);
      deco.push(<path key={`rh${j}`} d={dd} fill="none" stroke="#fff1c2" strokeOpacity="0.45" strokeWidth="0.35" transform="translate(0 0.7)" />);
    });
  }
  // Ribs between panels.
  if (d.panels) {
    const seg = TAU / d.panels;
    for (let k = 0; k < d.panels; k++) {
      const a = k * seg + seg / 2;
      let dd = "";
      let pen = false;
      for (let i = 0; i <= 16; i++) {
        const t = 0.1 + (i / 16) * 0.86;
        const f = facing(a, t);
        if (f < 0) {
          pen = false;
          continue;
        }
        const q = rot(c, domePoint(d, y0, a, t));
        dd += `${pen ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`;
        pen = true;
      }
      if (!dd) continue;
      const n = rot(c, domeNormal(d, y0, a, 0.5));
      deco.push(<path key={`rb${k}`} d={dd} fill="none" stroke={metal(d.mat === "silver" ? "silver" : metalKind, n, c, 0.1)} strokeWidth="2" strokeLinecap="round" />);
      deco.push(<path key={`rbh${k}`} d={dd} fill="none" stroke="#fff6d6" strokeOpacity="0.5" strokeWidth="0.5" strokeLinecap="round" />);
    }
  }
  // Granules, kemp and pearls in bands round the dome.
  (d.granules ?? []).forEach((t, j) => {
    const n0 = Math.round((TAU * d.r * (0.5 + t * 0.6)) / 2.6);
    for (let i = 0; i < n0; i++) {
      const a = (i / n0) * TAU + j * 0.11;
      const f = facing(a, t);
      if (f < 0.05) continue;
      const q = rot(c, domePoint(d, y0, a, t));
      deco.push(<circle key={`g${j}-${i}`} cx={f1(q[0])} cy={f1(q[1])} r="1.15" fill={`url(#${p}${metalKind === "silver" || d.mat === "silver" ? "sball" : "gball"})`} />);
    }
  });
  if (d.kemp) {
    const n0 = Math.max(8, Math.round(d.r / 2.3));
    const t = d.kemp === "both" ? 0.5 : 0.62;
    for (let i = 0; i < n0; i++) {
      const a = (i / n0) * TAU;
      const f = facing(a, t);
      if (f < 0.08) continue;
      const q = rot(c, domePoint(d, y0, a, t));
      const s = d.r * 0.12;
      const g = d.kemp === "green" ? "kgreen" : d.kemp === "both" && i % 2 ? "kgreen" : "kred";
      deco.push(
        <g key={`k${i}`}>
          <ellipse cx={f1(q[0])} cy={f1(q[1])} rx={f1(s * (0.25 + 0.75 * f) + 0.7)} ry={f1(s + 0.7)} fill={metal(metalKind, rot(c, domeNormal(d, y0, a, t)), c, 0.2)} />
          <ellipse cx={f1(q[0])} cy={f1(q[1])} rx={f1(s * (0.25 + 0.75 * f))} ry={f1(s)} fill={`url(#${p}${g})`} />
          <ellipse cx={f1(q[0] + c.L[0] * s * 0.4)} cy={f1(q[1] + c.L[1] * s * 0.5)} rx={f1(s * 0.22 * (0.3 + f))} ry={f1(s * 0.3)} fill="#fff" opacity="0.7" />
        </g>,
      );
      if (d.kemp === "both") {
        // a second, smaller row of red higher up
        const t2 = 0.3;
        const f2 = facing(a + 0.2, t2);
        if (f2 > 0.08) {
          const q2 = rot(c, domePoint(d, y0, a + 0.2, t2));
          deco.push(<circle key={`k2${i}`} cx={f1(q2[0])} cy={f1(q2[1])} r={f1(s * 0.6)} fill={`url(#${p}kred)`} stroke={metal(metalKind, rot(c, domeNormal(d, y0, a, t2)), c, 0.2)} strokeWidth="0.6" />);
        }
      }
    }
  }
  if (d.pearls) {
    const n0 = Math.round((TAU * d.r * 0.85) / 4.4);
    for (let i = 0; i < n0; i++) {
      const a = (i / n0) * TAU;
      const f = facing(a, 0.56);
      if (f < 0.05) continue;
      const q = rot(c, domePoint(d, y0, a, 0.56));
      deco.push(<Bead key={`pb${i}`} kind="pearl" x={q[0]} y={q[1]} s={2.1} p={p} c={c} />);
    }
  }
  // The rim: a gold edge round the front.
  let rim = "";
  let pen = false;
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * TAU;
    if (facing(a, 0.97) < -0.05) {
      pen = false;
      continue;
    }
    const q = rot(c, domePoint(d, y0, a, 1));
    rim += `${pen ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`;
    pen = true;
  }
  const rimN = rot(c, domeNormal(d, y0, 0, 0.98));
  items.push({
    z: 0,
    node: (
      <g key={`dome${uid}`}>
        <defs>{grads}</defs>
        {strips.map((s) => s.node)}
        {deco}
        <path d={rim} fill="none" stroke={metal(d.mat === "silver" ? "silver" : metalKind, rimN, c, 0.15)} strokeWidth="1.8" strokeLinecap="round" />
        <path d={rim} fill="none" stroke="#fff4cc" strokeOpacity="0.45" strokeWidth="0.45" transform="translate(0 -0.5)" />
      </g>
    ),
  });
}

/** The fringe round a dome's rim: each drop hangs straight down (gravity), swung by `sway` (radians). */
function fringeItems(s: JhumkaStyle, d: DomeSpec, y0: number, c: Cam, p: string, sway: number, items: Item[]) {
  const f = s.fringe;
  for (let k = 0; k < f.n; k++) {
    const a = ((k + 0.5) / f.n) * TAU;
    const an = domePoint(d, y0, a, 1);
    const o = norm([an[0], 0, an[2]]);
    const q = rot(c, [an[0] + o[0] * 0.6, an[1] + 0.6, an[2] + o[2] * 0.6]);
    const kind = f.alt && k % 2 ? f.alt : f.kind;
    const dim = q[2] < 0;
    const sx = Math.sin(sway);
    const sy = Math.cos(sway) * c.cp;
    const nodes: ReactNode[] = [];
    let x = q[0];
    let y = q[1];
    if (f.loops) {
      nodes.push(<ellipse key="l" cx={f1(x)} cy={f1(y + 1.6)} rx="1.4" ry="2" fill="none" stroke={s.metal === "silver" ? "#b9bcc2" : "#d9a640"} strokeWidth="0.7" opacity={dim ? 0.6 : 1} />);
      y += 2.6;
    }
    for (let j = 0; j < f.strings; j++) {
      const len = j === 0 ? f.len : f.size * 1.2;
      const nx = x + sx * len;
      const ny = y + sy * len;
      if (len > 0.5) nodes.push(<path key={`w${j}`} d={`M${f1(x)} ${f1(y)}L${f1(nx)} ${f1(ny)}`} stroke={s.metal === "silver" ? "#a9adb4" : "#c99536"} strokeWidth="0.55" opacity={dim ? 0.55 : 0.95} />);
      const size = j === f.strings - 1 ? f.size : f.size * 0.72;
      const by = ny + size;
      nodes.push(<Bead key={`b${j}`} kind={j === f.strings - 1 ? kind : f.kind === "kemp" ? "gold" : f.kind} x={nx + sx * size} y={by} s={size} p={p} c={c} dim={dim} />);
      x = nx + sx * size * 2;
      y = by + size;
    }
    items.push({
      z: q[2] < 0 ? -100 + q[2] : 100 + q[2],
      node: (
        <g key={`d${k}`} className="jx-drop" data-ax={f1(q[0])} data-ay={f1(q[1])}>
          {nodes}
        </g>
      ),
    });
  }
}

/** The ear wire (a fish hook through the ear, behind) or the stud at the ear, and what joins it to the dome. */
function topItems(s: JhumkaStyle, c: Cam, p: string, items: Item[]): number {
  const gold = s.metal === "gold";
  const wire = gold ? "#c99232" : "#9fa3aa";
  const wireHi = gold ? "#fff0b6" : "#ffffff";
  if (s.top.kind === "wire") {
    const pts: V3[] = [];
    for (let i = 0; i <= 10; i++) pts.push([0, 22 - i * 2, 0]);
    for (let i = 1; i <= 12; i++) {
      const th = (i / 12) * Math.PI;
      pts.push([0, 2 - Math.sin(th) * 6, -6 + Math.cos(th) * 6]);
    }
    for (let i = 1; i <= 8; i++) pts.push([0, 2 + i * 2.2, -12]);
    const sp = pts.map((q) => rot(c, q));
    const dd = sp.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join("");
    items.push({ z: -60, node: <path key="hook" d={dd} fill="none" stroke={wire} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /> });
    items.push({ z: -59, node: <path key="hookh" d={dd} fill="none" stroke={wireHi} strokeOpacity="0.55" strokeWidth="0.45" strokeLinecap="round" /> });
    // The coil above the ball, then the ball.
    const coil: ReactNode[] = [];
    for (let i = 0; i < 4; i++) {
      const q = rot(c, [0, 17 + i * 1.1, 0]);
      coil.push(<ellipse key={i} cx={f1(q[0])} cy={f1(q[1])} rx="1.5" ry="0.55" fill="none" stroke={wire} strokeWidth="0.6" />);
    }
    const b = rot(c, [0, 23.5, 0]);
    items.push({
      z: 50,
      node: (
        <g key="ball">
          {coil}
          <circle cx={f1(b[0])} cy={f1(b[1])} r="2.6" fill={`url(#${p}${gold ? "gball" : "sball"})`} />
          <ellipse cx={f1(b[0])} cy={f1(b[1] + 3.6)} rx="1.3" ry="1.9" fill="none" stroke={wire} strokeWidth="0.8" />
        </g>
      ),
    });
    return 28;
  }
  // A stud, its face toward us; turning it foreshortens the face and shows its edge.
  const r = s.top.r;
  const face = s.top.face;
  const sx = c.cy;
  const edge = Math.abs(c.sy) * 2.2;
  const petals = face === "pearl" ? 6 : 8;
  const node = (
    <g key="stud">
      <ellipse cx={f1(c.sy * -1.2)} cy="0.6" rx={f1(Math.abs(sx) * r + edge)} ry={f1(r * c.cp)} fill={gold ? "#6d4a12" : "#3a3b40"} />
      <g transform={`matrix(${f1(sx * 100) / 100} 0 0 ${f1(c.cp * 100) / 100} 0 0)`}>
        {Array.from({ length: petals }, (_, i) => {
          const th = (i / petals) * TAU;
          const px = Math.sin(th) * r * 0.62;
          const py = -Math.cos(th) * r * 0.62;
          return face === "pearl" ? (
            <circle key={i} cx={f1(px)} cy={f1(py)} r={f1(r * 0.3)} fill={`url(#${p}gball)`} />
          ) : (
            <ellipse key={i} cx={f1(px)} cy={f1(py)} rx={f1(r * 0.3)} ry={f1(r * 0.42)} transform={`rotate(${f1((th * 180) / Math.PI)} ${f1(px)} ${f1(py)})`} fill={`url(#${p}${gold ? "gball" : "sball"})`} />
          );
        })}
        <circle r={f1(r * 0.5)} fill={`url(#${p}${gold ? "gball" : "sball"})`} />
        {face === "kemp" && <circle r={f1(r * 0.42)} fill={`url(#${p}kred)`} />}
        {face === "pearl" && <circle r={f1(r * 0.46)} fill={`url(#${p}pearl)`} />}
        {face === "flower" && <circle r={f1(r * 0.24)} fill={`url(#${p}kred)`} />}
        <circle cx={f1(c.L[0] * r * 0.2)} cy={f1(c.L[1] * r * 0.24)} r={f1(r * 0.1)} fill="#fff" opacity="0.8" />
      </g>
      <ellipse cx="0" cy={f1(r * c.cp + 2.4)} rx="1.4" ry="2.2" fill="none" stroke={wire} strokeWidth="0.9" />
    </g>
  );
  items.push({ z: 60, node });
  return r * c.cp + 4.5;
}

/**
 * One earring: hook or stud at (0, 0) — the point it hangs from — the dome below, the fringe round its rim.
 * `swing` tilts the whole earring from that point; `lag` is how far the drops trail behind it.
 */
export function Earring({ s, c, p, uid, swing = 0, lag = 0, lod = 1 }: { s: JhumkaStyle; c: Cam; p: string; uid: string; swing?: number; lag?: number; lod?: number }) {
  const items: Item[] = [];
  let y = topItems(s, c, p, items);
  const metalKind = s.metal;
  if (s.tier) {
    Dome({ d: s.tier, y0: y, c, p, metalKind, items, uid: uid + "t", lod });
    items[items.length - 1].z = 10;
    y += s.tier.h * 0.92;
    // a ring of small gold beads round the upper tier's rim
    for (let k = 0; k < 10; k++) {
      const a = ((k + 0.5) / 10) * TAU;
      const q = rot(c, domePoint(s.tier, y - s.tier.h * 0.92, a, 1));
      items.push({ z: q[2] < 0 ? 5 : 15, node: <circle key={`tb${k}`} cx={f1(q[0])} cy={f1(q[1] + 1.6)} r="1.5" fill={`url(#${p}gball)`} opacity={q[2] < 0 ? 0.7 : 1} /> });
    }
  }
  Dome({ d: s.dome, y0: y, c, p, metalKind, items, uid, lod });
  items[items.length - 1].z = 0;
  fringeItems(s, s.dome, y, c, p, -swing + lag, items);
  items.sort((a, b) => a.z - b.z);
  return (
    <g className="jx-ear" transform={`rotate(${f1((swing * 180) / Math.PI)})`}>
      {items.map((i) => i.node)}
    </g>
  );
}

/** A small, still picture of a style — for the box's slots and the pairing card. */
export const JhumkaThumb = memo(function JhumkaThumb({ id, size = 64, className }: { id: string; size?: number; className?: string }) {
  const hydrated = useHydrated();
  const raw = useId().replace(/:/g, "");
  const s = jhumka(id);
  const c = useMemo(() => makeCam(-0.45, -0.6), []);
  const h = (s.top.kind === "stud" ? s.top.r + 6 : 28) + (s.tier ? s.tier.h : 0) + s.dome.h + s.fringe.len + s.fringe.size * 2 * s.fringe.strings + 14;
  const w = Math.max(s.dome.r * 2.7, 40);
  const k = Math.min(size / w, (size * 1.5) / h);
  const y0 = (s.top.kind === "stud" ? -s.top.r : -4.5) * k - 2;
  const vh = Math.min(size * 1.6, h * k + 2 - y0 * 0.2);
  return (
    <svg className={className} viewBox={`${f1(-size / 2)} ${f1(y0)} ${size} ${f1(vh)}`} width={size} height={f1(vh)} aria-hidden>
      {hydrated && (
        <>
          <Defs p={`t${raw}`} c={c} />
          <g transform={`scale(${f1(k * 100) / 100})`}>
            <Earring s={s} c={c} p={`t${raw}`} uid="a" lod={size > 80 ? 1 : 0} />
          </g>
        </>
      )}
    </svg>
  );
});

/* ------------------------------------------------------------------ the experience */

const PHOTOS: ViewItem[] = (["blr-jhumkas", "blr-earring-stall", "blr-rings"] as const).map((id) => ({ id, caption: rootsPhotos[id].caption, place: "Bangalore · Silk and gold" }));

/** Ask the jewellery box to show a style (the saree shop's "pair it" does this). */
export function showJhumka(id: string) {
  window.dispatchEvent(new CustomEvent("roots:jhumka", { detail: id }));
}

/** The stand's drawing: 600 × 480. */
const SW = 600;
const SH = 480;
/** A pendulum, as a jhumka on its hook is one: quick and small, damped, the drops a beat behind and quicker still. */
const W0 = 9.6;
const Z0 = 0.075;
const WD = 21;
const ZD = 0.14;
type Phys = { sw: [number, number]; sv: [number, number]; lag: [number, number]; lv: [number, number]; spin: number };

export function Jhumkas({ title = "Jhumkas and jimikkis", lead }: { title?: string; lead?: string }) {
  const a = useAtlas();
  const enhanced = useEnhancedMotion();
  const hydrated = useHydrated();
  const raw = useId().replace(/:/g, "");
  const open = !!a.opened.jewels;
  const [sel, setSel] = useState<string>("hers");
  const [cmp, setCmp] = useState<string | null>(null);
  const [yaw, setYaw] = useState(-0.42);
  const [light, setLight] = useState(-0.62);
  const [loupe, setLoupe] = useState(false);
  const [lens, setLens] = useState<{ x: number; y: number }>({ x: 300, y: 250 });
  const silk = chosenSaree(a.opened);
  const [silkUrl, setSilkUrl] = useState<string | null>(null);
  const phys = useRef<Phys>({ sw: [0, 0], sv: [0, 0], lag: [0, 0], lv: [0, 0], spin: 0 });
  const raf = useRef(0);
  const last = useRef(0);
  const drag = useRef<{ x: number; t: number; moved: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const style = jhumka(sel);
  const other = cmp ? jhumka(cmp) : null;

  useEffect(() => {
    if (!hydrated || !silk) return;
    let live = true;
    sareeImage(silk).then((u) => live && setSilkUrl(u));
    return () => {
      live = false;
    };
  }, [hydrated, silk]);

  /** Swing each earring from its hook and let its drops hang (straight down, a beat behind) — no re-render. */
  const apply = useCallback(() => {
    const root = svg.current;
    if (!root) return;
    const P = phys.current;
    root.querySelectorAll<SVGGElement>("g.jx-hang > g.jx-ear").forEach((g, i) => {
      const k = Math.min(i, 1);
      g.setAttribute("transform", `rotate(${((P.sw[k] * 180) / Math.PI).toFixed(2)})`);
      const deg = (((-P.sw[k] + P.lag[k]) * 180) / Math.PI).toFixed(2);
      g.querySelectorAll<SVGGElement>("g.jx-drop").forEach((d) => d.setAttribute("transform", `rotate(${deg} ${d.dataset.ax} ${d.dataset.ay})`));
    });
  }, []);

  const tick = useCallback(
    (now: number) => {
      const P = phys.current;
      const dt = Math.min(1 / 30, Math.max(0, (now - (last.current || now)) / 1000)) || 1 / 60;
      last.current = now;
      let energy = 0;
      for (let step = 0; step < 2; step++) {
        const h = dt / 2;
        for (let i = 0; i < 2; i++) {
          const acc = -W0 * W0 * P.sw[i] - 2 * Z0 * W0 * P.sv[i];
          P.sv[i] += acc * h;
          P.sw[i] = Math.max(-0.12, Math.min(0.12, P.sw[i] + P.sv[i] * h));
          const lacc = -WD * WD * P.lag[i] - 2 * ZD * WD * P.lv[i] - acc * 0.7;
          P.lv[i] += lacc * h;
          P.lag[i] = Math.max(-0.26, Math.min(0.26, P.lag[i] + P.lv[i] * h));
        }
      }
      for (let i = 0; i < 2; i++) energy += Math.abs(P.sw[i]) + Math.abs(P.sv[i]) * 0.1 + Math.abs(P.lag[i]) + Math.abs(P.lv[i]) * 0.04;
      if (Math.abs(P.spin) > 0.004 && !drag.current) {
        setYaw((y) => y + P.spin * dt);
        P.spin *= Math.pow(0.06, dt);
        energy += Math.abs(P.spin);
      } else if (!drag.current) P.spin = 0;
      apply();
      if (energy > 0.0015 || drag.current) raf.current = requestAnimationFrame(tick);
      else {
        raf.current = 0;
        last.current = 0;
      }
    },
    [apply],
  );
  /** A touch or a passing hand: angular velocity (rad/s) given to one earring or both. */
  const kick = useCallback(
    (v: number, which: 0 | 1 | 2 = 2) => {
      if (!enhanced) return;
      const P = phys.current;
      if (which !== 1) P.sv[0] += v;
      if (which !== 0) P.sv[1] += v * 0.84;
      if (!raf.current) raf.current = requestAnimationFrame(tick);
    },
    [enhanced, tick],
  );
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  // After every render (a new pair, a new angle) the earrings are drawn at rest; put the swing back on them.
  useEffect(() => {
    apply();
  });

  // The saree shop can ask for a style.
  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (!JHUMKAS.some((s) => s.id === id)) return;
      a.open("jewels", true);
      a.explore("jewels");
      setSel(id);
      setCmp(null);
      kick(0.9);
    };
    window.addEventListener("roots:jhumka", on);
    return () => window.removeEventListener("roots:jhumka", on);
  }, [a, kick]);

  const choose = (id: string) => {
    if (cmp !== null && id !== sel) setCmp(id);
    else setSel(id);
    a.explore("jewels");
    if (a.audio) chime("bangle");
    kick(0.8);
  };
  const toggleBox = () => {
    a.open("jewels", !open);
    a.explore("jewels");
    if (a.audio) chime("lid");
  };

  /* --------------------------------------------------------------- hands on the stand */
  const toSvg = (e: { clientX: number; clientY: number }, el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / (r.width || 1)) * SW, y: ((e.clientY - r.top) / (r.height || 1)) * SH, w: r.width || 1 };
  };
  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (loupe) {
      const p = toSvg(e, e.currentTarget);
      setLens({ x: p.x, y: p.y });
    }
    drag.current = { x: e.clientX, t: performance.now(), moved: 0 };
    phys.current.spin = 0;
  };
  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const p = toSvg(e, e.currentTarget);
    if (loupe) {
      if (drag.current || e.pointerType === "mouse") setLens({ x: p.x, y: p.y });
      return;
    }
    const d = drag.current;
    if (d) {
      const dx = e.clientX - d.x;
      const now = performance.now();
      const dyaw = (dx / p.w) * Math.PI * 2;
      setYaw((y) => y + dyaw);
      phys.current.spin = enhanced ? (dyaw / Math.max(8, now - d.t)) * 1000 * 0.55 : 0;
      drag.current = { x: e.clientX, t: now, moved: d.moved + Math.abs(dx) };
      kick(Math.max(-0.5, Math.min(0.5, dx * 0.012)));
    } else if (e.pointerType === "mouse") {
      // A hand passing close by stirs them, barely.
      kick(Math.max(-0.06, Math.min(0.06, e.movementX * 0.0016)));
    }
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (loupe) {
      a.explore("jhumka-closer");
      return;
    }
    if (d.moved < 5) kick(0.7);
    else a.explore("jhumka-turned");
    if (!raf.current && enhanced) raf.current = requestAnimationFrame(tick);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (loupe && e.key.startsWith("Arrow")) {
      e.preventDefault();
      const k = 24;
      setLens((l) => ({
        x: Math.max(40, Math.min(SW - 40, l.x + (e.key === "ArrowLeft" ? -k : e.key === "ArrowRight" ? k : 0))),
        y: Math.max(40, Math.min(SH - 40, l.y + (e.key === "ArrowUp" ? -k : e.key === "ArrowDown" ? k : 0))),
      }));
      a.explore("jhumka-closer");
      return;
    }
    if (e.key === "Escape" && loupe) {
      setLoupe(false);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setYaw((y) => y + (e.key === "ArrowLeft" ? -0.3 : 0.3));
      a.explore("jhumka-turned");
      kick(e.key === "ArrowLeft" ? -0.35 : 0.35);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      setLight((l) => Math.max(-1.3, Math.min(1.3, l + (e.key === "ArrowUp" ? 0.2 : -0.2))));
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      kick(0.8);
    }
  };

  /* --------------------------------------------------------------- the stand, drawn */
  const cam0 = makeCam(yaw - 0.32, light);
  const cam1 = makeCam(yaw + 0.32, light);
  const camA = makeCam(yaw, light);
  const scaleOf = (s: JhumkaStyle) => {
    const h = (s.top.kind === "stud" ? s.top.r + 6 : 28) + (s.tier ? s.tier.h : 0) + s.dome.h + s.fringe.len + s.fringe.size * 2.4 * s.fringe.strings + 10;
    return Math.min(318 / h, 172 / (s.dome.r * 2.4));
  };
  const LENS_R = 86;
  const lensK = 2.6;
  const pre = `j${raw}`;
  const hang = (s: JhumkaStyle, x: number, c: Cam, uid: string) => (
    <g className="jx-hang" transform={`translate(${x} 76) scale(${f1(scaleOf(s) * 100) / 100})`}>
      <Earring s={s} c={c} p={pre} uid={uid} />
    </g>
  );
  const scene = (
    <g id={`${pre}scene`}>
      {silk && silkUrl ? (
        <>
          <rect x="0" y="0" width={SW} height={SH} fill={`url(#${pre}silk)`} />
          <rect x="0" y="0" width={SW} height={SH} fill={`url(#${pre}folds)`} />
          <rect x="0" y="0" width={SW} height={SH} fill="#12040a" opacity="0.42" />
        </>
      ) : (
        <rect x="0" y="0" width={SW} height={SH} fill={`url(#${pre}velvet)`} />
      )}
      <ellipse cx="300" cy="250" rx={f1(250 + Math.sin(light) * 12)} ry="230" fill={`url(#${pre}pool)`} />
      <rect x="70" y="60" width="460" height="8" rx="4" fill={`url(#${pre}brass)`} />
      <rect x="77" y="60" width="6" height="392" rx="3" fill={`url(#${pre}post)`} />
      <rect x="517" y="60" width="6" height="392" rx="3" fill={`url(#${pre}post)`} />
      <ellipse cx="80" cy="454" rx="26" ry="6" fill="#0a0204" opacity="0.6" />
      <ellipse cx="520" cy="454" rx="26" ry="6" fill="#0a0204" opacity="0.6" />
      {hydrated &&
        (other ? (
          <>
            {hang(style, 200, camA, "a")}
            {hang(other, 400, camA, "b")}
          </>
        ) : (
          <>
            {hang(style, 214, cam0, "a")}
            {hang(style, 386, cam1, "b")}
          </>
        ))}
    </g>
  );

  const stageNode = (
    <div className="jx-stage">
      <div
        className="jx-display"
        data-loupe={loupe || undefined}
        data-silk={silk ? silk.id : undefined}
        tabIndex={0}
        role="group"
        aria-roledescription="earring stand"
        aria-label={`${other ? `${style.name} beside ${other.name}` : style.name}. ${loupe ? "Move the lens with the pointer or the arrow keys; Escape puts it away." : "Drag, or press the left and right arrows, to turn them; up and down move the light; Space sets them swaying."}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKey}
      >
        <svg ref={svg} viewBox={`0 0 ${SW} ${SH}`} className="jx-display-svg" aria-hidden>
          <defs>
            <radialGradient id={`${pre}velvet`} cx="50%" cy="38%" r="75%">
              <stop offset="0" stopColor="#4a0f1d" />
              <stop offset="0.6" stopColor="#2a0710" />
              <stop offset="1" stopColor="#150307" />
            </radialGradient>
            {silkUrl && (
              <pattern id={`${pre}silk`} patternUnits="userSpaceOnUse" width="1280" height="576" patternTransform="translate(612 -620) rotate(90) scale(1.06)">
                <image href={silkUrl} width="1280" height="576" preserveAspectRatio="none" />
              </pattern>
            )}
            <linearGradient id={`${pre}folds`} x1="0" x2="86" y1="0" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="reflect">
              <stop offset="0" stopColor="#000" stopOpacity="0.45" />
              <stop offset="0.45" stopColor="#000" stopOpacity="0.05" />
              <stop offset="0.7" stopColor="#fff" stopOpacity="0.1" />
              <stop offset="1" stopColor="#000" stopOpacity="0.3" />
            </linearGradient>
            <radialGradient id={`${pre}pool`} cx={`${f1(50 + Math.sin(light) * 18)}%`} cy="30%" r="60%">
              <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.3" />
              <stop offset="0.5" stopColor="#ff9f5a" stopOpacity="0.1" />
              <stop offset="1" stopColor="#ff9f5a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${pre}brass`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#fff0b8" />
              <stop offset="0.35" stopColor="#d9a644" />
              <stop offset="1" stopColor="#6e4610" />
            </linearGradient>
            <linearGradient id={`${pre}post`} x1="0" x2="1">
              <stop offset="0" stopColor="#6e4610" />
              <stop offset="0.45" stopColor="#f2cf7a" />
              <stop offset="1" stopColor="#5a380c" />
            </linearGradient>
            <clipPath id={`${pre}lens`}>
              <circle cx={f1(lens.x)} cy={f1(lens.y)} r={LENS_R} />
            </clipPath>
          </defs>
          {hydrated && <Defs p={pre} c={camA} />}
          {scene}
          {loupe && (
            <g className="jx-loupe">
              <g clipPath={`url(#${pre}lens)`}>
                <rect x="0" y="0" width={SW} height={SH} fill="#1a0509" />
                <use href={`#${pre}scene`} transform={`translate(${f1(lens.x)} ${f1(lens.y)}) scale(${lensK}) translate(${f1(-lens.x)} ${f1(-lens.y)})`} />
              </g>
              <circle cx={f1(lens.x)} cy={f1(lens.y)} r={LENS_R} fill="none" stroke="#f1d38a" strokeWidth="2.5" />
              <circle cx={f1(lens.x)} cy={f1(lens.y)} r={LENS_R + 4} fill="none" stroke="#000" strokeOpacity="0.45" strokeWidth="4" />
            </g>
          )}
        </svg>
        {other && (
          <div className="jx-compare-names" aria-hidden>
            <span>{style.name}</span>
            <span>{other.name}</span>
          </div>
        )}
      </div>

      <div className="jx-box" data-open={open || undefined}>
        <div className="jx-box-3d">
          <div className="jx-tray" role="group" aria-label="The pairs in the box">
            {JHUMKAS.map((s) => (
              <button
                key={s.id}
                type="button"
                className="jx-slot"
                aria-pressed={sel === s.id || cmp === s.id}
                aria-label={`${s.name}${s.hers ? " — drawn from my photograph" : ""}`}
                tabIndex={open ? 0 : -1}
                onClick={() => choose(s.id)}
              >
                <JhumkaThumb id={s.id} size={46} className="jx-slot-art" />
                {s.hers && <span className="jx-slot-mark" aria-hidden />}
              </button>
            ))}
          </div>
          <div className="jx-lid" aria-hidden>
            <span className="jx-lid-top" />
            <span className="jx-lid-in" />
          </div>
          <div className="jx-front" aria-hidden>
            <span className="jx-clasp" />
          </div>
        </div>
        <button type="button" className="jx-box-btn" aria-pressed={open} onClick={toggleBox}>
          {open ? "Close the jewellery box" : "Open the jewellery box"}
        </button>
      </div>
    </div>
  );

  return (
    <PhotoSet items={PHOTOS} tone="night">
      <Xp
        id="jhumkas"
        kicker="Silk and gold · The jewellery box"
        title={title}
        lead={lead ?? "Open the box and choose a pair. Turn them, move the light, look closer — and let them sway."}
        prov="illustration"
        provText="Illustration · one pair drawn from my photograph"
        tone="silk"
        className="jx"
        stage={stageNode}
        links={[
          { href: "#saree-shop", label: "Pair them with a silk saree" },
          { href: "#home-pooja", label: "The pooja room, at dusk" },
        ]}
      >
        <div className="jx-info">
          <p className="jx-kind">{style.kind}</p>
          <p className="jx-name">{style.name}</p>
          <p className="xp-note jx-text">{style.text}</p>
          {other && (
            <>
              <p className="jx-kind">Beside it · {other.kind}</p>
              <p className="xp-note jx-text">{other.text}</p>
            </>
          )}
        </div>
        <div className="jx-controls">
          <label className="jx-range">
            <span>Turn them</span>
            <input type="range" min={-314} max={314} step={1} value={Math.round(((((yaw + Math.PI) % TAU) + TAU) % TAU - Math.PI) * 100)} onChange={(e) => setYaw(+e.target.value / 100)} />
          </label>
          <label className="jx-range">
            <span>Move the light</span>
            <input type="range" min={-130} max={130} step={1} value={Math.round(light * 100)} onChange={(e) => setLight(+e.target.value / 100)} />
          </label>
        </div>
        <div className="xp-btns">
          <XpButton onClick={() => kick(0.9)} disabled={!enhanced}>
            Let them sway
          </XpButton>
          <XpButton
            pressed={loupe}
            onClick={() => {
              setLoupe(!loupe);
              if (!loupe) a.explore("jhumka-closer");
            }}
          >
            Look closer
          </XpButton>
          <label className="jx-select">
            <span>Compare with</span>
            <select
              value={cmp ?? ""}
              onChange={(e) => {
                setCmp(e.target.value || null);
                kick(0.8);
              }}
            >
              <option value="">— none —</option>
              {JHUMKAS.filter((s) => s.id !== sel).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="jx-ensemble">
          {silk ? (
            <>
              Hanging against <a href="#saree-shop">{silk.name.toLowerCase()}</a> — the saree on the shop&rsquo;s counter.
            </>
          ) : (
            <>
              Choose a saree in <a href="#saree-shop">the saree shop</a> and the pair will hang against its silk.
            </>
          )}
        </p>
        <XpStatus>
          {!open
            ? "The box is closed — open it to see the pairs."
            : loupe
              ? "Move the lens over the pair to see the work closely: the granules, the stones, the enamel's edge, the pearls."
              : other
                ? `${style.name}, beside ${other.name.toLowerCase()}.`
                : `${style.name}${style.hers ? " — the pair from my photograph." : "."}`}
        </XpStatus>
        <div className="jx-photos">
          <p className="xp-links-label">{style.hers ? "The pair in my photograph, and the shops" : "From the shops"}</p>
          <div className="jx-photo-row">
            {PHOTOS.map((ph) => (
              <span key={ph.id} className="jx-photo" style={{ "--a": (rootsPhotos[ph.id].src.width / rootsPhotos[ph.id].src.height).toFixed(3) } as CSSProperties}>
                <PhotoButton id={ph.id} caption={ph.caption} sizes="160px" />
              </span>
            ))}
          </div>
          <p className="xp-note">No virtual try-on: that would need a photograph of me I haven&rsquo;t chosen to share.</p>
        </div>
      </Xp>
    </PhotoSet>
  );
}
