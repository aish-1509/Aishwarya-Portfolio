"use client";

import {
  COOKED as C,
  RAW,
  TAU,
  bayLeaf,
  bean,
  cardamom,
  carrot,
  carrotCube,
  chilli,
  cinnamon,
  clove,
  corianderLeaf,
  floret,
  fold,
  ginger,
  grain,
  grainShadow,
  grainSprite,
  mintLeaf,
  noise,
  onion,
  pea,
  place,
  potato,
  rgba,
  rnd,
  shadow,
  starAnise,
  windowLight,
  type Paint,
  type Tone,
} from "@/components/roots/xp/paint";

/**
 * The biryani's painted things, each in its own box of stage units (the box is where the SVG puts the image):
 * the raw basmati in its bowl and under the washing water, the five heaps of vegetables, the fried onions, what
 * goes into the handi (the whole spices, ginger and chillies, the vegetables, the masala), the layers seen in
 * cutaway, the top of the rice when the lid comes off, and the plate.
 */

type Ctx = CanvasRenderingContext2D;
type Box = { x: number; y: number; w: number; h: number };
type G = { x: number; y: number; a: number; l: number; w: number; fy: number; t: Tone; tip?: Tone; bend: number; sh: boolean; al: number };

/** Draw a list of grains in order, each (if `sh`) casting its shadow on what is already there. */
function* grains(g: Ctx, k: number, list: readonly G[], raw = false, off: [number, number] = [0.7, 1.05], shA = 0.42) {
  const ss = grainShadow(raw);
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    if (q.sh) {
      g.globalAlpha = shA * q.al;
      grain(g, k, ss, q.x + off[0] * (q.w / 3), q.y + off[1] * (q.w / 3), q.a, q.l, q.w, q.fy, raw);
    }
    g.globalAlpha = q.al;
    grain(g, k, grainSprite(q.t, q.bend, raw, q.tip), q.x, q.y, q.a, q.l, q.w, q.fy, raw);
    if (i % 150 === 149) yield;
  }
  g.globalAlpha = 1;
}

const bendOf = (u: number) => (u < 0.3 ? -1 : u < 0.6 ? 1 : 0);

/** A cooked grain's colour, from how much saffron reached it. */
function cookedTone(sat: number, u: number): { t: Tone; tip?: Tone } {
  if (sat > 0.72) return u < 0.46 ? { t: C.deep } : u < 0.8 ? { t: C.saffron } : u < 0.92 ? { t: C.yellow } : { t: C.white, tip: C.deep };
  if (sat > 0.46) return u < 0.3 ? { t: C.saffron } : u < 0.56 ? { t: C.yellow } : u < 0.76 ? { t: C.white, tip: C.saffron } : u < 0.88 ? { t: C.pale } : { t: C.white };
  if (sat > 0.22) return u < 0.22 ? { t: C.pale } : u < 0.34 ? { t: C.yellow } : u < 0.5 ? { t: C.white, tip: C.yellow } : u < 0.78 ? { t: C.white } : { t: C.ivory };
  return u < 0.035 ? { t: C.saffron } : u < 0.075 ? { t: C.yellow } : u < 0.12 ? { t: C.pale } : u < 0.64 ? { t: C.white } : { t: C.ivory };
}
const rawTone = (u: number) => (u < 0.4 ? RAW.a : u < 0.75 ? RAW.c : RAW.b);

/** A clipping ellipse, in the painting's own units. */
function clipEllipse(g: Ctx, k: number, cx: number, cy: number, rx: number, ry: number) {
  g.setTransform(k, 0, 0, k, 0, 0);
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  g.clip();
}

/** The dark between the grains: the base a field of rice is laid over. */
function base(g: Ctx, k: number, cx: number, cy: number, rx: number, ry: number, inner: string, outer: string) {
  g.setTransform(k * rx, 0, 0, k * ry, cx * k, cy * k);
  const rg = g.createRadialGradient(-0.2, -0.25, 0, 0, 0, 1.05);
  rg.addColorStop(0, inner);
  rg.addColorStop(1, outer);
  g.fillStyle = rg;
  g.beginPath();
  g.arc(0, 0, 1.02, 0, TAU);
  g.fill();
}

/** A vignette inside an ellipse: the vessel's wall shading the rice beside it. */
function wallShade(g: Ctx, k: number, cx: number, cy: number, rx: number, ry: number, a = 0.5) {
  g.setTransform(k * rx, 0, 0, k * ry, cx * k, cy * k);
  const rg = g.createRadialGradient(0.12, 0.2, 0.5, 0, 0, 1);
  rg.addColorStop(0, "rgba(40,20,6,0)");
  rg.addColorStop(0.82, `rgba(40,20,6,${a * 0.35})`);
  rg.addColorStop(1, `rgba(30,14,4,${a})`);
  g.fillStyle = rg;
  g.beginPath();
  g.arc(0, 0, 1.01, 0, TAU);
  g.fill();
}

/* ===================================================================== the spread: raw rice in its bowl */

export const SPREAD_RICE: Box = { x: 48, y: 60, w: 160, h: 160 };
export const P_SPREAD_RICE: Paint = {
  key: "by-spread-rice",
  w: SPREAD_RICE.w,
  h: SPREAD_RICE.h,
  *draw(g, k) {
    const c = 80;
    clipEllipse(g, k, c, c, 80, 80);
    base(g, k, c, c, 80, 80, "#c9b994", "#8f7c5a");
    const r = rnd(911);
    const list: G[] = [];
    const n = 3300;
    for (let i = 0; i < n; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * 80;
      const u = r();
      list.push({ x: c + Math.cos(t) * rr, y: c + Math.sin(t) * rr, a: fold(r() * TAU), l: 8.4 + r() * 1.8, w: 1.6 + r() * 0.2, fy: 1, t: rawTone(u), bend: bendOf(r()), sh: i > n * 0.4, al: i > n * 0.4 ? 1 : 0.9 });
    }
    yield* grains(g, k, list, true, [0.5, 0.8], 0.4);
    wallShade(g, k, c, c, 80, 80, 0.55);
    windowLight(g, SPREAD_RICE.w, SPREAD_RICE.h, k, 0.4);
  },
};

/* ===================================================================== washing: three rings of grains, under water */

/** The rice in the washing bowl, in plane (top-down) units; the SVG lays it flat and turns each ring. */
export const WASH_R = [84, 148, 206] as const;
function washRing(i: 0 | 1 | 2): Paint {
  const R = WASH_R[i];
  const r0 = i ? WASH_R[i - 1] : 0;
  const size = R * 2 + 16;
  return {
    key: `by-wash-${i}`,
    w: size,
    h: size,
    hi: 0.75,
    *draw(g, k) {
      const c = size / 2;
      const r = rnd(921 + i);
      if (i === 0) base(g, k, c, c, R + 6, R + 6, "#d8cdae", "#c4b792");
      const list: G[] = [];
      const area = Math.PI * (R * R - r0 * r0);
      const n = Math.round((area * 1.3) / (14 * 2.5 * 0.75));
      for (let j = 0; j < n; j++) {
        const t = r() * TAU;
        const rr = Math.sqrt(r0 * r0 + r() * (R * R - r0 * r0));
        const u = r();
        // The grains drift with the water: lying mostly along the swirl.
        const a = fold(t + Math.PI / 2 + (r() - 0.5) * 1.6);
        list.push({ x: c + Math.cos(t) * rr, y: c + Math.sin(t) * rr, a, l: 12.5 + r() * 2.6, w: 2.4 + r() * 0.3, fy: 1, t: rawTone(u), bend: bendOf(r()), sh: j > n * 0.35, al: j > n * 0.35 ? 1 : 0.88 });
      }
      yield* grains(g, k, list, true, [0.5, 0.8], 0.36);
    },
  };
}
export const P_WASH = [washRing(0), washRing(1), washRing(2)] as const;

/* ===================================================================== the vegetables, in heaps on the board */

export type VegId = "carrot" | "beans" | "peas" | "potato" | "cauli";
/** Each heap's box, in the close view of the board. */
export const HEAPS: Record<VegId, Box> = {
  carrot: { x: 56, y: 72, w: 190, h: 150 },
  beans: { x: 236, y: 64, w: 190, h: 150 },
  peas: { x: 410, y: 82, w: 160, h: 140 },
  potato: { x: 100, y: 246, w: 180, h: 150 },
  cauli: { x: 322, y: 240, w: 210, h: 160 },
};
function heap(id: VegId, seed: number): Paint {
  const b = HEAPS[id];
  return {
    key: `by-heap-${id}`,
    w: b.w,
    h: b.h,
    *draw(g, k) {
      const r = rnd(seed);
      const cx = b.w / 2;
      const cy = b.h / 2;
      type Piece = { x: number; y: number; a: number; z: number; s: number; v: number };
      const count = { carrot: 15, beans: 17, peas: 46, potato: 13, cauli: 7 }[id];
      const spread = { carrot: [62, 40], beans: [62, 42], peas: [54, 44], potato: [58, 44], cauli: [70, 50] }[id];
      const ps: Piece[] = [];
      for (let i = 0; i < count; i++) {
        const t = r() * TAU;
        const rr = Math.sqrt(r());
        ps.push({ x: cx + Math.cos(t) * rr * spread[0], y: cy + Math.sin(t) * rr * spread[1], a: r() * TAU, z: 1 - rr + r() * 0.3, s: r(), v: r() });
      }
      ps.sort((p, q) => p.z - q.z);
      for (const p of ps) {
        const lift = 1 + p.z * 0.08;
        if (id === "carrot") {
          const a = (p.a % 1.2) - 0.6;
          shadow(g, k, p.x + 4, p.y + 5, 34, 9, 0.38);
          place(g, k, p.x, p.y, a, lift);
          carrot(g, 56 + p.s * 14, 11 + p.v * 2, false, Math.round(p.s * 99));
        } else if (id === "beans") {
          const a = 0.6 + (p.a % 1) - 0.5;
          shadow(g, k, p.x + 4, p.y + 5, 28, 8, 0.36);
          place(g, k, p.x, p.y, a, lift);
          bean(g, 44 + p.s * 10, 9 + p.v * 1.5);
        } else if (id === "peas") {
          shadow(g, k, p.x + 2.4, p.y + 3, 7.5, 6, 0.42);
          place(g, k, p.x, p.y, 0, lift);
          pea(g, 6.4 + p.s * 1.2);
        } else if (id === "potato") {
          shadow(g, k, p.x + 4, p.y + 6, 15, 12, 0.4);
          place(g, k, p.x, p.y, (p.a % 0.9) - 0.45, lift);
          potato(g, 22 + p.s * 4);
        } else {
          shadow(g, k, p.x + 5, p.y + 7, 26, 20, 0.4);
          place(g, k, p.x, p.y, (p.a % 1.4) - 0.7, lift * (0.9 + p.s * 0.2));
          floret(g, 46, Math.round(p.v * 1000));
        }
        yield;
      }
      windowLight(g, b.w, b.h, k, 0.25);
    },
  };
}
export const P_HEAPS: Record<VegId, Paint> = {
  carrot: heap("carrot", 931),
  beans: heap("beans", 933),
  peas: heap("peas", 935),
  potato: heap("potato", 937),
  cauli: heap("cauli", 939),
};

/* ===================================================================== fried onions, on a small plate */

export const ONION_PLATE: Box = { x: 326, y: 326, w: 92, h: 92 };
export const P_ONIONS: Paint = {
  key: "by-onions",
  w: ONION_PLATE.w,
  h: ONION_PLATE.h,
  *draw(g, k) {
    const r = rnd(941);
    const c = ONION_PLATE.w / 2;
    for (let i = 0; i < 300; i++) {
      const t = r() * TAU;
      const rr = Math.pow(r(), 0.7) * 38;
      onion(g, k, c + Math.cos(t) * rr, c + Math.sin(t) * rr, r() * TAU, 2.4 + r() * 2.6, 1.2 + r() * 2.4, 0.9 + r() * 0.6, r() * (1 - rr / 50));
      if (i % 60 === 59) yield;
    }
    windowLight(g, ONION_PLATE.w, ONION_PLATE.h, k, 0.3);
  },
};

/* ===================================================================== into the handi (the cook) */

/** The surface inside the handi, in the cook's view: centre, radii; FY is how much it is foreshortened. */
export const COOK = { cx: 320, cy: 212, rx: 172, ry: 64 };
const COOK_FY = COOK.ry / COOK.rx;
export const COOK_BOX: Box = { x: 140, y: 140, w: 360, h: 144 };
const cookAt = (X: number, Y: number) => ({ x: COOK.cx + X - COOK_BOX.x, y: COOK.cy + Y * COOK_FY - COOK_BOX.y });

function cookItems(seed: number, n: number, rmax = 150) {
  const r = rnd(seed);
  return Array.from({ length: n }, () => {
    const t = r() * TAU;
    const rr = Math.sqrt(r()) * rmax;
    return { X: Math.cos(t) * rr, Y: Math.sin(t) * rr, a: r() * TAU, s: r(), v: r() };
  }).sort((p, q) => p.Y - q.Y);
}

export const P_COOK_SPICES: Paint = {
  key: "by-cook-spices",
  w: COOK_BOX.w,
  h: COOK_BOX.h,
  *draw(g, k) {
    const items = cookItems(951, 18, 140);
    const kinds = ["bay", "star", "cinnamon", "cardamom", "clove", "cardamom", "clove", "bay", "star", "cardamom", "clove", "cinnamon", "cardamom", "clove", "cardamom", "clove", "bay", "cardamom"];
    items.forEach((p, i) => {
      const { x, y } = cookAt(p.X, p.Y);
      shadow(g, k, x + 2, y + 2, 12, 5, 0.3);
      place(g, k, x, y, 0, 1, COOK_FY * 1.4);
      g.rotate(p.a);
      const s = 0.8 + p.s * 0.25;
      if (kinds[i] === "bay") bayLeaf(g, s * 0.75);
      else if (kinds[i] === "star") starAnise(g, s);
      else if (kinds[i] === "cinnamon") cinnamon(g, s * 0.8);
      else if (kinds[i] === "cardamom") cardamom(g, s * 0.9);
      else clove(g, s * 0.9);
    });
    yield;
    // Shahi jeera, scattered fine.
    const r = rnd(953);
    g.lineCap = "round";
    for (let i = 0; i < 70; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * 150;
      const { x, y } = cookAt(Math.cos(t) * rr, Math.sin(t) * rr);
      place(g, k, x, y, r() * TAU, 1, COOK_FY * 1.6);
      g.strokeStyle = r() < 0.5 ? "#3a2a1a" : "#4e3a24";
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(-2.4, 0.3);
      g.quadraticCurveTo(0, -0.9, 2.4, 0.3);
      g.stroke();
    }
  },
};

export const P_COOK_GINGER: Paint = {
  key: "by-cook-ginger",
  w: COOK_BOX.w,
  h: COOK_BOX.h,
  *draw(g, k) {
    const r = rnd(957);
    // Crushed ginger: small pale shreds.
    for (let i = 0; i < 40; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * 130;
      const { x, y } = cookAt(Math.cos(t) * rr, Math.sin(t) * rr);
      place(g, k, x, y, r() * TAU, 1, COOK_FY * 1.5);
      g.fillStyle = r() < 0.5 ? "#e9cf96" : "#d9b878";
      g.beginPath();
      g.ellipse(0, 0, 3.4 + r() * 2, 1.3, 0, 0, TAU);
      g.fill();
    }
    yield;
    const ch = [
      [-60, -20, 0.4],
      [40, -46, -0.3],
      [86, 30, 2.6],
      [-20, 44, 3.4],
      [-110, 24, 1.2],
    ];
    ch.forEach(([X, Y, a]) => {
      const { x, y } = cookAt(X, Y);
      shadow(g, k, x + 2, y + 3, 26, 6, 0.3);
      place(g, k, x, y, 0, 1, COOK_FY * 1.5);
      g.rotate(a);
      chilli(g, 0.95, true);
    });
  },
};

/** The vegetables in the handi; `masala` coats them (0 in ghee, 1 in the finished masala). */
function* cookVeg(g: Ctx, k: number, masala: number) {
  const items = cookItems(961, 78, 152);
  let i = 0;
  for (const p of items) {
    const { x, y } = cookAt(p.X, p.Y);
    const kind = i % 6;
    shadow(g, k, x + 2, y + 3, kind === 2 ? 5 : 11, kind === 2 ? 4 : 5, 0.38);
    place(g, k, x, y, 0, 1, Math.min(1, COOK_FY * 1.8));
    g.rotate(p.a);
    if (kind === 0) carrot(g, 26 + p.s * 6, 6.4, true, i);
    else if (kind === 1) bean(g, 24 + p.s * 6, 5.6, true);
    else if (kind === 2) pea(g, 3.6);
    else if (kind === 3) potato(g, 12 + p.s * 2, masala * 0.8);
    else if (kind === 4) floret(g, 22, i, masala * 0.7);
    else carrotCube(g, 9);
    i++;
    if (i % 12 === 0) yield;
  }
}

export const P_COOK_VEG: Paint = {
  key: "by-cook-veg",
  w: COOK_BOX.w,
  h: COOK_BOX.h,
  *draw(g, k) {
    yield* cookVeg(g, k, 0);
    // Ghee, catching the light on them.
    const r = rnd(963);
    for (let i = 0; i < 50; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * 150;
      const { x, y } = cookAt(Math.cos(t) * rr, Math.sin(t) * rr);
      place(g, k, x, y);
      g.fillStyle = "rgba(255,246,210,0.55)";
      g.beginPath();
      g.ellipse(0, 0, 1.6, 0.8, 0, 0, TAU);
      g.fill();
    }
  },
};

/** The finished masala: the vegetables in a thick, glossy, spiced curd gravy, a little mint over it. */
export const P_COOK_MASALA: Paint = {
  key: "by-cook-masala",
  w: COOK_BOX.w,
  h: COOK_BOX.h,
  *draw(g, k) {
    const { cx, cy, rx, ry } = { cx: COOK.cx - COOK_BOX.x, cy: COOK.cy - COOK_BOX.y, rx: COOK.rx, ry: COOK.ry };
    clipEllipse(g, k, cx, cy, rx + 2, ry + 2);
    base(g, k, cx, cy, rx + 4, ry + 4, "#c8662a", "#7a3010");
    const r = rnd(971);
    const nz = noise(972);
    // Mottling: where the curd is still pale, where the spices are dark.
    for (let i = 0; i < 260; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * 168;
      const { x, y } = cookAt(Math.cos(t) * rr, Math.sin(t) * rr);
      const v = nz(x / 30, y / 12);
      place(g, k, x, y, r() * TAU, 1, COOK_FY * 1.2);
      g.fillStyle = v > 0.6 ? "rgba(236,160,90,0.32)" : v < 0.35 ? "rgba(96,30,6,0.3)" : "rgba(214,110,40,0.25)";
      g.beginPath();
      g.ellipse(0, 0, 8 + r() * 14, 4 + r() * 6, 0, 0, TAU);
      g.fill();
    }
    yield;
    yield* cookVeg(g, k, 1);
    // The gravy clinging to the vegetables, in patches.
    for (let i = 0; i < 160; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * 160;
      const { x, y } = cookAt(Math.cos(t) * rr, Math.sin(t) * rr);
      place(g, k, x, y, r() * TAU, 1, COOK_FY * 1.3);
      g.fillStyle = rgba(r() < 0.5 ? "#b9541c" : "#d0732e", 0.55);
      g.beginPath();
      g.ellipse(0, 0, 5 + r() * 9, 2.6 + r() * 4, 0, 0, TAU);
      g.fill();
    }
    yield;
    // Specks of ground spice; and the oil, risen to the top and catching the light.
    for (let i = 0; i < 260; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * 165;
      const { x, y } = cookAt(Math.cos(t) * rr, Math.sin(t) * rr);
      place(g, k, x, y);
      g.fillStyle = r() < 0.6 ? "rgba(70,22,4,0.55)" : "rgba(140,40,8,0.5)";
      g.beginPath();
      g.arc(0, 0, 0.5 + r() * 0.6, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 70; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * 150;
      const { x, y } = cookAt(Math.cos(t) * rr, Math.sin(t) * rr);
      place(g, k, x, y, -0.15 + r() * 0.3);
      g.fillStyle = "rgba(255,214,140,0.5)";
      g.beginPath();
      g.ellipse(0, 0, 2 + r() * 4, 0.7 + r() * 0.6, 0, 0, TAU);
      g.fill();
    }
    yield;
    const leaves = cookItems(975, 9, 120);
    leaves.forEach((p, i) => {
      const { x, y } = cookAt(p.X, p.Y);
      shadow(g, k, x + 2, y + 2, 9, 4, 0.3);
      place(g, k, x, y, 0, 1, COOK_FY * 1.7);
      g.rotate(p.a);
      mintLeaf(g, 15 + p.s * 5, true, i + 3);
    });
    wallShade(g, k, cx, cy, rx + 2, ry + 2, 0.55);
    windowLight(g, COOK_BOX.w, COOK_BOX.h, k, 0.3);
  },
};

/* ===================================================================== layers, in cutaway */

/** The layer bands, side-on: each box spans the handi's inside; the SVG clips them to its walls. */
export const BANDS = {
  masala: { x: 106, y: 318, w: 428, h: 94 },
  rice1: { x: 106, y: 258, w: 428, h: 82 },
  herbs: { x: 106, y: 246, w: 428, h: 30 },
  rice2: { x: 106, y: 188, w: 428, h: 76 },
} as const satisfies Record<string, Box>;
/** Where each band's top is (wavy, as layers are). */
const top = (x: number, y0: number, seed: number) => y0 + 2.6 * Math.sin(x / 31 + seed) + 1.6 * Math.sin(x / 13 + seed * 2);

function* sideRice(g: Ctx, k: number, b: Box, y0: number, y1: number, seed: number, saffron: boolean) {
  const r = rnd(seed);
  const by0 = y0 - b.y;
  const by1 = y1 - b.y;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.fillStyle = saffron ? "#8a5a2c" : "#7e6646";
  g.fillRect(0, by0 + 3, b.w, by1 - by0);
  const list: G[] = [];
  const n = Math.round((b.w * (by1 - by0) * 2.1) / (19 * 2.8 * 0.75));
  for (let i = 0; i < n; i++) {
    const x = r() * b.w;
    const yTop = top(x + b.x, y0, seed) - b.y;
    const y = yTop + 2 + r() * (by1 - yTop - 2);
    const endOn = r() < 0.3;
    const depth = (y - yTop) / Math.max(1, by1 - yTop);
    // Saffron, poured over the top: it colours the top grains and runs down in streaks.
    const streak = Math.max(0, Math.sin((x + b.x) / 23 + 1.3) * Math.sin((x + b.x) / 9.7)) ** 3;
    const sat = saffron ? Math.min(1, Math.exp(-depth * 3.2) * 1.1 + streak * Math.exp(-depth * 1.1) * 0.9) : 0;
    const tone = cookedTone(sat, r());
    list.push({ x, y, a: fold((r() - 0.5) * (endOn ? 3 : 1.3)), l: endOn ? 6 + r() * 6 : 17 + r() * 5, w: 2.7 + r() * 0.4, fy: 1, t: tone.t, tip: tone.tip, bend: bendOf(r()), sh: true, al: 1 });
  }
  list.sort((p, q) => p.y - q.y + (r() - 0.5) * 6);
  yield* grains(g, k, list, false, [0.6, 0.9], 0.45);
}

export const P_BANDS = {
  masala: {
    key: "by-band-masala",
    w: BANDS.masala.w,
    h: BANDS.masala.h,
    *draw(g, k) {
      const b = BANDS.masala;
      const r = rnd(981);
      g.setTransform(k, 0, 0, k, 0, 0);
      const lg = g.createLinearGradient(0, 0, 0, b.h);
      lg.addColorStop(0, "#c86a2a");
      lg.addColorStop(0.5, "#a24a18");
      lg.addColorStop(1, "#6a2a0c");
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(0, b.h);
      for (let x = 0; x <= b.w; x += 6) g.lineTo(x, top(x + b.x, 330, 1.7) - b.y);
      g.lineTo(b.w, b.h);
      g.closePath();
      g.fill();
      for (let i = 0; i < 120; i++) {
        const x = r() * b.w;
        const y = top(x + b.x, 330, 1.7) - b.y + 4 + r() * (b.h - 8);
        place(g, k, x, y, r() * TAU);
        g.fillStyle = r() < 0.5 ? "rgba(236,150,80,0.3)" : "rgba(80,24,6,0.3)";
        g.beginPath();
        g.ellipse(0, 0, 6 + r() * 10, 3 + r() * 4, 0, 0, TAU);
        g.fill();
      }
      yield;
      // Vegetables, cut through: the cutaway passes through them.
      const pieces = Array.from({ length: 64 }, () => ({ x: r() * b.w, y: 16 + r() * (b.h - 22), s: r(), v: r(), a: r() * TAU })).sort((p, q) => p.y - q.y);
      pieces.forEach((p, i) => {
        const kind = i % 6;
        shadow(g, k, p.x + 1.5, p.y + 2, 8, 5, 0.4);
        place(g, k, p.x, p.y, (p.a % 1) - 0.5);
        if (kind === 0) carrotCube(g, 10 + p.s * 3);
        else if (kind === 1) pea(g, 3.8);
        else if (kind === 2) potato(g, 12 + p.s * 3, 0.8);
        else if (kind === 3) bean(g, 18 + p.s * 6, 5.4, true);
        else if (kind === 4) floret(g, 18, i, 0.7);
        else carrot(g, 20 + p.s * 6, 6, true, i);
      });
      yield;
      for (let i = 0; i < 90; i++) {
        const x = r() * b.w;
        const y = 10 + r() * (b.h - 12);
        place(g, k, x, y, r() * TAU);
        g.fillStyle = rgba(r() < 0.5 ? "#b4521c" : "#c96a2a", 0.6);
        g.beginPath();
        g.ellipse(0, 0, 4 + r() * 6, 2 + r() * 3, 0, 0, TAU);
        g.fill();
      }
      g.setTransform(k, 0, 0, k, 0, 0);
      g.strokeStyle = "rgba(255,200,120,0.4)";
      g.lineWidth = 1.2;
      g.beginPath();
      for (let x = 0; x <= b.w; x += 6) g.lineTo(x, top(x + b.x, 330, 1.7) - b.y + 1);
      g.stroke();
    },
  } satisfies Paint,
  rice1: {
    key: "by-band-rice1",
    w: BANDS.rice1.w,
    h: BANDS.rice1.h,
    *draw(g, k) {
      yield* sideRice(g, k, BANDS.rice1, 270, 338, 4.1, false);
    },
  } satisfies Paint,
  herbs: {
    key: "by-band-herbs",
    w: BANDS.herbs.w,
    h: BANDS.herbs.h,
    *draw(g, k) {
      const b = BANDS.herbs;
      const r = rnd(985);
      for (let i = 0; i < 46; i++) {
        const x = r() * b.w;
        const y = 8 + r() * 12;
        shadow(g, k, x + 1, y + 1.5, 8, 3, 0.35);
        place(g, k, x, y, Math.PI / 2 + (r() - 0.5) * 0.8, 1, 1);
        if (r() < 0.6) mintLeaf(g, 11 + r() * 5, true, i);
        else {
          g.scale(0.7, 0.7);
          corianderLeaf(g, 12);
        }
      }
      yield;
      for (let i = 0; i < 150; i++) onion(g, k, r() * b.w, 6 + r() * 16, r() * TAU, 2 + r() * 2.4, 1 + r() * 2, 0.8 + r() * 0.5, r());
    },
  } satisfies Paint,
  rice2: {
    key: "by-band-rice2",
    w: BANDS.rice2.w,
    h: BANDS.rice2.h,
    *draw(g, k) {
      yield* sideRice(g, k, BANDS.rice2, 202, 262, 5.3, false);
    },
  } satisfies Paint,
  saffron: {
    key: "by-band-saffron",
    w: BANDS.rice2.w,
    h: BANDS.rice2.h,
    *draw(g, k) {
      yield* sideRice(g, k, BANDS.rice2, 202, 262, 5.3, true);
    },
  } satisfies Paint,
};

/* ===================================================================== the lid lifted: the top of the rice */

/** The rice's surface in the open handi (stage units), and its painting's box. */
export const TOPS = { cx: 320, cy: 268, rx: 246, ry: 108 };
export const TOP_BOX: Box = { x: 70, y: 156, w: 500, h: 224 };
const TOP_FY = TOPS.ry / TOPS.rx;

/** Saffron drizzled over the top, in plane units: the streaks it left. */
const DRIZZLE = [
  [
    [-170, -60],
    [-60, -10],
    [40, 40],
    [150, 70],
  ],
  [
    [-120, 100],
    [-20, 40],
    [80, -40],
    [190, -110],
  ],
  [
    [-210, 40],
    [-140, 110],
    [-40, 170],
  ],
  [
    [20, -190],
    [70, -120],
    [140, -20],
  ],
] as const;
function drizzle(X: number, Y: number) {
  let best = 1e9;
  for (const line of DRIZZLE)
    for (let i = 0; i < line.length - 1; i++) {
      const [x1, y1] = line[i];
      const [x2, y2] = line[i + 1];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const t = Math.max(0, Math.min(1, ((X - x1) * dx + (Y - y1) * dy) / (dx * dx + dy * dy)));
      best = Math.min(best, Math.hypot(X - (x1 + t * dx), Y - (y1 + t * dy)));
    }
  return best;
}

export const P_TOP: Paint = {
  key: "by-top",
  w: TOP_BOX.w,
  h: TOP_BOX.h,
  *draw(g, k) {
    const cx = TOPS.cx - TOP_BOX.x;
    const cy = TOPS.cy - TOP_BOX.y;
    const R = TOPS.rx;
    const nz = noise(991);
    const sat = (X: number, Y: number) => {
      const d = drizzle(X, Y);
      return Math.min(1, Math.exp(-((d / 30) ** 2)) * (0.75 + 0.35 * nz(X / 40 + 9, Y / 40 + 3)) + 0.18 * (nz(X / 60, Y / 60) - 0.45));
    };
    clipEllipse(g, k, cx, cy, TOPS.rx, TOPS.ry);
    base(g, k, cx, cy, TOPS.rx, TOPS.ry, "#a88a5c", "#634427");
    // Saffron stains the gaps too, where it ran.
    const r = rnd(993);
    for (let i = 0; i < 220; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * R;
      const X = Math.cos(t) * rr;
      const Y = Math.sin(t) * rr;
      const s = sat(X, Y);
      if (s < 0.3) continue;
      place(g, k, cx + X, cy + Y * TOP_FY, 0, 1, TOP_FY);
      g.fillStyle = rgba("#e8922c", 0.32 * s);
      g.beginPath();
      g.arc(0, 0, 14 + r() * 10, 0, TAU);
      g.fill();
    }
    const list: G[] = [];
    const n = 7200;
    for (let i = 0; i < n; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * R * 1.01;
      const X = Math.cos(t) * rr;
      const Y = Math.sin(t) * rr;
      const tone = cookedTone(sat(X, Y), r());
      const tilt = 0.55 + r() * 0.45;
      const upper = i > n * 0.42;
      list.push({ x: cx + X, y: cy + Y * TOP_FY, a: fold(r() * TAU), l: (19 + r() * 6) * tilt + 2, w: 3 + r() * 0.5, fy: TOP_FY + (1 - TOP_FY) * r() * 0.5, t: tone.t, tip: tone.tip, bend: bendOf(r()), sh: upper, al: upper ? 1 : 0.86 });
    }
    const cut = Math.round(n * 0.78);
    yield* grains(g, k, list.slice(0, cut), false, [0.7, 1.05], 0.5);
    // The whole spices from the rice's boiling water, half-buried.
    const spices: [string, number, number, number, number][] = [
      ["star", -96, -44, 0.3, 1.25],
      ["star", 120, 52, -0.4, 1.1],
      ["bay", 40, -70, 1.1, 0.95],
      ["bay", -160, 60, -0.6, 0.85],
      ["cinnamon", 150, -40, 0.5, 1],
      ["cardamom", -40, 70, 0.9, 1.2],
      ["cardamom", 80, 120, -1, 1.1],
      ["cardamom", -190, -20, 0.2, 1.1],
      ["cardamom", 190, 20, 1.6, 1.1],
      ["clove", -20, -120, 0.6, 1.1],
      ["clove", 60, 20, 2.2, 1.1],
      ["clove", -120, 140, -1.4, 1],
    ];
    spices.forEach(([kind, X, Y, a, s]) => {
      const x = cx + X;
      const y = cy + Y * TOP_FY;
      shadow(g, k, x + 3, y + 3, kind === "bay" ? 22 : 12, 6, 0.45);
      place(g, k, x, y, 0, 1, 0.62);
      g.rotate(a);
      if (kind === "star") starAnise(g, s);
      else if (kind === "bay") bayLeaf(g, s * 0.8);
      else if (kind === "cinnamon") cinnamon(g, s);
      else if (kind === "cardamom") cardamom(g, s);
      else clove(g, s);
    });
    // A few vegetables, come up from the masala below.
    const veg: [string, number, number, number][] = [
      ["carrot", 10, 90, 0.4],
      ["pea", -60, 10, 0],
      ["pea", 150, -90, 0],
      ["pea", -150, 110, 0],
      ["potato", 100, 160, 0.2],
      ["carrot", -200, 80, -0.7],
    ];
    veg.forEach(([kind, X, Y, a]) => {
      const x = cx + X;
      const y = cy + Y * TOP_FY;
      shadow(g, k, x + 2, y + 3, 8, 5, 0.4);
      place(g, k, x, y, a, 1, 0.75);
      if (kind === "carrot") carrot(g, 18, 6, true, 2);
      else if (kind === "pea") pea(g, 4.2);
      else potato(g, 13, 0.6);
    });
    yield;
    yield* grains(g, k, list.slice(cut), false, [0.7, 1.05], 0.5);
    // Fried onions and mint, scattered over the top before the dum.
    const r2 = rnd(995);
    const clusters = [
      [-150, -30],
      [-60, 60],
      [30, -20],
      [110, 90],
      [170, -60],
      [-20, 150],
      [-110, -140],
      [70, -150],
      [-200, 90],
      [200, 60],
    ];
    for (const [X0, Y0] of clusters) {
      for (let i = 0; i < 24; i++) {
        const X = X0 + (r2() - 0.5) * 70;
        const Y = Y0 + (r2() - 0.5) * 70;
        if (X * X + Y * Y > R * R * 0.9) continue;
        onion(g, k, cx + X, cy + Y * TOP_FY, r2() * TAU, 2.6 + r2() * 3, 1.4 + r2() * 2.2, 1.1 + r2() * 0.6, r2(), 0.7);
      }
      yield;
    }
    const mint: [number, number, number, number][] = [
      [-130, 20, 0.4, 20],
      [-30, -40, -1.1, 18],
      [60, 60, 2.2, 21],
      [140, 0, -0.4, 17],
      [-80, 120, 1.4, 19],
      [10, -150, 0.9, 18],
      [180, 110, -2.1, 16],
      [-190, -60, 2.8, 17],
      [100, -100, -1.8, 16],
    ];
    mint.forEach(([X, Y, a, L], i) => {
      const x = cx + X;
      const y = cy + Y * TOP_FY;
      shadow(g, k, x + 3, y + 3, L * 0.5, L * 0.22, 0.4);
      place(g, k, x, y, 0, 1, 0.6);
      g.rotate(a);
      mintLeaf(g, L, true, i + 11);
    });
    [
      [-90, 80, 0.3],
      [30, 110, -0.8],
      [130, -40, 1.6],
      [-170, -100, 2.4],
      [70, -60, -2.6],
    ].forEach(([X, Y, a]) => {
      place(g, k, cx + X, cy + Y * TOP_FY, 0, 1, 0.6);
      g.rotate(a);
      corianderLeaf(g, 11);
    });
    yield;
    // Ghee, glistening.
    for (let i = 0; i < 160; i++) {
      const t = r2() * TAU;
      const rr = Math.sqrt(r2()) * R * 0.95;
      place(g, k, cx + Math.cos(t) * rr, cy + Math.sin(t) * rr * TOP_FY, -0.3 + r2() * 0.6);
      g.fillStyle = `rgba(255,252,236,${0.45 + r2() * 0.4})`;
      g.beginPath();
      g.ellipse(0, 0, 0.9 + r2() * 1.4, 0.4 + r2() * 0.3, 0, 0, TAU);
      g.fill();
    }
    wallShade(g, k, cx, cy, TOPS.rx, TOPS.ry, 0.62);
    windowLight(g, TOP_BOX.w, TOP_BOX.h, k, 0.32);
  },
};

/* ===================================================================== the plate */

/** The mound on the plate: its base centre and radius (plane units), its height; the painting's box. */
export const MOUND = { cx: 250, cy: 292, R: 152, H: 62, fy: 0.47 };
export const MOUND_BOX: Box = { x: 80, y: 176, w: 340, h: 196 };

export const P_MOUND: Paint = {
  key: "by-mound",
  w: MOUND_BOX.w,
  h: MOUND_BOX.h,
  hi: 1.6,
  *draw(g, k) {
    const { R, H, fy } = MOUND;
    const cx = MOUND.cx - MOUND_BOX.x;
    const cy = MOUND.cy - MOUND_BOX.y;
    const lift = 0.88;
    const h = (rr: number) => (rr < R ? H * Math.pow(1 - (rr / R) ** 2, 0.75) : 0);
    const proj = (X: number, Y: number) => ({ x: cx + X, y: cy + Y * fy - h(Math.hypot(X, Y)) * lift });
    // The mound's shadow on the plate, and its dark base.
    shadow(g, k, cx + 16, cy + 14, R * 1.08, R * fy * 1.1, 0.55);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const X = -R + (2 * R * i) / 60;
      let yTop = 1e9;
      for (let j = 0; j <= 20; j++) {
        const Y = -Math.sqrt(Math.max(0, R * R - X * X)) * (1 - j / 20);
        yTop = Math.min(yTop, proj(X, Y).y);
      }
      if (i) g.lineTo(cx + X, yTop + 3);
      else g.moveTo(cx + X, yTop + 3);
    }
    for (let i = 60; i >= 0; i--) {
      const X = -R + (2 * R * i) / 60;
      g.lineTo(cx + X, cy + Math.sqrt(Math.max(0, R * R - X * X)) * fy - 2);
    }
    g.closePath();
    const lg = g.createLinearGradient(0, cy - H, 0, cy + R * fy);
    lg.addColorStop(0, "#a88456");
    lg.addColorStop(1, "#5e4024");
    g.fillStyle = lg;
    g.fill();
    yield;
    const nz = noise(1001);
    const r = rnd(1003);
    type Item = { d: number; kind: "g" | "veg" | "spice"; q?: G; v?: { x: number; y: number; t: number; a: number; s: number } };
    const items: Item[] = [];
    const n = 2900;
    for (let i = 0; i < n; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * R * 1.02;
      const X = Math.cos(t) * rr;
      const Y = Math.sin(t) * rr;
      const p = proj(X, Y);
      const hh = h(rr);
      // How the surface faces the camera: the front slope more, the back less.
      const slope = rr < R ? (H * 1.5 * rr) / (R * R) / Math.max(0.2, Math.pow(1 - (rr / R) ** 2, 0.25)) : 0;
      const facing = rr > 1 ? (Y / rr) * Math.min(1, slope) : 0;
      const fyl = Math.max(0.25, Math.min(1, fy + (1 - fy) * facing * 0.8 + (r() - 0.5) * 0.3));
      const s = Math.min(1, Math.max(0, (nz(X / 34 + 2, Y / 34) - 0.56) * 2.8));
      const tone = cookedTone(s, r());
      const tilt = 0.6 + r() * 0.4;
      items.push({ d: Y * 0.88 + hh * 0.5 + r() * 4, kind: "g", q: { x: p.x, y: p.y, a: fold(r() * TAU), l: (23 + r() * 6) * tilt + 2, w: 3.5 + r() * 0.5, fy: fyl, t: tone.t, tip: tone.tip, bend: bendOf(r()), sh: true, al: 1 } });
    }
    // A few grains fallen onto the plate around it.
    for (let i = 0; i < 70; i++) {
      const t = r() * TAU;
      const rr = R * (1.02 + r() * 0.16);
      const X = Math.cos(t) * rr;
      const Y = Math.sin(t) * rr;
      const tone = cookedTone(r() < 0.2 ? 0.6 : 0, r());
      items.push({ d: Y * 0.88 - 40, kind: "g", q: { x: cx + X, y: cy + Y * fy, a: fold(r() * TAU), l: 22 + r() * 6, w: 3.5, fy, t: tone.t, tip: tone.tip, bend: bendOf(r()), sh: true, al: 1 } });
    }
    // The vegetables, mixed through as it is served.
    for (let i = 0; i < 26; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * R * 0.9;
      const X = Math.cos(t) * rr;
      const Y = Math.sin(t) * rr;
      const p = proj(X, Y);
      items.push({ d: Y * 0.88 + h(rr) * 0.5 + 1, kind: "veg", v: { x: p.x, y: p.y, t: i % 6, a: r() * TAU, s: r() } });
    }
    for (let i = 0; i < 5; i++) {
      const t = r() * TAU;
      const rr = Math.sqrt(r()) * R * 0.8;
      const p = proj(Math.cos(t) * rr, Math.sin(t) * rr);
      items.push({ d: Math.sin(t) * rr * 0.88 + h(rr) * 0.5 + 1, kind: "spice", v: { x: p.x, y: p.y, t: i, a: r() * TAU, s: r() } });
    }
    items.sort((p, q) => p.d - q.d);
    const ss = grainShadow(false);
    let count = 0;
    for (const it of items) {
      if (it.kind === "g" && it.q) {
        const q = it.q;
        g.globalAlpha = 0.46;
        grain(g, k, ss, q.x + 0.85, q.y + 1.25, q.a, q.l, q.w, q.fy);
        g.globalAlpha = 1;
        grain(g, k, grainSprite(q.t, q.bend, false, q.tip), q.x, q.y, q.a, q.l, q.w, q.fy);
      } else if (it.v) {
        const v = it.v;
        shadow(g, k, v.x + 2.5, v.y + 3, 9, 6, 0.45);
        place(g, k, v.x, v.y, v.a, 1, 0.8);
        if (it.kind === "veg") {
          if (v.t === 0) carrot(g, 24 + v.s * 6, 7, true, count);
          else if (v.t === 1) pea(g, 4.6);
          else if (v.t === 2) potato(g, 15, 0.7);
          else if (v.t === 3) bean(g, 22, 6, true);
          else if (v.t === 4) floret(g, 22, count, 0.6);
          else carrotCube(g, 11);
        } else if (v.t === 0) starAnise(g, 1.15);
        else if (v.t === 1 || v.t === 3) cardamom(g, 1.2);
        else if (v.t === 2) bayLeaf(g, 0.75);
        else clove(g, 1.1);
      }
      if (++count % 140 === 0) yield;
    }
    // The dome's form: the crown in the window's light, the foot and the far side in shade (only over the rice).
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-atop";
    const crown = g.createRadialGradient((cx - 46) * k, (cy - H * 0.95) * k, 4 * k, (cx - 20) * k, (cy - H * 0.5) * k, R * 0.95 * k);
    crown.addColorStop(0, "rgba(255,246,222,0.28)");
    crown.addColorStop(1, "rgba(255,246,222,0)");
    g.fillStyle = crown;
    g.fillRect(0, 0, MOUND_BOX.w * k, MOUND_BOX.h * k);
    const foot = g.createLinearGradient(0, (cy - H * 0.6) * k, 0, (cy + R * fy) * k);
    foot.addColorStop(0, "rgba(40,20,6,0)");
    foot.addColorStop(0.7, "rgba(40,20,6,0.14)");
    foot.addColorStop(1, "rgba(40,20,6,0.42)");
    g.fillStyle = foot;
    g.fillRect(0, 0, MOUND_BOX.w * k, MOUND_BOX.h * k);
    g.globalCompositeOperation = "source-over";
    // Fried onions over the crown, then fresh coriander, and a little mint.
    const r2 = rnd(1007);
    for (let i = 0; i < 150; i++) {
      const t = r2() * TAU;
      const rr = Math.sqrt(r2()) * R * 0.62;
      const p = proj(Math.cos(t) * rr, Math.sin(t) * rr);
      onion(g, k, p.x, p.y, r2() * TAU, 3 + r2() * 3.4, 1.4 + r2() * 2.2, 1.3 + r2() * 0.6, r2(), 0.8);
    }
    yield;
    [
      [-40, -30, 0.5, 22],
      [50, 10, -1.2, 20],
      [-90, 40, 2.4, 18],
      [20, 70, 1.1, 19],
    ].forEach(([X, Y, a, L], i) => {
      const p = proj(X, Y);
      shadow(g, k, p.x + 3, p.y + 3, L * 0.5, L * 0.24, 0.4);
      place(g, k, p.x, p.y, 0, 1, 0.7);
      g.rotate(a);
      mintLeaf(g, L, true, i + 21);
    });
    [
      [-10, -10, 0.2],
      [70, -40, 1.9],
      [-70, -60, -1],
      [40, 50, 2.8],
      [-110, 10, -2.2],
      [100, 30, 0.9],
    ].forEach(([X, Y, a]) => {
      const p = proj(X, Y);
      shadow(g, k, p.x + 2, p.y + 2, 7, 4, 0.35);
      place(g, k, p.x, p.y, 0, 1, 0.75);
      g.rotate(a);
      corianderLeaf(g, 13);
    });
    yield;
    for (let i = 0; i < 200; i++) {
      const t = r2() * TAU;
      const rr = Math.sqrt(r2()) * R * 0.96;
      const p = proj(Math.cos(t) * rr, Math.sin(t) * rr);
      place(g, k, p.x, p.y, -0.3 + r2() * 0.6);
      g.fillStyle = `rgba(255,252,238,${0.45 + r2() * 0.45})`;
      g.beginPath();
      g.ellipse(0, 0, 1 + r2() * 1.5, 0.45 + r2() * 0.3, 0, 0, TAU);
      g.fill();
    }
    windowLight(g, MOUND_BOX.w, MOUND_BOX.h, k, 0.3);
  },
};

/** Every biryani painting, in the order a visit needs them. */
export const BIRYANI_PAINTS: readonly Paint[] = [P_SPREAD_RICE, P_HEAPS.carrot, P_HEAPS.beans, P_HEAPS.peas, P_HEAPS.potato, P_HEAPS.cauli, P_ONIONS, ...P_WASH, P_COOK_SPICES, P_COOK_GINGER, P_COOK_VEG, P_COOK_MASALA, P_BANDS.masala, P_BANDS.rice1, P_BANDS.herbs, P_BANDS.rice2, P_BANDS.saffron, P_TOP, P_MOUND];
