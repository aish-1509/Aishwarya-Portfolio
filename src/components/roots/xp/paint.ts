"use client";

import { useEffect, useState } from "react";
import { seq } from "@/components/roots/xp/food";

/**
 * Painted textures for the kitchen's larger dishes (the biryani, the rasmalai). Some things cannot be drawn well
 * as a few hundred SVG shapes — a handi of rice is thousands of grains, each lit along its top, each casting a
 * little shadow on the ones beneath; a heap of vegetables needs the shade between the pieces. Those are painted
 * once, on a canvas, in the browser, then handed to the SVG as an image, so the scene stays one drawing and the
 * steam and the lid can move over them without repainting a single grain.
 *
 * - A painting is a job: a size in the stage's own units (its viewBox), and a function that paints it, a slice at
 *   a time (a generator that yields every few hundred strokes), so no task runs long while the page scrolls.
 * - The scale (canvas pixels per unit) is fixed for the visit, from the screen's width and density: sharp on a
 *   27-inch screen, light on a phone.
 * - Jobs run one after another in idle time; each becomes an object URL, kept for the visit.
 * Every random choice comes from a seeded sequence, so a painting is the same on every visit.
 */

type Ctx = CanvasRenderingContext2D;
export type Paint = {
  key: string;
  /** Size, in the stage's units. */
  w: number;
  h: number;
  /** Extra resolution, for something the view leans in to. */
  hi?: number;
  draw: (g: Ctx, k: number) => Iterator<unknown> | void;
};

export const TAU = Math.PI * 2;

/* ===================================================================== the queue */

let scale = 0;
/** Canvas pixels per stage unit, for this visit. */
export function paintScale() {
  if (!scale) {
    const w = window.innerWidth;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const stage = w >= 1024 ? w * 0.56 : w * 0.92;
    scale = Math.min(4, Math.max(1.5, Math.ceil(((stage * dpr) / 640) * 2) / 2));
  }
  return scale;
}

const urls = new Map<string, string>();
const subs = new Map<string, Set<(u: string) => void>>();
const queue: Paint[] = [];
const queued = new Set<string>();
let busy = false;

type IdleWindow = Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
const soon = (f: () => void) => {
  const w = window as IdleWindow;
  if (w.requestIdleCallback) w.requestIdleCallback(f, { timeout: 140 });
  else window.setTimeout(f, 6);
};

function want(p: Paint, first = false) {
  if (urls.has(p.key)) return;
  if (queued.has(p.key)) {
    const i = queue.indexOf(p);
    if (first && i > 0) {
      queue.splice(i, 1);
      queue.unshift(p);
    }
    return;
  }
  queued.add(p.key);
  if (first) queue.unshift(p);
  else queue.push(p);
  if (!busy) {
    busy = true;
    soon(next);
  }
}

function next() {
  const p = queue.shift();
  if (!p) {
    busy = false;
    return;
  }
  const k = paintScale() * (p.hi ?? 1);
  const c = document.createElement("canvas");
  c.width = Math.ceil(p.w * k);
  c.height = Math.ceil(p.h * k);
  const g = c.getContext("2d");
  if (!g) {
    busy = false;
    return;
  }
  const it = p.draw(g, k);
  const done = () => {
    c.toBlob(
      (b) => {
        queued.delete(p.key);
        if (b) {
          const u = URL.createObjectURL(b);
          urls.set(p.key, u);
          subs.get(p.key)?.forEach((f) => f(u));
        }
        c.width = 0;
        c.height = 0;
        soon(next);
      },
      "image/webp",
      0.93,
    );
  };
  const run = () => {
    if (!it) return done();
    const t0 = performance.now();
    while (performance.now() - t0 < 7) if (it.next().done) return done();
    soon(run);
  };
  run();
}

/** Ask for paintings ahead of time (when the dish comes near the screen). */
export function prepaint(ps: readonly Paint[]) {
  if (typeof window === "undefined") return;
  ps.forEach((p) => want(p));
  (window as Window & { __aaPaint?: unknown }).__aaPaint = { done: () => urls.size, waiting: () => queue.length + (busy ? 1 : 0) };
}

/** A painting's URL, once it is ready (undefined until then, and always on the server). */
export function usePaint(p: Paint | null | undefined) {
  const [u, setU] = useState<string | undefined>(() => (p ? urls.get(p.key) : undefined));
  useEffect(() => {
    if (!p) return;
    if (urls.has(p.key)) {
      const have = urls.get(p.key);
      queueMicrotask(() => setU(have));
      return;
    }
    let s = subs.get(p.key);
    if (!s) subs.set(p.key, (s = new Set()));
    const f = (x: string) => setU(x);
    s.add(f);
    want(p, true);
    return () => {
      s.delete(f);
    };
  }, [p]);
  return u;
}

/** True once the element has come within a screen or so of the viewport. */
export function useNear(el: { current: Element | null }, margin = "900px 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const node = el.current;
    if (!node || near) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [el, margin, near]);
  return near;
}

/* ===================================================================== small tools */

export const rnd = seq;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const rgba = (h: string, a: number) => {
  const [r, g, b] = hex(h);
  return `rgba(${r},${g},${b},${a})`;
};
export const mix = (h1: string, h2: string, t: number) => {
  const a = hex(h1);
  const b = hex(h2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",")})`;
};
function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return [c, c.getContext("2d") as Ctx] as const;
}

/** Smooth value noise, 0–1, on a 64-cell wrapping grid; x and y in cells. */
export function noise(seed: number) {
  const r = seq(seed);
  const N = 64;
  const grid = Float32Array.from({ length: N * N }, () => r());
  const at = (i: number, j: number) => grid[(((j % N) + N) % N) * N + (((i % N) + N) % N)];
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const sx = xf * xf * (3 - 2 * xf);
    const sy = yf * yf * (3 - 2 * yf);
    const a = at(xi, yi);
    const b = at(xi + 1, yi);
    const c = at(xi, yi + 1);
    const d = at(xi + 1, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}

/** Points inside a shape, by rejection (a seeded sequence, so the same every time). */
export function pointsIn(seed: number, n: number, box: [number, number, number, number], inside: (x: number, y: number) => boolean, max = n * 30) {
  const r = seq(seed);
  const out: { x: number; y: number; r: number; s: number }[] = [];
  for (let tries = 0; out.length < n && tries < max; tries++) {
    const x = box[0] + r() * box[2];
    const y = box[1] + r() * box[3];
    if (inside(x, y)) out.push({ x, y, r: r(), s: r() });
  }
  return out;
}

/** Set the transform: a point (stage units, from the painting's corner), turned, scaled, foreshortened. */
export function place(g: Ctx, k: number, x: number, y: number, a = 0, s = 1, fy = 1) {
  g.setTransform(k, 0, 0, k, x * k, y * k);
  if (fy !== 1) g.scale(1, fy);
  if (a) g.rotate(a);
  if (s !== 1) g.scale(s, s);
}

/** A soft round shadow under something. */
export function shadow(g: Ctx, k: number, x: number, y: number, rx: number, ry: number, a = 0.4, color = "#1e0e04") {
  g.setTransform(k * rx, 0, 0, k * ry, x * k, y * k);
  const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  rg.addColorStop(0, rgba(color, a));
  rg.addColorStop(0.55, rgba(color, a * 0.45));
  rg.addColorStop(1, rgba(color, 0));
  g.fillStyle = rg;
  g.beginPath();
  g.arc(0, 0, 1, 0, TAU);
  g.fill();
}

/* ===================================================================== rice */

/** A grain's colours: the lit middle, the body, the shaded edge. */
export type Tone = readonly [string, string, string];
export const COOKED: Record<string, Tone> = {
  white: ["#fffefa", "#f6f0e2", "#d3c6ad"],
  ivory: ["#fdf6e6", "#ece0c4", "#c4b08a"],
  pale: ["#fff3c8", "#f4dc93", "#cfa858"],
  yellow: ["#ffe08a", "#f2bd48", "#c48420"],
  saffron: ["#ffcd72", "#f6a336", "#c8701e"],
  deep: ["#ffb24c", "#f08218", "#b4560e"],
};
export const RAW: Record<string, Tone> = {
  a: ["#fbf6ea", "#e9dfc6", "#bfae88"],
  b: ["#f6eedb", "#dfd0ad", "#b29f75"],
  c: ["#fffbf2", "#efe7d3", "#cbbd9c"],
};

const GL = 120;
const gw = (raw: boolean) => (raw ? 22 : 17);

function grainPath(L: number, W: number, bend: number, raw: boolean) {
  const p = new Path2D();
  const N = 26;
  const half = (t: number) => (W / 2) * (raw ? Math.pow(Math.max(0, 1 - t * t), 0.62) : Math.pow(Math.max(0, 1 - Math.abs(t) ** 3.2), 0.5));
  for (let i = 0; i <= N; i++) {
    const t = -1 + (2 * i) / N;
    const x = (t * L) / 2;
    const y = bend * (1 - t * t) - half(t);
    if (i) p.lineTo(x, y);
    else p.moveTo(x, y);
  }
  for (let i = N; i >= 0; i--) {
    const t = -1 + (2 * i) / N;
    p.lineTo((t * L) / 2, bend * (1 - t * t) + half(t));
  }
  p.closePath();
  return p;
}

const sprites = new Map<string, HTMLCanvasElement>();
/** One grain, drawn large once: lit along its top, its ends a little darker, a hairline at its edge. `tip` colours one end (saffron that ran along it). */
export function grainSprite(t: Tone, bend = 0, raw = false, tip?: Tone) {
  const key = `${t[0]}|${bend}|${raw}|${tip?.[0] ?? ""}`;
  const have = sprites.get(key);
  if (have) return have;
  const W = gw(raw);
  const [c, g] = canvas(GL + 10, W + 14);
  g.translate(c.width / 2, c.height / 2);
  const b = bend * W * 0.42;
  const path = grainPath(GL, W, b, raw);
  const lg = g.createLinearGradient(0, -W / 2 + b * 0.5, 0, W / 2 + b * 0.5);
  lg.addColorStop(0, t[1]);
  lg.addColorStop(0.28, t[0]);
  lg.addColorStop(0.56, t[1]);
  lg.addColorStop(1, t[2]);
  g.globalAlpha = raw ? 0.94 : 1;
  g.fillStyle = lg;
  g.fill(path);
  g.globalAlpha = 1;
  g.save();
  g.clip(path);
  if (tip) {
    const tg = g.createLinearGradient(-GL / 2, 0, GL / 2, 0);
    tg.addColorStop(0, rgba(tip[1], 0));
    tg.addColorStop(0.38, rgba(tip[1], 0));
    tg.addColorStop(0.78, rgba(tip[1], 0.9));
    tg.addColorStop(1, rgba(tip[2], 0.95));
    g.fillStyle = tg;
    g.fillRect(-GL / 2, -W, GL, W * 2);
  }
  // The ends, a little darker.
  g.globalCompositeOperation = "multiply";
  const eg = g.createLinearGradient(-GL / 2, 0, GL / 2, 0);
  eg.addColorStop(0, "rgba(160,128,88,0.6)");
  eg.addColorStop(0.15, "rgba(255,255,255,0)");
  eg.addColorStop(0.85, "rgba(255,255,255,0)");
  eg.addColorStop(1, "rgba(160,128,88,0.6)");
  g.fillStyle = eg;
  g.fillRect(-GL / 2, -W, GL, W * 2);
  g.globalCompositeOperation = "source-over";
  // The gloss along its top (ghee, on the cooked grains).
  g.strokeStyle = raw ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.85)";
  g.lineWidth = W * (raw ? 0.14 : 0.18);
  g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i <= 12; i++) {
    const s = -0.6 + (1.1 * i) / 12;
    const x = (s * GL) / 2;
    const y = b * (1 - s * s) - W * 0.19;
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
  if (raw) {
    g.strokeStyle = "rgba(255,255,255,0.35)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-GL * 0.38, b * 0.6 + W * 0.08);
    g.lineTo(GL * 0.36, b * 0.6 + W * 0.08);
    g.stroke();
  }
  g.restore();
  g.strokeStyle = raw ? "rgba(120,96,60,0.35)" : "rgba(118,84,46,0.32)";
  g.lineWidth = 1.5;
  g.stroke(path);
  sprites.set(key, c);
  return c;
}

/** The soft shadow a grain casts on those beneath it. */
export function grainShadow(raw = false) {
  const key = `shadow|${raw}`;
  const have = sprites.get(key);
  if (have) return have;
  const W = gw(raw);
  const pad = 16;
  const [c, g] = canvas(GL + 10 + pad * 2, W + 14 + pad * 2);
  g.shadowColor = "rgba(46,24,8,1)";
  g.shadowBlur = 8;
  g.shadowOffsetX = 5000;
  g.translate(c.width / 2 - 5000, c.height / 2);
  g.fillStyle = "#000";
  g.fill(grainPath(GL, W * 1.15, 0, raw));
  sprites.set(key, c);
  return c;
}

/** Draw one grain: centre (x, y), angle a, length l and width w in units; fy foreshortens it (a surface seen at an angle). */
export function grain(g: Ctx, k: number, sp: HTMLCanvasElement, x: number, y: number, a: number, l: number, w: number, fy = 1, raw = false) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const sl = (l * k) / GL;
  const sw = (w * k) / gw(raw);
  g.setTransform(ca * sl, fy * sa * sl, -sa * sw, fy * ca * sw, x * k, y * k);
  g.drawImage(sp, -sp.width / 2, -sp.height / 2);
}

/** An angle folded into −90°…90°, so a grain's lit side always faces the window. */
export const fold = (a: number) => {
  let v = a % Math.PI;
  if (v > Math.PI / 2) v -= Math.PI;
  if (v < -Math.PI / 2) v += Math.PI;
  return v;
};

/* ===================================================================== garnish */

/** A strand of fried onion (birista): a thin crisp curl, dark at its edges, amber where it is thinnest. */
export function onion(g: Ctx, k: number, x: number, y: number, a: number, r: number, sweep: number, w: number, shade: number, fy = 1) {
  const edge = mix("#4e1e06", "#94461a", shade);
  const body = mix("#a24e18", "#e39a44", shade);
  const arc = (dx: number, dy: number, lw: number, col: string, from = -sweep / 2, to = sweep / 2) => {
    place(g, k, x + dx, y + dy, a, 1, fy);
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.arc(0, r, r, -Math.PI / 2 + from, -Math.PI / 2 + to);
    g.stroke();
  };
  g.lineCap = "round";
  arc(w * 0.35, w * 0.55, w * 1.5, "rgba(28,10,0,0.32)");
  arc(0, 0, w, edge);
  arc(0, 0, w * 0.52, body, -sweep * 0.42, sweep * 0.38);
  arc(-w * 0.12, -w * 0.16, w * 0.16, "rgba(255,222,150,0.7)", -sweep * 0.3, sweep * 0.12);
}

/** A mint leaf, its base at the origin, pointing up; `cooked` darkens it, as it is after the dum. */
export function mintLeaf(g: Ctx, L: number, cooked = false, seed = 1) {
  const r = seq(seed);
  const N = 28;
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const saw = 1 + 0.08 * Math.sin(t * Math.PI * 16 + r() * 0.4);
    pts.push([L * 0.36 * Math.sin(Math.PI * Math.pow(t, 0.72)) * saw, -L * t]);
  }
  const p = new Path2D();
  p.moveTo(0, 0);
  pts.forEach(([x, y]) => p.lineTo(x, y));
  for (let i = N; i >= 0; i--) p.lineTo(-pts[i][0] * (0.94 + r() * 0.06), pts[i][1]);
  p.closePath();
  const lg = g.createLinearGradient(-L * 0.3, -L * 0.8, L * 0.3, 0);
  if (cooked) {
    lg.addColorStop(0, "#5d8a36");
    lg.addColorStop(0.5, "#33601f");
    lg.addColorStop(1, "#1f3f12");
  } else {
    lg.addColorStop(0, "#9fd36b");
    lg.addColorStop(0.5, "#5a9a37");
    lg.addColorStop(1, "#356b20");
  }
  g.fillStyle = lg;
  g.fill(p);
  g.save();
  g.clip(p);
  // The quilting between the veins.
  g.fillStyle = cooked ? "rgba(10,30,4,0.22)" : "rgba(20,60,10,0.18)";
  for (let i = 1; i < 5; i++) {
    const y = -L * (i / 5);
    g.beginPath();
    g.ellipse(L * 0.13, y + L * 0.05, L * 0.1, L * 0.06, -0.5, 0, TAU);
    g.ellipse(-L * 0.13, y + L * 0.05, L * 0.1, L * 0.06, 0.5, 0, TAU);
    g.fill();
  }
  g.strokeStyle = cooked ? "rgba(170,210,120,0.45)" : "rgba(214,240,170,0.7)";
  g.lineWidth = L * 0.03;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(L * 0.02, -L * 0.5, 0, -L * 0.96);
  for (let i = 1; i < 5; i++) {
    const y = -L * (i / 5.4);
    g.moveTo(0, y);
    g.quadraticCurveTo(L * 0.12, y - L * 0.06, L * 0.26, y - L * 0.16);
    g.moveTo(0, y);
    g.quadraticCurveTo(-L * 0.12, y - L * 0.06, -L * 0.26, y - L * 0.16);
  }
  g.stroke();
  // The sheen.
  g.strokeStyle = "rgba(255,255,255,0.28)";
  g.lineWidth = L * 0.06;
  g.beginPath();
  g.moveTo(-L * 0.18, -L * 0.3);
  g.quadraticCurveTo(-L * 0.2, -L * 0.6, -L * 0.06, -L * 0.82);
  g.stroke();
  g.restore();
  g.strokeStyle = cooked ? "rgba(14,34,6,0.5)" : "rgba(30,70,14,0.45)";
  g.lineWidth = L * 0.018;
  g.stroke(p);
}

/** A coriander leaf: three rounded, scalloped lobes on a fine stalk. */
export function corianderLeaf(g: Ctx, L: number) {
  g.strokeStyle = "#6aa44a";
  g.lineWidth = L * 0.05;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(0, L * 0.35);
  g.lineTo(0, -L * 0.1);
  g.stroke();
  const lobe = (a: number, s: number) => {
    g.save();
    g.rotate(a);
    const p = new Path2D();
    const N = 22;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * TAU;
      const rr = L * s * (0.5 + 0.06 * Math.cos(t * 7));
      const x = Math.cos(t) * rr * 0.9;
      const y = -L * s * 0.55 + Math.sin(t) * rr;
      if (i) p.lineTo(x, y);
      else p.moveTo(x, y);
    }
    p.closePath();
    const lg = g.createLinearGradient(0, -L, 0, 0);
    lg.addColorStop(0, "#8fd060");
    lg.addColorStop(1, "#3f8a2a");
    g.fillStyle = lg;
    g.fill(p);
    g.strokeStyle = "rgba(220,245,180,0.6)";
    g.lineWidth = L * 0.025;
    g.beginPath();
    g.moveTo(0, -L * 0.1);
    g.lineTo(0, -L * s * 0.9);
    g.stroke();
    g.restore();
  };
  lobe(-0.9, 0.42);
  lobe(0.9, 0.42);
  lobe(0, 0.55);
}

/* ===================================================================== whole spices */

export function starAnise(g: Ctx, s: number) {
  for (let i = 0; i < 8; i++) {
    g.save();
    g.rotate((i * TAU) / 8 + 0.08 * Math.sin(i * 3));
    const p = new Path2D(`M0 ${-0.6 * s} C${2.6 * s} ${-2.8 * s} ${2.8 * s} ${-8.6 * s} 0 ${-11.6 * s} C${-2.8 * s} ${-8.6 * s} ${-2.6 * s} ${-2.8 * s} 0 ${-0.6 * s}Z`);
    const lg = g.createLinearGradient(-3 * s, 0, 3 * s, 0);
    lg.addColorStop(0, "#5a240c");
    lg.addColorStop(0.45, "#9a5226");
    lg.addColorStop(1, "#3d1506");
    g.fillStyle = lg;
    g.fill(p);
    g.fillStyle = "#2a0d03";
    g.beginPath();
    g.ellipse(0, -6.6 * s, 0.9 * s, 3 * s, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#d39a5c";
    g.beginPath();
    g.ellipse(-0.2 * s, -6.4 * s, 0.6 * s, 1.5 * s, 0, 0, TAU);
    g.fill();
    g.restore();
  }
  g.fillStyle = "#3a1406";
  g.beginPath();
  g.arc(0, 0, 1.9 * s, 0, TAU);
  g.fill();
}

export function cardamom(g: Ctx, s: number) {
  const p = new Path2D(`M0 ${-8.6 * s} C${4.2 * s} ${-6 * s} ${4.6 * s} ${4 * s} ${1.4 * s} ${8 * s} L0 ${9.4 * s} L${-1.4 * s} ${8 * s} C${-4.6 * s} ${4 * s} ${-4.2 * s} ${-6 * s} 0 ${-8.6 * s}Z`);
  const lg = g.createLinearGradient(-4 * s, 0, 4 * s, 0);
  lg.addColorStop(0, "#c9d58e");
  lg.addColorStop(0.5, "#9aab55");
  lg.addColorStop(1, "#5f7029");
  g.fillStyle = lg;
  g.fill(p);
  g.strokeStyle = "rgba(80,96,30,0.6)";
  g.lineWidth = 0.45 * s;
  g.beginPath();
  g.moveTo(0, -8 * s);
  g.quadraticCurveTo(1.8 * s, 0, 0.6 * s, 8.6 * s);
  g.moveTo(0, -8 * s);
  g.quadraticCurveTo(-1.8 * s, 0, -0.6 * s, 8.6 * s);
  g.stroke();
  g.strokeStyle = "rgba(255,255,230,0.45)";
  g.lineWidth = 0.8 * s;
  g.beginPath();
  g.moveTo(-1.6 * s, -5 * s);
  g.quadraticCurveTo(-2.4 * s, 0, -1.4 * s, 4.6 * s);
  g.stroke();
}

export function bayLeaf(g: Ctx, s: number) {
  const p = new Path2D(`M0 0 C${6 * s} ${-4 * s} ${9 * s} ${-14 * s} ${7 * s} ${-24 * s} C${5 * s} ${-32 * s} ${1 * s} ${-37 * s} 0 ${-40 * s} C${-1 * s} ${-37 * s} ${-5 * s} ${-32 * s} ${-7 * s} ${-24 * s} C${-9 * s} ${-14 * s} ${-6 * s} ${-4 * s} 0 0Z`);
  const lg = g.createLinearGradient(-8 * s, 0, 8 * s, 0);
  lg.addColorStop(0, "#a49a5a");
  lg.addColorStop(0.5, "#867c3f");
  lg.addColorStop(1, "#5e5524");
  g.fillStyle = lg;
  g.fill(p);
  g.strokeStyle = "rgba(230,224,170,0.55)";
  g.lineWidth = 0.7 * s;
  g.beginPath();
  g.moveTo(0, -1 * s);
  g.lineTo(0, -38 * s);
  for (const yy of [-8, -15, -22, -29]) {
    g.moveTo(0, yy * s);
    g.lineTo(5 * s, (yy - 5) * s);
    g.moveTo(0, yy * s);
    g.lineTo(-5 * s, (yy - 5) * s);
  }
  g.stroke();
}

export function cinnamon(g: Ctx, s: number) {
  const lg = g.createLinearGradient(0, -3.6 * s, 0, 3.6 * s);
  lg.addColorStop(0, "#b8784a");
  lg.addColorStop(0.45, "#7c3e1d");
  lg.addColorStop(1, "#43200c");
  g.fillStyle = lg;
  g.beginPath();
  g.roundRect(-16 * s, -3.6 * s, 32 * s, 7.2 * s, 3.4 * s);
  g.fill();
  g.strokeStyle = "rgba(40,14,4,0.6)";
  g.lineWidth = 0.8 * s;
  g.beginPath();
  g.moveTo(-15 * s, 0);
  g.lineTo(15 * s, 0);
  g.stroke();
  g.strokeStyle = "rgba(214,150,96,0.4)";
  g.lineWidth = 0.5 * s;
  g.beginPath();
  g.moveTo(-13 * s, -2 * s);
  g.lineTo(12 * s, -2 * s);
  g.stroke();
  g.fillStyle = "#5c2c12";
  g.beginPath();
  g.ellipse(15.6 * s, 0, 2 * s, 3.4 * s, 0, 0, TAU);
  g.fill();
  g.strokeStyle = "#b07040";
  g.lineWidth = 0.5 * s;
  g.beginPath();
  g.arc(15.6 * s, 0.3 * s, 1.4 * s, -1, 4);
  g.stroke();
}

export function clove(g: Ctx, s: number) {
  g.fillStyle = "#5a2f17";
  g.beginPath();
  g.moveTo(-0.9 * s, 0);
  g.lineTo(-0.5 * s, 13 * s);
  g.lineTo(0.5 * s, 13 * s);
  g.lineTo(0.9 * s, 0);
  g.closePath();
  g.fill();
  g.fillStyle = "#6e3a1c";
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.ellipse(Math.cos((i * TAU) / 4) * 1.7 * s, -0.6 * s + Math.sin((i * TAU) / 4) * 1.1 * s, 1.5 * s, 1.2 * s, 0, 0, TAU);
    g.fill();
  }
  g.fillStyle = "#8a5330";
  g.beginPath();
  g.arc(0, -1.4 * s, 1.5 * s, 0, TAU);
  g.fill();
}

/* ===================================================================== vegetables */

/** A carrot baton: orange, its paler core along the middle, rings across, the cut end bright. */
export function carrot(g: Ctx, len: number, th: number, cooked = false, seed = 1) {
  const r = seq(seed);
  const lg = g.createLinearGradient(0, -th / 2, 0, th / 2);
  lg.addColorStop(0, cooked ? "#ffab5c" : "#ffb468");
  lg.addColorStop(0.35, cooked ? "#f07a24" : "#f68226");
  lg.addColorStop(1, cooked ? "#b04c12" : "#c4561a");
  g.fillStyle = lg;
  g.beginPath();
  g.roundRect(-len / 2, -th / 2, len, th, th * 0.32);
  g.fill();
  g.fillStyle = "rgba(255,196,120,0.5)";
  g.beginPath();
  g.roundRect(-len / 2 + th * 0.4, -th * 0.12, len - th * 0.8, th * 0.24, th * 0.12);
  g.fill();
  g.strokeStyle = "rgba(160,60,12,0.32)";
  g.lineWidth = th * 0.05;
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const x = -len / 2 + len * (0.15 + r() * 0.7);
    g.moveTo(x, -th / 2 + th * 0.08);
    g.lineTo(x + th * 0.1, th / 2 - th * 0.08);
  }
  g.stroke();
  g.fillStyle = "#ffc27c";
  g.beginPath();
  g.ellipse(len / 2 - th * 0.14, 0, th * 0.16, th * 0.44, 0, 0, TAU);
  g.fill();
  g.strokeStyle = "rgba(255,255,255,0.5)";
  g.lineWidth = th * 0.12;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-len / 2 + th * 0.4, -th * 0.3);
  g.lineTo(len / 2 - th * 0.5, -th * 0.3);
  g.stroke();
}

/** A cube of carrot: three faces, the top lit, the core showing as a paler ring. */
export function carrotCube(g: Ctx, s: number) {
  cube(g, s, ["#ffb468", "#ee7a22", "#c65c18"]);
  g.strokeStyle = "rgba(255,214,150,0.6)";
  g.lineWidth = s * 0.08;
  g.beginPath();
  g.ellipse(0, -s * 0.33, s * 0.2, s * 0.1, 0, 0, TAU);
  g.stroke();
}

/** A cube, seen from above and in front: its top face lit, the two faces below in shade. */
export function cube(g: Ctx, s: number, c: readonly [string, string, string], gloss = 0.5) {
  const w = s * 0.5;
  const h = s * 0.27;
  const d = s * 0.5;
  const o = -(h + d) / 2 + h * 0.2;
  const top = new Path2D(`M${-w} ${o} L0 ${o - h} L${w} ${o} L0 ${o + h}Z`);
  const left = new Path2D(`M${-w} ${o} L0 ${o + h} L0 ${o + h + d} L${-w} ${o + d}Z`);
  const right = new Path2D(`M${w} ${o} L0 ${o + h} L0 ${o + h + d} L${w} ${o + d}Z`);
  g.lineJoin = "round";
  g.lineWidth = s * 0.08;
  g.fillStyle = c[1];
  g.strokeStyle = c[1];
  g.fill(left);
  g.stroke(left);
  g.fillStyle = c[2];
  g.strokeStyle = c[2];
  g.fill(right);
  g.stroke(right);
  g.fillStyle = c[0];
  g.strokeStyle = c[0];
  g.fill(top);
  g.stroke(top);
  g.strokeStyle = `rgba(255,255,255,${gloss})`;
  g.lineWidth = s * 0.06;
  g.beginPath();
  g.moveTo(-w * 0.8, o - h * 0.05);
  g.lineTo(-w * 0.1, o - h * 0.8);
  g.stroke();
}

/** A potato cube: pale and moist, a little starch on its faces; `masala` tints it, as it is once cooked in it. */
export function potato(g: Ctx, s: number, masala = 0) {
  const c: [string, string, string] = [mix("#f8e7ae", "#f4c170", masala), mix("#e7ca82", "#e0a052", masala), mix("#d1ad62", "#c4823a", masala)];
  cube(g, s, c, 0.55);
}

/** A length of French bean: a slender cylinder, its seam, the seeds a little proud, one cut end. */
export function bean(g: Ctx, len: number, th: number, cooked = false) {
  const lg = g.createLinearGradient(0, -th / 2, 0, th / 2);
  lg.addColorStop(0, cooked ? "#a2cf62" : "#acdc70");
  lg.addColorStop(0.4, cooked ? "#5f9a30" : "#64a334");
  lg.addColorStop(1, cooked ? "#2f5e16" : "#386e1c");
  g.fillStyle = lg;
  g.beginPath();
  g.roundRect(-len / 2, -th / 2, len, th, th / 2);
  g.fill();
  g.fillStyle = "rgba(200,240,150,0.28)";
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.ellipse(-len * 0.3 + i * len * 0.2, th * 0.05, th * 0.32, th * 0.26, 0, 0, TAU);
    g.fill();
  }
  g.strokeStyle = "rgba(30,70,10,0.4)";
  g.lineWidth = th * 0.06;
  g.beginPath();
  g.moveTo(-len / 2 + th * 0.4, th * 0.3);
  g.lineTo(len / 2 - th * 0.4, th * 0.3);
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.55)";
  g.lineWidth = th * 0.12;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-len / 2 + th * 0.5, -th * 0.24);
  g.lineTo(len / 2 - th * 0.6, -th * 0.24);
  g.stroke();
  g.fillStyle = "#d9edb2";
  g.beginPath();
  g.ellipse(len / 2 - th * 0.12, 0, th * 0.16, th * 0.44, 0, 0, TAU);
  g.fill();
  g.fillStyle = "#a9cf7c";
  g.beginPath();
  g.arc(len / 2 - th * 0.12, 0, th * 0.12, 0, TAU);
  g.fill();
}

/** A green pea: a glossy sphere. */
export function pea(g: Ctx, r: number) {
  const rg = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  rg.addColorStop(0, "#d9f6a0");
  rg.addColorStop(0.45, "#86c24a");
  rg.addColorStop(0.85, "#4a8a26");
  rg.addColorStop(1, "#2f5e17");
  g.fillStyle = rg;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.beginPath();
  g.ellipse(-r * 0.36, -r * 0.42, r * 0.22, r * 0.14, -0.6, 0, TAU);
  g.fill();
}

/** A floret of cauliflower: a creamy, knobbly head over a pale stalk. */
export function floret(g: Ctx, s: number, seed = 1, masala = 0) {
  const r = seq(seed);
  const stem = g.createLinearGradient(0, 0, 0, s * 0.9);
  stem.addColorStop(0, mix("#f1f2d8", "#f0c682", masala));
  stem.addColorStop(1, mix("#c6d79c", "#d8a35a", masala));
  g.fillStyle = stem;
  g.beginPath();
  g.moveTo(-s * 0.22, 0);
  g.quadraticCurveTo(-s * 0.16, s * 0.6, -s * 0.1, s * 0.9);
  g.lineTo(s * 0.12, s * 0.9);
  g.quadraticCurveTo(s * 0.18, s * 0.6, s * 0.24, 0);
  g.closePath();
  g.fill();
  g.fillStyle = mix("#cdbb8a", "#b8783a", masala);
  g.beginPath();
  g.ellipse(0, -s * 0.18, s * 0.52, s * 0.4, 0, 0, TAU);
  g.fill();
  const bumps = 13;
  for (let i = 0; i < bumps; i++) {
    const t = r() * TAU;
    const rr = Math.sqrt(r()) * s * 0.4;
    const x = Math.cos(t) * rr;
    const y = -s * 0.2 + Math.sin(t) * rr * 0.78;
    const br = s * (0.14 + r() * 0.09);
    const rg = g.createRadialGradient(x - br * 0.35, y - br * 0.4, br * 0.1, x, y, br);
    rg.addColorStop(0, mix("#fffdf3", "#ffe6b0", masala));
    rg.addColorStop(0.6, mix("#f1e5c2", "#f2bf72", masala));
    rg.addColorStop(1, mix("#cdb985", "#c4823e", masala));
    g.fillStyle = rg;
    g.beginPath();
    g.arc(x, y, br, 0, TAU);
    g.fill();
  }
}

/** Ginger: a knobbly pale-tan rhizome, its skin ringed. */
export function ginger(g: Ctx, s: number) {
  const p = new Path2D(`M${-22 * s} ${4 * s} C${-26 * s} ${-4 * s} ${-18 * s} ${-10 * s} ${-10 * s} ${-8 * s} C${-8 * s} ${-16 * s} ${2 * s} ${-18 * s} ${6 * s} ${-11 * s} C${12 * s} ${-16 * s} ${22 * s} ${-12 * s} ${20 * s} ${-4 * s} C${26 * s} 0 ${24 * s} ${10 * s} ${14 * s} ${10 * s} C${6 * s} ${14 * s} ${-4 * s} ${12 * s} ${-10 * s} ${11 * s} C${-18 * s} ${12 * s} ${-22 * s} ${9 * s} ${-22 * s} ${4 * s}Z`);
  const rg = g.createRadialGradient(-6 * s, -6 * s, 2 * s, 0, 0, 26 * s);
  rg.addColorStop(0, "#f2d9aa");
  rg.addColorStop(0.6, "#d6ac6e");
  rg.addColorStop(1, "#9c7240");
  g.fillStyle = rg;
  g.fill(p);
  g.strokeStyle = "rgba(130,92,46,0.55)";
  g.lineWidth = 0.7 * s;
  g.beginPath();
  g.moveTo(-14 * s, -2 * s);
  g.quadraticCurveTo(-12 * s, 1.5 * s, -14 * s, 5 * s);
  g.moveTo(-2 * s, -6 * s);
  g.quadraticCurveTo(0, -2.5 * s, -2 * s, 4 * s);
  g.moveTo(10 * s, -4 * s);
  g.quadraticCurveTo(12 * s, 1 * s, 10 * s, 6 * s);
  g.stroke();
}

/** A green chilli, slit along its length; base at the left. */
export function chilli(g: Ctx, s: number, slit = false) {
  const p = new Path2D(`M${-24 * s} 0 C${-14 * s} ${-4.5 * s} ${6 * s} ${-4.5 * s} ${20 * s} ${-1 * s} C${23 * s} ${-0.2 * s} ${23 * s} ${2 * s} ${20 * s} ${2.2 * s} C${6 * s} ${3.6 * s} ${-14 * s} ${3.2 * s} ${-24 * s} 0Z`);
  const lg = g.createLinearGradient(0, -4 * s, 0, 3 * s);
  lg.addColorStop(0, "#8ccc58");
  lg.addColorStop(0.5, "#3f8a2a");
  lg.addColorStop(1, "#235214");
  g.fillStyle = lg;
  g.fill(p);
  if (slit) {
    g.strokeStyle = "#e6f2c0";
    g.lineWidth = 0.9 * s;
    g.beginPath();
    g.moveTo(-16 * s, 0);
    g.lineTo(12 * s, 0.2 * s);
    g.stroke();
  }
  g.strokeStyle = "rgba(220,250,180,0.55)";
  g.lineWidth = 0.8 * s;
  g.beginPath();
  g.moveTo(-20 * s, -1.6 * s);
  g.quadraticCurveTo(-4 * s, -3.6 * s, 18 * s, -1 * s);
  g.stroke();
  g.strokeStyle = "#5e8a30";
  g.lineWidth = 1.6 * s;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-24 * s, 0);
  g.quadraticCurveTo(-27 * s, -1 * s, -30 * s, -2.4 * s);
  g.stroke();
}

/* ===================================================================== light */

/** The window's light over a painting — only where something is painted: brighter at the top left, a little shade at the far edge. */
export function windowLight(g: Ctx, w: number, h: number, k: number, strength = 0.35) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-atop";
  const lg = g.createLinearGradient(0, 0, w * k, h * k);
  lg.addColorStop(0, `rgba(255,240,206,${strength * 0.5})`);
  lg.addColorStop(0.5, "rgba(255,240,206,0)");
  lg.addColorStop(1, `rgba(36,18,6,${strength * 0.7})`);
  g.fillStyle = lg;
  g.fillRect(0, 0, w * k, h * k);
  g.globalCompositeOperation = "source-over";
}
