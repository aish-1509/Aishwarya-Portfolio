/**
 * Mehendi geometry (Mehendi.tsx): a right hand, palm up, fingers up, in a 600 × 840 drawing — the palm, four
 * fingers and the thumb as smooth shapes, its creases, a silk sleeve at the wrist — and the design library
 * drawn on it in the same units: a mandala, finger caps and bands, a lotus, a paisley, a vine, dot-flowers
 * (after her own), a small single motif and a full hand. Everything is computed once, rounded to a tenth, so
 * the server and the browser draw the same thing.
 */

export type Pt = [number, number];
/** One stroke of a design: a line of paste, or (fill) a solid blob of it — a fingertip, a dot, a petal. */
export type Stroke = { d: string; fill?: boolean; w?: number };

const r1 = (v: number) => Math.round(v * 10) / 10;
const P = (p: Pt) => `${r1(p[0])} ${r1(p[1])}`;
const rad = (deg: number) => (deg * Math.PI) / 180;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const polar = (c: Pt, r: number, deg: number): Pt => [c[0] + Math.sin(rad(deg)) * r, c[1] - Math.cos(rad(deg)) * r];

/** A smooth path through points (Catmull-Rom, as cubic Béziers). */
export function smooth(pts: Pt[], closed = false, tension = 1) {
  const n = pts.length;
  if (n < 2) return "";
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${P(pts[0])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: Pt = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension];
    const c2: Pt = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension];
    d += ` C${P(c1)} ${P(c2)} ${P(p2)}`;
  }
  return closed ? `${d}Z` : d;
}

/** Points along the same Catmull-Rom curve, for placing dots along a line. */
function sampleCR(pts: Pt[], closed: boolean, per = 10): Pt[] {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const out: Pt[] = [];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

/** Evenly spaced points along a polyline. */
function spaced(pts: Pt[], step: number): Pt[] {
  const out: Pt[] = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let t = step - carry;
    while (t <= len) {
      out.push([a[0] + ((b[0] - a[0]) * t) / len, a[1] + ((b[1] - a[1]) * t) / len]);
      t += step;
    }
    carry = (carry + len) % step;
  }
  return out;
}

const circle = (c: Pt, r: number) => `M${r1(c[0] - r)} ${r1(c[1])} a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0 a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z`;
const dot = (c: Pt, r = 2.4): Stroke => ({ d: circle(c, r), fill: true });
const ring = (c: Pt, r: number, w?: number): Stroke => ({ d: circle(c, r), w });

/** A petal (or leaf) from `c`, pointing at `deg`, between radii r0 and r1, `wd` wide. */
function petalPath(c: Pt, deg: number, r0: number, r1v: number, wd: number, belly = 0.5) {
  const p0 = polar(c, r0, deg);
  const p1 = polar(c, r1v, deg);
  const m = polar(c, r0 + (r1v - r0) * belly, deg);
  const n: Pt = [Math.cos(rad(deg)), Math.sin(rad(deg))];
  const a = add(m, mul(n, wd));
  const b = add(m, mul(n, -wd));
  return `M${P(p0)} Q${P(a)} ${P(p1)} Q${P(b)} ${P(p0)}Z`;
}
const petal = (c: Pt, deg: number, r0: number, r1v: number, wd: number, fill = false, belly = 0.5): Stroke => ({ d: petalPath(c, deg, r0, r1v, wd, belly), fill });
const line = (a: Pt, b: Pt, w?: number): Stroke => ({ d: `M${P(a)} L${P(b)}`, w });
const curve = (pts: Pt[], w?: number): Stroke => ({ d: smooth(pts), w });

/* -------------------------------------------------------------- the hand */

export type Finger = { id: string; bx: number; by: number; a: number; L: number; w: number };
/**
 * A slender right hand, palm towards you: little to index across the top, the thumb out to the right. Each digit
 * is measured from its crease at the palm (bx, by) along its own direction (a, degrees from upright), with its
 * length and its width there — the proportions of a real hand (the middle finger longest, the index and ring
 * nearly equal, the little finger's tip near the ring finger's last crease; the palm a little longer than the
 * middle finger).
 */
export const FINGERS: Finger[] = [
  { id: "little", bx: 201, by: 429, a: -13, L: 182, w: 44 },
  { id: "ring", bx: 253.5, by: 388, a: -5, L: 236, w: 51 },
  { id: "middle", bx: 307, by: 378, a: 0.5, L: 254, w: 55 },
  { id: "index", bx: 360.5, by: 390, a: 7, L: 226, w: 53 },
];
export const THUMB: Finger = { id: "thumb", bx: 441, by: 583, a: 37, L: 176, w: 66 };
export const DIGITS = [...FINGERS, THUMB];

/** A digit's width at f (0 at its crease, 1 at the tip): tapering, a little fuller at each joint. */
const wAt = (F: Finger, f: number) => {
  const t = Math.max(0, Math.min(1, f));
  const joints = F.id === "thumb" ? [0.5] : [0.44, 0.71];
  const swell = joints.reduce((s, j) => s + 0.03 * Math.exp(-(((t - j) / 0.07) ** 2)), 0);
  // fullest just above the web, where the fingers meet
  const root = 0.05 * Math.exp(-(((t - 0.04) / 0.1) ** 2));
  return F.w * (1 - 0.2 * t + swell + root);
};
/** A point on a digit: f along it, u across it (−½ its left edge … ½ its right edge). */
export function fp(F: Finger, f: number, u: number): Pt {
  const d: Pt = [Math.sin(rad(F.a)), -Math.cos(rad(F.a))];
  const n: Pt = [Math.cos(rad(F.a)), Math.sin(rad(F.a))];
  return add(add([F.bx, F.by], mul(d, f * F.L)), mul(n, u * wAt(F, f)));
}
/** Round the tip of a digit: from its left edge over the end to its right edge (a little longer than a semicircle). */
function tipArc(F: Finger): Pt[] {
  const r = wAt(F, 1) / 2;
  const fT = 1 - (r * 1.05) / F.L;
  const c = fp(F, fT, 0);
  const ax: Pt = [Math.cos(rad(F.a)), Math.sin(rad(F.a))];
  const ay: Pt = [-Math.sin(rad(F.a)), Math.cos(rad(F.a))];
  const out: Pt[] = [];
  for (let k = 1; k < 8; k++) {
    const t = Math.PI + (Math.PI * k) / 8;
    out.push(add(c, add(mul(ax, Math.cos(t) * r), mul(ay, Math.sin(t) * r * 1.1))));
  }
  return out;
}
const tipF = (F: Finger) => 1 - (wAt(F, 1) / 2) * 1.05 / F.L;
/** One side of a digit, from its base up to where the tip begins (or back down). */
const side = (F: Finger, u: number, from: number, up = true) => {
  const fs = [from, 0.2, 0.34, 0.44, 0.56, 0.71, 0.82, tipF(F)].filter((f) => f >= from);
  const pts = fs.map((f) => fp(F, f, u));
  return up ? pts : pts.reverse();
};
const mid = (a: Pt, b: Pt, dy = 0): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy];

const [LITTLE, RING, MIDDLE, INDEX] = FINGERS;
/** The webs between the fingers: just below the fingers' creases, as they are on the palm side. */
const WEB = [mid(fp(LITTLE, 0.1, 0.5), fp(RING, 0.1, -0.5), 12), mid(fp(RING, 0.06, 0.5), fp(MIDDLE, 0.06, -0.5), 11), mid(fp(MIDDLE, 0.06, 0.5), fp(INDEX, 0.06, -0.5), 11)];

/** The whole hand as one outline: up the little finger's side of the palm, over each finger, round the thumb, down to the wrist. */
const OUTLINE: Pt[] = [
  [213, 846],
  [214, 786],
  [210, 734],
  [198, 684],
  [184, 624],
  [175, 560],
  [174, 498],
  [180, 458],
  ...side(LITTLE, -0.5, 0.12),
  ...tipArc(LITTLE),
  ...side(LITTLE, 0.5, 0.16, false),
  WEB[0],
  ...side(RING, -0.5, 0.14),
  ...tipArc(RING),
  ...side(RING, 0.5, 0.12, false),
  WEB[1],
  ...side(MIDDLE, -0.5, 0.12),
  ...tipArc(MIDDLE),
  ...side(MIDDLE, 0.5, 0.12, false),
  WEB[2],
  ...side(INDEX, -0.5, 0.12),
  ...tipArc(INDEX),
  ...side(INDEX, 0.5, 0.08, false),
  [396, 424],
  [401, 460],
  [409, 496],
  [420, 520],
  // the thumb: its upper edge out from the first web, over the tip, back along its lower edge to the mound
  ...side(THUMB, -0.5, 0.24),
  ...tipArc(THUMB),
  ...side(THUMB, 0.5, 0.2, false),
  fp(THUMB, 0.02, 0.56),
  [466, 640],
  [458, 680],
  [440, 708],
  [422, 732],
  [415, 780],
  [417, 846],
];
export const OUTLINE_D = smooth(OUTLINE, true, 0.92);
export const HAND_PARTS = [OUTLINE_D];

/** The light on the fleshy parts: the fingertips' pads, the pads between the creases, the mounts below the fingers, the thumb's mound and the heel of the hand. */
export const PADS = [
  ...DIGITS.map((F) => {
    const [x, y] = fp(F, F.id === "thumb" ? 0.8 : 0.86, 0);
    return { cx: Math.round(x), cy: Math.round(y), rx: Math.round(F.w * 0.32), ry: Math.round(F.w * 0.46), a: F.a, o: 0.7 };
  }),
  ...FINGERS.flatMap((F) =>
    [0.22, 0.58].map((f) => {
      const [x, y] = fp(F, f, 0);
      return { cx: Math.round(x), cy: Math.round(y), rx: Math.round(F.w * 0.3), ry: Math.round(F.L * 0.1), a: F.a, o: 0.42 };
    }),
  ),
  ...FINGERS.map((F) => {
    const [x, y] = fp(F, -0.14, 0);
    return { cx: Math.round(x), cy: Math.round(y), rx: Math.round(F.w * 0.5), ry: 20, a: F.a, o: 0.45 };
  }),
  { cx: 430, cy: 630, rx: 46, ry: 66, a: -24, o: 0.7 },
  { cx: 222, cy: 616, rx: 36, ry: 82, a: 4, o: 0.45 },
];

/** The palm's lines, the wrist's creases, and each digit's creases — faint, as they are. */
export const CREASES: string[] = [
  smooth([[180, 474], [224, 470], [282, 454], [334, 432], [350, 420]]),
  smooth([[404, 488], [356, 503], [290, 526], [212, 548]]),
  smooth([[403, 490], [380, 540], [370, 604], [384, 690]]),
  smooth([[226, 716], [290, 724], [352, 723], [412, 714]]),
  smooth([[230, 738], [292, 746], [350, 745], [410, 737]]),
  ...DIGITS.flatMap((F) => (F.id === "thumb" ? [0.08, 0.5] : [0.02, 0.44, 0.71]).map((f) => smooth([fp(F, f + 0.012, -0.42), fp(F, f, -0.12), fp(F, f, 0.12), fp(F, f + 0.014, 0.42)]))),
];

/** The sleeve at the wrist: deep silk, a gold border. */
export const SLEEVE = "M168 812 C240 796 380 796 462 810 L470 846 L160 846Z";
export const SLEEVE_EDGE = "M168 812 C240 796 380 796 462 810";

/* ------------------------------------------------------------ the designs */

const PALM_C: Pt = [302, 568];

function mandala(c: Pt = PALM_C, s = 1): Stroke[] {
  const out: Stroke[] = [dot(c, 4.6 * s), ring(c, 11 * s)];
  for (let i = 0; i < 8; i++) out.push(petal(c, i * 45, 14 * s, 31 * s, 7 * s));
  out.push(ring(c, 35 * s));
  for (let i = 0; i < 12; i++) {
    out.push(petal(c, i * 30 + 15, 38 * s, 61 * s, 10.5 * s, false, 0.45));
    out.push(line(polar(c, 42 * s, i * 30 + 15), polar(c, 54 * s, i * 30 + 15), 1.7));
  }
  for (let i = 0; i < 24; i++) out.push(dot(polar(c, 67 * s, i * 15), 2.1 * s));
  for (let i = 0; i < 16; i++) {
    const a0 = i * 22.5;
    out.push({ d: `M${P(polar(c, 73 * s, a0))} Q${P(polar(c, 90 * s, a0 + 11.25))} ${P(polar(c, 73 * s, a0 + 22.5))}` });
    out.push(dot(polar(c, 93 * s, a0 + 11.25), 2.5 * s));
  }
  return out;
}

/** Solid fingertips, with a fine edge and dots below — as on her own hands. */
function tips(): Stroke[] {
  const out: Stroke[] = [];
  for (const F of DIGITS) {
    const f0 = F.id === "thumb" ? 0.74 : 0.79;
    const tipR = wAt(F, 1) / 2;
    const fT = 1 - tipR / F.L;
    const left: Pt[] = [fp(F, f0, -0.5), fp(F, (f0 + fT) / 2, -0.5), fp(F, fT, -0.5)];
    const right: Pt[] = [fp(F, fT, 0.5), fp(F, (f0 + fT) / 2, 0.5), fp(F, f0, 0.5)];
    const c = fp(F, fT, 0);
    const ax: Pt = [Math.cos(rad(F.a)), Math.sin(rad(F.a))];
    const ay: Pt = [-Math.sin(rad(F.a)), Math.cos(rad(F.a))];
    const tip: Pt[] = [];
    for (let k = 1; k < 8; k++) {
      const t = Math.PI + (Math.PI * k) / 8;
      tip.push(add(c, add(mul(ax, Math.cos(t) * tipR * 1.04), mul(ay, Math.sin(t) * tipR * 1.12))));
    }
    // a gently curved lower edge
    const lower: Pt[] = [fp(F, f0, 0.5), fp(F, f0 - 0.025, 0.2), fp(F, f0 - 0.03, -0.2), fp(F, f0, -0.5)];
    out.push({ d: `${smooth([...left, ...tip, ...right], false)} L${P(lower[1])} L${P(lower[2])} L${P(lower[3])}Z`, fill: true });
    out.push(curve([fp(F, f0 - 0.06, -0.42), fp(F, f0 - 0.08, 0), fp(F, f0 - 0.06, 0.42)], 1.7));
    for (const u of [-0.24, 0, 0.24]) out.push(dot(fp(F, f0 - 0.12, u), 1.9));
  }
  return out;
}

/** Bands across the fingers at their creases, dots between, a small leafy sprig in the middle segment. */
function bands(): Stroke[] {
  const out: Stroke[] = [];
  for (const F of FINGERS) {
    for (const f of [0.38, 0.46]) out.push(curve([fp(F, f + 0.01, -0.48), fp(F, f, 0), fp(F, f + 0.01, 0.48)]));
    for (const u of [-0.26, 0, 0.26]) out.push(dot(fp(F, 0.42, u), 2));
    // a zigzag band
    const z: Pt[] = [];
    for (let k = 0; k <= 6; k++) z.push(fp(F, k % 2 ? 0.665 : 0.695, -0.46 + (0.92 * k) / 6));
    out.push({ d: `M${z.map(P).join(" L")}`, w: 1.8 });
    // the sprig
    out.push(curve([fp(F, 0.5, 0), fp(F, 0.56, 0.04), fp(F, 0.62, 0)], 1.8));
    const mid = fp(F, 0.56, 0.02);
    out.push(petal(mid, F.a - 50, 1, 11, 3.6, true));
    out.push(petal(mid, F.a + 50, 1, 11, 3.6, true));
    out.push(dot(fp(F, 0.635, 0), 2.1));
  }
  const T = THUMB;
  for (const f of [0.38, 0.45]) out.push(curve([fp(T, f + 0.01, -0.48), fp(T, f, 0), fp(T, f + 0.01, 0.48)]));
  for (const u of [-0.26, 0, 0.26]) out.push(dot(fp(T, 0.415, u), 2.1));
  return out;
}

/** A cuff across the wrist: two lines, scallops hung from the upper one with a dot in each, a row of points below. */
function cuff(): Stroke[] {
  const out: Stroke[] = [];
  const L = 206;
  const R = 420;
  const y0 = 716;
  const y1 = 758;
  const sag = 6;
  out.push(curve([[L, y0], [(L + R) / 2, y0 + sag], [R, y0]]));
  out.push(curve([[L, y1], [(L + R) / 2, y1 + sag], [R, y1]]));
  const n = 9;
  for (let i = 0; i < n; i++) {
    const x0 = L + ((R - L) * i) / n;
    const x1 = L + ((R - L) * (i + 1)) / n;
    const yy = (x: number) => y0 + sag * (1 - ((2 * (x - L)) / (R - L) - 1) ** 2);
    out.push({ d: `M${P([x0, yy(x0)])} Q${P([(x0 + x1) / 2, yy((x0 + x1) / 2) + 26])} ${P([x1, yy(x1)])}` });
    out.push(dot([(x0 + x1) / 2, yy((x0 + x1) / 2) + 11], 2.6));
    const yb = y1 + sag * (1 - ((2 * ((x0 + x1) / 2 - L)) / (R - L) - 1) ** 2);
    out.push({ d: `M${P([x0 + 3, yb])} L${P([(x0 + x1) / 2, yb + 12])} L${P([x1 - 3, yb])}`, w: 1.8 });
    out.push(dot([(x0 + x1) / 2, yb + 19], 1.8));
  }
  return out;
}

/** A lotus on the palm: back petals, three front petals with their inner lines, leaves to each side. */
function lotus(): Stroke[] {
  const c: Pt = [302, 628];
  const out: Stroke[] = [];
  for (const a of [-64, -34, 34, 64]) {
    out.push(petal(c, a, 18, 92, 20, false, 0.55));
    out.push(petal(c, a, 30, 76, 9, false, 0.55));
  }
  for (const a of [-20, 0, 20]) {
    out.push(petal(c, a, 8, a === 0 ? 112 : 100, 27, false, 0.52));
    out.push(petal(c, a, 22, a === 0 ? 92 : 82, 14, false, 0.52));
    out.push(line(polar(c, 30, a), polar(c, a === 0 ? 80 : 70, a), 1.6));
    out.push(dot(polar(c, a === 0 ? 122 : 110, a), 2.6));
  }
  for (const a of [-64, -34, 34, 64]) out.push(dot(polar(c, 101, a), 2.2));
  out.push(curve([[226, 650], [266, 676], [302, 682], [338, 676], [378, 650]]));
  out.push(curve([[240, 664], [302, 700], [364, 664]], 1.8));
  // leaves
  for (const s of [-1, 1]) {
    const base: Pt = [302 + s * 48, 672];
    const tip: Pt = [302 + s * 128, 618];
    out.push({ d: `M${P(base)} Q${P([302 + s * 74, 610])} ${P(tip)} Q${P([302 + s * 106, 680])} ${P(base)}Z` });
    out.push(curve([base, [302 + s * 86, 652], tip], 1.6));
    for (let k = 1; k <= 3; k++) {
      const m: Pt = [base[0] + ((tip[0] - base[0]) * k) / 4.2, base[1] + ((tip[1] - base[1]) * k) / 4.2 - 2];
      out.push(line(m, [m[0] + s * 4, m[1] - 13], 1.4));
      out.push(line(m, [m[0] + s * 9, m[1] + 9], 1.4));
    }
  }
  // a curl of stem below
  out.push(curve([[302, 700], [296, 722], [306, 736], [318, 728], [312, 716]], 1.8));
  for (const p of [[250, 560], [354, 560], [302, 492], [226, 610], [378, 610]] as Pt[]) out.push(dot(p, 2.2));
  return out;
}

/** A paisley — the mango — across the palm, outlined three times, a flower in its bulb, hatching up its curl. */
function paisley(): Stroke[] {
  const ctrl: Pt[] = [
    [268, 690],
    [222, 664],
    [206, 610],
    [222, 556],
    [262, 518],
    [304, 484],
    [338, 446],
    [362, 418],
    [378, 438],
    [370, 476],
    [356, 520],
    [352, 574],
    [338, 640],
    [306, 684],
  ];
  const cen: Pt = [282, 616];
  const scale = (k: number) => ctrl.map((p) => [cen[0] + (p[0] - cen[0]) * k, cen[1] + (p[1] - cen[1]) * k] as Pt);
  const out: Stroke[] = [{ d: smooth(ctrl, true) }, { d: smooth(scale(0.8), true), w: 2 }, { d: smooth(scale(0.6), true), w: 1.8 }];
  // dots outside, along the outline
  const dense = sampleCR(ctrl, true, 14);
  const pts = spaced(dense, 15);
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const tx = q[0] - p[0];
    const ty = q[1] - p[1];
    const len = Math.hypot(tx, ty) || 1;
    out.push(dot([p[0] + (ty / len) * 9, p[1] - (tx / len) * 9], 2));
  });
  // the flower in the bulb
  const fc: Pt = [276, 624];
  out.push(dot(fc, 4));
  for (let i = 0; i < 8; i++) out.push(petal(fc, i * 45, 8, 24, 6));
  out.push(ring(fc, 28, 1.6));
  // hatching up the curl, between outer and middle lines
  const inner = sampleCR(scale(0.8), true, 14);
  for (let k = 0; k < 9; k++) {
    const t = 0.36 + k * 0.03;
    const a = dense[Math.floor(t * dense.length)];
    const b = inner[Math.floor(t * inner.length)];
    out.push(line(a, b, 1.4));
  }
  // a curl at the tip
  out.push(curve([[372, 428], [392, 412], [400, 390], [388, 378], [378, 390]], 1.8));
  return out;
}

/** A vine from the wrist across the palm and up the index finger: alternate leaves, curls, small flowers. */
function vine(): Stroke[] {
  const F = FINGERS[3];
  const stem: Pt[] = [
    [334, 790],
    [306, 730],
    [330, 664],
    [292, 600],
    [314, 532],
    [350, 470],
    fp(F, 0.02, 0),
    fp(F, 0.3, 0.02),
    fp(F, 0.62, 0),
    fp(F, 0.78, 0),
  ];
  const out: Stroke[] = [{ d: smooth(stem), w: 2.6 }];
  const dense = sampleCR(stem, false, 16);
  const along = spaced(dense, 34);
  along.slice(1, -1).forEach((p, i) => {
    const j = dense.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3);
    const q = dense[Math.min(dense.length - 1, j + 3)];
    const ang = (Math.atan2(q[0] - p[0], -(q[1] - p[1])) * 180) / Math.PI;
    const side = i % 2 ? 1 : -1;
    const onFinger = p[1] < 400;
    const len = onFinger ? 15 : 28;
    out.push(petal(p, ang + side * 52, 1, len, onFinger ? 4.6 : 8.5, i % 3 === 0));
    if (!onFinger) out.push(line(p, polar(p, len * 0.75, ang + side * 52), 1.3));
    if (i % 3 === 1 && !onFinger) out.push(curve([p, polar(p, 12, ang - side * 70), polar(p, 18, ang - side * 40), polar(p, 13, ang - side * 10)], 1.6));
  });
  for (const c of [[262, 680], [352, 610], [258, 540]] as Pt[]) {
    out.push(dot(c, 2.8));
    for (let i = 0; i < 5; i++) out.push(petal(c, i * 72, 4, 13, 4.6));
  }
  return out;
}

/** Dot-flowers, as on her own palm: solid little flowers scattered over the palm and up each finger. */
function flowerFill(c: Pt, r: number, n = 8, turn = 0): Stroke[] {
  const out: Stroke[] = [dot(c, r * 0.28)];
  for (let i = 0; i < n; i++) out.push(petal(c, turn + (i * 360) / n, r * 0.3, r, r * 0.3, true, 0.62));
  return out;
}
function dotFlowers(): Stroke[] {
  const out: Stroke[] = [...flowerFill(PALM_C, 44, 8, 22.5)];
  for (const [x, y, r, t] of [
    [234, 494, 25, 10],
    [372, 494, 24, 0],
    [236, 640, 26, 15],
    [366, 646, 24, 5],
    [303, 458, 18, 22],
    [206, 570, 17, 0],
    [404, 582, 18, 12],
    [302, 680, 18, 0],
  ] as [number, number, number, number][])
    out.push(...flowerFill([x, y], r, 8, t));
  for (const F of FINGERS) {
    out.push(...flowerFill(fp(F, 0.22, 0), F.w * 0.33, 8, F.a));
    out.push(...flowerFill(fp(F, 0.555, 0), F.w * 0.28, 8, F.a + 22));
  }
  out.push(...flowerFill(fp(THUMB, 0.34, 0), 19, 8, 10));
  return [...out, ...tips().filter((s) => s.fill && s.d.length > 60)];
}

/** One small motif: a flower at the palm's centre, a line of dots up the middle finger. */
function minimal(): Stroke[] {
  const c: Pt = [302, 576];
  const out: Stroke[] = [dot(c, 4)];
  for (let i = 0; i < 8; i++) out.push(petal(c, i * 45, 7, 26, 7));
  out.push(ring(c, 31, 1.5));
  const F = FINGERS[2];
  for (let k = 0; k < 9; k++) out.push(dot(fp(F, 0.02 + k * 0.095, 0), 2.1 + (k % 2) * 0.5));
  for (const [x, y] of [[302, 626], [292, 640], [312, 640]] as Pt[]) out.push(dot([x, y], 2.3));
  return out;
}

export type PatternId = "mandala" | "tips" | "floral" | "paisley" | "vine" | "dots" | "minimal" | "full";
export const PATTERNS: { id: PatternId; label: string; strokes: Stroke[] }[] = [
  { id: "floral", label: "Fine floral", strokes: lotus() },
  { id: "paisley", label: "Paisley", strokes: paisley() },
  { id: "vine", label: "Vine", strokes: vine() },
  { id: "tips", label: "Finger caps", strokes: [...tips(), ...bands()] },
  { id: "mandala", label: "Mandala", strokes: mandala(PALM_C, 1.18) },
  { id: "dots", label: "Dot flowers", strokes: dotFlowers() },
  { id: "minimal", label: "Small motif", strokes: minimal() },
  { id: "full", label: "Full hand", strokes: [...mandala(PALM_C, 1.16), ...tips(), ...bands(), ...cuff()] },
];
