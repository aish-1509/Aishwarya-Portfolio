"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { useEnhancedMotion, useHydrated } from "@/lib/useEnhancedMotion";
import { Xp, XpButton } from "@/components/roots/xp/Xp";
import { KX, LADDER, MARK, MARKS, OVERVIEW, S, STOPS, THEMES, WORLD, courseAt, along, kaveri, proj, type Built, type Cam, type Glow, type Range, type View, type XY } from "@/components/roots/xp/kaveriMap";

/**
 * The Kaveri — also called the Cauvery — from its source at Talakaveri to the sea at Poompuhar, as one aerial map
 * drawn from real data (kaveriMap.ts): the course, the two great reservoirs, the coast, soft relief, and the places
 * along it. A camera follows the river stop by stop (or as the visitor drags along it), and the river lights as it
 * goes; a chosen place lights its own reach. Two views — the geography, and the temples and the Chola landscape — and
 * a close view of Srirangam island between the two branches, Woraiyur on the south bank. Bangalore is shown where it
 * is: off the river. It is geography, kept apart from the family's story, never a route.
 *
 * Motion: one SVG for the land and the water, its view box moved frame by frame (eased, interruptible); a second,
 * light SVG over it for the current. Nothing animates layout. Reduced motion or Focus: cuts, and the river shown whole.
 */

type Target = { s: number; cx: number; cy: number; bw: number; bh: number; reveal: boolean };
type CamState = { s: number; ox: number; oy: number; z: number };
type Flight = { a: CamState; b: CamState; t0: number; dur: number; beta: number; reveal: boolean; done?: () => void };
type Focus = { kind: "overview" | "stop" | "mark" | "ladder" | "theme"; id: string };
type Insets = { t: number; r: number; b: number; l: number };

const B = kaveri();
const PATHS = ["u", "m", "l", "k"] as const;
type PathKey = (typeof PATHS)[number];
const LINE: Record<PathKey, Built["upper"]> = { u: B.upper, m: B.middle, l: B.lower, k: B.kollidam };
const START: Record<PathKey, number> = { u: B.s0.upper, m: B.s0.middle, l: B.s0.lower, k: B.s0.kollidam };
/** The water's drawn width in units (about 110 m each) — drawn, not measured: narrow in the hills, broad in the plains. */
const WIDTH: Record<PathKey, number> = { u: 1.6, m: 2.6, l: 4.2, k: 4.6 };
const RIVER_STOPS = STOPS.map((st, i) => ({ ...st, i })).filter((st) => st.id !== "bangalore");
const STOP_AT = Object.fromEntries(STOPS.map((st, i) => [st.id, i])) as Record<string, number>;
const deg = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const targetOf = (cam: Cam, s: number, reveal: boolean): Target => {
  const [cx, cy] = proj(cam.lon, cam.lat);
  return { s, cx, cy, bw: cam.w * KX * S, bh: cam.h * S, reveal };
};
const camOfMark = (id: string): Cam => {
  if (STOP_AT[id] !== undefined) return STOPS[STOP_AT[id]].cam;
  if (id === "woraiyur") return LADDER[3].cam;
  const m = MARK[id];
  return { lon: m.lon, lat: m.lat, w: 0.12, h: 0.07 };
};
const stopTarget = (i: number) => targetOf(STOPS[i].cam, B.marks[STOPS[i].id].s, true);
const markTarget = (id: string) => targetOf(camOfMark(id), B.marks[id].s, true);
const overviewTarget = (atSea: boolean) => targetOf(OVERVIEW, atSea ? B.total : 0, false);

/** The camera's view box for a W×H stage, keeping clear of the overlays (insets), and never outside the world. */
function viewBox(c: CamState, W: number, H: number, ins: Insets) {
  const [bx, by] = base(c.s, c.z, W, H);
  const cx = bx + c.ox;
  const cy = by + c.oy;
  const z = c.z;
  const w = W / z;
  const h = H / z;
  let x = cx - (ins.l + (W - ins.l - ins.r) / 2) / z;
  let y = cy - (ins.t + (H - ins.t - ins.b) / 2) / z;
  const ww = WORLD.x1 - WORLD.x0;
  const wh = WORLD.y1 - WORLD.y0;
  x = w >= ww ? WORLD.x0 - (w - ww) / 2 : clamp(x, WORLD.x0, WORLD.x1 - w);
  y = h >= wh ? WORLD.y0 - (h - wh) / 2 : clamp(y, WORLD.y0, WORLD.y1 - h);
  return { x, y, w, h, z };
}
/** The point the camera tracks along the river: the course, smoothed over a window the size of the view, so meanders don't sway it. */
function base(s: number, z: number, W: number, H: number): XY {
  const win = (0.16 * Math.min(W, H)) / z;
  const a = courseAt(B, s - win);
  const b = courseAt(B, s);
  const c = courseAt(B, s + win);
  return [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4];
}
function zoomFor(t: Target, W: number, H: number, ins: Insets) {
  const wc = Math.max(80, W - ins.l - ins.r);
  const hc = Math.max(80, H - ins.t - ins.b);
  return Math.min(wc / t.bw, hc / t.bh);
}
function stateFor(t: Target, W: number, H: number, ins: Insets): CamState {
  const z = zoomFor(t, W, H, ins);
  const [bx, by] = base(t.s, z, W, H);
  return { s: t.s, ox: t.cx - bx, oy: t.cy - by, z };
}
/** Scrubbing along the river: the camera between the two river stops either side of `s`. */
function scrubState(s: number, W: number, H: number, ins: Insets): CamState {
  const list = RIVER_STOPS.map((st) => ({ s: B.marks[st.id].s, t: stopTarget(st.i) }));
  let k = 0;
  while (k < list.length - 2 && list[k + 1].s < s) k++;
  const A = stateFor(list[k].t, W, H, ins);
  const Bs = stateFor(list[k + 1].t, W, H, ins);
  const u = clamp((s - list[k].s) / (list[k + 1].s - list[k].s || 1), 0, 1);
  return { s, ox: lerp(A.ox, Bs.ox, u), oy: lerp(A.oy, Bs.oy, u), z: Math.exp(lerp(Math.log(A.z), Math.log(Bs.z), u)) };
}
const centreOf = (c: CamState, W: number, H: number): XY => {
  const [bx, by] = base(c.s, c.z, W, H);
  return [bx + c.ox, by + c.oy];
};
/** One flight: along the river from a to b, rising a little in the middle when the way is long. */
function flightFrom(a: CamState, b: CamState, W: number, H: number, reveal: boolean): Flight {
  const ca = centreOf(a, W, H);
  const cb = centreOf(b, W, H);
  const d = Math.sqrt((cb[0] - ca[0]) ** 2 + (cb[1] - ca[1]) ** 2);
  const view = Math.min(W / a.z, W / b.z);
  const beta = clamp(0.62 * Math.log(1 + d / (0.9 * view)), 0, 2.4);
  const zr = Math.abs(Math.log(b.z / a.z));
  const along = Math.abs(b.s - a.s) * Math.min(a.z, b.z);
  const dur = clamp(760 + 210 * Math.log(1 + (d * Math.min(a.z, b.z)) / 160) + 260 * zr + 120 * Math.log(1 + along / 400) + 320 * beta, 800, 3600);
  return { a, b, t0: performance.now(), dur, beta, reveal };
}
function flightAt(f: Flight, u: number): CamState {
  const e = ease(u);
  const lz = lerp(Math.log(f.a.z), Math.log(f.b.z), e) - f.beta * Math.sin(Math.PI * e);
  return { s: lerp(f.a.s, f.b.s, e), ox: lerp(f.a.ox, f.b.ox, e), oy: lerp(f.a.oy, f.b.oy, e), z: Math.exp(lz) };
}
/** Up to three stretches of a line as one six-value dash pattern (so a change of stretch can be eased): offset to the first,
 * then dash, gap, dash, gap, dash — and a gap longer than the line. */
function dashFor(ranges: Range[], len: number) {
  const r = ranges
    .map(([a, b]) => [clamp(a, 0, len), clamp(b, 0, len)] as Range)
    .filter(([a, b]) => b - a > 0.5)
    .sort((x, y) => x[0] - y[0])
    .reduce<Range[]>((acc, q) => {
      const last = acc[acc.length - 1];
      if (last && q[0] <= last[1]) last[1] = Math.max(last[1], q[1]);
      else acc.push([q[0], q[1]]);
      return acc;
    }, [])
    .slice(0, 3);
  const parts = [0, 0, 0, 0, 0, len + 100];
  if (!r.length) return { array: parts.join(" "), offset: "0", on: false };
  parts[0] = r[0][1] - r[0][0];
  if (r[1]) {
    parts[1] = r[1][0] - r[0][1];
    parts[2] = r[1][1] - r[1][0];
  }
  if (r[2]) {
    parts[3] = r[2][0] - r[1][1];
    parts[4] = r[2][1] - r[2][0];
  }
  return { array: parts.map((v) => v.toFixed(1)).join(" "), offset: (-r[0][0]).toFixed(1), on: true };
}
const glowOf = (ids: string[]): Glow => {
  const g: Glow = { main: [], kollidam: [], res: [] };
  for (const id of ids) {
    const m = B.marks[id];
    if (!m) continue;
    g.main.push(...m.glow.main);
    g.kollidam.push(...m.glow.kollidam);
    g.res.push(...m.glow.res);
  }
  return g;
};
/** A line's own stretches, from stretches of the whole course. */
const localRanges = (g: Glow, p: PathKey): Range[] => {
  if (p === "k") return g.kollidam;
  const s0 = START[p];
  const len = LINE[p].len;
  return g.main.map(([a, b]) => [a - s0, b - s0] as Range).filter(([a, b]) => b > 0 && a < len);
};

/* ---------------------------------------------------------------- the drawing (static: rendered once) */
const Art = memo(function Art() {
  const sea = { x: WORLD.x0 - 4000, y: WORLD.y0 - 4000, w: WORLD.x1 - WORLD.x0 + 8000, h: WORLD.y1 - WORLD.y0 + 8000 };
  const [tx, ty] = proj(75.4925, 12.3856);
  const m = B.marks;
  return (
    <>
      <defs>
        <linearGradient id="kv-g-sea" gradientUnits="userSpaceOnUse" x1={proj(73, 0)[0]} y1={0} x2={proj(82, 0)[0]} y2={0}>
          <stop offset="0" stopColor="#1d3a52" />
          <stop offset="0.45" stopColor="#14293d" />
          <stop offset="1" stopColor="#0d1c2c" />
        </linearGradient>
        <radialGradient id="kv-g-forest">
          <stop offset="0" stopColor="#2f6136" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#2b5632" stopOpacity="0.6" />
          <stop offset="1" stopColor="#2a5030" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kv-g-plateau">
          <stop offset="0" stopColor="#8e5a33" stopOpacity="0.58" />
          <stop offset="0.65" stopColor="#7f512f" stopOpacity="0.3" />
          <stop offset="1" stopColor="#77492b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kv-g-hill">
          <stop offset="0" stopColor="#40552f" stopOpacity="0.88" />
          <stop offset="1" stopColor="#3b4f2c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kv-g-plains">
          <stop offset="0" stopColor="#7d6436" stopOpacity="0.42" />
          <stop offset="1" stopColor="#7d6436" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kv-g-delta">
          <stop offset="0" stopColor="#67973b" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="#5b8935" stopOpacity="0.5" />
          <stop offset="1" stopColor="#557f31" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kv-g-lit">
          <stop offset="0" stopColor="#dfe6a0" stopOpacity="0.2" />
          <stop offset="1" stopColor="#dfe6a0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kv-g-shade">
          <stop offset="0" stopColor="#06100a" stopOpacity="0.42" />
          <stop offset="1" stopColor="#06100a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kv-g-chola">
          <stop offset="0" stopColor="#ffb760" stopOpacity="0.34" />
          <stop offset="0.7" stopColor="#ff9d4a" stopOpacity="0.12" />
          <stop offset="1" stopColor="#ff9d4a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kv-g-spring">
          <stop offset="0" stopColor="#fff6d8" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#ffd98a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffb85c" stopOpacity="0" />
        </radialGradient>
        <clipPath id="kv-clip-land">
          <path d={B.land} />
        </clipPath>
        <path id="kv-p-u" d={B.upper.d} />
        <path id="kv-p-m" d={B.middle.d} />
        <path id="kv-p-l" d={B.lower.d} />
        <path id="kv-p-k" d={B.kollidam.d} />
      </defs>
      <rect className="kv-sea" x={sea.x} y={sea.y} width={sea.w} height={sea.h} fill="url(#kv-g-sea)" />
      <path className="kv-surf" d={B.land} />
      <path className="kv-land" d={B.land} />
      <g className="kv-relief" clipPath="url(#kv-clip-land)">
        {B.relief.map((r, i) => {
          const o = (v: number) => Math.round(v * 10) / 10;
          return (
            <g key={i} transform={r.rot ? `rotate(${r.rot} ${r.cx} ${r.cy})` : undefined}>
              <ellipse cx={r.cx} cy={r.cy} rx={r.rx} ry={r.ry} fill={`url(#kv-g-${r.tone})`} />
              {(r.tone === "forest" || r.tone === "hill") && (
                <>
                  {/* Light from the west and north: the far slopes in shade, the near ones lit. */}
                  <ellipse cx={o(r.cx + r.rx * 0.24)} cy={o(r.cy + r.ry * 0.2)} rx={o(r.rx * 0.78)} ry={o(r.ry * 0.78)} fill="url(#kv-g-shade)" />
                  <ellipse cx={o(r.cx - r.rx * 0.26)} cy={o(r.cy - r.ry * 0.22)} rx={o(r.rx * 0.6)} ry={o(r.ry * 0.6)} fill="url(#kv-g-lit)" />
                </>
              )}
            </g>
          );
        })}
        <g className="kv-chola-glow">
          <ellipse cx={proj(79.25, 10.88)[0]} cy={proj(79.25, 10.88)[1]} rx={0.78 * KX * S} ry={0.42 * S} fill="url(#kv-g-chola)" />
        </g>
      </g>
      <path className="kv-grid" d={B.grid} />
      <path className="kv-coast" d={B.land} />
      <g className="kv-veg" />
      <g className="kv-river">
        {(["bank", "sand", "edge", "body", "sheen"] as const).map((layer) => (
          <g key={layer} className={`kv-l kv-l-${layer}`}>
            {PATHS.map((p) => (
              <use key={p} href={`#kv-p-${p}`} data-p={p} />
            ))}
            {layer === "edge" && (
              <>
                <path className="kv-res" d={B.krs.d} />
                <path className="kv-res" d={B.mettur.d} />
              </>
            )}
          </g>
        ))}
        <g className="kv-lit">
          <path className="kv-res-lit" data-res="krs" d={B.krs.d} />
          <path className="kv-res-lit" data-res="mettur" d={B.mettur.d} />
        </g>
        {(["glow", "core", "hl", "hli"] as const).map((layer) => (
          <g key={layer} className={`kv-l kv-l-${layer}`}>
            {PATHS.map((p) => (
              <use key={p} href={`#kv-p-${p}`} data-p={p} />
            ))}
            {layer === "hl" && (
              <>
                <path className="kv-res-hl" data-res="krs" d={B.krs.d} />
                <path className="kv-res-hl" data-res="mettur" d={B.mettur.d} />
              </>
            )}
          </g>
        ))}
      </g>
      <g className="kv-measures">
        {(["bangalore", "thanjavur"] as const).map((id) => (
          <line key={id} className="kv-measure" data-for={id} x1={m[id].xy[0]} y1={m[id].xy[1]} x2={m[id].near?.[0]} y2={m[id].near?.[1]} />
        ))}
      </g>
      <circle className="kv-spring" cx={tx} cy={ty} r={60} fill="url(#kv-g-spring)" />
    </>
  );
});

/* ---------------------------------------------------------------- the experience */
const DWELL = 4600;
const LAYERS = ["bank", "sand", "edge", "body", "sheen", "glow", "core", "hl", "hli"] as const;
type Layer = (typeof LAYERS)[number];
type Rect = { x0: number; y0: number; x1: number; y1: number };
const hit = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
/** Label priority: the chosen places first, then by importance. */
const BY_PRI = [...MARKS].sort((x, y) => y.pri - x.pri);
const AREA_SPAN: Record<string, [number, number]> = {
  sea: [1.5, 99],
  state: [2.1, 99],
  range: [1.2, 7],
  district: [0.35, 3.6],
  town: [0.28, 2.4],
  region: [0.8, 6.5],
  chola: [0.7, 9],
};

function useKaveriEngine(motion: boolean, calm: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  const art = useRef<SVGSVGElement>(null);
  const fx = useRef<SVGSVGElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const size = useRef({ W: 0, H: 0, ins: { t: 0, r: 0, b: 0, l: 0 } as Insets, obstacles: [] as Rect[] });
  const cam = useRef<CamState | null>(null);
  const target = useRef<Target>(overviewTarget(false));
  const flight = useRef<Flight | null>(null);
  const R = useRef(0);
  const lastR = useRef(-1);
  const lastVB = useRef("");
  const raf = useRef(0);
  const live = useRef(false);
  const motionRef = useRef(motion);
  const phase = useRef(0);
  const lastT = useRef(0);
  const viewRef = useRef<View>("geo");
  const selRef = useRef<string[]>([]);
  const onArrive = useRef<() => void>(() => {});
  const uses = useRef<Record<Layer, Record<PathKey, SVGUseElement | null>> | null>(null);
  const els = useRef<{ marks: Map<string, HTMLElement>; areas: Map<string, HTMLElement>; names: HTMLElement[]; spark: HTMLElement | null; measures: Map<string, HTMLElement>; ribbon: HTMLElement[]; flows: SVGPathElement[]; res: SVGPathElement[] } | null>(null);
  const sizes = useRef(new Map<HTMLElement, [number, number]>());

  // Reduced motion or Focus (known only once hydrated): no flights, and the river shown whole from the start.
  useLayoutEffect(() => {
    motionRef.current = motion;
    if (calm) R.current = B.total;
  }, [motion, calm]);

  /** Read the stage and its overlays (on mount, on resize, when the caption changes). */
  const measure = useCallback(() => {
    const st = stage.current;
    const root = st?.parentElement;
    if (!st || !root) return false;
    const r = st.getBoundingClientRect();
    const W = Math.round(r.width);
    const H = Math.round(r.height);
    if (!W || !H) return false;
    const rel = (el: Element | null): Rect | null => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height) return null;
      return { x0: b.left - r.left, y0: b.top - r.top, x1: b.right - r.left, y1: b.bottom - r.top };
    };
    const top = rel(root.querySelector(".kv-top"));
    const lad = rel(root.querySelector(".kv-ladder"));
    const cap = rel(root.querySelector(".kv-caption"));
    const tr = rel(root.querySelector(".kv-transport"));
    const over = (x: Rect | null): x is Rect => !!x && x.y1 > 0 && x.y0 < H && x.x1 > 0 && x.x0 < W;
    const obstacles = [top, lad, cap, tr].filter(over);
    const narrow = W < 720;
    const topEdge = Math.max(0, ...[top, lad].filter(over).filter((x) => x.y1 < H * 0.4).map((x) => x.y1));
    const lowest = (...xs: (Rect | null)[]) => Math.min(H, ...xs.filter(over).filter((x) => x.y0 > H * 0.3).map((x) => x.y0));
    const ins: Insets = narrow
      ? { t: topEdge + 6, r: 8, l: 8, b: H - lowest(cap, tr) + 8 }
      : { t: topEdge + 8, r: 28, l: cap ? Math.min(cap.x1 * 0.62, W * 0.3) : 0, b: H - lowest(tr) + 12 };
    size.current = { W, H, ins, obstacles };
    // The labels' own sizes, once (they change only with the font).
    els.current?.marks.forEach((el) => {
      const n = el.querySelector<HTMLElement>(".kv-name");
      if (n) sizes.current.set(el, [n.offsetWidth, n.offsetHeight]);
    });
    els.current?.areas.forEach((el) => sizes.current.set(el, [el.offsetWidth, el.offsetHeight]));
    els.current?.names.forEach((el) => sizes.current.set(el, [el.offsetWidth, el.offsetHeight]));
    return true;
  }, []);

  const widths = (z: number) => {
    const u = uses.current;
    if (!u) return;
    const upp = 1 / z;
    for (const p of PATHS) {
      const w = WIDTH[p];
      const edge = Math.max(1.8 * upp, w);
      const set = (l: Layer, v: number) => {
        const el = u[l][p];
        if (el) el.style.strokeWidth = v.toFixed(3);
      };
      set("bank", Math.max(12 * upp, 3.6 * w));
      set("sand", 1.9 * w);
      set("edge", edge);
      set("body", edge * 0.62);
      set("sheen", edge * 0.22);
      set("glow", Math.max(10 * upp, 2.6 * w));
      set("core", Math.max(1.5 * upp, 0.36 * w));
      set("hl", Math.max(22 * upp, 4.4 * w));
      set("hli", Math.max(3.4 * upp, 1.1 * w));
    }
    const art_ = art.current;
    if (art_) {
      const px = WIDTH.l * z;
      art_.style.setProperty("--kv-sand", clamp((px * 1.9 - 6) / 8, 0, 1).toFixed(3));
      art_.style.setProperty("--kv-body", clamp((px - 3) / 5, 0, 1).toFixed(3));
      art_.style.setProperty("--kv-near", clamp((z - 1.2) / 2.2, 0, 1).toFixed(3));
    }
    els.current?.flows.forEach((f) => {
      const p = f.dataset.p as PathKey;
      f.style.strokeWidth = Math.max(1.1 * upp, 0.34 * WIDTH[p]).toFixed(3);
      f.style.strokeDasharray = `${(5 * upp).toFixed(3)} ${(19 * upp).toFixed(3)}`;
    });
  };

  const reveal = () => {
    const rv = R.current;
    if (rv === lastR.current || !uses.current) return;
    lastR.current = rv;
    for (const p of PATHS) {
      const len = LINE[p].len;
      const loc = clamp(rv - START[p], 0, len);
      for (const l of ["glow", "core"] as const) {
        const el = uses.current[l][p];
        if (el) el.style.strokeDashoffset = (len - loc).toFixed(1);
      }
    }
    els.current?.res.forEach((el) => {
      const r = el.dataset.res === "krs" ? B.krs : B.mettur;
      el.style.opacity = clamp((rv - r.s0) / (r.s1 - r.s0 || 1), 0, 1).toFixed(3);
    });
    els.current?.ribbon.forEach((el) => el.toggleAttribute("data-lit", B.marks[el.dataset.id ?? ""]?.s <= rv + 1));
  };

  /** Names, places and the light's leading edge, in screen space — kept apart, and clear of the overlays. */
  const labels = (vb: { x: number; y: number; w: number; h: number; z: number }) => {
    const E = els.current;
    if (!E) return;
    const { W, H, obstacles } = size.current;
    const sx = (x: number) => (x - vb.x) * vb.z;
    const sy = (y: number) => (y - vb.y) * vb.z;
    const ext = Math.sqrt(W * H) / vb.z / 1000;
    const view = viewRef.current;
    const sel = selRef.current;
    const taken: Rect[] = [...obstacles];
    const order = [...BY_PRI.filter((m) => sel.includes(m.id)), ...BY_PRI.filter((m) => !sel.includes(m.id))];
    for (const m of order) {
      const el = E.marks.get(m.id);
      if (!el) continue;
      const [x, y] = B.marks[m.id].xy;
      const px = sx(x);
      const py = sy(y);
      const chosen = sel.includes(m.id);
      const dot: Rect = { x0: px - 9, y0: py - 9, x1: px + 9, y1: py + 9 };
      let on = (chosen || m.views.includes(view)) && (chosen || m.within === undefined || ext < m.within) && px > 6 && px < W - 6 && py > 6 && py < H - 6;
      if (on && !chosen && taken.some((t) => hit(t, dot))) on = false;
      let quiet = false;
      let side = m.side ?? "r";
      if (on) {
        const [nw, nh] = sizes.current.get(el) ?? [80, 20];
        const rectFor = (sd: string): Rect =>
          sd === "r"
            ? { x0: px + 10, y0: py - nh / 2, x1: px + 14 + nw, y1: py + nh / 2 }
            : sd === "l"
              ? { x0: px - 14 - nw, y0: py - nh / 2, x1: px - 10, y1: py + nh / 2 }
              : sd === "t"
                ? { x0: px - nw / 2, y0: py - 12 - nh, x1: px + nw / 2, y1: py - 9 }
                : { x0: px - nw / 2, y0: py + 9, x1: px + nw / 2, y1: py + 12 + nh };
        const fits = (r: Rect) => r.x0 > 4 && r.x1 < W - 4 && r.y0 > 4 && r.y1 < H - 4 && !taken.some((t) => hit(t, r));
        const tries = [side, ...(["r", "l", "t", "b"] as const).filter((q) => q !== side)];
        const ok = tries.find((sd) => fits(rectFor(sd)));
        if (ok) {
          side = ok;
          taken.push(rectFor(ok));
        } else quiet = true;
        taken.push(dot);
      }
      el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;
      el.toggleAttribute("data-on", on);
      el.toggleAttribute("data-quiet", quiet);
      el.dataset.side = side;
      el.tabIndex = on ? 0 : -1;
    }
    for (const ar of B.areas) {
      const el = E.areas.get(ar.id);
      if (!el) continue;
      const [lo, hi] = AREA_SPAN[ar.kind];
      const px = sx(ar.xy[0]);
      const py = sy(ar.xy[1]);
      const [w, h] = sizes.current.get(el) ?? [80, 16];
      const r: Rect = { x0: px - w / 2, y0: py - h / 2, x1: px + w / 2, y1: py + h / 2 };
      const on = ext > lo && ext < hi && (ar.kind !== "chola" || view === "culture") && r.x0 > 0 && r.x1 < W && r.y0 > 0 && r.y1 < H && (!!ar.rot || !taken.some((t) => hit(t, r)));
      if (on && !ar.rot) taken.push(r);
      el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -50%)${ar.rot ? ` rotate(${ar.rot}deg)` : ""}`;
      el.toggleAttribute("data-on", on);
    }
    B.names.forEach((n, i) => {
      const el = E.names[i];
      if (!el) return;
      const [w, h] = sizes.current.get(el) ?? [60, 16];
      const half = w / 2 / vb.z;
      const pt = (s: number) => (n.on === "main" ? courseAt(B, s) : along(B.kollidam, s).p);
      const q = pt(n.s);
      const qa = pt(n.s - half);
      const q2 = pt(n.s + half);
      let ang = (Math.atan2(q2[1] - qa[1], q2[0] - qa[0]) * 180) / Math.PI;
      if (ang > 90) ang -= 180;
      if (ang < -90) ang += 180;
      const px = sx(q[0]);
      const py = sy(q[1]);
      const r: Rect = { x0: px - w / 2 - 4, y0: py - h - 16, x1: px + w / 2 + 4, y1: py + h + 16 };
      const on = ext > 0.25 && ext < 7.5 && r.x0 > 0 && r.x1 < W && r.y0 > 0 && r.y1 < H && !taken.some((t) => hit(t, r));
      if (on) taken.push(r);
      el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) rotate(${ang.toFixed(1)}deg) translate(-50%, -165%)`;
      el.toggleAttribute("data-on", on);
    });
    const sp = E.spark;
    if (sp) {
      const q = courseAt(B, Math.max(R.current, 0));
      sp.style.transform = `translate(${sx(q[0]).toFixed(1)}px, ${sy(q[1]).toFixed(1)}px)`;
      sp.toggleAttribute("data-on", R.current < B.total - 1);
    }
    E.measures.forEach((el, id) => {
      const m = B.marks[id];
      if (!m.near) return;
      const px = sx((m.xy[0] + m.near[0]) / 2);
      const py = sy((m.xy[1] + m.near[1]) / 2);
      el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(10px, -50%)`;
    });
  };

  /** One frame: the camera (if moving), the light, the current. */
  const frame = useCallback(function animate(now: number) {
    raf.current = 0;
    const svg = art.current;
    const { W, H, ins } = size.current;
    if (!svg || !W || !cam.current) return;
    let again = false;
    const f = flight.current;
    if (f) {
      const u = clamp((now - f.t0) / f.dur, 0, 1);
      cam.current = flightAt(f, u);
      if (f.reveal) R.current = Math.max(R.current, cam.current.s);
      if (u >= 1) {
        flight.current = null;
        cam.current = f.b;
        onArrive.current();
      } else again = true;
    }
    const vb = viewBox(cam.current, W, H, ins);
    const key = `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`;
    const moved = key !== lastVB.current;
    if (moved) {
      lastVB.current = key;
      svg.setAttribute("viewBox", key);
      fx.current?.setAttribute("viewBox", key);
      widths(vb.z);
    }
    const rChanged = R.current !== lastR.current;
    reveal();
    if (moved || rChanged) labels(vb);
    // The current: a slow drift of light downstream, the same speed on screen at every zoom.
    if (live.current && motionRef.current && els.current?.flows.length) {
      const dt = lastT.current ? Math.min(64, now - lastT.current) : 16;
      phase.current = (phase.current + dt * 0.012) % 24;
      const off = (-phase.current / vb.z).toFixed(3);
      els.current.flows.forEach((p) => (p.style.strokeDashoffset = off));
      again = true;
    }
    lastT.current = now;
    if (again) raf.current = requestAnimationFrame(animate);
  }, []);
  const kick = useCallback(() => {
    if (!raf.current) {
      lastT.current = 0;
      raf.current = requestAnimationFrame(frame);
    }
  }, [frame]);
  /** Redraw everything now (a resize, a change of view or of what is chosen). */
  const redraw = useCallback(() => {
    lastVB.current = "";
    lastR.current = -1;
    kick();
  }, [kick]);

  const fly = useCallback(
    (t: Target, cut = false) => {
      target.current = t;
      const { W, H, ins } = size.current;
      if (!W) return;
      const b = stateFor(t, W, H, ins);
      if (!motionRef.current || !cam.current || cut) {
        flight.current = null;
        cam.current = b;
        if (t.reveal) R.current = Math.max(R.current, t.s);
        redraw();
        onArrive.current();
        return;
      }
      flight.current = flightFrom(cam.current, b, W, H, t.reveal);
      kick();
    },
    [kick, redraw],
  );

  useEffect(() => () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
  }, []);
  return { stage, art, fx, layer, size, cam, target, flight, R, live, viewRef, selRef, onArrive, uses, els, measure, kick, redraw, fly, motionRef };
}

/* ---------------------------------------------------------------- what the caption says */
type Caption = { kicker: string; title: string; text: string; story?: string; href?: string; hrefLabel?: string; coord?: string };
function captionFor(f: Focus, view: View, atSea: boolean): Caption {
  if (f.kind === "stop" || f.kind === "mark" || (f.kind === "ladder" && f.id !== "trichy")) {
    const m = MARK[f.id];
    return {
      kicker: m.where,
      title: m.name,
      text: view === "culture" && m.culture ? m.culture : m.geo,
      story: m.story,
      href: m.storyHref,
      hrefLabel: m.storyLabel,
      coord: `${deg(m.lat, "N", "S")} · ${deg(m.lon, "E", "W")}`,
    };
  }
  if (f.kind === "ladder") return { kicker: "Tiruchirappalli · Tamil Nadu", title: "The Trichy region", text: "Below Mukkombu the river runs in two branches — the Kollidam to the north, the Kaveri to the south — with Srirangam island between them. Woraiyur is on the south bank." };
  if (f.kind === "theme") {
    const t = THEMES.find((x) => x.id === f.id) ?? THEMES[0];
    return { kicker: "The cultural view", title: t.title, text: t.text };
  }
  return atSea
    ? { kicker: "Source to sea · about 800 km", title: "The Kaveri, lit whole", text: "From the spring at Talakaveri, through Kodagu and across the plateau, into Tamil Nadu and through the delta to the sea at Poompuhar. Choose any place to light its reach of the river." }
    : { kicker: "Source to sea · about 800 km", title: "The Kaveri", text: "Also called the Cauvery. It rises at Talakaveri, in the hills of Kodagu in Karnataka, and runs east across the plateau and the plains of Tamil Nadu to the Bay of Bengal. Follow it from the source, or choose a place." };
}
const selectedOf = (f: Focus): string[] => {
  if (f.kind === "stop" || f.kind === "mark") return [f.id];
  if (f.kind === "theme") return THEMES.find((t) => t.id === f.id)?.marks ?? [];
  if (f.kind === "ladder") return f.id === "trichy" ? ["srirangam", "woraiyur"] : [f.id];
  return [];
};
const ladderAt = (f: Focus) => (f.kind === "overview" ? 0 : f.kind === "ladder" ? LADDER.findIndex((l) => l.id === f.id) : f.id === "srirangam" || f.id === "thiruvanaikaval" ? 2 : f.id === "woraiyur" ? 3 : -1);

/* ---------------------------------------------------------------- the decorative near detail: forest, palms, coracles */
function vegetation(): { forest: string; palms: string; boats: string } {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const side = (l: Built["upper"], s: number, off: number): XY => {
    const { p, dir } = along(l, s);
    return [p[0] - dir[1] * off, p[1] + dir[0] * off];
  };
  const f1 = (v: number) => v.toFixed(1);
  let forest = "";
  for (let s = 0; s < B.upper.len; s += 5.5) {
    for (const sg of [-1, 1]) {
      const n = 1 + Math.floor(rnd() * 2);
      for (let k = 0; k < n; k++) {
        const [x, y] = side(B.upper, s + rnd() * 5, sg * (3.2 + rnd() * 12));
        const r = 0.8 + rnd() * 1.3;
        forest += `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
      }
    }
  }
  let palms = "";
  const palm = (x: number, y: number, r: number) => {
    let d = "";
    const a0 = rnd() * Math.PI;
    for (let i = 0; i < 5; i++) {
      const a = a0 + (i * 2 * Math.PI) / 5;
      d += `M${f1(x)} ${f1(y)}l${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`;
    }
    return d;
  };
  const lowerFrom = B.s0.kollidam - B.s0.lower - 30;
  for (const [l, s0] of [[B.lower, lowerFrom], [B.kollidam, 0]] as const) {
    for (let s = s0; s < l.len - 6; s += 9) {
      for (const sg of [-1, 1]) {
        if (rnd() < 0.25) continue;
        const [x, y] = side(l, s + rnd() * 6, sg * (WIDTH.l * 1.25 + 1.5 + rnd() * 6));
        palms += palm(x, y, 0.9 + rnd() * 0.6);
      }
    }
  }
  let boats = "";
  const hog = B.marks.hogenakkal.s - B.s0.middle;
  for (let i = 0; i < 4; i++) {
    const [x, y] = side(B.middle, hog - 6 + i * 3.4, (i % 2 ? 0.5 : -0.4) * WIDTH.m * 0.4);
    boats += `M${f1(x - 0.42)} ${f1(y)}a0.42 0.42 0 1 0 0.84 0a0.42 0.42 0 1 0 -0.84 0`;
  }
  return { forest, palms, boats };
}

export function Kaveri() {
  const a = useAtlas();
  const motion = useEnhancedMotion();
  const calm = useHydrated() && !motion;
  const {
    stage: stageRef, art: artRef, fx: fxRef, layer: layerRef, size: sizeRef, cam: camRef, target: targetRef, flight: flightRef, R: reachRef, live: liveRef, viewRef, selRef, onArrive: onArriveRef, uses: usesRef, els: elsRef, measure, kick, redraw, fly, motionRef
  } = useKaveriEngine(motion, calm);
  const [chosenView, setView] = useState<View | null>(null);
  const view = chosenView ?? (a.opened["kaveri-culture"] ? "culture" : "geo");
  const [focus, setFocus] = useState<Focus>({ kind: "overview", id: "river" });
  const [stop, setStop] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [arrived, setArrived] = useState(0);
  const [reachedSea, setAtSea] = useState(false);
  const atSea = reachedSea || !!a.opened["kaveri-sea"] || calm;
  const stopRef = useRef(-1);
  const playFrom = useRef(-1);
  const aRef = useRef(a);
  const touchedOnce = useRef(false);
  const drag = useRef<{ id: number; x0: number; y0: number; t0: number; s0: number; from: CamState; on: boolean; xs: [number, number][] } | null>(null);
  const suppressClick = useRef(false);
  useLayoutEffect(() => {
    aRef.current = a;
  });

  const touched = useCallback(() => {
    if (touchedOnce.current) return;
    touchedOnce.current = true;
    aRef.current.explore("kaveri");
  }, []);

  // Arrival: the play loop moves on, and reaching the sea is remembered for the visit.
  useLayoutEffect(() => {
    onArriveRef.current = () => {
      setArrived((n) => n + 1);
      if (reachRef.current >= B.total - 1) {
        setAtSea(true);
        if (!aRef.current.opened["kaveri-sea"]) aRef.current.open("kaveri-sea");
      }
    };
  }, [onArriveRef, reachRef]);

  // Set up once: find the drawing's parts, give the current its lines, measure, and draw the overview.
  useLayoutEffect(() => {
    const svg = artRef.current;
    const layer = layerRef.current;
    const root = stageRef.current?.parentElement;
    if (!svg || !layer || !root) return;
    const u = {} as Record<Layer, Record<PathKey, SVGUseElement | null>>;
    for (const l of LAYERS) {
      u[l] = { u: null, m: null, l: null, k: null };
      svg.querySelectorAll<SVGUseElement>(`.kv-l-${l} use`).forEach((el) => (u[l][el.dataset.p as PathKey] = el));
    }
    for (const p of PATHS) {
      const len = LINE[p].len;
      for (const l of ["glow", "core"] as const) {
        const el = u[l][p];
        if (el) el.style.strokeDasharray = `${len.toFixed(1)} ${(len + 100).toFixed(1)}`;
      }
    }
    usesRef.current = u;
    const flows = [...(fxRef.current?.querySelectorAll<SVGPathElement>(".kv-flow path") ?? [])];
    flows.forEach((f) => f.setAttribute("d", LINE[f.dataset.p as PathKey].d));
    const veg = vegetation();
    const vg = svg.querySelector(".kv-veg");
    if (vg) {
      const NS = "http://www.w3.org/2000/svg";
      for (const [cls, d] of [["kv-forest", veg.forest], ["kv-palms", veg.palms], ["kv-boats", veg.boats]] as const) {
        const p = document.createElementNS(NS, "path");
        p.setAttribute("class", cls);
        p.setAttribute("d", d);
        vg.appendChild(p);
      }
    }
    elsRef.current = {
      marks: new Map([...layer.querySelectorAll<HTMLElement>(".kv-mark")].map((el) => [el.dataset.id ?? "", el])),
      areas: new Map([...layer.querySelectorAll<HTMLElement>(".kv-area")].map((el) => [el.dataset.id ?? "", el])),
      names: [...layer.querySelectorAll<HTMLElement>(".kv-rname")],
      spark: layer.querySelector<HTMLElement>(".kv-spark"),
      measures: new Map([...layer.querySelectorAll<HTMLElement>(".kv-measure-label")].map((el) => [el.dataset.for ?? "", el])),
      ribbon: [...root.querySelectorAll<HTMLElement>(".kv-stop")],
      flows,
      res: [...svg.querySelectorAll<SVGPathElement>(".kv-res-lit")],
    };
    if (measure()) {
      const { W, H, ins } = sizeRef.current;
      camRef.current = stateFor(targetRef.current, W, H, ins);
      redraw();
    }
    root.setAttribute("data-ready", "");
    const refit = () => {
      if (!measure()) return;
      const { W, H, ins } = sizeRef.current;
      const f = flightRef.current;
      if (f) f.b = stateFor(targetRef.current, W, H, ins);
      else if (!drag.current?.on) camRef.current = stateFor(targetRef.current, W, H, ins);
      redraw();
    };
    const ro = new ResizeObserver(refit);
    ro.observe(stageRef.current!);
    root.querySelectorAll(".kv-caption, .kv-top, .kv-ladder, .kv-transport").forEach((el) => ro.observe(el));
    const io = new IntersectionObserver(([e]) => {
      liveRef.current = !!e?.isIntersecting;
      if (liveRef.current) kick();
    });
    io.observe(root);
    let mounted = true;
    document.fonts?.ready.then(() => { if (mounted) refit(); }).catch(() => {});
    return () => {
      mounted = false;
      liveRef.current = false;
      vg?.replaceChildren();
      ro.disconnect();
      io.disconnect();
    };
  }, [artRef, camRef, elsRef, flightRef, fxRef, kick, layerRef, liveRef, measure, redraw, sizeRef, stageRef, targetRef, usesRef]);

  // The visit remembered: the river lit whole once it has been followed to the sea, and the view last chosen.
  const seaSeen = !!a.opened["kaveri-sea"];
  useEffect(() => {
    if (!seaSeen || reachRef.current >= B.total) return;
    reachRef.current = B.total;
    redraw();
  }, [reachRef, redraw, seaSeen]);
  useEffect(() => {
    if (!calm) return;
    redraw();
  }, [calm, redraw]);

  // What is chosen lights its reach of the river; the view decides which places are named.
  const selected = selectedOf(focus);
  const selKey = selected.join(" ");
  useEffect(() => {
    const ids = selKey ? selKey.split(" ") : [];
    selRef.current = ids;
    const g = glowOf(ids);
    const u = usesRef.current;
    if (u) {
      for (const p of PATHS) {
        const d = dashFor(localRanges(g, p), LINE[p].len);
        for (const l of ["hl", "hli"] as const) {
          const el = u[l][p];
          if (!el) continue;
          const wasOff = el.dataset.on !== "1";
          if (wasOff && d.on) {
            el.style.transition = "none";
            el.style.strokeDasharray = d.array;
            el.style.strokeDashoffset = d.offset;
            void el.getBoundingClientRect();
            el.style.transition = "";
          } else if (d.on) {
            el.style.strokeDasharray = d.array;
            el.style.strokeDashoffset = d.offset;
          }
          el.dataset.on = d.on ? "1" : "0";
        }
      }
    }
    artRef.current?.querySelectorAll<SVGPathElement>(".kv-res-hl").forEach((el) => el.toggleAttribute("data-on", g.res.includes(el.dataset.res as "krs" | "mettur")));
    redraw();
  }, [artRef, redraw, selKey, selRef, usesRef]);
  useEffect(() => {
    viewRef.current = view;
    redraw();
  }, [redraw, view, viewRef]);

  /* -------------------------------------------- moving along the river */
  const goStop = useCallback(
    (i: number, fromPlay = false) => {
      const k = clamp(i, 0, STOPS.length - 1);
      if (!fromPlay) setPlaying(false);
      touched();
      stopRef.current = k;
      setStop(k);
      setFocus({ kind: "stop", id: STOPS[k].id });
      fly(stopTarget(k));
      if (aRef.current.audio && fromPlay && (k === 0 || k === STOPS.length - 1)) chime("pour");
    },
    [fly, touched],
  );
  const goOverview = useCallback(
    (fromPlay = false) => {
      if (!fromPlay) setPlaying(false);
      stopRef.current = -1;
      setStop(-1);
      setFocus({ kind: "overview", id: "river" });
      fly(overviewTarget((camRef.current?.s ?? 0) > B.total / 2 || reachRef.current >= B.total - 1));
    },
    [camRef, fly, reachRef],
  );
  const goMark = useCallback(
    (id: string) => {
      setPlaying(false);
      touched();
      if (STOP_AT[id] !== undefined) return goStop(STOP_AT[id]);
      const s = B.marks[id].s;
      let k = 0;
      RIVER_STOPS.forEach((st) => {
        if (B.marks[st.id].s <= s + 1) k = st.i;
      });
      stopRef.current = k;
      setStop(k);
      setFocus({ kind: "mark", id });
      fly(markTarget(id));
    },
    [fly, goStop, touched],
  );
  const goLadder = useCallback(
    (i: number) => {
      const L = LADDER[i];
      if (L.id === "river") return goOverview();
      setPlaying(false);
      touched();
      stopRef.current = STOP_AT.srirangam;
      setStop(STOP_AT.srirangam);
      setFocus({ kind: "ladder", id: L.id });
      fly(targetOf(L.cam, B.marks[L.mark ?? "srirangam"].s, true));
    },
    [fly, goOverview, touched],
  );
  const chooseView = useCallback(
    (v: View) => {
      touched();
      setView(v);
      aRef.current.open("kaveri-culture", v === "culture");
    },
    [touched],
  );
  const goTheme = useCallback(
    (id: string) => {
      const t = THEMES.find((x) => x.id === id);
      if (!t) return;
      setPlaying(false);
      chooseView("culture");
      const ss = t.marks.map((m) => B.marks[m].s);
      setFocus({ kind: "theme", id });
      fly(targetOf(t.cam, (Math.min(...ss) + Math.max(...ss)) / 2, false));
    },
    [chooseView, fly],
  );
  const next = useCallback(() => (stopRef.current >= STOPS.length - 1 ? goOverview() : goStop(stopRef.current + 1)), [goOverview, goStop]);
  const prev = useCallback(() => (stopRef.current <= 0 ? goOverview() : goStop(stopRef.current - 1)), [goOverview, goStop]);
  const follow = useCallback(() => {
    touched();
    if (playing) return setPlaying(false);
    playFrom.current = arrived;
    setPlaying(true);
    if (stopRef.current < 0 || stopRef.current >= STOPS.length - 1) goStop(0, true);
  }, [arrived, goStop, playing, touched]);

  // Following: a pause at each place, then on down the river; at the sea, the whole river.
  useEffect(() => {
    if (!playing || flightRef.current) return;
    const t = window.setTimeout(
      () => {
        if (stopRef.current >= STOPS.length - 1) {
          goOverview(true);
          setPlaying(false);
        } else goStop(stopRef.current + 1, true);
      },
      playFrom.current === arrived ? 700 : DWELL,
    );
    return () => window.clearTimeout(t);
  }, [playing, arrived, goOverview, goStop, flightRef]);

  /* -------------------------------------------- drag or swipe along the river; the keyboard */
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !camRef.current || (e.target as Element).closest(".kv-caption")) return;
    suppressClick.current = false;
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), s0: camRef.current.s, from: camRef.current, on: false, xs: [[performance.now(), e.clientX]] };
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (!d.on) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      d.on = true;
      suppressClick.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setPlaying(false);
      touched();
      flightRef.current = null;
      e.currentTarget.setAttribute("data-dragging", "");
    }
    d.xs.push([performance.now(), e.clientX]);
    if (d.xs.length > 6) d.xs.shift();
    const { W, H, ins } = sizeRef.current;
    const s = clamp(d.s0 - (dx / d.from.z) * 1.15, 0, B.total);
    const sc = scrubState(s, W, H, ins);
    const k = clamp(Math.abs(dx) / 180, 0, 1);
    camRef.current = { s, ox: lerp(d.from.ox, sc.ox, k), oy: lerp(d.from.oy, sc.oy, k), z: Math.exp(lerp(Math.log(d.from.z), Math.log(sc.z), k)) };
    if (motionRef.current) reachRef.current = Math.max(reachRef.current, s);
    kick();
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.on || d.id !== e.pointerId) return;
    e.currentTarget.removeAttribute("data-dragging");
    const [t1, x1] = d.xs[d.xs.length - 1];
    const [t0, x0] = d.xs[0];
    const v = (x1 - x0) / Math.max(1, t1 - t0);
    const dx = e.clientX - d.x0;
    const s = camRef.current?.s ?? d.s0;
    // A quick flick moves one place along; a slow drag settles on the nearest place.
    if (Math.abs(v) > 0.45 && Math.abs(dx) < 220) return v < 0 ? next() : prev();
    let best = RIVER_STOPS[0];
    for (const st of RIVER_STOPS) if (Math.abs(B.marks[st.id].s - s) < Math.abs(B.marks[best.id].s - s)) best = st;
    goStop(best.i);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    if (k === "ArrowRight" || k === "ArrowDown") next();
    else if (k === "ArrowLeft" || k === "ArrowUp") prev();
    else if (k === "Home") goStop(0);
    else if (k === "End") goStop(STOPS.length - 1);
    else if (k === "Escape" && focus.kind !== "overview") goOverview();
    else return;
    e.preventDefault();
  };

  /* -------------------------------------------- the stage */
  const cap = captionFor(focus, view, atSea);
  const lad = ladderAt(focus);
  const stageNode = (
    <div className="kv" data-view={view} data-playing={playing || undefined} data-focus={focus.kind} data-sel={selKey || undefined}>
      <div className="kv-toolbar">
        <div className="kv-top">
          <div className="kv-views" role="radiogroup" aria-label="What the map shows: the river’s geography, or its temples and the Chola landscape">
            {(
              [
                ["geo", "Geography"],
                ["culture", "Temples & the Cholas"],
              ] as const
            ).map(([v, label]) => (
              <button key={v} type="button" role="radio" aria-checked={view === v} className="kv-view" onClick={() => chooseView(v)}>
                {label}
              </button>
            ))}
          </div>
          {view === "culture" && (
            <div className="kv-themes">
              {THEMES.map((t) => (
                <XpButton key={t.id} pressed={focus.kind === "theme" && focus.id === t.id} onClick={() => goTheme(t.id)} className="kv-theme">
                  {t.label}
                </XpButton>
              ))}
            </div>
          )}
        </div>

        <nav className="kv-ladder" aria-label="Closer, step by step: the Kaveri, the Trichy region, Srirangam, Woraiyur">
          <ol>
            {LADDER.map((l, i) => (
              <li key={l.id}>
                <button type="button" className="kv-rung" aria-current={lad === i ? "true" : undefined} onClick={() => goLadder(i)}>
                  {l.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div
        ref={stageRef}
        className="kv-map"
        tabIndex={0}
        role="group"
        aria-roledescription="map"
        aria-label="The Kaveri, from its source to the sea. Arrow keys follow the river; Home and End go to the source and the sea."
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        onClickCapture={(e) => {
          if (suppressClick.current) {
            e.stopPropagation();
            e.preventDefault();
            suppressClick.current = false;
          }
        }}
      >
        <svg ref={artRef} className="kv-art" viewBox={`${proj(75.1, 0)[0]} ${proj(0, 13.2)[1]} ${(5.2 * KX * S).toFixed(0)} ${(2.7 * S).toFixed(0)}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
          <Art />
        </svg>
        <svg ref={fxRef} className="kv-fx" viewBox={`${proj(75.1, 0)[0]} ${proj(0, 13.2)[1]} ${(5.2 * KX * S).toFixed(0)} ${(2.7 * S).toFixed(0)}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
          <g className="kv-flow">
            {PATHS.map((p) => (
              <path key={p} data-p={p} />
            ))}
          </g>
        </svg>
        <div className="kv-light" aria-hidden />
        <div ref={layerRef} className="kv-labels">
          {B.areas.map((ar) => (
            <span key={ar.id} className="kv-area" data-id={ar.id} data-kind={ar.kind} aria-hidden>
              {ar.text}
            </span>
          ))}
          {B.names.map((n, i) => (
            <span key={i} className="kv-rname" data-on-line={n.on} aria-hidden>
              {n.text}
            </span>
          ))}
          <span className="kv-measure-label" data-for="bangalore" aria-hidden>
            about 78 km to the river
          </span>
          <span className="kv-measure-label" data-for="thanjavur" aria-hidden>
            about 10 km
          </span>
          <span className="kv-spark" aria-hidden />
          {MARKS.map((m) => (
            <button
              key={m.id}
              type="button"
              className="kv-mark"
              data-id={m.id}
              data-kind={m.kind}
              tabIndex={-1}
              aria-pressed={selected.includes(m.id)}
              aria-label={`${m.name} — ${m.where}`}
              onClick={() => goMark(m.id)}
            >
              <i className="kv-dot" aria-hidden />
              <span className="kv-name" aria-hidden>
                {m.name}
              </span>
            </button>
          ))}
        </div>
        <div className="kv-caption" aria-live="polite" aria-atomic="true">
          <p className="kv-cap-kicker">{cap.kicker}</p>
          <p className="kv-cap-title">{cap.title}</p>
          <p className="kv-cap-text">{cap.text}</p>
          {cap.story && (
            <p className="kv-story">
              <span className="kv-story-k">In my story</span> {cap.story}
              {cap.href && (
                <>
                  {" "}
                  <a className="kv-story-link" href={cap.href}>
                    {cap.hrefLabel} <span aria-hidden>↑</span>
                  </a>
                </>
              )}
            </p>
          )}
          {cap.coord && <p className="kv-cap-coord">{cap.coord}</p>}
        </div>
      </div>

      <div className="kv-transport">
        <div className="kv-transport-btns">
          <XpButton onClick={prev} aria-label="Back up the river" className="kv-step-btn">
            <span aria-hidden>←</span>
          </XpButton>
          <XpButton primary onClick={follow} className="kv-follow" pressed={playing}>
            {playing ? "Pause" : stop >= STOPS.length - 1 || atSea ? "Follow it again" : "Follow the river"}
          </XpButton>
          <XpButton onClick={next} aria-label="On down the river" className="kv-step-btn">
            <span aria-hidden>→</span>
          </XpButton>
        </div>
        <div className="kv-ribbon">
          <ol className="kv-stops" aria-label="Places along the river, from the source to the sea">
            {STOPS.map((st, i) => (
              <li key={st.id} data-border={st.id === "hogenakkal" || undefined}>
                <button type="button" className="kv-stop" data-id={st.id} data-off={st.id === "bangalore" || undefined} aria-current={i === stop ? "step" : undefined} aria-label={st.short} title={st.short} onClick={() => goStop(i)}>
                  <i aria-hidden />
                </button>
              </li>
            ))}
          </ol>
          <p className="kv-states" aria-hidden>
            <span>Karnataka</span>
            <span>Tamil Nadu</span>
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <Xp
      id="kaveri"
      heading="h3"
      className="kv-xp"
      kicker="The Kaveri · from Karnataka to Tamil Nadu"
      title="The Kaveri, from the hills to the sea"
      lead="Also called the Cauvery. It rises at Talakaveri, in the hills of Kodagu, and runs about 800 km to the Bay of Bengal — past Srirangam and Woraiyur, and through the delta of Thanjavur and Kumbakonam. Follow it down, choose a place, or come close to Srirangam."
      prov="illustration"
      provText="Illustration · a map drawn from real data"
      tone="river"
      layout="wide"
      stage={stageNode}
      links={[
        { href: "#woraiyur-step", label: "Woraiyur, in my story" },
        { href: "#srirangam-step", label: "Srirangam, in my story" },
        { href: "#beginnings", label: "On to Bangalore" },
      ]}
    >
      <div className="kv-notes">
        <p className="kv-note">
          <strong>Bangalore is not on the Kaveri.</strong> The river’s nearest reach, near Mekedatu, is about 78 km south of the city — but much of Bangalore’s drinking water is pumped up from it.
        </p>
        <p className="kv-note">
          <strong>A river, not a route.</strong> The Kaveri joins these places on the map — the Karnataka where it rises and the Tamil Nadu of my family’s roots. It is geography, not a record of my family’s journeys.
        </p>
        <p className="kv-source">
          A map drawn from real data. The river’s course: World Data Bank II; the Krishna Raja Sagara and Mettur reservoirs: GSHHG; the coast: Natural Earth. The course is generalised and smoothed for drawing, so places sit within a few kilometres of it; the river’s width, the relief and the trees along the banks are drawn, not measured.
        </p>
      </div>
    </Xp>
  );
}
