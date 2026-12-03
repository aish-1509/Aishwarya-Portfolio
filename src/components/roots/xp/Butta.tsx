"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { ProvTag } from "@/components/roots/home/Prov";
import { seeded } from "@/components/roots/home/Street";
import { PhotoButton, PhotoSet, type ViewItem } from "@/components/roots/Viewer";
import { Xp, XpButton, XpStatus, XpSteps } from "@/components/roots/xp/Xp";
import { rootsPhotos } from "@/content/media";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/**
 * Hot butta, over charcoal — her memory: "roasted on the coals, rubbed with lemon and chilli". A small iron
 * brazier at dusk, its coals breathing, the air above them shimmering; a raw cob on the grill, a basket of
 * cobs in their husks beside it, lemons and chilli-salt on a plate. Turn the cob over the coals (drag it up or
 * down, or use the buttons): it is modelled as a cylinder of kernel rows, and only the rows facing the coals
 * take colour — gold first, then brown, then the black blisters of a proper roast, gradually, never all at
 * once. Then a lemon half rubbed along it leaves a wet sheen; then the lemon, pressed into chilli and salt, is
 * rubbed along it again, and it is held up — and beside it, her own photographs. Visual only: not a guide to
 * handling fire. The cob is drawn on a canvas (it changes every frame it is turned); the stall around it is SVG.
 */

const n1 = (v: number) => +v.toFixed(1);
const n2 = (v: number) => +v.toFixed(2);
const W = 1400;
const H = 800;
const pc = (v: number, of: number) => `${n2((v / of) * 100)}%`;
const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ------------------------------------------------------------------ the cob */

/** Rows of kernels round the cob, kernels along each row, its length and radius (stage units). */
const N = 16;
const K = 30;
const L = 550;
const R0 = 58;
/** Stretches along the cob that the lemon and the chilli cover. */
const SEG = 12;
/** On the grill: where the base of the cob sits (on its axis). Lifted: how far it rises off the coals. Held up. */
const GRILL = { x: 448, y: 396 };
const LIFT = 30;
const HELD = { x: 664, y: 646, a: -82 };
/** The cob's outline along its length: a rounded base, full through the middle, tapering to the tip. */
function radius(u: number) {
  if (u < 0) return 0;
  if (u < 0.04) return R0 * (0.78 + 0.14 * Math.sqrt(u / 0.04));
  if (u < 0.6) return R0 * (0.92 + 0.08 * Math.sin(((u - 0.04) / 0.56) * Math.PI * 0.5));
  if (u < 0.955) return R0 * (1 - 0.56 * Math.pow((u - 0.6) / 0.355, 1.55));
  if (u <= 1) return R0 * 0.44 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.955) / 0.045, 2)));
  return 0;
}
/** Every kernel's own small differences: its shade, how readily it chars, where its blister falls. */
const rk = seeded(4242);
const KERN = Array.from({ length: N * K }, () => ({
  tone: rk(),
  burn: rk(),
  burn2: rk(),
  jit: (rk() - 0.5) * 0.16,
  dx: (rk() - 0.5) * 2,
  sx: rk(),
  sy: rk(),
  sp: [rk(), rk(), rk(), rk(), rk(), rk()],
}));
/** A finished roast, for when the visit already roasted one: every row well done, a little uneven. */
const rr = seeded(77);
const DONE = Array.from({ length: N }, () => 0.86 + rr() * 0.14);

type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const RAW: RGB = [244, 212, 118];
const RAW2: RGB = [236, 196, 92];
const TOAST: RGB = [226, 158, 62];
const BROWN: RGB = [160, 92, 36];
const DARK: RGB = [78, 44, 22];
const CHAR: RGB = [34, 22, 16];
const CHILLI: RGB = [206, 70, 28];
/** A kernel's colour as it roasts: pale gold, toasted, browned, then charred black-brown. */
function roastTone(base: RGB, c: number): RGB {
  if (c < 0.3) return mix(base, TOAST, c / 0.3);
  if (c < 0.6) return mix(TOAST, BROWN, (c - 0.3) / 0.3);
  if (c < 0.84) return mix(BROWN, DARK, (c - 0.6) / 0.24);
  return mix(DARK, CHAR, (c - 0.84) / 0.16);
}

/* ------------------------------------------------------------------ the stall around it */

type Pt = readonly [number, number];
function poly(P: readonly Pt[]) {
  return `M${P.map((p) => `${n1(p[0])} ${n1(p[1])}`).join(" L")}Z`;
}
/** The coals: lumps of charcoal in the brazier's tray, back to front — dark, cracked, ashen at the edges. */
const rc = seeded(91);
const COALS = Array.from({ length: 44 }, () => {
  const x = 372 + rc() * 656;
  const y = 438 + rc() * 38;
  const w = 15 + rc() * 19;
  const h = w * (0.48 + rc() * 0.14);
  const P = Array.from({ length: 7 }, (_, k) => {
    const t = (k / 7) * TAU + rc() * 0.5;
    const f = 0.74 + rc() * 0.36;
    return [x + Math.cos(t) * (w / 2) * f, y + Math.sin(t) * (h / 2) * f] as const;
  });
  const a = rc() * Math.PI;
  const cl = w * (0.2 + rc() * 0.25);
  return {
    x: n1(x),
    y: n1(y),
    w: n1(w),
    h: n1(h),
    d: poly(P),
    crack: `M${n1(x - Math.cos(a) * cl)} ${n1(y - Math.sin(a) * cl * 0.4)} L${n1(x + (rc() - 0.5) * 3)} ${n1(y + (rc() - 0.5) * 2)} L${n1(x + Math.cos(a) * cl)} ${n1(y + Math.sin(a) * cl * 0.4)}`,
    ash: rc() > 0.58,
    heat: n2(clamp(1 - Math.abs(x - 700) / 420) * 0.7 + rc() * 0.3),
    g: Math.floor(rc() * 3),
  };
}).sort((p, q) => p.y - q.y);
/** Lights down the street, out of focus. */
const rb = seeded(17);
const BOKEH = Array.from({ length: 22 }, () => ({
  x: n1(40 + rb() * 1320),
  y: n1(70 + rb() * 300),
  r: n1(9 + rb() * 26),
  o: n2(0.16 + rb() * 0.32),
  g: rb() > 0.8 ? "bt-bk-cool" : rb() > 0.35 ? "bt-bk-warm" : "bt-bk-white",
}));
/** Sparks: a few, now and then, while it roasts. */
const SPARKS = Array.from({ length: 6 }, (_, i) => ({ x: n1(470 + i * 98 + rb() * 40), d: n2(rb() * 3), dx: n1((rb() - 0.5) * 40) }));
/** Raw cobs in their husks, in a basket beside the brazier. */
const BASKET_COBS = [
  { x: 92, y: 610, a: -16, s: 0.92 },
  { x: 150, y: 600, a: -4, s: 1 },
  { x: 208, y: 606, a: 9, s: 0.95 },
  { x: 258, y: 618, a: 19, s: 0.86 },
];
/** The plate of lemons and the bowl of chilli and salt, on a crate to the right. */
const PLATE = { cx: 1166, cy: 652, rx: 92, ry: 25 };
const BOWL = { cx: 1236, cy: 640, rx: 32, ry: 10 };
const LEMON_REST = { x: 1132, y: 640 };
const DIP = { x: 1236, y: 628 };
const rd = seeded(5);
const DUST = Array.from({ length: 44 }, () => {
  const t = rd() * TAU;
  const r = Math.sqrt(rd()) * 0.9;
  return { x: n2(Math.cos(t) * r), y: n2(Math.sin(t) * r), r: n2(0.02 + rd() * 0.045), c: rd() > 0.4 ? "#c4321c" : rd() > 0.3 ? "#e8602e" : "#fff4e6" };
});
const POWDER = Array.from({ length: 60 }, () => {
  const t = rd() * TAU;
  const r = Math.sqrt(rd());
  return { x: n1(BOWL.cx + Math.cos(t) * BOWL.rx * 0.82 * r), y: n1(BOWL.cy + 1 + Math.sin(t) * BOWL.ry * 0.7 * r), r: n2(0.7 + rd() * 1.1), c: rd() > 0.3 ? "#b8260f" : rd() > 0.4 ? "#e0542a" : "#f6efe4" };
});

const STEPS = [
  { id: "roast", label: "Roast" },
  { id: "lemon", label: "Lemon" },
  { id: "chilli", label: "Chilli and salt" },
  { id: "held", label: "Held up" },
] as const;
const PHOTO_IDS = ["blr-butta", "blr-butta-roasted", "blr-sweet-corn", "blr-sweet-corn-2"] as const;
const PHOTOS: ViewItem[] = PHOTO_IDS.map((id) => ({ id, caption: rootsPhotos[id].caption, place: "Bangalore" }));
/** On a phone, where the camera looks (the middle of its window, as a share of the drawing's width). */
const CAM = { roast: 0.5, lemon: 0.58, held: 0.5 };

/* ------------------------------------------------------------------ drawing the cob (canvas) */

type Cob = {
  /** Turned this far round its axis (radians). */
  phi: number;
  /** How roasted each row is, 0–1. */
  char: number[];
  /** Lemon, then chilli and salt, along each stretch of the cob, 0–1. */
  lemon: number[];
  chilli: number[];
  /** 0 on the grill … 1 held up; 0 resting … 1 lifted off the coals; the coals' light on it. */
  pose: number;
  lift: number;
  glow: number;
};
/** The part of the stage the canvas covers (stage units). */
const CX = { x: 150, y: 24, w: 1100, h: 776 };

/** Where the cob is: the base of its axis and the angle the axis makes, from how far it is lifted and held up. */
function place(c: Cob) {
  const p = ease(clamp(c.pose));
  const gy = GRILL.y - LIFT * ease(clamp(c.lift));
  return { x: GRILL.x + (HELD.x - GRILL.x) * p, y: gy + (HELD.y - gy) * p, a: ((HELD.a * Math.PI) / 180) * p };
}
const rgb = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a.toFixed(3)})`;
/** Key light from up and to the left of the viewer; the half-vector for the kernels' gloss. */
const LK = (() => {
  const v = [-0.25, -0.62, 0.74];
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
})();
const HV = (() => {
  const v = [LK[0], LK[1], LK[2] + 1];
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
})();

/** The husk, pulled back over the stalk: the handle it is turned by. Leaves behind the cob, or in front. */
const LEAVES = [
  { y0: -0.72, yt: -78, len: 182, w: 17, back: true, tone: 0.2 },
  { y0: 0.7, yt: 82, len: 176, w: 17, back: true, tone: 0.5 },
  { y0: -0.4, yt: -44, len: 200, w: 20, back: false, tone: 0.75 },
  { y0: 0.42, yt: 50, len: 194, w: 19, back: false, tone: 0.1 },
  { y0: 0.02, yt: 6, len: 214, w: 18, back: false, tone: 0.9 },
];
function drawHusk(ctx: CanvasRenderingContext2D, c: Cob, back: boolean) {
  if (!back) {
    // The stalk, its cut end fibrous and pale.
    const g = ctx.createLinearGradient(0, -15, 0, 15);
    g.addColorStop(0, "#8f8a52");
    g.addColorStop(0.35, "#d6cf98");
    g.addColorStop(1, "#6f6b3c");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-52, -14, 64, 28, 10);
    ctx.fill();
    ctx.fillStyle = "#e8dfb4";
    ctx.beginPath();
    ctx.ellipse(-52, 0, 5, 13, 0, 0, TAU);
    ctx.fill();
  }
  LEAVES.forEach((lf, i) => {
    if (lf.back !== back) return;
    const wob = Math.sin(c.phi + i * 1.7) * 3;
    const y0 = lf.y0 * R0 * 0.9 + wob * 0.4;
    const yt = lf.yt + wob;
    const tip = -lf.len;
    const N2 = 10;
    const top: string[] = [];
    const pts: [number, number][] = [];
    const bot: [number, number][] = [];
    for (let s = 0; s <= N2; s++) {
      const t = s / N2;
      const x = 16 + (tip - 16) * t;
      const y = y0 + (yt - y0) * (1 - Math.pow(1 - t, 1.8));
      const w = lf.w * Math.pow(1 - t, 0.55) + 1.5;
      pts.push([x, y - w]);
      bot.push([x, y + w]);
      top.push(`${x},${y}`);
    }
    const g = ctx.createLinearGradient(16, 0, tip, 0);
    const base = mix([150, 156, 86], [196, 196, 128], lf.tone);
    g.addColorStop(0, rgb(mix(base, [96, 96, 50], 0.5)));
    g.addColorStop(0.35, rgb(base));
    g.addColorStop(1, rgb(mix(base, [236, 230, 182], 0.6)));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    pts.forEach((p) => ctx.lineTo(p[0], p[1]));
    for (let s = bot.length - 1; s >= 0; s--) ctx.lineTo(bot[s][0], bot[s][1]);
    ctx.closePath();
    ctx.fill();
    // Veins along the leaf, and its pale edge.
    ctx.strokeStyle = "rgba(92, 92, 48, 0.32)";
    ctx.lineWidth = 0.8;
    for (const off of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      for (let s = 0; s <= N2; s++) {
        const t = s / N2;
        const x = 16 + (tip - 16) * t;
        const y = y0 + (yt - y0) * (1 - Math.pow(1 - t, 1.8)) + off * (lf.w * Math.pow(1 - t, 0.55));
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(246, 240, 204, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    pts.forEach((p, s) => (s === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.stroke();
  });
}

/** One frame of the cob: the husk behind, the body, every kernel facing the viewer (back to front), the husk in front. */
function drawCob(ctx: CanvasRenderingContext2D, c: Cob, k: number) {
  const cv = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  const at = place(c);
  ctx.setTransform(k, 0, 0, k, -CX.x * k, -CX.y * k);
  ctx.translate(at.x, at.y);
  ctx.rotate(at.a);
  const below = c.glow * (1 - ease(clamp(c.pose))) * (1 - 0.45 * ease(clamp(c.lift)));
  const avg = c.char.reduce((s, v) => s + v, 0) / N;

  drawHusk(ctx, c, true);

  // The cob's body, between the kernels.
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) ctx.lineTo((i / 60) * L, -radius(i / 60) * 0.97);
  for (let i = 60; i >= 0; i--) ctx.lineTo((i / 60) * L, radius(i / 60) * 0.97);
  ctx.closePath();
  const body = ctx.createLinearGradient(0, -R0, 0, R0);
  const bc = mix([150, 108, 40], [38, 24, 14], clamp(avg * 1.1));
  body.addColorStop(0, rgb(mix(bc, [0, 0, 0], 0.55)));
  body.addColorStop(0.4, rgb(bc));
  body.addColorStop(1, rgb(mix(bc, [0, 0, 0], 0.6)));
  ctx.fillStyle = body;
  ctx.fill();

  // The kernels that face us, back to front.
  const vis: { j: number; q: number; a: number; ca: number }[] = [];
  for (let j = 0; j < N; j++) {
    for (let q = 0; q < K; q++) {
      const kk = KERN[j * K + q];
      const a = c.phi + (j + kk.jit) * (TAU / N) + (q % 2) * 0.05;
      const ca = Math.cos(a);
      if (ca > -0.08) vis.push({ j, q, a, ca });
    }
  }
  vis.sort((p, q) => p.ca - q.ca);
  const d = (TAU / N) * 0.45;
  for (const v of vis) {
    const kk = KERN[v.j * K + v.q];
    const um = (v.q + 0.5) / K;
    const r = radius(um);
    if (r < 2.5) continue;
    const x0 = ((v.q + 0.07) / K) * L + kk.dx * 0.6;
    const x1 = ((v.q + 0.93) / K) * L + kk.dx * 0.6;
    const ya = r * Math.sin(v.a - d);
    const yb = r * Math.sin(v.a + d);
    const top = Math.min(ya, yb);
    const h = Math.abs(yb - ya);
    if (h < 0.5) continue;
    const w = x1 - x0;
    const ch = clamp(c.char[v.j] * (0.58 + 0.84 * kk.burn) - 0.22 * kk.burn2);
    const s = Math.min(SEG - 1, Math.floor(um * SEG));
    const lem = c.lemon[s];
    const chl = c.chilli[s];
    let col = roastTone(mix(RAW, RAW2, kk.tone), ch);
    if (chl > 0) col = mix(col, CHILLI, chl * 0.6 * (1 - ch * 0.55));
    if (lem > 0) col = mix(col, [col[0] * 0.86, col[1] * 0.8, col[2] * 0.74], lem * 0.6);
    const ny = Math.sin(v.a);
    const nz = v.ca;
    const diff = Math.max(0, ny * LK[1] + nz * LK[2]);
    const shade = 0.3 + 0.84 * diff;
    const coal = Math.max(0, ny) * below;
    const lit: RGB = [col[0] * shade + col[0] * coal * 0.62, col[1] * shade + col[1] * coal * 0.3, col[2] * shade + col[2] * coal * 0.12];
    ctx.fillStyle = rgb(lit);
    ctx.beginPath();
    ctx.roundRect(x0, top, w, h, Math.min(w, h) * 0.42);
    ctx.fill();
    // Charred kernels blister black on their crowns.
    if (ch > 0.72) {
      ctx.fillStyle = `rgba(14,9,7,${Math.min(0.85, (ch - 0.72) * 2.6).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x0 + w * (0.3 + kk.sx * 0.4), top + h * (0.32 + kk.sy * 0.36), w * 0.34, h * 0.3, 0, 0, TAU);
      ctx.fill();
    }
    // Gloss: raw kernels are shiny, charred ones matte; lemon juice makes them all glisten.
    const spec = Math.pow(Math.max(0, ny * HV[1] + nz * HV[2]), 16);
    const gloss = (1 - ch * 0.82) * 0.7 + lem * 0.75;
    const sa = spec * gloss;
    if (sa > 0.03 && h > 2) {
      ctx.fillStyle = `rgba(255,252,236,${Math.min(0.9, sa).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x0 + w * 0.36, top + h * 0.3, w * 0.2, h * 0.14, 0, 0, TAU);
      ctx.fill();
    }
    // Chilli and salt, caught in the wet.
    if (chl > 0.04 && h > 2.2) {
      for (let m = 0; m < 3; m++) {
        if (kk.sp[m] > chl) continue;
        ctx.fillStyle = m === 2 ? "rgba(122,18,8,0.9)" : "rgba(168,30,12,0.85)";
        ctx.beginPath();
        ctx.arc(x0 + w * (0.15 + kk.sp[m + 3] * 0.7), top + h * (0.2 + kk.sp[(m + 2) % 6] * 0.6), 0.75 + kk.sp[m] * 0.5, 0, TAU);
        ctx.fill();
      }
      if (kk.sp[5] < chl * 0.45) {
        ctx.fillStyle = "rgba(255,250,240,0.85)";
        ctx.beginPath();
        ctx.arc(x0 + w * (0.2 + kk.sp[4] * 0.6), top + h * (0.25 + kk.sp[1] * 0.5), 0.55, 0, TAU);
        ctx.fill();
      }
    }
  }

  // Over the whole cob: the coals' glow on its underside, the wet sheen where the lemon has been.
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  if (below > 0.01) {
    const g = ctx.createLinearGradient(0, R0 * 0.15, 0, R0);
    g.addColorStop(0, "rgba(255,110,40,0)");
    g.addColorStop(1, `rgba(255,96,32,${(0.42 * below).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(-60, R0 * 0.15, L + 80, R0);
  }
  for (let s = 0; s < SEG; s++) {
    const lem = c.lemon[s];
    if (lem < 0.02) continue;
    const g = ctx.createLinearGradient(0, -R0 * 0.85, 0, -R0 * 0.1);
    g.addColorStop(0, "rgba(255,255,240,0)");
    g.addColorStop(0.45, `rgba(255,255,240,${(0.2 * lem).toFixed(3)})`);
    g.addColorStop(1, "rgba(255,255,240,0)");
    ctx.fillStyle = g;
    ctx.fillRect((s / SEG) * L, -R0, L / SEG + 0.6, R0);
  }
  ctx.restore();

  drawHusk(ctx, c, false);
}

/* ------------------------------------------------------------------ the experience */

/** A row directly over the coals takes this long to roast through; turning it shares the heat round. */
const ROAST_S = 2.4;
type Rub = { from: { x: number; y: number }; path: { x: number; y: number }[]; t0: number; dur: number; rubs: boolean; then: () => void };

export function HotButta({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const enhanced = useEnhancedMotion();
  const roasted = !!a.opened["butta-roasted"];
  const lemoned = !!a.opened["butta-lemon"];
  const chillied = !!a.opened["butta-chilli"];
  const step = chillied ? 3 : lemoned ? 2 : roasted ? 1 : 0;
  const [busy, setBusyState] = useState<"" | "auto" | "rub" | "dip">("");
  const busyRef = useRef<"" | "auto" | "rub" | "dip">("");
  const setBusy = useCallback((b: "" | "auto" | "rub" | "dip") => {
    busyRef.current = b;
    setBusyState(b);
  }, []);
  const queued = useRef(false);
  /** The step the visitor's own actions last reached (anything else — a reload, a cleared shelf — is shown as it ends). */
  const acted = useRef(0);
  const [progress, setProgress] = useState(0);
  const [touched, setTouched] = useState(false);
  const cam = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lemonEl = useRef<SVGGElement>(null);
  const lemonHit = useRef<HTMLDivElement>(null);
  const smoke = useRef<SVGGElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const cob = useRef<Cob>({ phi: 0.3, char: Array(N).fill(0), lemon: Array(SEG).fill(0), chilli: Array(SEG).fill(0), pose: 0, lift: 0, glow: 1 });
  const live = useRef({ drag: false, omega: 0, lastY: 0, lastT: 0, touch: 0, auto: false, turn: null as null | { from: number; to: number; t0: number }, lemon: { ...LEMON_REST }, grab: null as null | { dx: number; dy: number }, rub: null as Rub | null, smoke: 0, sizzle: 0, raf: 0, last: 0, k: 1, pt: 0 });
  const stepRef = useRef(step);
  const enhancedRef = useRef(enhanced);
  const audio = useRef(a.audio);
  useEffect(() => {
    stepRef.current = step;
    enhancedRef.current = enhanced;
    audio.current = a.audio;
  }, [step, enhanced, a.audio]);
  const acts = useRef({ roastDone: () => {}, lemonDone: () => {}, chilliDone: () => {} });

  const paint = useCallback(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    drawCob(ctx, cob.current, live.current.k);
    const le = lemonEl.current;
    const l = live.current.lemon;
    if (le) le.style.transform = `translate(${n1(l.x)}px, ${n1(l.y)}px)`;
    const lh = lemonHit.current;
    if (lh) lh.style.transform = `translate(${n2(((l.x - 46) / 92) * 100)}%, ${n2(((l.y - 46) / 92) * 100)}%)`;
    if (smoke.current) smoke.current.style.opacity = live.current.smoke.toFixed(2);
  }, []);

  /** The frame loop: it runs only while something is moving, and stops by itself. */
  const tick = useCallback(
    (now: number) => {
      const v = live.current;
      const c = cob.current;
      const dt = Math.min(0.05, (now - (v.last || now)) / 1000);
      v.last = now;
      let moving = false;
      if (!v.drag && Math.abs(v.omega) > 0.02) {
        c.phi += v.omega * dt;
        v.omega *= Math.exp(-dt * 2.6);
        moving = true;
      } else if (!v.drag) v.omega = 0;
      if (v.turn) {
        const t = clamp((now - v.turn.t0) / 520);
        c.phi = v.turn.from + (v.turn.to - v.turn.from) * ease(t);
        if (t >= 1) v.turn = null;
        moving = true;
      }
      if (v.auto) {
        c.phi += 2.4 * dt;
        moving = true;
      }
      // Roasting: only rows facing the coals take heat, and only while someone is minding the cob.
      const minded = v.drag || moving || now - v.touch < 1500;
      let gained = 0;
      if (stepRef.current === 0 && minded && c.lift < 0.05) {
        const rate = (v.auto ? 3.2 : 1) / ROAST_S;
        for (let j = 0; j < N; j++) {
          const f = Math.sin(c.phi + (j * TAU) / N);
          if (f <= 0) continue;
          const add = Math.min(1 - c.char[j], dt * f * f * rate);
          c.char[j] += add;
          gained += add;
        }
        if (gained > 0 && audio.current && now - v.sizzle > 4000) {
          v.sizzle = now;
          chime("sizzle");
        }
        const mean = c.char.reduce((s, x) => s + x, 0) / N;
        const min = Math.min(...c.char);
        if (now - v.pt > 280) {
          v.pt = now;
          setProgress(Math.round(mean * 100));
        }
        if (mean >= 0.82 && min >= 0.5) acts.current.roastDone();
      }
      v.smoke += (clamp(gained * 40) - v.smoke) * Math.min(1, dt * 3);
      // The cob lifts off the coals once roasted, and is held up at the end.
      const liftTo = stepRef.current >= 1 ? 1 : 0;
      const poseTo = stepRef.current >= 3 ? 1 : 0;
      for (const [key, to, s] of [
        ["lift", liftTo, 0.75],
        ["pose", poseTo, 1.25],
      ] as const) {
        if (c[key] !== to) {
          const stp = dt / s;
          c[key] = Math.abs(to - c[key]) <= stp ? to : c[key] + Math.sign(to - c[key]) * stp;
          moving = true;
        }
      }
      // A rub or a dip the buttons asked for: the lemon follows its path, rubbing as it goes.
      if (v.rub) {
        const r = v.rub;
        const t = clamp((now - r.t0) / r.dur);
        const P = [r.from, ...r.path];
        const f = t * (P.length - 1);
        const i = Math.min(P.length - 2, Math.floor(f));
        const e = f - i;
        const nx = P[i].x + (P[i + 1].x - P[i].x) * e;
        const ny = P[i].y + (P[i + 1].y - P[i].y) * e;
        if (r.rubs) rubAt(nx, ny, nx - v.lemon.x);
        v.lemon = { x: nx, y: ny };
        moving = true;
        if (t >= 1) {
          v.rub = null;
          r.then();
        }
      }
      paint();
      if (moving || v.drag || v.smoke > 0.02 || now - v.touch < 1500) v.raf = requestAnimationFrame(tick);
      else v.raf = 0;
    },
    [paint],
  );
  const wake = useCallback(() => {
    const v = live.current;
    if (!v.raf) {
      v.last = 0;
      v.raf = requestAnimationFrame(tick);
    }
  }, [tick]);

  /** The lemon pressed along the cob here: every stretch it passes over takes juice — or chilli and salt. */
  function rubAt(x: number, y: number, dx: number) {
    const c = cob.current;
    const st = stepRef.current;
    if (st !== 1 && st !== 2) return;
    const at = place(c);
    const s = x - at.x;
    const across = y - at.y;
    if (Math.abs(across) > R0 + 26 || s < -20 || s > L + 20) return;
    const amt = Math.abs(dx) / ((L / SEG) * 1.15) + 0.004;
    const list = st === 1 ? c.lemon : c.chilli;
    for (let i = 0; i < SEG; i++) {
      const mid = ((i + 0.5) / SEG) * L;
      if (Math.abs(mid - s) < 30) list[i] = Math.min(1, list[i] + amt);
    }
    const mean = list.reduce((p, q) => p + q, 0) / SEG;
    const min = Math.min(...list);
    setProgress(Math.round(mean * 100));
    if (mean >= 0.9 && min >= 0.6) (st === 1 ? acts.current.lemonDone : acts.current.chilliDone)();
  }

  // The canvas follows its box; it is drawn again whenever its size changes.
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const fit = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const s = Math.min(dpr, Math.sqrt(6e6 / Math.max(1, r.width * r.height)));
      const w = Math.max(1, Math.round(r.width * s));
      const h = Math.max(1, Math.round(r.height * s));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      live.current.k = w / CX.w;
      paint();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);
    const v = live.current;
    return () => {
      ro.disconnect();
      cancelAnimationFrame(v.raf);
      v.raf = 0;
    };
  }, [paint]);

  // What the visit remembers decides the cob: roasted, rubbed, held up — shown as it ends, without replaying it.
  useEffect(() => {
    const c = cob.current;
    const v = live.current;
    if (roasted && c.char.reduce((s, x) => s + x, 0) / N < 0.8) c.char = [...DONE];
    if (lemoned && Math.min(...c.lemon) < 0.6) c.lemon = Array(SEG).fill(1);
    if (chillied && Math.min(...c.chilli) < 0.6) c.chilli = Array(SEG).fill(1);
    if (!roasted) {
      c.lemon = Array(SEG).fill(0);
      c.chilli = Array(SEG).fill(0);
    }
    const snap = acted.current !== step || !enhancedRef.current;
    acted.current = step;
    if (snap) {
      if (!roasted) c.char = Array(N).fill(0);
      c.lift = roasted ? 1 : 0;
      c.pose = chillied ? 1 : 0;
      v.lemon = lemoned && !chillied ? { x: 1010, y: 300 } : { ...LEMON_REST };
    }
    paint();
    wake();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roasted, lemoned, chillied, paint, wake]);

  acts.current.roastDone = () => {
    const v = live.current;
    if (stepRef.current !== 0) return;
    v.auto = false;
    v.omega *= 0.4;
    stepRef.current = 1;
    acted.current = 1;
    setBusy("");
    a.open("butta-roasted");
    a.explore("butta");
  };
  const dip = (then?: () => void) => {
    const v = live.current;
    setBusy("dip");
    const done = () => {
      setBusy("");
      then?.();
      if (queued.current) {
        queued.current = false;
        chilli();
      }
    };
    if (!enhancedRef.current) {
      v.lemon = { x: 1010, y: 300 };
      done();
      paint();
      return;
    }
    v.rub = { from: { ...v.lemon }, path: [{ x: DIP.x, y: DIP.y - 4 }, { x: DIP.x, y: DIP.y }, { x: DIP.x, y: DIP.y - 6 }, { x: 1010, y: 300 }], t0: performance.now(), dur: 1500, rubs: false, then: done };
    wake();
  };
  acts.current.lemonDone = () => {
    if (stepRef.current !== 1) return;
    stepRef.current = 2;
    acted.current = 2;
    live.current.rub = null;
    a.open("butta-lemon");
    a.explore("butta");
    if (audio.current) chime("page");
    setProgress(0);
    dip();
  };
  acts.current.chilliDone = () => {
    if (stepRef.current !== 2) return;
    stepRef.current = 3;
    acted.current = 3;
    const v = live.current;
    a.open("butta-chilli");
    a.explore("butta");
    if (audio.current) chime("rustle");
    setBusy("");
    if (enhancedRef.current) {
      v.rub = { from: { ...v.lemon }, path: [{ x: LEMON_REST.x, y: LEMON_REST.y }], t0: performance.now(), dur: 700, rubs: false, then: () => {} };
      wake();
    } else {
      v.lemon = { ...LEMON_REST };
      paint();
    }
  };
  /** A stroke along the cob, tip to base and back, as a hand would — for the buttons. */
  const strokes = () => {
    const at = place(cob.current);
    const y = at.y - 10;
    return [
      { x: at.x + L + 6, y },
      { x: at.x + L * 0.5, y: y + 6 },
      { x: at.x - 6, y },
      { x: at.x + L * 0.5, y: y + 6 },
      { x: at.x + L + 6, y },
    ];
  };
  const lemon = () => {
    if (stepRef.current !== 1 || busyRef.current) return;
    const c = cob.current;
    if (!enhancedRef.current) {
      c.lemon = Array(SEG).fill(1);
      acts.current.lemonDone();
      paint();
      return;
    }
    setBusy("rub");
    const v = live.current;
    v.rub = { from: { ...v.lemon }, path: strokes(), t0: performance.now(), dur: 1500, rubs: true, then: () => ((c.lemon = Array(SEG).fill(1)), acts.current.lemonDone()) };
    wake();
  };
  const chilli = () => {
    if (stepRef.current !== 2) return;
    if (busyRef.current === "dip") {
      queued.current = true;
      return;
    }
    if (busyRef.current) return;
    const c = cob.current;
    if (!enhancedRef.current) {
      c.chilli = Array(SEG).fill(1);
      acts.current.chilliDone();
      paint();
      return;
    }
    setBusy("rub");
    const v = live.current;
    v.rub = { from: { ...v.lemon }, path: strokes(), t0: performance.now(), dur: 1500, rubs: true, then: () => ((c.chilli = Array(SEG).fill(1)), acts.current.chilliDone()) };
    wake();
  };
  const turn = () => {
    if (stepRef.current !== 0) return;
    const v = live.current;
    const c = cob.current;
    setTouched(true);
    v.touch = performance.now();
    if (!enhancedRef.current) {
      c.phi += Math.PI / 3;
      for (let j = 0; j < N; j++) {
        const f = Math.sin(c.phi + (j * TAU) / N);
        if (f > 0) c.char[j] = Math.min(1, c.char[j] + f * f * 0.22);
      }
      const mean = c.char.reduce((s, x) => s + x, 0) / N;
      if (mean >= 0.82 && Math.min(...c.char) >= 0.5) acts.current.roastDone();
      setProgress(Math.round(mean * 100));
      paint();
      return;
    }
    v.turn = { from: c.phi, to: c.phi + Math.PI / 3, t0: performance.now() };
    wake();
  };
  const roastThrough = () => {
    if (stepRef.current !== 0) return;
    const v = live.current;
    setTouched(true);
    if (!enhancedRef.current) {
      cob.current.char = [...DONE];
      acts.current.roastDone();
      paint();
      return;
    }
    setBusy("auto");
    v.auto = true;
    v.touch = performance.now();
    wake();
  };
  const another = () => {
    const v = live.current;
    const c = cob.current;
    v.auto = false;
    v.rub = null;
    v.turn = null;
    v.omega = 0;
    v.smoke = 0;
    queued.current = false;
    c.char = Array(N).fill(0);
    c.lemon = Array(SEG).fill(0);
    c.chilli = Array(SEG).fill(0);
    c.pose = 0;
    c.lift = 0;
    c.phi = 0.3;
    v.lemon = { ...LEMON_REST };
    stepRef.current = 0;
    acted.current = 0;
    setBusy("");
    setProgress(0);
    setTouched(false);
    a.open("butta-roasted", false);
    a.open("butta-lemon", false);
    a.open("butta-chilli", false);
    paint();
  };

  // Pointer and touch: the stage's own units, wherever the camera has put it.
  const toStage = (e: RPointerEvent<Element>) => {
    const r = cam.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const cobDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (stepRef.current !== 0 || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const v = live.current;
    v.drag = true;
    v.auto = false;
    v.omega = 0;
    v.lastY = toStage(e).y;
    v.lastT = performance.now();
    v.touch = v.lastT;
    setTouched(true);
    if (busyRef.current === "auto") setBusy("");
    wake();
  };
  const cobMove = (e: RPointerEvent<HTMLDivElement>) => {
    const v = live.current;
    if (!v.drag) return;
    const y = toStage(e).y;
    const now = performance.now();
    const dphi = (y - v.lastY) / (R0 * 0.95);
    cob.current.phi += dphi;
    const dt = Math.max(0.008, (now - v.lastT) / 1000);
    v.omega = v.omega * 0.6 + (dphi / dt) * 0.4;
    v.lastY = y;
    v.lastT = now;
    v.touch = now;
    wake();
  };
  const cobUp = () => {
    const v = live.current;
    if (!v.drag) return;
    v.drag = false;
    if (performance.now() - v.lastT > 90) v.omega = 0;
    v.omega = clamp(v.omega, -9, 9);
    wake();
  };
  const lemonDown = (e: RPointerEvent<HTMLDivElement>) => {
    const st = stepRef.current;
    if ((st !== 1 && st !== 2) || busyRef.current || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const v = live.current;
    const p = toStage(e);
    v.grab = { dx: v.lemon.x - p.x, dy: v.lemon.y - p.y };
  };
  const lemonMove = (e: RPointerEvent<HTMLDivElement>) => {
    const v = live.current;
    if (!v.grab) return;
    const p = toStage(e);
    const x = clamp(p.x + v.grab.dx, 40, W - 40);
    const y = clamp(p.y + v.grab.dy, 40, H - 40);
    rubAt(x, y, x - v.lemon.x);
    v.lemon = { x, y };
    paint();
  };
  const lemonUp = () => {
    live.current.grab = null;
  };


  const status =
    step === 3
      ? "Held up, hot — lemon and chilli all along it."
      : step === 2
        ? busy === "dip"
          ? "The lemon, pressed into the chilli and salt…"
          : busy === "rub"
            ? "Chilli and salt, all along it…"
            : progress > 0
              ? "A little more — all the way along."
              : "Now along the cob again: the chilli and salt stay where the juice is."
        : step === 1
          ? busy === "rub"
            ? "The juice, all along it…"
            : progress > 0
              ? "Along the whole cob, end to end."
              : "Roasted. Now the lemon — drag it along the cob."
          : busy === "auto"
            ? "Turning over the coals…"
            : !touched
              ? "Turn the cob over the coals — drag it up or down. Only the side facing the coals roasts."
              : progress >= 60
                ? "Nearly — keep turning; the paler side wants the coals."
                : "Roasting — turn it, so every side meets the coals.";
  const fx = step === 0 ? CAM.roast : step < 3 ? CAM.lemon : CAM.held;

  return (
    <Xp
      id="butta"
      className="xp-butta"
      tone="warm"
      kicker="Bangalore, on the street"
      title={title}
      lead={note}
      prov="remembered"
      provText="Remembered · with my photographs"
      links={[
        { href: "#pani-puri", label: "Pani puri, after dark" },
        { href: "#masala-puri", label: "Masala puri" },
        { href: "#street-food", label: "Street food, in my photographs" },
      ]}
      stage={
        <div ref={root} className="bt" data-step={step} data-busy={busy || undefined} data-calm={!enhanced || undefined} data-touched={touched || undefined} data-dipped={(step >= 2 && busy !== "dip") || undefined}>
          <div ref={cam} className="bt-cam" style={{ "--fx": fx } as CSSProperties}>
            <svg className="bt-back" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A drawing of a street at dusk: a small iron brazier of glowing charcoal with a cob of corn on its grill, a basket of raw cobs in their husks beside it, and lemons and a bowl of chilli and salt on a plate">
              <defs>
                <linearGradient id="bt-sky" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#1a1430" />
                  <stop offset="0.5" stopColor="#3b2236" />
                  <stop offset="0.86" stopColor="#6e3626" />
                  <stop offset="1" stopColor="#4a2418" />
                </linearGradient>
                {[
                  ["bt-bk-warm", "#ffb35c"],
                  ["bt-bk-white", "#ffe8c4"],
                  ["bt-bk-cool", "#a8d8ff"],
                ].map(([id, c]) => (
                  <radialGradient key={id} id={id} cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor={c} stopOpacity="0.9" />
                    <stop offset="0.6" stopColor={c} stopOpacity="0.5" />
                    <stop offset="0.86" stopColor={c} stopOpacity="0.15" />
                    <stop offset="1" stopColor={c} stopOpacity="0" />
                  </radialGradient>
                ))}
                <linearGradient id="bt-ground" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#35211a" />
                  <stop offset="1" stopColor="#120b09" />
                </linearGradient>
                <radialGradient id="bt-glow" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0" stopColor="#ff8a3a" stopOpacity="0.55" />
                  <stop offset="0.45" stopColor="#ff6a24" stopOpacity="0.18" />
                  <stop offset="1" stopColor="#ff6a24" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="bt-bed" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0" stopColor="#ffa448" />
                  <stop offset="0.35" stopColor="#f2621c" />
                  <stop offset="0.72" stopColor="#a8300c" />
                  <stop offset="1" stopColor="#3a0e04" />
                </radialGradient>
                <radialGradient id="bt-coal" cx="0.4" cy="0.3" r="0.8">
                  <stop offset="0" stopColor="#433b37" />
                  <stop offset="0.6" stopColor="#201a17" />
                  <stop offset="1" stopColor="#0d0a09" />
                </radialGradient>
                <radialGradient id="bt-ember" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0" stopColor="#ffc06a" stopOpacity="0.95" />
                  <stop offset="0.4" stopColor="#ff6a1c" stopOpacity="0.7" />
                  <stop offset="1" stopColor="#8a1c02" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="bt-iron" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#4a403a" />
                  <stop offset="0.12" stopColor="#2c2522" />
                  <stop offset="1" stopColor="#131010" />
                </linearGradient>
                <linearGradient id="bt-temper" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#7a5a9a" stopOpacity="0.32" />
                  <stop offset="0.3" stopColor="#a06a3a" stopOpacity="0.22" />
                  <stop offset="0.7" stopColor="#a06a3a" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="bt-steel" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#363b3f" />
                  <stop offset="0.18" stopColor="#d9d6cf" />
                  <stop offset="0.36" stopColor="#7e858a" />
                  <stop offset="0.62" stopColor="#c9c8c2" />
                  <stop offset="0.82" stopColor="#f6eee0" />
                  <stop offset="1" stopColor="#3a3f43" />
                </linearGradient>
                <radialGradient id="bt-plate" cx="0.45" cy="0.4" r="0.62">
                  <stop offset="0" stopColor="#d8d6d0" />
                  <stop offset="0.6" stopColor="#8e9396" />
                  <stop offset="1" stopColor="#4c5155" />
                </radialGradient>
                <linearGradient id="bt-wood" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#6a4428" />
                  <stop offset="1" stopColor="#2e1c10" />
                </linearGradient>
                <pattern id="bt-weave" width="16" height="12" patternUnits="userSpaceOnUse">
                  <rect width="16" height="12" fill="#7a5426" />
                  <path d="M0 3 Q4 0 8 3 T16 3 M0 9 Q4 6 8 9 T16 9" stroke="#b58a4a" strokeWidth="2.4" fill="none" />
                  <path d="M4 0 V12 M12 0 V12" stroke="#4e3216" strokeWidth="1.2" />
                </pattern>
                <linearGradient id="bt-husk" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#6f8236" />
                  <stop offset="0.45" stopColor="#a9b860" />
                  <stop offset="1" stopColor="#5d6e2a" />
                </linearGradient>
                <radialGradient id="bt-rind" cx="0.4" cy="0.35" r="0.75">
                  <stop offset="0" stopColor="#f6e65a" />
                  <stop offset="1" stopColor="#b9a51f" />
                </radialGradient>
                <filter id="bt-blur3" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3" />
                </filter>
                <filter id="bt-blur10" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="10" />
                </filter>
                {/* Iron: a little soot and rust, painted once. */}
                <filter id="bt-rust" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
                  <feTurbulence type="fractalNoise" baseFrequency="0.06 0.12" numOctaves="3" seed="9" result="n" />
                  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 1.6 -0.62" result="r" />
                  <feComposite in="r" in2="SourceAlpha" operator="in" result="ri" />
                  <feMerge>
                    <feMergeNode in="SourceGraphic" />
                    <feMergeNode in="ri" />
                  </feMerge>
                </filter>
                {/* The air over the coals: it wavers. Only the lights seen through the hot column move. */}
                <filter id="bt-heat" x="300" y="40" width="800" height="420" filterUnits="userSpaceOnUse">
                  <feTurbulence type="turbulence" baseFrequency="0.011 0.055" numOctaves="2" seed="4" result="t">
                    {enhanced && <animate attributeName="baseFrequency" values="0.011 0.055;0.0125 0.068;0.011 0.055" dur="3.2s" repeatCount="indefinite" />}
                  </feTurbulence>
                  <feDisplacementMap in="SourceGraphic" in2="t" scale="9" xChannelSelector="R" yChannelSelector="G" />
                </filter>
                <radialGradient id="bt-col-g" cx="0.5" cy="0.62" r="0.5">
                  <stop offset="0.35" stopColor="#fff" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="bt-col-gi" cx="0.5" cy="0.62" r="0.5">
                  <stop offset="0.35" stopColor="#000" />
                  <stop offset="1" stopColor="#000" stopOpacity="0" />
                </radialGradient>
                <mask id="bt-col" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                  <ellipse cx="700" cy="300" rx="380" ry="230" fill="url(#bt-col-g)" />
                </mask>
                <mask id="bt-col-inv" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                  <rect width={W} height={H} fill="#fff" />
                  <ellipse cx="700" cy="300" rx="380" ry="230" fill="url(#bt-col-gi)" />
                </mask>
                <g id="bt-lights">
                  {BOKEH.map((b, i) => (
                    <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={`url(#${b.g})`} opacity={b.o} />
                  ))}
                  {[160, 300, 420, 560, 880, 1010, 1150, 1290].map((x, i) => (
                    <rect key={x} x={x} y={404 + (i % 3) * 8} width={46 + (i % 2) * 30} height="16" rx="3" fill={i % 3 ? "#ffcf86" : "#ffe7c0"} opacity="0.32" filter="url(#bt-blur3)" />
                  ))}
                </g>
              </defs>

              {/* Dusk over the street; lights down the road, wavering above the coals. */}
              <rect width={W} height="490" fill="url(#bt-sky)" />
              <use href="#bt-lights" mask="url(#bt-col-inv)" />
              <g mask="url(#bt-col)">
                <use href="#bt-lights" filter="url(#bt-heat)" />
              </g>
              <rect y="486" width={W} height={H - 486} fill="url(#bt-ground)" />
              <path d="M0 520 H1400 M0 590 H1400 M0 690 H1400 M180 486 L60 800 M520 486 L470 800 M900 486 L940 800 M1240 486 L1350 800" stroke="#000" strokeOpacity="0.28" strokeWidth="2" />
              <ellipse className="bt-glow bt-glow-ground" cx="700" cy="640" rx="520" ry="120" fill="url(#bt-glow)" />

              {/* A basket of raw cobs in their husks. */}
              {BASKET_COBS.map((c, i) => (
                <g key={i} transform={`translate(${c.x} ${c.y}) rotate(${c.a}) scale(${c.s})`}>
                  <path d="M-20 10 C-24 -50 -14 -120 0 -150 C14 -120 24 -50 20 10Z" fill="url(#bt-husk)" />
                  <path d="M-8 6 C-10 -50 -6 -110 0 -140 M6 6 C8 -50 6 -100 2 -132" stroke="#4d5e20" strokeOpacity="0.55" strokeWidth="1.2" fill="none" />
                  <path d="M-14 0 C-18 -40 -10 -90 -2 -120 C-12 -80 -16 -40 -10 4Z" fill="#c9d08a" opacity="0.5" />
                  <path d="M0 -150 C-6 -166 -14 -172 -20 -176 M0 -150 C2 -168 0 -178 4 -186 M0 -150 C6 -164 14 -168 20 -170" stroke="#a8743a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                </g>
              ))}
              <path d="M36 636 L304 636 L278 776 Q170 790 62 776Z" fill="url(#bt-weave)" />
              <path d="M36 636 L304 636 L278 776 Q170 790 62 776Z" fill="#000" opacity="0.28" />
              <path d="M30 630 Q170 618 310 630 L308 646 Q170 636 32 646Z" fill="#94683a" />
              <path d="M30 630 Q170 618 310 630" stroke="#d2a868" strokeOpacity="0.6" strokeWidth="2" fill="none" />

              {/* The brazier: an iron tray of charcoal on legs, its grill across the top. */}
              <path d="M372 574 L360 704 M1028 574 L1040 704 M420 574 L416 662 M980 574 L984 662" stroke="#151110" strokeWidth="9" strokeLinecap="round" />
              <path d="M362 664 H1038" stroke="#1d1715" strokeWidth="5" />
              <ellipse cx="700" cy="456" rx="352" ry="34" fill="url(#bt-bed)" />
              <g className="bt-coals">
                {COALS.map((c, i) => (
                  <g key={i}>
                    <ellipse className={`bt-live bt-g${c.g}`} cx={c.x} cy={n1(c.y + c.h * 0.32)} rx={n1(c.w * 0.62)} ry={n1(c.h * 0.5)} fill="url(#bt-ember)" opacity={n2(0.45 + c.heat * 0.55)} />
                    <path d={c.d} fill="url(#bt-coal)" />
                    <path className={`bt-seam bt-g${c.g}`} d={c.crack} stroke="#ff7a28" strokeWidth={n1(1 + c.heat * 1.2)} strokeLinecap="round" fill="none" opacity={n2(0.35 + c.heat * 0.6)} />
                    {c.ash && <ellipse cx={n1(c.x - c.w * 0.14)} cy={n1(c.y - c.h * 0.22)} rx={n1(c.w * 0.24)} ry={n1(c.h * 0.2)} fill="#a8a09a" opacity="0.5" />}
                  </g>
                ))}
              </g>
              <ellipse className="bt-glow" cx="700" cy="452" rx="420" ry="150" fill="url(#bt-glow)" />
              <path d="M356 434 H1044" stroke="#2a2220" strokeWidth="3" />
              {[440, 450, 461, 473].map((y, i) => (
                <g key={y}>
                  <path d={`M${350 - i * 3} ${y} H${1050 + i * 3}`} stroke="#2e2724" strokeWidth={2.2 + i * 0.3} strokeLinecap="round" />
                  <path d={`M${350 - i * 3} ${y + 1.4} H${1050 + i * 3}`} stroke="#ff7a2a" strokeOpacity="0.4" strokeWidth="0.9" />
                </g>
              ))}
              <path d="M338 482 H1062 L1050 576 H350Z" fill="url(#bt-iron)" filter="url(#bt-rust)" />
              <path d="M338 482 H1062 L1050 576 H350Z" fill="url(#bt-temper)" />
              <path d="M336 482 H1064" stroke="#8a7a70" strokeOpacity="0.75" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M350 576 H1050" stroke="#000" strokeOpacity="0.6" strokeWidth="2" />
              {[0, 1, 2, 3, 4, 5, 6].map((k) => (
                <g key={k}>
                  <ellipse cx={460 + k * 80} cy="552" rx="13" ry="6" fill="#0c0807" />
                  <ellipse className={`bt-live bt-g${k % 3}`} cx={460 + k * 80} cy="553" rx="9" ry="3.6" fill="url(#bt-ember)" />
                </g>
              ))}
              {[372, 1028].flatMap((x) => [498, 560].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.4" fill="#4d433d" stroke="#0e0b0a" strokeWidth="1" />))}

              {/* A crate to the right: the plate of lemons, and the chilli and salt. */}
              <path d="M1072 664 H1270 V792 H1072Z" fill="url(#bt-wood)" />
              <path d="M1072 700 H1270 M1072 742 H1270 M1112 664 V792 M1230 664 V792" stroke="#1e1209" strokeOpacity="0.7" strokeWidth="2" />
              <ellipse cx={PLATE.cx + 6} cy={PLATE.cy + 8} rx={PLATE.rx} ry={PLATE.ry * 0.8} fill="#000" opacity="0.35" filter="url(#bt-blur3)" />
              <ellipse cx={PLATE.cx} cy={PLATE.cy + 4} rx={PLATE.rx} ry={PLATE.ry} fill="#3a3f43" />
              <ellipse cx={PLATE.cx} cy={PLATE.cy} rx={PLATE.rx} ry={PLATE.ry} fill="url(#bt-steel)" />
              <ellipse cx={PLATE.cx} cy={PLATE.cy + 2} rx={PLATE.rx * 0.82} ry={PLATE.ry * 0.74} fill="url(#bt-plate)" />
              {[
                [1184, 650, -0.3],
                [1206, 660, 0.2],
              ].map(([x, y, r], i) => (
                <g key={i} transform={`translate(${x} ${y}) rotate(${r * 40}) scale(0.62)`}>
                  <LemonHalf />
                </g>
              ))}
              <path d={`M${BOWL.cx - BOWL.rx} ${BOWL.cy} C${BOWL.cx - BOWL.rx} ${BOWL.cy + 18} ${BOWL.cx + BOWL.rx} ${BOWL.cy + 18} ${BOWL.cx + BOWL.rx} ${BOWL.cy}Z`} fill="url(#bt-steel)" />
              <ellipse cx={BOWL.cx} cy={BOWL.cy} rx={BOWL.rx} ry={BOWL.ry} fill="#5d6468" />
              <ellipse cx={BOWL.cx} cy={BOWL.cy + 1} rx={BOWL.rx * 0.86} ry={BOWL.ry * 0.72} fill="#b3301a" />
              {POWDER.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.c} />
              ))}
              <ellipse cx={BOWL.cx} cy={BOWL.cy} rx={BOWL.rx} ry={BOWL.ry} fill="none" stroke="#f3eee4" strokeOpacity="0.7" strokeWidth="1.6" />
            </svg>

            {/* The cob, drawn every frame it is turned. */}
            <canvas ref={canvas} className="bt-cob" aria-hidden style={{ left: pc(CX.x, W), top: pc(CX.y, H), width: pc(CX.w, W), height: pc(CX.h, H) }} />

            {/* In front: smoke off the charring kernels, a few sparks, and the lemon. */}
            <svg className="bt-fore" viewBox={`0 0 ${W} ${H}`} aria-hidden>
              <g ref={smoke} className="bt-smoke" style={{ opacity: 0 }} fill="none" stroke="#e9e2da" strokeLinecap="round" filter="url(#bt-blur10)">
                {[560, 690, 820].map((x, i) => (
                  <path key={x} style={{ "--i": i } as CSSProperties} d={`M${x} 340 c-14 -30 18 -54 2 -90 c-12 -30 14 -52 0 -84`} strokeWidth="16" />
                ))}
              </g>
              <g className="bt-sparks">
                {SPARKS.map((s, i) => (
                  <circle key={i} cx={s.x} cy="446" r="1.6" fill="#ffd27a" style={{ "--d": `${s.d}s`, "--dx": `${s.dx}px` } as CSSProperties} />
                ))}
              </g>
              <g ref={lemonEl} className="bt-lemon" style={{ transform: `translate(${LEMON_REST.x}px, ${LEMON_REST.y}px)` }}>
                <g className="bt-lemon-in">
                  <LemonHalf chilli />
                </g>
              </g>
            </svg>

            {/* Where a pointer or a finger takes hold: the cob, to turn it; the lemon, to rub it along. */}
            <div className="bt-hits">
              {step === 0 && (
                <div
                  className="bt-hit-cob"
                  aria-hidden
                  style={{ left: pc(GRILL.x - 200, W), top: pc(GRILL.y - R0 - 22, H), width: pc(L + 220, W), height: pc(R0 * 2 + 44, H) }}
                  onPointerDown={cobDown}
                  onPointerMove={cobMove}
                  onPointerUp={cobUp}
                  onPointerCancel={cobUp}
                  onLostPointerCapture={cobUp}
                />
              )}
              {(step === 1 || step === 2) && (
                <div
                  ref={lemonHit}
                  className="bt-hit-lemon"
                  aria-hidden
                  style={{ width: pc(92, W), height: pc(92, H), transform: `translate(${n2(((live.current.lemon.x - 46) / 92) * 100)}%, ${n2(((live.current.lemon.y - 46) / 92) * 100)}%)` }}
                  onPointerDown={lemonDown}
                  onPointerMove={lemonMove}
                  onPointerUp={lemonUp}
                  onPointerCancel={lemonUp}
                  onLostPointerCapture={lemonUp}
                />
              )}
            </div>
          </div>
        </div>
      }
    >
      <XpSteps steps={STEPS} at={step} done={step === 3 ? 4 : step} onPick={() => {}} label="Hot butta, step by step" />
      <XpStatus>{status}</XpStatus>
      <div className="xp-btns bt-controls">
        <XpButton className="bt-turn" primary={step === 0} onClick={turn} disabled={step !== 0 || busy === "auto"}>
          Turn it
        </XpButton>
        <XpButton className="bt-roast" onClick={roastThrough} disabled={step !== 0 || busy === "auto"}>
          Roast it through
        </XpButton>
        <XpButton className="bt-lemon-btn" primary={step === 1} onClick={lemon} disabled={step !== 1 || !!busy}>
          Rub the lemon along it
        </XpButton>
        <XpButton className="bt-chilli-btn" primary={step === 2} onClick={chilli} disabled={step !== 2 || busy === "rub"}>
          The chilli and salt
        </XpButton>
        <XpButton className="bt-again" onClick={another} disabled={step === 0 && !touched}>
          Another cob
        </XpButton>
      </div>
      <PhotoSet items={PHOTOS} tone="night">
        <div className="bt-photos">
          <ProvTag kind="photo" text="My photographs" />
          <ul>
            {PHOTOS.map((p) => (
              <li key={p.id}>
                <span className="bt-photo">
                  <PhotoButton id={p.id} caption={p.caption} sizes="(min-width: 1024px) 10vw, 40vw" />
                </span>
                <span className="bt-photo-cap">{p.caption}</span>
              </li>
            ))}
          </ul>
        </div>
      </PhotoSet>
      <p className="xp-note">The brazier and the cob are drawn, not any one vendor&rsquo;s; the photographs are mine.</p>
    </Xp>
  );
}

/** A lemon half, its cut face toward us: rind, pith, the segments; pressed into chilli and salt, its face reddens. */
function LemonHalf({ chilli = false }: { chilli?: boolean }) {
  return (
    <>
      <ellipse cx="2" cy="6" rx="38" ry="32" fill="#9c8a14" />
      <ellipse rx="38" ry="31" fill="url(#bt-rind)" />
      <ellipse rx="34" ry="27.6" fill="#f8f2cf" />
      <ellipse rx="31" ry="25" fill="#f0d95e" />
      {Array.from({ length: 9 }, (_, k) => {
        const t = (k / 9) * TAU;
        return <path key={k} d={`M0 0 L${n2(Math.cos(t) * 31)} ${n2(Math.sin(t) * 25)}`} stroke="#fbf5da" strokeWidth="1.4" />;
      })}
      <ellipse rx="4" ry="3.2" fill="#fbf5da" />
      <ellipse cx="-11" cy="-9" rx="12" ry="5" fill="#fffef2" opacity="0.4" />
      {chilli && (
        <g className="bt-lemon-chilli">
          <ellipse rx="31" ry="25" fill="#c8361a" opacity="0.55" />
          {DUST.map((d, k) => (
            <circle key={k} cx={n1(d.x * 31)} cy={n1(d.y * 25)} r={n1(d.r * 31)} fill={d.c} />
          ))}
        </g>
      )}
    </>
  );
}
