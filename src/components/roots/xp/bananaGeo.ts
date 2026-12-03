/**
 * The banana plant's drawing (BananaPlant.tsx): one botanical plate, from the soil cut away beneath to the tips
 * of the leaves. Everything is computed here once, deterministically and rounded to a tenth (the server and the
 * browser must draw the same thing), in a 1200 × 960 box with the ground at y = 720.
 */

/** A small seeded generator, so every speck of soil and root is the same on the server and in the browser. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const VB = { w: 1200, h: 960 } as const;
export const GROUND = 720;

const r1 = (v: number) => Math.round(v * 10) / 10;
type V = [number, number];
const pt = (p: V) => `${r1(p[0])} ${r1(p[1])}`;
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const quad = (p0: V, c: V, p1: V, t: number): V => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
};
const quadD = (p0: V, c: V, p1: V, t: number): V => [2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1])];
const poly = (ps: V[]) => `M${ps.map(pt).join("L")}Z`;
const line = (ps: V[]) => `M${ps.map(pt).join("L")}`;

/* ------------------------------------------------------------------ leaves */

export type LeafSpec = {
  id: string;
  base: V;
  /** Direction of the leaf, degrees (0 = right, -90 = up). */
  ang: number;
  len: number;
  /** Half-width of the blade at its widest. */
  w: number;
  /** How far the midrib arches up (gravity pulls the tip down). */
  lift: number;
  /** Foreshortening of each half (1 = seen full face). */
  fa: number;
  fb: number;
  /** Where the wind has torn each half, along its veins (0 = blade's base, 1 = tip). */
  tears: [number[], number[]];
  /** 0 young and backlit, 1 in its prime, 2 old and drying at the edges. */
  age: 0 | 1 | 2;
  back?: boolean;
};

export type LeafGeo = {
  id: string;
  age: 0 | 1 | 2;
  back: boolean;
  midrib: string;
  halves: { strips: string[]; veins: string; grad: { x1: number; y1: number; x2: number; y2: number } }[];
  base: V;
  mid: V;
};

const PET = 0.17; // the petiole's share of the leaf
const SL = 0.045; // how far a vein runs on toward the tip on its way to the margin

function leafGeo(s: LeafSpec): LeafGeo {
  const a = (s.ang * Math.PI) / 180;
  const tip: V = [s.base[0] + Math.cos(a) * s.len, s.base[1] + Math.sin(a) * s.len];
  const c: V = [s.base[0] + Math.cos(a) * s.len * 0.42, s.base[1] + Math.sin(a) * s.len * 0.42 - s.lift];
  const at = (u: number) => {
    const t = PET + Math.min(1, Math.max(0, u)) * (1 - PET);
    const m = quad(s.base, c, tip, t);
    const d = quadD(s.base, c, tip, t);
    const L = Math.hypot(d[0], d[1]) || 1;
    return { m, n: [-d[1] / L, d[0] / L] as V };
  };
  const prof = (u: number) => {
    if (u <= 0) return 0;
    if (u >= 1) return 0;
    const rise = Math.min(1, Math.sqrt(u / 0.06));
    const end = u > 0.78 ? Math.sqrt(Math.max(0, 1 - ((u - 0.78) / 0.22) ** 2)) : 1;
    return s.w * rise * end * (1 - 0.08 * u);
  };
  const edge = (u: number, side: 0 | 1): V => {
    const uu = Math.min(1, Math.max(0, u));
    const { m, n } = at(uu);
    const w = prof(uu) * (side ? s.fb : s.fa) * (side ? -1 : 1);
    return [m[0] + n[0] * w, m[1] + n[1] * w];
  };
  // A point on the vein that leaves the midrib at u, q of the way out to the margin; a tear opens the vein toward the margin.
  const Q0 = 0.32;
  const vein = (u: number, q: number, side: 0 | 1, shift = 0): V => {
    const uu = u + (q > Q0 ? (shift * (q - Q0)) / (1 - Q0) : 0);
    return lerp(at(uu).m, edge(uu + SL, side), q);
  };
  const halves = ([0, 1] as const).map((side) => {
    const tears = s.tears[side];
    const cuts = [0, ...tears, 1];
    const gap = s.age === 2 ? 0.02 : 0.013;
    const strips: string[] = [];
    for (let k = 0; k < cuts.length - 1; k++) {
      const u0 = cuts[k];
      const u1 = cuts[k + 1];
      const g0 = k > 0 ? gap : 0;
      const g1 = k < cuts.length - 2 ? gap : 0;
      const ps: V[] = [];
      const N = Math.max(3, Math.round((u1 - u0) * 30));
      for (let i = 0; i <= N; i++) ps.push(at(u0 + ((u1 - u0) * i) / N).m);
      for (let q = 0.1; q <= 1.001; q += 0.15) ps.push(vein(u1, Math.min(1, q), side, -g1));
      for (let i = N; i >= 0; i--) {
        const u = u0 + g0 + ((u1 - g1 - (u0 + g0)) * i) / N;
        ps.push(edge(u + SL, side));
      }
      for (let q = 1; q >= 0.1; q -= 0.15) ps.push(vein(u0, Math.max(0, q), side, g0));
      strips.push(poly(ps));
    }
    let veins = "";
    const K = Math.round(s.len / 13);
    for (let k = 1; k < K; k++) {
      const u = k / K;
      if (tears.some((t) => Math.abs(t - u) < 0.018)) continue;
      veins += `M${pt(at(u).m)}L${pt(edge(u + SL, side))}`;
    }
    const m = at(0.5).m;
    const e = edge(0.5 + SL, side);
    return { strips, veins, grad: { x1: r1(m[0]), y1: r1(m[1]), x2: r1(e[0]), y2: r1(e[1]) } };
  });
  // The midrib: a tapering band from the petiole's base to the tip.
  const L: V[] = [];
  const R: V[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const m = quad(s.base, c, tip, t);
    const d = quadD(s.base, c, tip, t);
    const Ln = Math.hypot(d[0], d[1]) || 1;
    const n: V = [-d[1] / Ln, d[0] / Ln];
    const hw = (t < PET ? 4.6 - t * 6 : 3.6 * (1 - t) + 0.5) * (s.len / 420);
    L.push([m[0] + n[0] * hw, m[1] + n[1] * hw]);
    R.push([m[0] - n[0] * hw, m[1] - n[1] * hw]);
  }
  return { id: s.id, age: s.age, back: !!s.back, midrib: poly([...L, ...R.reverse()]), halves, base: s.base, mid: at(0.55).m };
}

const CROWN: V = [580, 262];

const LEAF_SPECS: LeafSpec[] = [
  { id: "back-l", base: [574, 268], ang: -128, len: 400, w: 70, lift: 70, fa: 0.75, fb: 0.55, tears: [[0.42, 0.66], [0.5]], age: 1, back: true },
  { id: "back-r", base: [588, 266], ang: -52, len: 380, w: 66, lift: 60, fa: 0.6, fb: 0.8, tears: [[0.36], [0.48, 0.7]], age: 0, back: true },
  { id: "high-r", base: [590, 270], ang: -14, len: 420, w: 74, lift: 120, fa: 0.85, fb: 0.5, tears: [[0.3, 0.52, 0.74], [0.44, 0.64]], age: 1 },
  { id: "left", base: [570, 272], ang: -172, len: 440, w: 78, lift: 130, fa: 0.55, fb: 0.9, tears: [[0.4, 0.62], [0.26, 0.46, 0.6, 0.78]], age: 1 },
  { id: "old", base: [566, 290], ang: 128, len: 330, w: 58, lift: -60, fa: 0.7, fb: 0.6, tears: [[0.22, 0.4, 0.55, 0.7, 0.84], [0.3, 0.5, 0.66, 0.8]], age: 2 },
];
export const LEAVES = LEAF_SPECS.map(leafGeo);

/** The young leaf, still a tight scroll: when the leaf is chosen it opens, as each new leaf does. */
export const SCROLL = (() => {
  const L: V[] = [];
  const R: V[] = [];
  const b: V = [583, 264];
  const tip: V = [596, 66];
  const c: V = [584, 160];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const m = quad(b, c, tip, t);
    const hw = 9 * (1 - t) + 1.4;
    L.push([m[0] - hw, m[1]]);
    R.push([m[0] + hw, m[1]]);
  }
  const rings = Array.from({ length: 9 }, (_, i) => {
    const t = 0.08 + i * 0.1;
    const m = quad(b, c, tip, t);
    const hw = 9 * (1 - t) + 1.4;
    return `M${pt([m[0] - hw, m[1] + 4])}Q${pt([m[0], m[1] - 3])} ${pt([m[0] + hw, m[1] - 6])}`;
  }).join("");
  return { body: poly([...L, ...R.reverse()]), rings };
})();
/** The same young leaf, opened: drawn pointing along +x from (0, 0), placed at the crown. */
export const OPENED = leafGeo({ id: "opened", base: [0, 0], ang: 0, len: 230, w: 46, lift: 0, fa: 1, fb: 1, tears: [[], []], age: 0 });

/* --------------------------------------------------------------- pseudostem */

export const STEM = (() => {
  const left: V[] = [];
  const right: V[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20; // 0 at the ground, 1 at the crown
    const y = GROUND + 22 - t * (GROUND + 22 - CROWN[1]);
    const sway = Math.sin(t * Math.PI) * 6;
    const hw = 42 - 22 * t ** 0.8;
    const cx = 572 + t * 8 + sway;
    left.push([cx - hw, y]);
    right.push([cx + hw * 0.96, y]);
  }
  const body = poly([...left, ...right.reverse()]);
  // Sheaths: each wraps the stem from one side and ends where its leaf's petiole leaves it.
  const sheaths = [
    { from: 0.05, to: 0.98, side: -1, w: 0.62, tone: 0 },
    { from: 0.0, to: 0.9, side: 1, w: 0.58, tone: 1 },
    { from: 0.0, to: 0.72, side: -1, w: 0.46, tone: 2 },
    { from: 0.0, to: 0.55, side: 1, w: 0.4, tone: 3 },
  ].map((s) => {
    const ps: V[] = [];
    const N = 16;
    for (let i = 0; i <= N; i++) {
      const t = s.from + ((s.to - s.from) * i) / N;
      const y = GROUND + 22 - t * (GROUND + 22 - CROWN[1]);
      const sway = Math.sin(t * Math.PI) * 6;
      const hw = 42 - 22 * t ** 0.8;
      const cx = 572 + t * 8 + sway;
      const taper = i === N ? 0.15 : 1 - (i / N) ** 3 * 0.6;
      ps.push([cx + s.side * hw * 1.0, y]);
      if (i === N) ps.push([cx + s.side * hw * (1 - s.w * taper), y - 4]);
    }
    for (let i = N; i >= 0; i--) {
      const t = s.from + ((s.to - s.from) * i) / N;
      const y = GROUND + 22 - t * (GROUND + 22 - CROWN[1]);
      const sway = Math.sin(t * Math.PI) * 6;
      const hw = 42 - 22 * t ** 0.8;
      const cx = 572 + t * 8 + sway;
      const taper = 1 - (i / N) ** 3 * 0.6;
      ps.push([cx + s.side * hw * (1 - s.w * taper), y]);
    }
    return { d: poly(ps), tone: s.tone };
  });
  const rb = seeded(29);
  const blotches = Array.from({ length: 16 }, () => ({ x: r1(548 + rb() * 50), y: r1(360 + rb() * 340), rx: r1(2 + rb() * 6), ry: r1(4 + rb() * 12), o: r1(0.2 + rb() * 0.35) }));
  // The outer sheaths at the foot, dried brown and splitting away.
  const dry = [
    poly([[530, 742], [534, 640], [540, 600], [546, 640], [549, 742]]),
    poly([[600, 742], [606, 676], [612, 628], [617, 674], [618, 742]]),
    poly([[536, 650], [524, 676], [516, 712], [528, 704], [540, 668]]),
  ];
  return { body, sheaths, blotches, dry };
})();

/** Where the stem is cut across, to show its rings and core. */
export const CUT = { at: [578, 520] as V };

/* ------------------------------------------------------- peduncle and bunch */

export const PEDUNCLE = "M584 262 C612 196 712 182 772 250 C806 290 818 330 820 368 L823 470";
export const RACHIS_TOP = 368;

type Finger = { d: string; ridge: string; tip: V };
function finger(base: V, ang: number, len: number, th: number): Finger {
  const a = (ang * Math.PI) / 180;
  const straight: V = [base[0] + Math.cos(a) * len, base[1] + Math.sin(a) * len];
  // Bananas turn up toward the light: the tip bends toward vertical.
  const tip: V = [straight[0] * 0.78 + base[0] * 0.22 + (straight[0] - base[0]) * 0.18, Math.min(straight[1], base[1] - len * 0.78)];
  const c: V = [base[0] + Math.cos(a) * len * 0.55, base[1] + Math.sin(a) * len * 0.55];
  const L: V[] = [];
  const R: V[] = [];
  const mid: V[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const m = quad(base, c, tip, t);
    const d = quadD(base, c, tip, t);
    const Ln = Math.hypot(d[0], d[1]) || 1;
    const n: V = [-d[1] / Ln, d[0] / Ln];
    const hw = t < 0.14 ? th * 0.22 : th * 0.5 * (0.62 + 0.38 * Math.sin(Math.PI * Math.min(1, (t - 0.1) / 0.9))) * (t > 0.9 ? 0.7 : 1);
    L.push([m[0] + n[0] * hw, m[1] + n[1] * hw]);
    R.push([m[0] - n[0] * hw, m[1] - n[1] * hw]);
    mid.push([m[0] + n[0] * hw * 0.35, m[1] + n[1] * hw * 0.35]);
  }
  return { d: poly([...L, ...R.reverse()]), ridge: line(mid.slice(2, 10)), tip };
}

export const HANDS = [352, 378, 404, 429, 453].map((y, h) => {
  const s = 1 - h * 0.075;
  const x = 820 + (y - RACHIS_TOP) * 0.03;
  const angs = [-166, -146, -126, -108, -72, -54, -34, -14];
  const order = [0, 7, 1, 6, 2, 5, 3, 4]; // the outer fingers first, the ones facing us last
  return {
    y,
    fingers: order.map((k) => finger([x + (k < 4 ? -4 : 4) * s, y + 2], angs[k], (k === 3 || k === 4 ? 40 : 50) * s, 12.5 * s)),
  };
});

/* -------------------------------------------------------------- the bud */

export const BUD = (() => {
  const top: V = [823, 476];
  const body = "M823 476 C842 482 856 506 857 532 C858 560 844 586 826 600 C810 588 794 562 794 532 C794 504 806 482 823 476Z";
  const bracts = [
    { id: 1, d: "M823 520 C846 524 857 548 852 570 C846 588 834 598 826 600 C824 580 820 548 823 520Z", pivot: [826, 522] as V, dir: -1 },
    { id: 2, d: "M823 512 C804 516 794 538 796 560 C800 580 814 594 826 600 C826 576 826 540 823 512Z", pivot: [820, 514] as V, dir: 1 },
    { id: 3, d: "M823 498 C843 502 856 520 856 538 C845 540 834 538 824 534 C812 538 801 540 794 536 C796 516 806 502 823 498Z", pivot: [824, 500] as V, dir: -1 },
  ];
  // Under each bract, a row of the small male flowers it sheltered.
  const rb = seeded(41);
  const florets = bracts.map((b, k) =>
    Array.from({ length: 7 }, (_, i) => {
      const x = (k === 1 ? 800 : k === 0 ? 818 : 802) + i * (k === 2 ? 7.4 : 5.2);
      const y = (k === 2 ? 530 : 552) + Math.abs(i - 3) * 2.2;
      return { x: r1(x), y: r1(y), h: r1(14 + rb() * 5), a: r1((i - 3) * 6 + (rb() - 0.5) * 6) };
    }),
  );
  return { top, body, bracts, florets };
})();

/* ---------------------------------------------------------- underground */

export const CORM = { cx: 576, cy: 796, rx: 94, ry: 56 };

export const ROOTS = (() => {
  const rb = seeded(53);
  const out: { d: string; w: number }[] = [];
  for (let i = 0; i < 22; i++) {
    const a = Math.PI * (0.02 + 0.96 * (i / 21)) + (rb() - 0.5) * 0.12; // from right round to left, below the corm
    const sx = CORM.cx + Math.cos(a) * CORM.rx * 0.86;
    const sy = CORM.cy + Math.sin(a) * CORM.ry * 0.7 + 6;
    const len = 150 + rb() * 170;
    const ex = sx + Math.cos(a) * len * 1.25;
    const ey = Math.min(948, sy + Math.sin(a) * len * 0.5 + 30 + rb() * 50);
    const c1: V = [sx + Math.cos(a) * len * 0.4, sy + 20 + rb() * 30];
    const c2: V = [ex - Math.cos(a) * len * 0.3, ey - 20 - rb() * 20];
    out.push({ d: `M${pt([sx, sy])}C${pt(c1)} ${pt(c2)} ${pt([ex, ey])}`, w: r1(1.4 + rb() * 1.4) });
    // A rootlet or two off it.
    const k = 1 + Math.floor(rb() * 2);
    for (let j = 0; j < k; j++) {
      const t = 0.35 + rb() * 0.45;
      const bx = sx + (ex - sx) * t;
      const by = sy + (ey - sy) * t + 8;
      const bl = 26 + rb() * 40;
      out.push({ d: `M${pt([bx, by])}q${r1(bl * 0.3 * (rb() > 0.5 ? 1 : -1))} ${r1(bl * 0.5)} ${r1(bl * (rb() > 0.5 ? 0.6 : -0.6))} ${r1(bl * 0.9)}`, w: 0.9 });
    }
  }
  return out;
})();

export const SOIL = (() => {
  const rb = seeded(61);
  const specks = Array.from({ length: 150 }, () => ({ x: r1(rb() * 1200), y: r1(GROUND + 8 + rb() * 232), r: r1(0.6 + rb() * 1.8), c: ["#3d2617", "#8a5a36", "#a26a3e", "#5e3a22", "#c9a77a"][Math.floor(rb() * 5)] }));
  const stones = Array.from({ length: 16 }, () => ({ x: r1(rb() * 1200), y: r1(GROUND + 40 + rb() * 190), rx: r1(4 + rb() * 9), ry: r1(3 + rb() * 5), c: ["#8d7c68", "#a39079", "#6f604f"][Math.floor(rb() * 3)] }));
  const grass = Array.from({ length: 90 }, () => {
    const x = rb() * 1200;
    const h = 6 + rb() * 16;
    const lean = (rb() - 0.5) * 10;
    return `M${r1(x)} ${GROUND + 2}q${r1(lean * 0.4)} ${r1(-h * 0.6)} ${r1(lean)} ${r1(-h)}`;
  }).join("");
  const surface = (() => {
    const ps: V[] = [];
    for (let x = 0; x <= 1200; x += 40) ps.push([x, GROUND + Math.sin(x * 0.013) * 2.4 + (rb() - 0.5) * 2]);
    return ps;
  })();
  return { specks, stones, grass, surface: line(surface), face: `${line(surface)}L1200 960L0 960Z` };
})();

/* The sword sucker beside its mother, and a peeper only just through the soil. */
export const SUCKER = (() => {
  const base: V = [412, GROUND + 18];
  const stem = poly([[402, base[1]], [405, 652], [414, 640], [421, 652], [424, base[1]]]);
  const leaves = [
    { ang: -100, len: 120, w: 11, lift: 14 },
    { ang: -76, len: 112, w: 10, lift: 18 },
    { ang: -122, len: 92, w: 9, lift: 10 },
    { ang: -58, len: 80, w: 8, lift: 6 },
  ].map((l, i) =>
    leafGeo({ id: `sword-${i}`, base: [413, 648], ang: l.ang, len: l.len, w: l.w, lift: l.lift, fa: 1, fb: 0.8, tears: [[], []], age: 0 }),
  );
  const link = "M512 806 C470 806 430 790 416 742";
  return { base, stem, leaves, link };
})();
export const PEEPER = { d: "M716 740 C712 726 714 712 720 700 C726 712 728 726 724 740Z", link: "M640 812 C676 812 708 790 718 744" };

/* ----------------------------------------------- at the foot of the plant */

/** A cut hand of ripe bananas on a square of leaf, and one banana peeled beside it. */
export const HARVEST = (() => {
  const leaf = "M884 712 C930 690 1010 684 1090 692 C1104 704 1110 716 1100 726 C1030 734 950 734 892 728 C880 724 878 718 884 712Z";
  const fingers = [0, 1, 2, 3, 4].map((i) => {
    const bx = 912 + i * 3;
    const by = 714 - i * 4.2;
    const tx = 1012 + i * 2;
    const ty = 700 - i * 6;
    return {
      d: `M${bx} ${by} C${bx + 30} ${by + 14} ${tx - 30} ${ty + 16} ${tx} ${ty} C${tx + 4} ${ty - 2} ${tx + 6} ${ty - 8} ${tx + 2} ${ty - 10} C${tx - 28} ${ty + 2} ${bx + 26} ${by - 4} ${bx - 2} ${by - 12}Z`,
      tip: [tx + 3, ty - 5] as V,
    };
  });
  const peeled = {
    fruit: "M1046 708 C1046 690 1050 668 1058 652 C1064 650 1070 652 1072 656 C1070 674 1068 694 1066 708Z",
    strips: ["M1046 708 C1030 712 1020 718 1014 726 C1030 728 1044 722 1052 712Z", "M1066 708 C1080 714 1090 720 1094 728 C1078 730 1066 724 1060 712Z", "M1056 710 C1054 718 1052 726 1050 734 C1058 734 1064 728 1062 712Z"],
  };
  return { leaf, fingers, peeled };
})();

/** A skein of dried banana fibre, and a strip of sheath beside it, at the plant's foot. */
export const FIBRE = (() => {
  const loops = Array.from({ length: 9 }, (_, i) => {
    const rx = 58 - i * 1.6;
    const ry = 14 - i * 0.4;
    const cx = 232 + i * 1.4;
    const cy = 708 - i * 1.2;
    return `M${r1(cx - rx)} ${r1(cy)}a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(rx * 2)} 0a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(-rx * 2)} 0`;
  }).join("");
  const sheath = "M318 726 C322 690 330 650 342 616 C348 614 354 616 356 620 C346 654 338 692 334 726Z";
  const strands = Array.from({ length: 7 }, (_, i) => `M${320 + i * 2.2} 726C${324 + i * 2.4} 690 ${332 + i * 2.2} 652 ${343 + i * 1.9} 618`).join("");
  return { loops, sheath, strands };
})();

/* ------------------------------------------------------------- the plate */

/** Each part: where its marker sits, the box the view closes in on, and its name on the anatomy plate. */
export const PARTS = {
  leaf: { pin: [300, 246] as V, focus: [40, 30, 640, 520], label: "Leaf blade", labelAt: [150, 150] as V },
  flower: { pin: [826, 540] as V, focus: [700, 450, 250, 190], label: "Male bud and bracts", labelAt: [930, 590] as V },
  stem: { pin: [578, 470] as V, focus: [330, 300, 520, 440], label: "Pseudostem — leaf sheaths", labelAt: [660, 600] as V },
  raw: { pin: [842, 396] as V, focus: [690, 290, 300, 230], label: "Hands of fruit", labelAt: [960, 360] as V },
  ripe: { pin: [970, 700] as V, focus: [860, 610, 300, 160], label: "A ripe hand, harvested", labelAt: [1040, 662] as V },
  peel: { pin: [1060, 680] as V, focus: [900, 600, 300, 170], label: "Peel", labelAt: [1110, 640] as V },
  fibre: { pin: [236, 700] as V, focus: [120, 590, 330, 170], label: "Fibre from the sheaths", labelAt: [150, 660] as V },
  corm: { pin: [576, 800] as V, focus: [260, 420, 680, 540], label: "Corm (the true stem)", labelAt: [760, 790] as V },
  roots: { pin: [366, 880] as V, focus: [140, 700, 880, 260], label: "Roots", labelAt: [250, 920] as V },
} as const;
export type PartId = keyof typeof PARTS;

/** Labels only the anatomy plate shows: [x, y, text, anchor x, anchor y]. */
export const EXTRA_LABELS: [number, number, string, number, number][] = [
  [470, 92, "Young leaf, still rolled", 592, 120],
  [640, 196, "Peduncle — the flower stalk", 700, 204],
  [258, 330, "Midrib", 330, 286],
  [262, 560, "Sword sucker", 410, 620],
  [770, 728, "Peeper", 720, 712],
];

export const STEM_CUT = { cx: 420, cy: 452, r: 92, from: [560, 520] as V };
export const STEM_RINGS = (() => {
  const rb = seeded(71);
  const rings = Array.from({ length: 9 }, (_, i) => ({ r: r1(92 - i * 8.6), tone: i % 2 }));
  const pores = Array.from({ length: 70 }, () => {
    const a = rb() * Math.PI * 2;
    const rr = 26 + rb() * 60;
    return { x: r1(Math.cos(a) * rr), y: r1(Math.sin(a) * rr), r: r1(0.8 + rb() * 1.3) };
  });
  return { rings, pores };
})();
