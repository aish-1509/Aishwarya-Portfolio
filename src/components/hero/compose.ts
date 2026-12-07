/**
 * Where the name's points go.
 *
 * The lockup is measured from the real HTML name — its font, size and
 * tracking, both baselines, the full stop — and any identity is laid into the
 * same two slots: line one on the name's first baseline; line two with its
 * cap line on the portrait's top edge (right-aligned on phones, as "Anand"
 * is), at the largest size that fits both. Each is drawn offscreen glyph by
 * glyph — so the letter-spacing matches in every browser — and sampled into
 * points.
 */

import type { Identity } from "@/components/hero/identities";
import type { Target } from "@/components/hero/name-model";

export type Box = { x0: number; y0: number; x1: number; y1: number };
type Dot = { x: number; y: number; r: number };

export type Lockup = {
  family: string;
  weight: string;
  /** The name's size (px), its letter-spacing and cap height (em). */
  n: number;
  track: number;
  cap: number;
  l1: { x: number; base: number };
  l2: { x: number; capTop: number; align: "left" | "right" };
  /** The column's right edge — how far a longer role may run. */
  right: number;
  plate: Box | null;
  /** Between the lines: reading order puts everything below this after everything above. */
  split: number;
};

type Line = { text: string; x: number; base: number; size: number };
export type Placed = { lines: Line[]; dot: Dot; boxes: Box[]; size: number };

let scratch: CanvasRenderingContext2D | null = null;
const measurer = () => (scratch ??= document.createElement("canvas").getContext("2d"));
const font = (L: Pick<Lockup, "weight" | "family">, s: number) => `${L.weight} ${s}px ${L.family}`;

/** Each glyph's x (kerning included, tracking added) and the run's width (without the trailing space). */
function glyphs(g: CanvasRenderingContext2D, text: string, size: number, track: number) {
  const xs: number[] = [];
  for (let i = 0; i < text.length; i++) xs.push(g.measureText(text.slice(0, i + 1)).width - g.measureText(text[i]).width + i * track * size);
  return { xs, width: g.measureText(text).width + (text.length - 1) * track * size };
}

export function measureLockup(root: HTMLElement): Lockup | null {
  const h1 = root.querySelector<HTMLElement>(".op-name");
  const w1 = root.querySelector<HTMLElement>(".op-l1 .op-w");
  const w2 = root.querySelector<HTMLElement>(".op-l2 .op-w");
  const main = root.querySelector<HTMLElement>(".op-main");
  const g = measurer();
  if (!h1 || !w1 || !w2 || !main || !g) return null;
  const o = root.getBoundingClientRect();
  const cs = getComputedStyle(h1);
  const n = parseFloat(cs.fontSize);
  const ls = parseFloat(cs.letterSpacing);
  const spec = { weight: cs.fontWeight, family: cs.fontFamily };
  g.font = font(spec, 200);
  const cap = g.measureText("H").actualBoundingBoxAscent / 200;
  // A zero-size probe on the line's baseline gives it exactly, in any browser. It sits in the line,
  // not the word: the word may still be mid-arrival (lifted and clipped), the line never moves.
  const baseline = (w: HTMLElement) => {
    const p = document.createElement("span");
    p.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    w.parentElement!.appendChild(p);
    const y = p.getBoundingClientRect().bottom - o.top;
    p.remove();
    return y;
  };
  const r1 = w1.getBoundingClientRect();
  const r2 = w2.getBoundingClientRect();
  const b1 = baseline(w1);
  const b2 = baseline(w2);
  const p = root.querySelector(".op-plate")?.getBoundingClientRect();
  const rel = (r: DOMRect): Box => ({ x0: r.left - o.left, y0: r.top - o.top, x1: r.right - o.left, y1: r.bottom - o.top });
  const capTop = b2 - cap * n;
  return {
    ...spec,
    n,
    track: Number.isFinite(ls) ? ls / n : 0,
    cap,
    l1: { x: r1.left - o.left, base: b1 },
    l2: { x: r2.left - o.left, capTop, align: getComputedStyle(w2.parentElement!).textAlign === "right" ? "right" : "left" },
    right: h1.getBoundingClientRect().right - o.left,
    plate: p ? rel(p) : null,
    split: (b1 + capTop) / 2,
  };
}

/** Lay an identity into the lockup's two slots. */
export function layoutIdentity(it: Identity, L: Lockup): Placed {
  const g = measurer()!;
  const dotEm = L.track + 0.04 + 0.13; // trailing tracking, the stop's margin, the stop
  const dotAt = (end: number, base: number, s: number): Dot => ({ x: end + (L.track + 0.04 + 0.065) * s, y: base - 0.065 * s, r: 0.065 * s });
  let lines: Line[];
  let dot: Dot;
  let size: number;
  if (it.id === "name") {
    // Her name sits exactly where the HTML name is.
    const [a, b] = it.lines[0];
    size = L.n;
    g.font = font(L, size);
    const base2 = L.l2.capTop + L.cap * size;
    lines = [
      { text: a, x: L.l1.x, base: L.l1.base, size },
      { text: b, x: L.l2.x, base: base2, size },
    ];
    // The stop as the HTML sets it: after the trailing tracking and its 0.04em margin, sitting on the baseline.
    dot = dotAt(L.l2.x + glyphs(g, b, size, L.track).width, base2, size);
  } else {
    const avail1 = L.right - L.l1.x;
    // On a desktop the plate rises into line two's band (19 Nov): a right-set line two stops short of it.
    const beside = !!L.plate && L.plate.x0 < L.right && L.plate.y0 < L.l2.capTop + L.cap * L.n && L.plate.y1 > L.l2.capTop;
    const from2 = L.l2.align === "right" ? (beside ? L.plate!.x1 + L.n * 0.12 : L.l1.x) : L.l2.x;
    const avail2 = L.right - from2;
    g.font = font(L, 100);
    const fits = it.lines.map(([a, b]) => {
      const wa = glyphs(g, a, 100, L.track).width / 100;
      const wb = glyphs(g, b, 100, L.track).width / 100 + dotEm;
      return { a, b, s: Math.min(L.n, avail1 / wa, avail2 / wb) * 0.985 };
    });
    // The fuller wording, unless it would have to be much smaller than a shorter one.
    const best = Math.max(...fits.map((f) => f.s));
    const pick = fits.find((f) => f.s >= best * 0.8)!;
    size = pick.s;
    g.font = font(L, size);
    const wb = glyphs(g, pick.b, size, L.track).width;
    const base2 = L.l2.capTop + L.cap * size;
    const x2 = L.l2.align === "right" ? L.right - wb - dotEm * size : L.l2.x;
    lines = [
      { text: pick.a, x: L.l1.x, base: L.l1.base, size },
      { text: pick.b, x: x2, base: base2, size },
    ];
    dot = dotAt(x2 + wb, base2, size);
  }
  const boxes = lines.map((l) => {
    g.font = font(L, l.size);
    const m = g.measureText(l.text);
    return { x0: l.x - 2, y0: l.base - m.actualBoundingBoxAscent, x1: l.x + glyphs(g, l.text, l.size, L.track).width + 2, y1: l.base + m.actualBoundingBoxDescent };
  });
  boxes.push({ x0: dot.x - dot.r, y0: dot.y - dot.r, x1: dot.x + dot.r, y1: dot.y + dot.r });
  return { lines, dot, boxes, size };
}

/** Draw a placed identity offscreen and sample ~count points from its ink (the stop takes the palette's last colour). */
export function samplePoints(p: Placed, L: Lockup, count: number): Target[] {
  const x0 = Math.floor(Math.min(...p.boxes.map((b) => b.x0)) - 3);
  const y0 = Math.floor(Math.min(...p.boxes.map((b) => b.y0)) - 3);
  const W = Math.ceil(Math.max(...p.boxes.map((b) => b.x1)) + 3 - x0);
  const H = Math.ceil(Math.max(...p.boxes.map((b) => b.y1)) + 3 - y0);
  const off = document.createElement("canvas");
  off.width = Math.max(1, W);
  off.height = Math.max(1, H);
  const g = off.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  g.fillStyle = "#fff";
  for (const l of p.lines) {
    g.font = font(L, l.size);
    const { xs } = glyphs(g, l.text, l.size, L.track);
    for (let i = 0; i < l.text.length; i++) g.fillText(l.text[i], l.x - x0 + xs[i], l.base - y0);
  }
  g.beginPath();
  g.arc(p.dot.x - x0, p.dot.y - y0, p.dot.r, 0, Math.PI * 2);
  g.fill();
  const { data } = g.getImageData(0, 0, off.width, off.height);
  let ink = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) ink++;
  const step = Math.max(1.15, Math.sqrt(ink / Math.max(1, count)));
  const pts: Target[] = [];
  const r2 = (p.dot.r + 1) * (p.dot.r + 1);
  for (let y = step / 2; y < off.height; y += step)
    for (let x = step / 2; x < off.width; x += step) {
      const jx = x + (Math.random() - 0.5) * step * 0.5;
      const jy = y + (Math.random() - 0.5) * step * 0.5;
      const ix = Math.min(off.width - 1, Math.max(0, Math.round(jx)));
      const iy = Math.min(off.height - 1, Math.max(0, Math.round(jy)));
      if (data[(iy * off.width + ix) * 4 + 3] <= 128) continue;
      const X = jx + x0;
      const Y = jy + y0;
      const stop = (X - p.dot.x) ** 2 + (Y - p.dot.y) ** 2 <= r2;
      pts.push({ x: X, y: Y, t: stop ? 1 : Math.min(0.96, (X - x0) / W) });
    }
  return pts;
}

/** Reading order: the first line left to right, then the second. */
export const readingKey = (L: Lockup) => (x: number, y: number) => x + (y > L.split ? 1e5 : 0);

/** Leaving: six lines of light along the foot of the opening — where the lattice folds, and the river begins (field.ts). */
export function lanePoints(W: number, H: number, count: number): Target[] {
  const per = Math.ceil(count / 6);
  const pts: Target[] = [];
  for (let k = 0; k < 6; k++)
    for (let i = 0; i < per; i++) {
      const u = (i + Math.random() * 0.8) / per;
      pts.push({ x: W * (0.04 + u * 0.92), y: H - 30 - k * 7 + (Math.random() - 0.5) * 0.8, t: u });
    }
  return pts;
}
