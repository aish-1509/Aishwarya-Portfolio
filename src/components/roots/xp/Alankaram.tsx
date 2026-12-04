"use client";

import Image from "next/image";
import { useInView } from "motion/react";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { PhotoSet, useViewerFor } from "@/components/roots/Viewer";
import { Xp, XpButton, XpStatus, type XpLink } from "@/components/roots/xp/Xp";
import { rootsPhotos } from "@/content/media";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/**
 * The Varalakshmi alankaaram (Part III, item 63) — the pooja room's centrepiece.
 *
 * Its heart is her own photograph of the Goddess dressed for Varalakshmi Pooja (August 2024), shown whole and
 * never altered: touch a part of it — the banana-leaf backdrop, the marigold strings, the lamps, the garlands,
 * the fruit, the coconut halves, the offerings, the lotus at her feet — and a lens beside it looks closer (a
 * crop and a zoom of the same photograph, nothing drawn on it) while a card says what it is and what it
 * generally means. Nothing can be selected over her face, and nothing of the Goddess moves.
 *
 * Beneath it, drawn: how many families prepare the space before the pooja — banana leaves either side, strings
 * of marigolds, a red cloth over the low table, the kalasam with mango leaves and a coconut, silver lamps,
 * fruit and coconut halves, fresh flowers; garlands hung only where they belong; the lamps lit, their light
 * warming the room. An illustration of a tradition, not a record of her family's way, and never a game — no
 * order to get right, nothing scored. Then back to the photograph, whole.
 */

const PHOTO = "blr-alankaram" as const;
const ASPECT = 1109 / 2400; // the photograph, width over height
const n1 = (v: number) => Math.round(v * 10) / 10;
const n3 = (v: number) => Math.round(v * 1000) / 1000;

/* ------------------------------------------------------------------ the photograph's parts */

/** [left, top, right, bottom], in % of the photograph. None of them reaches her face (x 44–70, y 7–26.5). */
type Rect = readonly [number, number, number, number];
type Part = {
  id: string;
  group: "around" | "adorn" | "cloth" | "feet";
  name: string;
  /** What can be seen in her photograph. */
  seen: string;
  /** What it generally means — a tradition, said as one. */
  meaning: string;
  rects: readonly Rect[];
  link?: XpLink;
};

const PARTS: readonly Part[] = [
  {
    id: "leaves",
    group: "around",
    name: "Banana leaves",
    seen: "Whole banana leaves, overlapping, make the backdrop — green from the floor to the top of the frame, and fresh leaves in front at the sides.",
    meaning: "In many South Indian homes, banana plants and leaves mark an auspicious day: they are tied at the doorway for weddings and festivals, and they frame the pooja.",
    rects: [
      [36, 0, 44, 9],
      [70, 0, 76.5, 24],
      [84, 0, 92, 21],
      [0, 27, 9, 44],
    ],
    link: { href: "#banana-plant", label: "The banana plant, root to leaf" },
  },
  {
    id: "strings",
    group: "around",
    name: "Strings of marigolds",
    seen: "Long strings of orange marigolds hang straight down the leaves; at either side, strings of white-and-orange flowers edged with red roses.",
    meaning: "Marigolds are among the most loved festival flowers in India — strung by the hundred, they keep their colour through a long day of pooja.",
    rects: [
      [10, 0, 19, 26],
      [27, 0, 36, 24],
      [62, 0, 69, 7],
      [76, 0, 85, 28],
      [0, 21, 6, 31],
      [86, 22, 92, 35],
    ],
    link: { href: "#alankaram-altar", label: "Hang the strings, below" },
  },
  {
    id: "vases",
    group: "around",
    name: "Flowers in vases",
    seen: "Bunches of fresh flowers — lilies, carnations, roses — in glass vases behind the lamps.",
    meaning: "Flowers are bought or picked fresh for the day of the pooja, and set all around her.",
    rects: [
      [17, 26, 37, 45],
      [73, 28, 86, 43],
    ],
    link: { href: "#home-garden", label: "Flowers from Thatha's garden" },
  },
  {
    id: "lamps",
    group: "around",
    name: "Silver lamps",
    seen: "Two tall silver lamps stand either side, lit, with flowers at their feet; two smaller silver lamps stand on the table.",
    meaning: "A lamp is lit for every pooja and kept burning through it; on festival days, lamps with several wicks are often lit.",
    rects: [
      [10, 28, 22, 49],
      [85, 28, 98, 49],
      [30, 50, 39, 61],
      [59, 50, 68, 61],
    ],
    link: { href: "#alankaram-altar", label: "Light the lamps, below" },
  },
  {
    id: "jewellery",
    group: "adorn",
    name: "Her jewellery",
    seen: "Necklaces set with white stones, in three tiers, each with its pendant, over a pink silk.",
    meaning: "In many homes the Goddess is welcomed into the house for Varalakshmi Pooja, and adorned with silk, jewellery and flowers.",
    rects: [[48, 27, 64, 40]],
  },
  {
    id: "garlands",
    group: "adorn",
    name: "Garlands",
    seen: "A long garland of white chrysanthemums and, outside it, one of yellow chrysanthemums and red roses, falling to her feet.",
    meaning: "Garlands are strung fresh for the day. By custom, flowers meant for a pooja are not worn, or even smelled, first.",
    rects: [
      [34, 27, 47, 46],
      [65, 27, 79, 46],
    ],
    link: { href: "#home-garden", label: "Flowers from Thatha's garden" },
  },
  {
    id: "silk",
    group: "adorn",
    name: "The silk",
    seen: "A pale green silk with a deep pink border, its pleats spread wide; a dark tassel hangs beside the garland, the kind tied at the end of a braid.",
    meaning: "The silk is draped and pleated as for a festival day.",
    rects: [
      [34, 46, 50, 57],
      [64, 46, 80, 57],
    ],
    link: { href: "#home-silk", label: "Silk and gold, in the evening" },
  },
  {
    id: "threads",
    group: "adorn",
    name: "Yellow threads",
    seen: "A bunch of yellow threads, tied with little flowers, lies at the front of the silk.",
    meaning: "In many homes, yellow threads are blessed during Varalakshmi Pooja and tied on the wrist afterwards.",
    rects: [[58, 44, 70, 50.5]],
  },
  {
    id: "bananas",
    group: "cloth",
    name: "Bananas",
    seen: "A bunch of ripe bananas, a yellow chrysanthemum laid on them.",
    meaning: "Bananas are among the commonest offerings in a pooja — and the leaf and the plant have their places too.",
    rects: [[41, 52.5, 57, 61]],
    link: { href: "#banana-plant", label: "The banana plant" },
  },
  {
    id: "fruit",
    group: "cloth",
    name: "Fruit",
    seen: "Apples, pears, pomegranates and citrus, heaped on a shining plate.",
    meaning: "Fruit is offered whole and fresh, as naivedyam — and shared afterwards, as prasadam.",
    rects: [[33, 61, 66, 68.5]],
    link: { href: "#offering", label: "An offering of coconut, banana and flowers" },
  },
  {
    id: "coconut",
    group: "cloth",
    name: "Coconut halves",
    seen: "Two halves of a coconut, the white kernel turned up, in front of the fruit.",
    meaning: "The coconut is among the commonest offerings in South Indian pooja: whole on the kalasam, or broken cleanly in two and offered with the fruit.",
    rects: [[39, 68.5, 60, 74]],
    link: { href: "#alankaram-coconut", label: "The coconut, drawn" },
  },
  {
    id: "offerings",
    group: "cloth",
    name: "Offerings of food",
    seen: "White bowls of food made for the day — golden fried pieces, brown chickpeas, pale curly strands, something soft and golden-brown — and a steel tumbler with a spoon.",
    meaning: "Food cooked for the pooja is offered first, as naivedyam, and eaten afterwards as prasadam.",
    rects: [
      [3, 62, 33, 70.5],
      [61, 62.5, 96, 72],
    ],
    link: { href: "#home-kitchen", label: "Paati's kitchen" },
  },
  {
    id: "bangles",
    group: "cloth",
    name: "Glass bangles",
    seen: "A silver plate of glass bangles — green ones, blue ones and a dark set.",
    meaning: "In many homes, bangles are offered with turmeric and kungumam, and given to the women who visit on the day.",
    rects: [[8, 56, 31, 62]],
    link: { href: "#pooja-tray", label: "Turmeric, kungumam and vibhuti" },
  },
  {
    id: "money",
    group: "cloth",
    name: "A silver bowl of money",
    seen: "Banknotes, folded into a silver bowl beside the lamp.",
    meaning: "Lakshmi is the goddess of wealth and well-being; many families set money before her on this day.",
    rects: [[69, 54, 90, 62.5]],
  },
  {
    id: "cloth",
    group: "cloth",
    name: "The red cloth",
    seen: "A red cloth printed in gold covers the table and falls to the floor.",
    meaning: "Red and gold are the colours of festivity; the cloth sets the offerings apart.",
    rects: [
      [2, 74, 29, 88],
      [73, 74, 98, 88],
    ],
  },
  {
    id: "lotus",
    group: "feet",
    name: "Lotus and roses",
    seen: "A brass bowl at her feet: a pink lotus at its heart, ringed with red and yellow roses, set on glossy green leaves.",
    meaning: "The lotus is Lakshmi's own flower — she is shown seated on one. Kamala means lotus, as in Kamalavalli Nachiyar of Woraiyur.",
    rects: [[30, 77, 72, 100]],
    link: { href: "#kamalavalli-doors", label: "Kamalavalli Nachiyar, at Woraiyur" },
  },
  {
    id: "lights",
    group: "feet",
    name: "Lights at her feet",
    seen: "A small brass lamp and red candles in glass, lit at the foot of it all.",
    meaning: "More light, at the threshold of the pooja.",
    rects: [
      [2, 87, 26, 97],
      [76, 87, 90, 97],
    ],
  },
];

const GROUPS: readonly { id: Part["group"]; label: string }[] = [
  { id: "around", label: "Around her" },
  { id: "adorn", label: "Her adornment" },
  { id: "cloth", label: "On the red cloth" },
  { id: "feet", label: "At her feet" },
];

/** The lens's view when nothing is chosen: the garlands, the silk and the offerings below them. */
const OVERVIEW = { cx: 50, cy: 52, w: 64, h: 40 };

function boxOf(p: Part) {
  const x0 = Math.min(...p.rects.map((r) => r[0]));
  const y0 = Math.min(...p.rects.map((r) => r[1]));
  const x1 = Math.max(...p.rects.map((r) => r[2]));
  const y1 = Math.max(...p.rects.map((r) => r[3]));
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}

/**
 * How the lens shows an area of the photograph: zoom so the area fills ~84% of the lens (never so far that the
 * photograph is enlarged past ~2.6× its own pixels, never so little it leaves a gap), centred on it as far as
 * the photograph's edges allow. All in % of the photograph.
 */
function lensView(area: { cx: number; cy: number; w: number; h: number }, lens: { w: number; h: number }, under = 0) {
  const L = lens.h / Math.max(lens.w, 1); // lens height over width
  // The card can lie over the lens's foot: frame the area in the clear part above it.
  const clear = Math.max(lens.h * 0.45, lens.h - under);
  const Lc = clear / Math.max(lens.w, 1);
  const cover = Math.max(1, L * ASPECT);
  const fit = Math.min(84 / area.w, (84 * Lc * ASPECT) / area.h);
  const most = Math.max(cover, (2.6 * 1109) / Math.max(lens.w, 1));
  const z = Math.min(Math.max(fit, cover), most);
  const halfW = 50 / z; // half the lens's width, in % of the photograph's width
  const halfH = (50 * L * ASPECT) / z; // half its height, in % of the photograph's height
  const shift = ((lens.h - clear) / Math.max(lens.h, 1)) * halfH; // the clear part's centre sits this far above the lens's
  const cx = Math.min(Math.max(area.cx, halfW), 100 - halfW);
  const cy = Math.min(Math.max(area.cy + shift, halfH), 100 - halfH);
  return { z: n3(z), cx: n3(cx), cy: n3(cy) };
}

/* ------------------------------------------------------------------ small seeded randomness, for drawn texture */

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

/** A ruffled disc: `bumps` scallops round a circle of radius r (for marigolds and chrysanthemums, in a −1…1 box). */
function scallop(r: number, bumps: number, amp: number, phase = 0) {
  const N = bumps * 6;
  const pts: string[] = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const rr = r * (1 + amp * Math.cos(bumps * t + phase));
    pts.push(`${n3(Math.cos(t) * rr)} ${n3(Math.sin(t) * rr)}`);
  }
  return `M${pts.join("L")}Z`;
}

/** Fine petals, as a chrysanthemum's: thin spikes radiating from r0 to r1. */
function spikes(r0: number, r1: number, n: number, phase = 0) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2 + phase;
    const w = (Math.PI / n) * 0.62;
    const a = (k: number, r: number) => `${n3(Math.cos(t + k) * r)} ${n3(Math.sin(t + k) * r)}`;
    d += `M${a(-w, r0)}Q${a(0, r1 * 1.08)} ${a(w, r0)}Z`;
  }
  return d;
}

const MARIGOLD = { outer: scallop(0.97, 15, 0.07), mid: scallop(0.74, 13, 0.09, 0.5), inner: scallop(0.46, 11, 0.12, 1.1) };
const CHRYS = { outer: spikes(0.3, 0.96, 30), inner: spikes(0.12, 0.62, 22, 0.13) };

/* ------------------------------------------------------------------ the banana leaves, drawn */

type Leaf = { a: string; b: string; rib: string; veins: string };

/** A banana leaf along a curved midrib from `base` to `tip`, bending by `bend`; torn here and there along its veins. */
function bananaLeaf(base: [number, number], tip: [number, number], width: number, bend: number, seed: number): Leaf {
  const rnd = seeded(seed);
  const [x0, y0] = base;
  const [x2, y2] = tip;
  const mx = (x0 + x2) / 2;
  const my = (y0 + y2) / 2;
  const dx = x2 - x0;
  const dy = y2 - y0;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;
  const P = (t: number) => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y2];
  const T = (t: number) => {
    const tx = 2 * (1 - t) * (cx - x0) + 2 * t * (x2 - cx);
    const ty = 2 * (1 - t) * (cy - y0) + 2 * t * (y2 - cy);
    const l = Math.hypot(tx, ty) || 1;
    return [tx / l, ty / l];
  };
  const tears = [0.3 + rnd() * 0.1, 0.55 + rnd() * 0.1, 0.78 + rnd() * 0.08];
  const half = (t: number) => (t < 0.06 ? width * 0.08 : width * Math.pow(Math.sin(Math.PI * Math.min(1, (t - 0.04) * 1.05)), 0.6) * (1 - 0.25 * t));
  const S = 34;
  const side = (sgn: 1 | -1) => {
    const pts: string[] = [];
    for (let i = 0; i <= S; i++) {
      const t = i / S;
      const [px, py] = P(t);
      const [tx, ty] = T(t);
      const torn = tears.some((tt) => Math.abs(t - tt) < 0.012) && (sgn === 1 ? rnd() > 0.2 : rnd() > 0.45);
      const w = half(t) * (torn ? 0.28 : 1);
      // The edge sweeps slightly forward of the vein it ends, as a banana leaf's does.
      pts.push(`${n1(px - ty * sgn * w + tx * w * 0.12)} ${n1(py + tx * sgn * w + ty * w * 0.12)}`);
    }
    return pts;
  };
  const rib: string[] = [];
  for (let i = 0; i <= S; i++) {
    const [px, py] = P(i / S);
    rib.push(`${n1(px)} ${n1(py)}`);
  }
  const up = side(1);
  const down = side(-1);
  const a = `M${rib[0]}L${up.join("L")}L${[...rib].reverse().join("L")}Z`;
  const b = `M${rib[0]}L${down.join("L")}L${[...rib].reverse().join("L")}Z`;
  let veins = "";
  for (let i = 3; i < 60; i++) {
    const t = i / 62;
    const [px, py] = P(t);
    const [tx, ty] = T(t);
    const w = half(t) * 0.96;
    for (const sgn of [1, -1]) veins += `M${n1(px)} ${n1(py)}L${n1(px - ty * sgn * w + tx * w * 0.18)} ${n1(py + tx * sgn * w + ty * w * 0.18)}`;
  }
  return { a, b, rib: `M${rib.join("L")}`, veins };
}

/** Each side's banana plant: a pale stem and three great leaves arching out and over the alcove's edge. */
const LEAVES_L = [
  bananaLeaf([170, 470], [40, 70], 74, -46, 3),
  bananaLeaf([176, 440], [262, 40], 62, 40, 5),
  bananaLeaf([166, 540], [8, 470], 56, 30, 7),
];
const LEAVES_R = [
  bananaLeaf([830, 470], [960, 70], 74, 46, 11),
  bananaLeaf([824, 440], [738, 40], 62, -40, 13),
  bananaLeaf([834, 540], [992, 470], 56, -30, 17),
];

/* ------------------------------------------------------------------ marigold strings, garlands, the rice */

const STRINGS = [95, 180, 335, 665, 820, 905].map((x, i) => ({ x, n: i === 2 || i === 3 ? 9 : 11, i }));
/** Marigolds above the frame, for when the drawing is shown taller than it is drawn. */
const UP = 8;

type Slot = "top" | "kalasam" | "lamps";
/** Where a garland may hang — anchors and how far it sags. */
const SWAGS: Record<Slot, { a: [number, number]; b: [number, number]; sag: number; n: number; r: number }[]> = {
  top: [{ a: [300, 150], b: [700, 150], sag: 92, n: 34, r: 10.5 }],
  kalasam: [{ a: [452, 404], b: [548, 404], sag: 66, n: 15, r: 7.2 }],
  lamps: [
    { a: [222, 338], b: [302, 338], sag: 30, n: 9, r: 6.4 },
    { a: [698, 338], b: [778, 338], sag: 30, n: 9, r: 6.4 },
  ],
};

/** The flowers along a swag: a white and a yellow chrysanthemum, then a rose, over and over. */
function swagFlowers(s: (typeof SWAGS)[Slot][number], seed: number) {
  const rnd = seeded(seed);
  const [ax, ay] = s.a;
  const [bx, by] = s.b;
  const cx = (ax + bx) / 2;
  const cy = (ay + by) / 2 + s.sag * 2;
  return Array.from({ length: s.n }, (_, i) => {
    const t = i / (s.n - 1);
    const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx;
    const y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by;
    const kind = i % 3 === 2 ? "rose" : i % 3 === 1 ? "yellow" : "white";
    return { x: n1(x), y: n1(y + (rnd() - 0.5) * 2), r: n1(s.r * (kind === "rose" ? 0.82 : 1) * (0.92 + rnd() * 0.16)), rot: Math.round(rnd() * 360), kind };
  });
}
const SWAG_FLOWERS = Object.fromEntries((Object.keys(SWAGS) as Slot[]).map((k, ki) => [k, SWAGS[k].map((s, si) => swagFlowers(s, 31 + ki * 7 + si))])) as Record<Slot, ReturnType<typeof swagFlowers>[]>;
const swagPath = (s: (typeof SWAGS)[Slot][number]) => `M${s.a[0]} ${s.a[1]}Q${(s.a[0] + s.b[0]) / 2} ${(s.a[1] + s.b[1]) / 2 + s.sag * 2} ${s.b[0]} ${s.b[1]}`;

const RICE = (() => {
  const rnd = seeded(41);
  return Array.from({ length: 110 }, () => {
    const t = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd());
    return { x: n1(500 + Math.cos(t) * r * 82), y: n1(523 + Math.sin(t) * r * 10 - (1 - r) * 5), rot: Math.round(rnd() * 180) };
  });
})();

const MANGO = [-152, -128, -108, -90, -72, -52, -28].map((deg, i) => ({ deg, l: i === 3 ? 92 : i % 2 ? 80 : 86 }));

/* ------------------------------------------------------------------ the altar's things, and their words */

type Thing = "leaves" | "strings" | "cloth" | "kalasam" | "lamps" | "trays" | "flowers";
const THINGS: readonly { id: Thing; label: string; said: string }[] = [
  { id: "leaves", label: "Banana leaves", said: "Banana leaves, either side — tall and green, as at a doorway on a festival day." },
  { id: "strings", label: "Marigold strings", said: "Strings of marigolds, hung down the wall behind." },
  { id: "cloth", label: "The red cloth", said: "A red cloth over the low table, its gold border at the hem." },
  { id: "kalasam", label: "The kalasam", said: "The kalasam at the centre — mango leaves round its mouth, a coconut on top." },
  { id: "lamps", label: "Silver lamps", said: "Two silver lamps, one either side." },
  { id: "trays", label: "Fruit and coconut", said: "Fruit on a silver plate, and a coconut in halves." },
  { id: "flowers", label: "Fresh flowers", said: "Fresh flowers at the foot — a lotus among roses." },
];
const SLOTS: readonly { id: Slot; label: string; needs?: Thing; said: string }[] = [
  { id: "top", label: "Across the top", said: "A garland swung across the top of the alcove." },
  { id: "kalasam", label: "Round the kalasam", needs: "kalasam", said: "A garland round the kalasam." },
  { id: "lamps", label: "On the lamps", needs: "lamps", said: "A small garland on each lamp." },
];

type CalloutId = "vessel" | "mango" | "coconut" | "marks" | "cloth" | "rice";
/** The kalasam, part by part — what is general, said as general. Points in the altar's units (before zooming). */
const CALLOUTS: readonly { id: CalloutId; label: string; text: string; at: [number, number]; side: "l" | "r"; y: number }[] = [
  { id: "coconut", label: "The coconut", text: "A whole coconut, often smeared with turmeric, crowns the kalasam.", at: [500, 322], side: "r", y: 150 },
  { id: "mango", label: "Mango leaves", text: "Fresh mango leaves are set round its mouth — as in the thoranam over a door, they mark something auspicious.", at: [446, 352], side: "l", y: 220 },
  { id: "cloth", label: "A silk cloth", text: "A small piece of silk is tied at its neck.", at: [512, 398], side: "r", y: 330 },
  { id: "marks", label: "Turmeric and kungumam", text: "The pot is marked with turmeric and kungumam — the yellow and the red of auspicious things.", at: [468, 462], side: "l", y: 450 },
  { id: "vessel", label: "The vessel", text: "A pot of brass, silver or copper, filled with water, or with rice and coins — what goes in differs from home to home.", at: [548, 470], side: "r", y: 520 },
  { id: "rice", label: "A plate of rice", text: "It often stands on a plate of rice.", at: [430, 526], side: "l", y: 640 },
];
const ZOOM = { s: 2.1, x: 500, y: 418, to: [500, 392] as const };
const zoomed = ([x, y]: readonly [number, number]) => [n1(ZOOM.to[0] + (x - ZOOM.x) * ZOOM.s), n1(ZOOM.to[1] + (y - ZOOM.y) * ZOOM.s)] as const;

/* ================================================================== the experience */

export function Alankaram() {
  const a = useAtlas();
  const lit = !!a.opened["alankaram-lamps"];
  return (
    <div id="alankaram" className="alk" data-lit={lit || undefined}>
      <Thoranam />
      <Explorer lit={lit} />
      <Altar />
    </div>
  );
}

/* ------------------------------------------------------------------ the thoranam, over it all */

const THOR = (() => {
  const rnd = seeded(61);
  const N = 41;
  return Array.from({ length: N }, (_, i) => ({ x: n1(24 + (i * 2352) / (N - 1)), l: n1(54 + rnd() * 16), rot: n1((rnd() - 0.5) * 8), flower: i % 2 === 1, d: n1(rnd() * 3) }));
})();

/** Mango leaves and marigolds on a string, across the top — the doorway into the alankaaram. */
const Thoranam = memo(function Thoranam() {
  return (
    <svg className="alk-thoranam" viewBox="0 0 2400 104" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <defs>
        <linearGradient id="alk-th-leaf" x1="0" x2="1">
          <stop offset="0" stopColor="#1f5a2a" />
          <stop offset="0.5" stopColor="#3f8a3c" />
          <stop offset="1" stopColor="#245f2c" />
        </linearGradient>
        <radialGradient id="alk-th-mg" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffd45a" />
          <stop offset="0.55" stopColor="#f6a01a" />
          <stop offset="1" stopColor="#c45f08" />
        </radialGradient>
      </defs>
      <path d="M0 10 Q1200 34 2400 10" stroke="#e9c46a" strokeWidth="2.4" fill="none" opacity="0.8" />
      {THOR.map((t, i) => {
        const y = n1(10 + 24 * (1 - Math.pow((t.x - 1200) / 1200, 2)));
        return (
          <g key={i} className="alk-th-item" style={{ "--d": `${t.d}s` } as CSSProperties} transform={`translate(${t.x} ${y}) rotate(${t.rot})`}>
            {t.flower ? (
              <g>
                <path d="M0 0 V14" stroke="#c9a24a" strokeWidth="1.2" />
                <g transform="translate(0 26) scale(13)">
                  <path d={MARIGOLD.outer} fill="url(#alk-th-mg)" />
                  <path d={MARIGOLD.inner} fill="#ffcf4a" opacity="0.8" />
                </g>
              </g>
            ) : (
              <path d={`M0 0 C-11 ${n1(t.l * 0.3)} -9 ${n1(t.l * 0.75)} 0 ${t.l} C9 ${n1(t.l * 0.75)} 11 ${n1(t.l * 0.3)} 0 0Z`} fill="url(#alk-th-leaf)" stroke="#173f1d" strokeWidth="0.6" />
            )}
          </g>
        );
      })}
    </svg>
  );
});

/* ------------------------------------------------------------------ the photograph, and the lens */

const LENS_SIZES = "(min-width: 1024px) 1100px, 100vw";

function Explorer({ lit }: { lit: boolean }) {
  const a = useAtlas();
  const motion = useEnhancedMotion();
  const [sel, setSel] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const lens = useRef<HTMLDivElement>(null);
  const look = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [lensBox, setLensBox] = useState({ w: 600, h: 900, under: 0 });
  const ph = rootsPhotos[PHOTO];
  const part = PARTS.find((p) => p.id === sel) ?? null;

  // The lens's size, and how much of its foot the card covers (where the card lies over it, on wide screens).
  useLayoutEffect(() => {
    const el = lens.current;
    const c = card.current;
    if (!el || !c) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const under = getComputedStyle(c).position === "absolute" ? Math.max(0, Math.round(r.bottom - c.getBoundingClientRect().top) + 14) : 0;
      const next = { w: Math.round(r.width), h: Math.round(r.height), under };
      setLensBox((b) => (b.w === next.w && b.h === next.h && b.under === next.under ? b : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  const box = part ? boxOf(part) : null;
  const view = lensView(box ?? OVERVIEW, lensBox, lensBox.under);
  const choose = useCallback(
    (id: string | null) => {
      setSel(id);
      if (!id) return;
      a.explore("alankaram");
      // On a phone the lens and its card sit under the photograph: bring them into view.
      const el = look.current;
      if (el && window.matchMedia("(max-width: 699px)").matches) {
        const r = el.getBoundingClientRect();
        if (r.top < 70 || r.bottom > innerHeight - 70) el.scrollIntoView({ block: "nearest", behavior: motion ? "smooth" : "auto" });
      }
    },
    [a, motion],
  );

  // Escape returns the lens to the whole.
  useEffect(() => {
    if (!sel) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setSel(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [sel]);

  return (
    <PhotoSet items={[{ id: PHOTO, caption: "The Varalakshmi alankaaram", place: "Bangalore · August 2024" }]} tone="night">
      <Xp
        id="alankaram-photo"
        className="alk-explorer"
        tone="reverent"
        prov="photo"
        provText="My photograph"
        kicker="Varalakshmi Pooja · August 2024"
        title="The alankaaram"
        lead="The Goddess, dressed for Varalakshmi Pooja in silk, jewels and garlands, among banana leaves and marigolds. Touch any part of the photograph to look closer."
        stage={
          <div className="alk-view">
            <figure className="alk-photo" data-lit={lit || undefined} style={box ? ({ "--x0": box.x0, "--x1": box.x1, "--y0": box.y0, "--y1": box.y1 } as CSSProperties) : undefined} data-sel={sel ?? undefined}>
              <span className="alk-photo-img">
                <Image src={ph.src} alt={ph.alt} fill placeholder="blur" quality={90} priority={false} sizes="(min-width: 1024px) 34vw, 80vw" style={{ objectFit: "cover" }} />
                {PARTS.map((p) =>
                  p.rects.map((r, k) => (
                    <span
                      key={`${p.id}-${k}`}
                      className="alk-hit"
                      data-part={p.id}
                      data-on={sel === p.id || undefined}
                      aria-hidden
                      style={{ left: `${r[0]}%`, top: `${r[1]}%`, width: `${n1(r[2] - r[0])}%`, height: `${n1(r[3] - r[1])}%` }}
                      onClick={() => choose(sel === p.id ? null : p.id)}
                      onPointerEnter={() => setHover(p.id)}
                      onPointerLeave={() => setHover((h) => (h === p.id ? null : h))}
                    >
                      {k === 0 && hover === p.id && <span className="alk-hit-label">{p.name}</span>}
                    </span>
                  )),
                )}
              </span>
              <span className="alk-mark alk-mark-y" aria-hidden />
              <span className="alk-mark alk-mark-x" aria-hidden />
              <figcaption className="sr-only">{ph.alt}</figcaption>
            </figure>
            <div ref={look} className="alk-look">
              <div ref={lens} className="alk-lens" data-sel={sel ?? undefined}>
                <span className="alk-lens-img" style={{ "--z": view.z, "--cx": view.cx, "--cy": view.cy } as CSSProperties} aria-hidden>
                  <Image src={ph.src} alt="" fill quality={90} sizes={LENS_SIZES} style={{ objectFit: "cover" }} />
                </span>
                <span className="alk-lens-glass" aria-hidden />
              </div>
              <div ref={card} className="alk-card" aria-live="polite">
                {part ? (
                  <div key={part.id} className="alk-card-body">
                    <p className="alk-card-name">{part.name}</p>
                    <p className="alk-card-seen">{part.seen}</p>
                    <p className="alk-card-meaning">{part.meaning}</p>
                    <div className="alk-card-foot">
                      {part.link && (
                        <a className="xp-link" href={part.link.href}>
                          {part.link.label} <span aria-hidden>→</span>
                        </a>
                      )}
                      <button type="button" className="alk-card-btn" onClick={() => setSel(null)}>
                        The whole alankaaram
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="alk-card-body">
                    <p className="alk-card-name">Look closer</p>
                    <p className="alk-card-seen">Choose a part — on the photograph, or by its name. Everything here was arranged by hand for the day.</p>
                    <div className="alk-card-foot">
                      <FullSize />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        }
        links={[
          { href: "#offering", label: "The offering tray" },
          { href: "#home-garden", label: "Flowers from Thatha's garden" },
          { href: "#banana-plant", label: "The banana plant" },
          { href: "#pooja-tray", label: "Kungumam and vibhuti" },
        ]}
      >
        <div className="alk-parts" role="group" aria-label="Parts of the alankaaram">
          {GROUPS.map((g) => (
            <div key={g.id} className="alk-group">
              <p className="alk-group-label">{g.label}</p>
              <div className="alk-chips">
                {PARTS.filter((p) => p.group === g.id).map((p) => {
                  const t = lensView(boxOf(p), { w: 300, h: 200 });
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className="alk-chip alk-part"
                      aria-pressed={sel === p.id}
                      data-hover={hover === p.id || undefined}
                      onClick={() => choose(sel === p.id ? null : p.id)}
                      onPointerEnter={() => setHover(p.id)}
                      onPointerLeave={() => setHover((h) => (h === p.id ? null : h))}
                    >
                      <span className="alk-tile" aria-hidden>
                        <span className="alk-tile-img" style={{ "--z": t.z, "--cx": t.cx, "--cy": t.cy } as CSSProperties}>
                          <Image src={ph.src} alt="" fill quality={90} sizes={LENS_SIZES} style={{ objectFit: "cover" }} />
                        </span>
                      </span>
                      <span className="alk-part-name">{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Xp>
    </PhotoSet>
  );
}

/** Her photograph, full size, in the viewer (inside the PhotoSet, where the viewer is). */
function FullSize() {
  const open = useViewerFor(PHOTO);
  return (
    <button type="button" className="alk-card-btn" onClick={(e) => open(e.currentTarget)}>
      See the photograph full size
    </button>
  );
}

/* ------------------------------------------------------------------ preparing the space, drawn */

function Altar() {
  const stage = useRef<HTMLDivElement>(null);
  const showDrawing = useInView(stage, { once: true, margin: "600px 0px" });
  const a = useAtlas();
  const motion = useEnhancedMotion();
  const placed = useCallback((t: Thing) => !!a.opened[`alk-${t}`], [a.opened]);
  const hung = useCallback((s: Slot) => !!a.opened[`alk-g-${s}`], [a.opened]);
  const lit = !!a.opened["alankaram-lamps"];
  const halves = !!a.opened["alk-coconut-halves"];
  // What was set down in this visit's sight animates in; what was already there (a reload) is simply there.
  const [fresh, setFresh] = useState<Record<string, boolean>>({});
  const [said, setSaid] = useState<string>("The space is bare — the wall, the alcove, the low table. Choose what to set in place first; there is no wrong order.");
  const [zoom, setZoom] = useState(false);
  const [callout, setCallout] = useState<CalloutId | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const sound = useCallback((k: "rustle" | "clink" | "bell") => a.audio && chime(k), [a.audio]);

  const toggle = (t: Thing) => {
    const on = !placed(t);
    a.open(`alk-${t}`, on);
    if (on) {
      a.explore("alankaram-altar");
      setFresh((f) => ({ ...f, [t]: true }));
      setSaid(THINGS.find((x) => x.id === t)!.said);
      sound(t === "lamps" || t === "trays" || t === "kalasam" ? "clink" : "rustle");
    } else {
      setSaid(`${THINGS.find((x) => x.id === t)!.label} — taken away again.`);
      // A garland can't stay on something no longer there; a lamp no longer there can't stay lit.
      SLOTS.forEach((s) => s.needs === t && a.open(`alk-g-${s.id}`, false));
      if (t === "lamps") a.open("alankaram-lamps", false);
      if (t === "kalasam") setZoom(false);
    }
  };
  const hang = (s: Slot) => {
    const on = !hung(s);
    a.open(`alk-g-${s}`, on);
    if (on) {
      a.explore("alankaram-altar");
      setFresh((f) => ({ ...f, [`g-${s}`]: true }));
      setSaid(SLOTS.find((x) => x.id === s)!.said);
      sound("rustle");
    } else setSaid("The garland, lifted down.");
  };
  const light = () => {
    if (lit) {
      a.open("alankaram-lamps", false);
      setSaid("The lamps are out. Light them again whenever you like.");
      return;
    }
    const go = () => {
      a.open("alankaram-lamps", true);
      a.explore("alankaram-lamps");
      setSaid("The lamps are lit — wick after wick — and the room takes their light.");
      sound("bell");
    };
    if (!placed("lamps")) {
      a.open("alk-lamps", true);
      setFresh((f) => ({ ...f, lamps: true }));
      timers.current.push(window.setTimeout(go, motion ? 900 : 0));
    } else go();
  };
  const everything = () => {
    const todo = THINGS.filter((t) => !placed(t.id));
    a.explore("alankaram-altar");
    todo.forEach((t, i) =>
      timers.current.push(
        window.setTimeout(
          () => {
            a.open(`alk-${t.id}`, true);
            setFresh((f) => ({ ...f, [t.id]: true }));
          },
          motion ? i * 420 : 0,
        ),
      ),
    );
    const after = motion ? todo.length * 420 + 300 : 0;
    timers.current.push(
      window.setTimeout(() => {
        SLOTS.forEach((s) => {
          a.open(`alk-g-${s.id}`, true);
        });
        setFresh((f) => ({ ...f, "g-top": true, "g-kalasam": true, "g-lamps": true }));
        setSaid("Everything in its place, and the garlands hung. Light the lamps when you are ready.");
      }, after),
    );
    if (todo.length) sound("rustle");
  };
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    THINGS.forEach((t) => a.open(`alk-${t.id}`, false));
    SLOTS.forEach((s) => a.open(`alk-g-${s.id}`, false));
    a.open("alankaram-lamps", false);
    setZoom(false);
    setCallout(null);
    setFresh({});
    setSaid("The space is bare again.");
  };
  const count = THINGS.filter((t) => placed(t.id)).length;
  // Touching the drawing: a faint shape sets that thing in its place; something already there is named again.
  const pickThing = (t: Thing) => (placed(t) ? setSaid(THINGS.find((x) => x.id === t)!.said) : toggle(t));
  const hangAt = (s: Slot) => {
    const slot = SLOTS.find((x) => x.id === s)!;
    if (slot.needs && !placed(slot.needs)) return;
    if (hung(s)) setSaid(slot.said);
    else hang(s);
  };
  // The kalasam's parts can be chosen at any time: it is set in place first if it isn't there yet.
  const lookAt = (c: CalloutId | null) => {
    if (!placed("kalasam")) {
      a.open("alk-kalasam", true);
      setFresh((f) => ({ ...f, kalasam: true }));
      sound("clink");
    }
    setZoom(true);
    setCallout(c);
    a.explore("alankaram-kalasam");
  };

  return (
    <Xp
      id="alankaram-altar"
      className="alk-altar"
      tone="reverent"
      prov="illustration"
      kicker="Before the pooja"
      title="Preparing the space"
      lead="Drawn: how many families dress the space for Varalakshmi Pooja — every home does it a little differently. Set each thing in its place."
      style={{ "--lit": lit ? 1 : 0 } as CSSProperties}
      stage={
        <div ref={stage} className="alk-altar-stage" data-zoom={zoom || undefined} data-lit={lit || undefined}>
          {showDrawing && <AltarArt placed={placed} hung={hung} fresh={fresh} lit={lit} zoom={zoom} callout={callout} onPick={pickThing} onHang={hangAt} />}
        </div>
      }
      links={[
        { href: "#alankaram", label: "Her alankaaram, the photograph" },
        { href: "#offering", label: "The offering tray" },
        { href: "#pooja-tray", label: "Kungumam and vibhuti" },
      ]}
    >
      <div className="alk-ctl">
        <p className="alk-group-label">Set in place</p>
        <div className="alk-chips">
          {THINGS.map((t) => (
            <button key={t.id} type="button" className="alk-chip" aria-pressed={placed(t.id)} onClick={() => toggle(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="alk-ctl">
        <p className="alk-group-label">Hang a garland</p>
        <div className="alk-chips">
          {SLOTS.map((s) => {
            const ready = !s.needs || placed(s.needs);
            return (
              <button key={s.id} type="button" className="alk-chip alk-chip-garland" aria-pressed={hung(s.id)} disabled={!ready} title={ready ? undefined : `Set ${THINGS.find((x) => x.id === s.needs)!.label.toLowerCase()} in place first`} onClick={() => hang(s.id)}>
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="xp-btns">
        <XpButton primary={!lit} pressed={lit} onClick={light}>
          {lit ? "The lamps are lit" : "Light the lamps"}
        </XpButton>
        <XpButton
          pressed={zoom}
          onClick={() => {
            if (zoom) {
              setZoom(false);
              setCallout(null);
            } else lookAt(null);
          }}
        >
          {zoom ? "Back to the whole space" : "Look closer at the kalasam"}
        </XpButton>
      </div>
      <div className="alk-callouts" role="group" aria-label="The kalasam, part by part" data-zoom={zoom || undefined}>
        <p className="alk-group-label">The kalasam, part by part</p>
        <div className="alk-chips">
          {CALLOUTS.map((c) => (
            <button key={c.id} type="button" className="alk-chip" aria-pressed={zoom && callout === c.id} onClick={() => (zoom && callout === c.id ? setCallout(null) : lookAt(c.id))}>
              {c.label}
            </button>
          ))}
        </div>
        <p className="xp-note">
          {zoom && callout
            ? CALLOUTS.find((c) => c.id === callout)!.text
            : "For Varalakshmi Pooja, many families dress the kalasam itself as the Goddess — with a face, silk and jewels. Here it is drawn plain, as it is before it is dressed."}
        </p>
      </div>
      <XpStatus>{said}</XpStatus>
      <div className="xp-btns">
        <XpButton onClick={everything} disabled={count === THINGS.length && SLOTS.every((s) => hung(s.id))}>
          Set everything in place
        </XpButton>
        <XpButton onClick={clear} disabled={!count && !SLOTS.some((s) => hung(s.id))}>
          Clear the space
        </XpButton>
      </div>
      <Coconut halves={halves} onTurn={(v) => a.open("alk-coconut-halves", v)} />
    </Xp>
  );
}

/* ------------------------------------------------------------------ the coconut, whole and in halves */

function Coconut({ halves, onTurn }: { halves: boolean; onTurn: (v: boolean) => void }) {
  return (
    <div id="alankaram-coconut" className="alk-coco" data-halves={halves || undefined}>
      <svg className="alk-coco-art" viewBox="0 0 220 130" role="img" aria-label={halves ? "A coconut in two clean halves, the white kernel turned up" : "A whole husked coconut, marked with turmeric and a dot of kungumam"}>
        <defs>
          <radialGradient id="alk-coco-shell" cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#a9733f" />
            <stop offset="0.6" stopColor="#6e4220" />
            <stop offset="1" stopColor="#3b2210" />
          </radialGradient>
          <radialGradient id="alk-coco-kernel" cx="0.5" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#fffdf6" />
            <stop offset="1" stopColor="#e8dfca" />
          </radialGradient>
        </defs>
        <ellipse cx="110" cy="116" rx="80" ry="7" fill="rgba(0,0,0,0.3)" />
        <g className="alk-coco-whole">
          <ellipse cx="110" cy="70" rx="38" ry="44" fill="url(#alk-coco-shell)" />
          {Array.from({ length: 14 }, (_, i) => {
            const x = n1(80 + i * 4.4);
            return <path key={i} d={`M${x} ${n1(34 + Math.abs(i - 6.5) * 2.2)} Q${n1(x + (i - 6.5) * 0.9)} 70 ${x} ${n1(108 - Math.abs(i - 6.5) * 2.2)}`} stroke="#2d1a0b" strokeOpacity="0.32" strokeWidth="0.8" fill="none" />;
          })}
          <path d="M106 28 Q110 14 116 10 Q114 20 114 28Z" fill="#8a5a2c" />
          <path d="M74 66 Q110 82 146 66 L146 78 Q110 94 74 78Z" fill="#e8b417" opacity="0.72" />
          <circle cx="110" cy="72" r="4.4" fill="#b8101c" />
        </g>
        <g className="alk-coco-halves">
          {[
            [66, -1],
            [154, 1],
          ].map(([x, s]) => (
            <g key={x} transform={`translate(${x} 82)`}>
              <path d="M-38 0 A38 30 0 0 0 38 0Z" fill="url(#alk-coco-shell)" />
              <ellipse cx="0" cy="0" rx="38" ry="11" fill="#5a3418" />
              <ellipse cx="0" cy="0.5" rx="33" ry="8.6" fill="url(#alk-coco-kernel)" />
              <ellipse cx={s * 6} cy="1" rx="18" ry="4" fill="#f4eee0" opacity="0.8" />
            </g>
          ))}
        </g>
      </svg>
      <div className="alk-coco-text">
        <p className="alk-group-label">The coconut</p>
        <p className="xp-note">
          {halves
            ? "Broken cleanly in two for the offering, its halves are set out with the fruit — as they are in my photograph."
            : "Whole, husked and marked with turmeric and kungumam, a coconut crowns the kalasam."}
        </p>
        <div className="alk-chips">
          <button type="button" className="alk-chip" aria-pressed={!halves} onClick={() => onTurn(false)}>
            Whole
          </button>
          <button type="button" className="alk-chip" aria-pressed={halves} onClick={() => onTurn(true)}>
            In halves
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ the drawing itself */

const Marigold = ({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r})`}>
    <path d={MARIGOLD.outer} fill="url(#alk-mg)" />
    <path d={MARIGOLD.mid} fill="#f9a51c" />
    <path d={MARIGOLD.inner} fill="url(#alk-mg-in)" />
    <circle r="0.13" fill="#d96f08" />
    <circle r="1" fill="url(#alk-ball)" />
  </g>
);
const Chrys = ({ x, y, r, rot = 0, white }: { x: number; y: number; r: number; rot?: number; white?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r})`}>
    <path d={CHRYS.outer} fill={white ? "#f4ecd8" : "#f2b416"} />
    <path d={CHRYS.inner} fill={white ? "#fffdf4" : "#ffd84a"} />
    <circle r="0.16" fill={white ? "#e9dcb6" : "#e3a00f"} />
    <circle r="1" fill="url(#alk-ball)" opacity="0.7" />
  </g>
);
const Rose = ({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r})`}>
    <circle r="0.95" fill="url(#alk-rose)" />
    <path d="M-0.55 0.1 A0.6 0.55 0 0 1 0.5 -0.25 M-0.35 0.38 A0.5 0.5 0 0 0 0.45 0.25 M-0.2 -0.05 A0.25 0.22 0 1 1 0.15 0.12" stroke="#5e0612" strokeWidth="0.11" fill="none" strokeLinecap="round" />
  </g>
);

const AltarArt = memo(function AltarArt({
  placed,
  hung,
  fresh,
  lit,
  zoom,
  callout,
  onPick,
  onHang,
}: {
  onPick: (t: Thing) => void;
  onHang: (s: Slot) => void;
  placed: (t: Thing) => boolean;
  hung: (s: Slot) => boolean;
  fresh: Record<string, boolean>;
  lit: boolean;
  zoom: boolean;
  callout: CalloutId | null;
}) {
  const st = (t: Thing) => ({ "data-on": placed(t) || undefined, "data-fresh": (placed(t) && fresh[t]) || undefined, onClick: () => onPick(t) });
  const desc = useMemo(() => {
    const on = THINGS.filter((t) => placed(t.id)).map((t) => t.label.toLowerCase());
    return on.length ? `A drawing of a pooja alcove, prepared with ${on.join(", ")}${lit ? ", the lamps lit" : ""}.` : "A drawing of a bare pooja alcove: a maroon wall, an arched niche and a low wooden table.";
  }, [placed, lit]);
  return (
    <svg className="alk-altar-art" viewBox="0 0 1000 800" role="img" aria-label={desc}>
      <defs>
        <linearGradient id="alk-wall" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="700">
          <stop offset="0" stopColor="#2b0e0b" />
          <stop offset="1" stopColor="#3d1410" />
        </linearGradient>
        <radialGradient id="alk-niche" cx="0.5" cy="0.62" r="0.7">
          <stop offset="0" stopColor="#4a1a10" />
          <stop offset="1" stopColor="#170705" />
        </radialGradient>
        <linearGradient id="alk-gold" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f7dc92" />
          <stop offset="0.45" stopColor="#c99436" />
          <stop offset="0.7" stopColor="#f2cf7a" />
          <stop offset="1" stopColor="#7a5216" />
        </linearGradient>
        <linearGradient id="alk-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#5a3a12" />
          <stop offset="0.25" stopColor="#b07a2a" />
          <stop offset="0.42" stopColor="#f7dc92" />
          <stop offset="0.6" stopColor="#c99436" />
          <stop offset="1" stopColor="#4e320f" />
        </linearGradient>
        <linearGradient id="alk-silver" x1="0" x2="1">
          <stop offset="0" stopColor="#5f605b" />
          <stop offset="0.25" stopColor="#b9bab3" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="0.62" stopColor="#c9cac3" />
          <stop offset="1" stopColor="#5a5b56" />
        </linearGradient>
        <linearGradient id="alk-wood" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6a3a1c" />
          <stop offset="1" stopColor="#3a1c0c" />
        </linearGradient>
        <linearGradient id="alk-floor" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="690" y2="800">
          <stop offset="0" stopColor="#24130e" />
          <stop offset="1" stopColor="#120806" />
        </linearGradient>
        <linearGradient id="alk-cloth" x1="0" x2="1">
          {Array.from({ length: 13 }, (_, i) => (
            <stop key={i} offset={n3(i / 12)} stopColor={i % 2 ? "#8c0b16" : "#c0182a"} />
          ))}
        </linearGradient>
        <pattern id="alk-zari" width="22" height="26" patternUnits="userSpaceOnUse">
          <rect width="22" height="26" fill="#d8a640" />
          <path d="M11 3 L18 13 L11 23 L4 13Z" fill="#f6dc8e" stroke="#9a6a1c" strokeWidth="0.8" />
          <circle cx="11" cy="13" r="2.2" fill="#a8101c" />
        </pattern>
        <pattern id="alk-butta" width="46" height="40" patternUnits="userSpaceOnUse">
          <circle cx="12" cy="10" r="2.4" fill="#e9b94c" opacity="0.55" />
          <circle cx="34" cy="30" r="2.4" fill="#e9b94c" opacity="0.55" />
        </pattern>
        <linearGradient id="alk-stem" x1="0" x2="1">
          <stop offset="0" stopColor="#6e9a46" />
          <stop offset="0.5" stopColor="#b9d68a" />
          <stop offset="1" stopColor="#5f8a3c" />
        </linearGradient>
        <radialGradient id="alk-mg" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#ffc93e" />
          <stop offset="0.6" stopColor="#f39212" />
          <stop offset="1" stopColor="#c45906" />
        </radialGradient>
        <radialGradient id="alk-mg-in" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffe17a" />
          <stop offset="1" stopColor="#f5a21b" />
        </radialGradient>
        <radialGradient id="alk-ball" cx="0.32" cy="0.28" r="0.85">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#3a1300" stopOpacity="0.5" />
        </radialGradient>
        <radialGradient id="alk-rose" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#e6283d" />
          <stop offset="1" stopColor="#7c0816" />
        </radialGradient>
        <radialGradient id="alk-lotus" cx="0.5" cy="0.9" r="0.9">
          <stop offset="0" stopColor="#fff0f5" />
          <stop offset="0.6" stopColor="#f59ec0" />
          <stop offset="1" stopColor="#d23f7c" />
        </radialGradient>
        <linearGradient id="alk-mango" x1="0" x2="1">
          <stop offset="0" stopColor="#1d4a1f" />
          <stop offset="0.5" stopColor="#3f7d33" />
          <stop offset="1" stopColor="#1b4520" />
        </linearGradient>
        <radialGradient id="alk-husk" cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#a87445" />
          <stop offset="0.6" stopColor="#6a3f1e" />
          <stop offset="1" stopColor="#3a210e" />
        </radialGradient>
        <radialGradient id="alk-flame" cx="0.5" cy="0.8" r="0.65">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.35" stopColor="#ffe08a" />
          <stop offset="0.75" stopColor="#ff9a3c" />
          <stop offset="1" stopColor="#e2541c" />
        </radialGradient>
        <radialGradient id="alk-glow">
          <stop offset="0" stopColor="#ffbf6a" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#ff9a48" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ff8a3c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="alk-apple" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#f05a4a" />
          <stop offset="1" stopColor="#8e1414" />
        </radialGradient>
        <radialGradient id="alk-pear" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#e7e48a" />
          <stop offset="1" stopColor="#8f9a2e" />
        </radialGradient>
        <linearGradient id="alk-banana" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fbe27a" />
          <stop offset="1" stopColor="#d6a521" />
        </linearGradient>
      </defs>

      <g className="alk-scene" style={zoom ? { transform: `translate(${ZOOM.to[0]}px, ${ZOOM.to[1]}px) scale(${ZOOM.s}) translate(${-ZOOM.x}px, ${-ZOOM.y}px)` } : undefined}>
        {/* The wall and its alcove. */}
        <rect x="-1000" y="-1200" width="3000" height="1900" fill="url(#alk-wall)" />
        <rect x="-1000" y="-1200" width="3000" height="1900" fill="url(#alk-butta)" opacity="0.5" />
        <path className="alk-niche" d="M250 560 V236 Q250 124 362 112 Q440 104 500 58 Q560 104 638 112 Q750 124 750 236 V560Z" fill="url(#alk-niche)" />
        <path d="M250 560 V236 Q250 124 362 112 Q440 104 500 58 Q560 104 638 112 Q750 124 750 236 V560" fill="none" stroke="url(#alk-gold)" strokeWidth="14" />
        <path d="M262 560 V238 Q262 136 366 124 Q444 116 500 74 Q556 116 634 124 Q738 136 738 238 V560" fill="none" stroke="#f6dc8e" strokeWidth="2" strokeDasharray="1 9" strokeLinecap="round" opacity="0.9" />
        <circle cx="500" cy="58" r="9" fill="url(#alk-gold)" />
        {/* The floor. */}
        <rect x="-1000" y="690" width="3000" height="1200" fill="url(#alk-floor)" />
        <path d="M-1000 690 H2000" stroke="#5a2c1a" strokeWidth="2" />

        {/* Banana plants, either side. */}
        <g className="alk-thing alk-leaves" {...st("leaves")}>
          {[
            { leaves: LEAVES_L, x: 170, k: "l" },
            { leaves: LEAVES_R, x: 830, k: "r" },
          ].map(({ leaves, x, k }) => (
            <g key={k} className={`alk-plant alk-plant-${k}`}>
              <path d={`M${x - 20} 700 L${x - 13} 430 Q${x} 418 ${x + 13} 430 L${x + 20} 700Z`} fill="url(#alk-stem)" />
              <path d={`M${x - 8} 700 L${x - 5} 440 M${x + 6} 700 L${x + 4} 440`} stroke="#4f7a32" strokeWidth="1.4" opacity="0.6" />
              {leaves.map((lf, i) => (
                <g key={i} className="alk-leaf" style={{ "--i": i } as CSSProperties}>
                  <path d={lf.a} fill="#3d8a42" />
                  <path d={lf.b} fill="#2a6a33" />
                  <path d={lf.veins} stroke="#9fd07a" strokeOpacity="0.22" strokeWidth="1" />
                  <path d={lf.rib} stroke="#d9eaa0" strokeWidth="3.4" fill="none" strokeLinecap="round" />
                </g>
              ))}
            </g>
          ))}
        </g>

        {/* Marigold strings, down the wall. */}
        <g className="alk-thing alk-strings" {...st("strings")}>
          {STRINGS.map((s) => (
            <g key={s.x} className="alk-string" style={{ "--i": s.i, transformOrigin: `${s.x}px 0px` } as CSSProperties}>
              <path d={`M${s.x} -1200 V${s.n * 33 + 12}`} stroke="#d8c08a" strokeWidth="1.2" />
              {Array.from({ length: s.n + UP }, (_, j) => {
                const k = j - UP;
                return <Marigold key={j} x={s.x + (k % 2 ? 1.5 : -1.5)} y={18 + k * 33} r={17} rot={(k + UP) * 37} />;
              })}
              <path d={`M${s.x} ${s.n * 33 + 8} l-5 22 M${s.x} ${s.n * 33 + 8} l5 22`} stroke="#3f8a3c" strokeWidth="3" strokeLinecap="round" />
            </g>
          ))}
        </g>

        {/* The low table. */}
        <path d="M216 520 H784 L800 560 H200Z" fill="#7a4520" />
        <rect x="200" y="560" width="600" height="130" fill="url(#alk-wood)" />
        <path d="M200 560 H800 M200 686 H800" stroke="url(#alk-gold)" strokeWidth="4" />
        <rect x="214" y="690" width="34" height="26" fill="#2e160a" />
        <rect x="752" y="690" width="34" height="26" fill="#2e160a" />

        {/* The red cloth, over the table. */}
        <g className="alk-thing alk-cloth" {...st("cloth")}>
          <path d="M210 516 H790 L808 560 H192Z" fill="#a8121f" />
          <path d="M192 558 H808 L812 702 Q797 712 782 702 Q767 712 752 702 Q737 712 722 702 Q707 712 692 702 Q677 712 662 702 Q647 712 632 702 Q617 712 602 702 Q587 712 572 702 Q557 712 542 702 Q527 712 512 702 Q497 712 482 702 Q467 712 452 702 Q437 712 422 702 Q407 712 392 702 Q377 712 362 702 Q347 712 332 702 Q317 712 302 702 Q287 712 272 702 Q257 712 242 702 Q227 712 212 702 Q200 710 188 702Z" fill="url(#alk-cloth)" />
          <rect x="190" y="560" width="620" height="130" fill="url(#alk-butta)" />
          <path d="M190 672 H810 V700 H190Z" fill="url(#alk-zari)" />
          <path d="M190 672 H810" stroke="#f6dc8e" strokeWidth="1.5" />
        </g>

        {/* Fresh flowers at the foot: a brass bowl, a lotus among roses, on leaves. */}
        <g className="alk-thing alk-flowers" {...st("flowers")}>
          {[-150, -120, -60, -30, -170, -10].map((deg, i) => (
            <path key={i} d="M0 0 C28 -12 70 -10 96 0 C70 10 28 12 0 0Z" fill="url(#alk-mango)" transform={`translate(500 742) rotate(${deg}) scale(1.1 0.9)`} />
          ))}
          <path d="M418 734 Q500 800 582 734Z" fill="url(#alk-brass)" />
          <ellipse cx="500" cy="734" rx="82" ry="16" fill="#6b4515" />
          <ellipse cx="500" cy="733" rx="76" ry="13" fill="#3a1e0c" />
          {[
            [452, 724, 0],
            [548, 724, 1],
            [470, 742, 2],
            [530, 742, 3],
          ].map(([x, y, i]) => (
            <Rose key={i} x={x} y={y} r={13} rot={i * 60} />
          ))}
          {[
            [428, 732],
            [572, 732],
            [500, 748],
          ].map(([x, y], i) => (
            <Chrys key={i} x={x} y={y} r={12} rot={i * 40} />
          ))}
          <g className="alk-lotus" transform="translate(500 724)">
            {[-60, -36, -12, 12, 36, 60].map((deg, i) => (
              <path key={i} d="M0 0 C-12 -10 -10 -34 0 -46 C10 -34 12 -10 0 0Z" fill="url(#alk-lotus)" stroke="#b8336b" strokeWidth="0.6" transform={`rotate(${deg})`} />
            ))}
            {[-20, 0, 20].map((deg, i) => (
              <path key={i} d="M0 0 C-8 -8 -7 -26 0 -36 C7 -26 8 -8 0 0Z" fill="url(#alk-lotus)" stroke="#b8336b" strokeWidth="0.6" transform={`rotate(${deg})`} />
            ))}
            <circle cy="-6" r="6" fill="#f2c94c" />
          </g>
          {[
            [232, 512],
            [768, 512],
            [300, 666],
            [700, 666],
          ].map(([x, y], i) => (
            <Marigold key={i} x={x} y={y} r={10} rot={i * 50} />
          ))}
        </g>

        {/* The kalasam, on its plate of rice. */}
        <g className="alk-thing alk-kalasam" {...st("kalasam")}>
          <g className="alk-k-part" data-part="rice" data-on={callout === "rice" || undefined}>
            <ellipse cx="500" cy="530" rx="96" ry="17" fill="url(#alk-brass)" />
            <ellipse cx="500" cy="526" rx="86" ry="12" fill="#f3ead6" />
            {RICE.map((g, i) => (
              <ellipse key={i} cx={g.x} cy={g.y} rx="2.4" ry="1" fill={i % 3 ? "#fffaf0" : "#e3d8bf"} transform={`rotate(${g.rot} ${g.x} ${g.y})`} />
            ))}
          </g>
          <g className="alk-k-part" data-part="vessel" data-on={callout === "vessel" || undefined}>
            <path d="M440 518 C398 508 390 444 428 418 C442 408 452 402 462 398 L538 398 C548 402 558 408 572 418 C610 444 602 508 560 518Z" fill="url(#alk-brass)" />
            <path d="M434 450 C470 466 530 466 566 450" stroke="#7a5216" strokeWidth="2" fill="none" opacity="0.6" />
            <path d="M444 490 C474 502 526 502 556 490" stroke="#7a5216" strokeWidth="1.6" fill="none" opacity="0.5" />
            <path d="M470 398 V382 H530 V398Z" fill="url(#alk-brass)" />
            <ellipse cx="500" cy="381" rx="44" ry="8" fill="url(#alk-brass)" />
            <ellipse cx="456" cy="436" rx="10" ry="30" fill="#fff6d6" opacity="0.28" />
          </g>
          <g className="alk-k-part" data-part="marks" data-on={callout === "marks" || undefined}>
            {[
              [468, 462],
              [500, 468],
              [532, 462],
            ].map(([x, y]) => (
              <g key={x}>
                <ellipse cx={x} cy={y} rx="9" ry="6" fill="#e8b417" opacity="0.92" />
                <circle cx={x} cy={y} r="2.8" fill="#b8101c" />
              </g>
            ))}
          </g>
          <g className="alk-k-part" data-part="mango" data-on={callout === "mango" || undefined}>
            {MANGO.map((m, i) => (
              <g key={i} transform={`translate(500 378) rotate(${m.deg})`}>
                <path d={`M0 0 C${n1(m.l * 0.3)} -13 ${n1(m.l * 0.75)} -11 ${m.l} 0 C${n1(m.l * 0.75)} 11 ${n1(m.l * 0.3)} 13 0 0Z`} fill="url(#alk-mango)" stroke="#123316" strokeWidth="0.8" />
                <path d={`M4 0 H${m.l - 6}`} stroke="#9cc46a" strokeWidth="1.1" opacity="0.7" />
              </g>
            ))}
          </g>
          <g className="alk-k-part" data-part="coconut" data-on={callout === "coconut" || undefined}>
            <ellipse cx="500" cy="338" rx="34" ry="42" fill="url(#alk-husk)" />
            {Array.from({ length: 11 }, (_, i) => {
              const x = n1(474 + i * 5.2);
              return <path key={i} d={`M${x} ${n1(302 + Math.abs(i - 5) * 2.4)} Q${n1(x + (i - 5) * 0.8)} 338 ${x} ${n1(374 - Math.abs(i - 5) * 2.4)}`} stroke="#2d1a0b" strokeOpacity="0.32" strokeWidth="0.8" fill="none" />;
            })}
            <path d="M496 298 Q500 282 507 276 Q505 288 505 298Z" fill="#8a5a2c" />
            <path d="M467 332 Q500 346 533 332 L533 344 Q500 358 467 344Z" fill="#e8b417" opacity="0.72" />
            <circle cx="500" cy="340" r="4" fill="#b8101c" />
          </g>
          <g className="alk-k-part" data-part="cloth" data-on={callout === "cloth" || undefined}>
            <path d="M466 392 Q500 404 534 392 L540 402 Q500 416 460 402Z" fill="#b3121f" />
            <path d="M494 400 L486 432 L500 424 L514 432 L506 400Z" fill="#c41e2a" />
            <path d="M462 402 Q500 414 538 402" stroke="#f6dc8e" strokeWidth="2" fill="none" />
          </g>
        </g>

        {/* Fruit on a silver plate; a coconut in halves. */}
        <g className="alk-thing alk-trays" {...st("trays")}>
          <ellipse cx="372" cy="522" rx="62" ry="12" fill="url(#alk-silver)" />
          <ellipse cx="372" cy="519" rx="54" ry="8" fill="#e6e6df" />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M${330 + k * 6} 512 Q${344 + k * 6} ${468 - k * 3} ${378 + k * 7} ${470 - k * 2} Q${360 + k * 6} ${480 - k * 2} ${338 + k * 6} 514Z`} fill="url(#alk-banana)" stroke="#9a7212" strokeWidth="0.7" />
          ))}
          <circle cx="398" cy="504" r="15" fill="url(#alk-apple)" />
          <path d="M398 490 q2 -6 6 -8" stroke="#4b2a10" strokeWidth="1.6" fill="none" />
          <circle cx="352" cy="508" r="12.5" fill="#a8262a" />
          <path d="M347 496 l5 -6 l5 6" fill="#6e1517" />
          <path d="M414 512 C404 512 402 496 410 490 C412 482 420 482 422 490 C430 496 428 512 418 512Z" fill="url(#alk-pear)" />
          {[
            [606, 512, -1],
            [650, 514, 1],
          ].map(([x, y, s]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M-21 0 A21 15 0 0 0 21 0Z" fill="url(#alk-husk)" />
              <ellipse rx="21" ry="6.5" fill="#5a3418" />
              <ellipse rx="17.5" ry="4.8" fill="#fbf6ea" />
              <ellipse cx={s * 3} rx="9" ry="2" fill="#efe6d2" />
            </g>
          ))}
        </g>

        {/* Silver lamps, either side. */}
        <g className="alk-thing alk-lamps" {...st("lamps")}>
          {[262, 738].map((cx) => (
            <g key={cx} className="alk-lamp">
              <ellipse cx={cx} cy="522" rx="46" ry="9" fill="url(#alk-silver)" />
              <path d={`M${cx - 40} 520 Q${cx} 498 ${cx + 40} 520Z`} fill="url(#alk-silver)" />
              <path d={`M${cx - 26} 504 Q${cx} 488 ${cx + 26} 504Z`} fill="url(#alk-silver)" />
              <rect x={cx - 8} y="372" width="16" height="122" fill="url(#alk-silver)" />
              {[386, 410, 434, 458].map((y) => (
                <path key={y} d={`M${cx - 8} ${y} L${cx + 8} ${y - 12}`} stroke="#6f706b" strokeWidth="1.4" opacity="0.6" />
              ))}
              {[372, 440, 492].map((y, i) => (
                <ellipse key={y} cx={cx} cy={y} rx={i === 1 ? 13 : 15} ry="5" fill="url(#alk-silver)" />
              ))}
              <path d={`M${cx - 50} 338 Q${cx} 346 ${cx + 50} 338 L${cx + 44} 350 Q${cx} 372 ${cx - 44} 350Z`} fill="url(#alk-silver)" />
              <path d={`M${cx - 56} 336 L${cx - 44} 334 L${cx - 44} 344Z M${cx + 56} 336 L${cx + 44} 334 L${cx + 44} 344Z M${cx - 6} 346 L${cx} 352 L${cx + 6} 346Z`} fill="url(#alk-silver)" />
              <rect x={cx - 4} y="300" width="8" height="40" fill="url(#alk-silver)" />
              <path d={`M${cx} 270 C${cx + 9} 280 ${cx + 10} 292 ${cx} 302 C${cx - 10} 292 ${cx - 9} 280 ${cx} 270Z`} fill="url(#alk-silver)" />
              <g className="alk-flames">
                {[
                  [cx - 50, 334, 0.7],
                  [cx - 26, 342, 0.85],
                  [cx, 346, 1],
                  [cx + 26, 342, 0.85],
                  [cx + 50, 334, 0.7],
                ].map(([x, y, s], i) => (
                  <g key={i} className="alk-flame" style={{ "--i": i + (cx > 500 ? 5 : 0), transformOrigin: `${x}px ${y}px` } as CSSProperties}>
                    <circle cx={x} cy={y - 10 * s} r={34 * s} fill="url(#alk-glow)" />
                    <path d={`M${x} ${n1(y - 28 * s)} C${n1(x + 8 * s)} ${n1(y - 14 * s)} ${n1(x + 7 * s)} ${n1(y - 2 * s)} ${x} ${y} C${n1(x - 7 * s)} ${n1(y - 2 * s)} ${n1(x - 8 * s)} ${n1(y - 14 * s)} ${x} ${n1(y - 28 * s)}Z`} fill="url(#alk-flame)" />
                  </g>
                ))}
              </g>
            </g>
          ))}
        </g>

        {/* Garlands, only where they belong. */}
        {(Object.keys(SWAGS) as Slot[]).map((slot) => (
          <g
            key={slot}
            className={`alk-thing alk-garland alk-garland-${slot}`}
            data-on={hung(slot) || undefined}
            data-ready={SLOTS.find((x) => x.id === slot)!.needs ? placed(SLOTS.find((x) => x.id === slot)!.needs!) || undefined : true}
            data-fresh={(hung(slot) && fresh[`g-${slot}`]) || undefined}
            onClick={() => onHang(slot)}
          >
            {SWAGS[slot].map((s, si) => (
              <g key={si} className="alk-swag" style={{ transformOrigin: `${(s.a[0] + s.b[0]) / 2}px ${s.a[1]}px` } as CSSProperties}>
                <path d={swagPath(s)} stroke="#e8dcc0" strokeWidth="1.2" fill="none" />
                {SWAG_FLOWERS[slot][si].map((f, i) =>
                  f.kind === "rose" ? <Rose key={i} x={f.x} y={f.y} r={f.r} rot={f.rot} /> : <Chrys key={i} x={f.x} y={f.y} r={f.r} rot={f.rot} white={f.kind === "white"} />,
                )}
                <circle cx={s.a[0]} cy={s.a[1]} r="3" fill="url(#alk-gold)" />
                <circle cx={s.b[0]} cy={s.b[1]} r="3" fill="url(#alk-gold)" />
              </g>
            ))}
          </g>
        ))}

        {/* The lamps' light, over everything. */}
        <g className="alk-light" aria-hidden>
          <rect width="1000" height="800" fill="url(#alk-glow)" opacity="0.7" />
          <circle cx="262" cy="330" r="300" fill="url(#alk-glow)" />
          <circle cx="738" cy="330" r="300" fill="url(#alk-glow)" />
          <ellipse cx="500" cy="740" rx="420" ry="70" fill="url(#alk-glow)" />
        </g>
      </g>

      {/* Close in on the kalasam: its parts, named. */}
      <g className="alk-callout-art" aria-hidden>
        {CALLOUTS.map((c) => {
          const [px, py] = zoomed(c.at);
          const lx = c.side === "l" ? 30 : 970;
          const elbow = c.side === "l" ? 276 : 724;
          return (
            <g key={c.id} className="alk-callout" data-on={callout === c.id || undefined}>
              <path d={`M${px} ${py} L${elbow} ${c.y} H${lx}`} stroke="#f1d38a" strokeWidth="1.4" fill="none" />
              <circle cx={px} cy={py} r="4" fill="#f1d38a" />
              <text x={lx} y={c.y - 8} textAnchor={c.side === "l" ? "start" : "end"} className="alk-callout-text">
                {c.label}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
});
