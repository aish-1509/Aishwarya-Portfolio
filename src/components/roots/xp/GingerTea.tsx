"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime, type Sound } from "@/components/roots/home/sound";
import { seeded } from "@/components/roots/home/Street";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";
import { Xp, XpButton, XpStatus, XpSteps, useDrag } from "@/components/roots/xp/Xp";

/**
 * Ginger, sukku and clove tea, made from scratch on a granite counter in the afternoon light. Open the tins
 * for what goes in — fresh ginger and sukku (dried ginger) look and behave differently, cloves are buds on
 * their stems, cardamom splits to its seeds — crush them under a stone pestle, pour water into the pan and
 * light the stove, tip the spices in and watch the water turn gold, add the tea and the milk (it swirls, and
 * the colour turns to caramel), let it rise once, then carry the pan over and tilt it to strain the tea into a
 * steel tumbler. The cup then waits at the monsoon window too (Window.tsx reads `tea-poured`, `tea-milk`,
 * `tea-jaggery`). One drawing, one camera: it frames each step whatever the stage's shape — a wide band on a
 * large screen, nearly square on a phone. Every drag has a button or a slider that does the same. Time is
 * compressed — nothing waits a real minute. An illustration of how such tea is commonly made, customisable;
 * not a family recipe.
 */

/* ------------------------------------------------------------------ the scene's measures */

const W = 1200;
const n1 = (v: number) => +v.toFixed(1);
const n2 = (v: number) => +v.toFixed(2);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ROW = 374; // the back row of tins stands on this line
const COUNTER = 300; // where the counter meets the wall
const EDGE = 642; // the counter's front edge

// The pan on the stove, and the lip it pours from (the pivot it tilts round).
const PX = 760;
const RIM = 372;
const PRX = 94;
const PRY = 32;
const PBOT = 452;
const PBRX = 88;
const PBRY = 29;
const DEPTH = 64; // how far the liquid's surface travels from full to empty
const LIP = { x: PX + PRX + 8, y: RIM + 1 };
/** The end of the pan's long handle — the grip that is lifted to pour. */
const HANDLE = { x: PX - PRX - 150, y: RIM + 44 };
/** Where the pan is carried to strain it: off the stove, its lip just above the strainer. */
const CARRY = { x: 140, y: 47 };
const BY = 478; // the burner, under the pan

// The steel tumbler and its strainer, front right.
const TX = 1040;
const TRY = 488;
const TBOT = 612;
const TRX = 38;
const TRRY = 13;
const TBRX = 32;
const TBRY = 11;
const TD = 124; // the tumbler's depth, for its tea
/** The small steel plate the strainer rests on, before and after. */
const PLATE = { x: 1152, y: 610 };

// The stone mortar, front left; the small bowl the crushed spices go into; the milk pan.
const MX = 220;
const MY = 492;
const MS = 0.74; // the mortar is drawn at full size and set down smaller
const KX = 398;
const KY = 604;
const MPX = 548;
const MPY = 590;

/* ------------------------------------------------------------------ the camera */

/** Where the hands go to crush: the mortar, in scene units (x, y, w, h). */
const MHIT = [100, 372, 250, 236] as const;

/** What each step must show (scene units: x0, y0, x1, y1). The camera fits it to the stage, whatever its shape. */
const SHOT: readonly (readonly [number, number, number, number, number])[] = [
  // x0, y0, x1, y1, and where a view shorter or taller than that sits on it (0 its top, 1 its bottom)
  [24, 150, 1176, 640, 0.9], // choose: the whole counter, and the wall above it for the close look
  [100, 336, 470, 642, 0.5], // crush: the mortar and its pestle, the small bowl beside it
  [560, 238, 960, 500, 0.5], // boil: the pan on the stove, the water poured in from above
  [560, 238, 960, 500, 0.5], // steep
  [540, 222, 1000, 604, 0.5], // tea and milk: the milk pan comes in from the front
  [690, 286, 1180, 640, 0.5], // strain: the pan carried over to the tumbler
  [900, 330, 1238, 652, 0.5], // the cup, the pan back on the stove, the strainer set down beside it
];
/** On a narrow stage (a phone), the first look is at the spices and the mortar rather than the whole counter. */
const NARROW: Partial<Record<number, readonly [number, number, number, number, number]>> = { 0: [24, 280, 610, 646, 0.75] };
/** How far the camera may look round the counter: at the sides, never past the things on it. */
const ROOM = { x0: -40, y0: -320, x1: 1240, y1: 1000 };
const MAXZOOM = 3.4;
/** The stage's shape before it is measured (the server's render, and the first in the browser). */
const AR0 = 2.2;

type Cam = { s: number; x: number; y: number; w: number; h: number };
function cam(i: number, ar: number): Cam {
  const [x0, y0, x1, y1, ay] = (ar < 1.6 && NARROW[i]) || SHOT[i];
  const vh = W / ar;
  let s = Math.min(W / (x1 - x0), vh / (y1 - y0), MAXZOOM);
  s = Math.max(s, W / (ROOM.x1 - ROOM.x0), vh / (ROOM.y1 - ROOM.y0));
  const w = W / s;
  const h = vh / s;
  return { s, w, h, x: clamp((x0 + x1) / 2 - w / 2, ROOM.x0, ROOM.x1 - w), y: clamp(y0 + (y1 - y0 - h) * ay, ROOM.y0, ROOM.y1 - h) };
}
const camTransform = (c: Cam) => `translate(${n2(-c.x * c.s)}px, ${n2(-c.y * c.s)}px) scale(${+c.s.toFixed(4)})`;
/** A rect of the scene as a box on the stage (in percent), under a camera. */
const onStage = (c: Cam, x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `${n2(((x - c.x) / c.w) * 100)}%`,
  top: `${n2(((y - c.y) / c.h) * 100)}%`,
  width: `${n2((w / c.w) * 100)}%`,
  height: `${n2((h / c.h) * 100)}%`,
});

/* ------------------------------------------------------------------ what goes in */

type Ing = "ginger" | "sukku" | "clove" | "cardamom" | "pepper" | "cinnamon" | "tulasi" | "tea" | "sugar" | "jaggery";
type Vessel = "basket" | "brass" | "steel" | "ceramic" | "bowl";
type Sweet = "sugar" | "jaggery" | null;
const SPICES = ["ginger", "sukku", "clove", "cardamom", "pepper", "cinnamon", "tulasi"] as const;
type Spice = (typeof SPICES)[number];

const ING: Record<Ing, { name: string; short: string; note: string; x: number; r: number; h: number; vessel: Vessel; crush?: boolean }> = {
  ginger: { name: "Fresh ginger", short: "ginger", note: "A knobbly rhizome under thin tan skin — pale yellow and fibrous inside. Crushed, it is juicy and sharp.", x: 66, r: 34, h: 24, vessel: "basket", crush: true },
  sukku: { name: "Sukku", short: "sukku", note: "Dried ginger — paler, wrinkled and hard. Warmer and more pungent than fresh.", x: 146, r: 28, h: 44, vessel: "brass", crush: true },
  clove: { name: "Cloves", short: "cloves", note: "Dried flower buds: a stem, four pointed sepals, and the round bud they hold.", x: 222, r: 25, h: 34, vessel: "steel", crush: true },
  cardamom: { name: "Green cardamom", short: "cardamom", note: "Ribbed, three-sided pods. Split, they show small dark seeds — that is where the scent is.", x: 296, r: 25, h: 40, vessel: "brass", crush: true },
  pepper: { name: "Black pepper", short: "pepper", note: "Dried, wrinkled peppercorns. A few, cracked, for heat.", x: 370, r: 24, h: 32, vessel: "steel", crush: true },
  cinnamon: { name: "Cinnamon", short: "cinnamon", note: "Rolled bark. A small piece is plenty.", x: 446, r: 27, h: 50, vessel: "ceramic", crush: true },
  tulasi: { name: "Tulasi", short: "tulasi", note: "Holy basil — a few fresh leaves, added whole.", x: 528, r: 32, h: 15, vessel: "bowl" },
  tea: { name: "Tea leaves", short: "tea", note: "CTC tea — small rolled granules, the kind many Indian homes use for strong tea.", x: 978, r: 30, h: 58, vessel: "steel" },
  sugar: { name: "Sugar", short: "sugar", note: "A spoonful, stirred in with the milk.", x: 1056, r: 27, h: 42, vessel: "steel" },
  jaggery: { name: "Jaggery", short: "jaggery", note: "Unrefined sugar, golden-brown — grated in once the flame is down, as many cooks do with milky tea. It deepens the colour a little.", x: 1132, r: 27, h: 38, vessel: "brass" },
};
const MILK_NOTE = "Added once the tea has brewed dark — it swirls in, and the colour turns to caramel.";
const DEFAULT: Record<Spice, boolean> = { ginger: true, sukku: true, clove: true, cardamom: true, pepper: false, cinnamon: false, tulasi: false };

const STEPS = [
  { id: "choose", label: "Choose" },
  { id: "crush", label: "Crush" },
  { id: "boil", label: "Boil" },
  { id: "steep", label: "Steep" },
  { id: "brew", label: "Tea and milk" },
  { id: "strain", label: "Strain" },
  { id: "cup", label: "The cup" },
] as const;

/** What the panel says on arriving at each step. */
const ARRIVE = [
  "Open the tins for what you’d like in it — ginger, sukku, cloves and cardamom make this tea.",
  "Drag the pestle round the mortar to crush them — or press Crush.",
  "Pour the water into the pan, then light the stove.",
  "Tip the crushed spices into the boiling water.",
  "Now the tea leaves.",
  "Carried over to the tumbler. Tilt the pan — lift its handle — to strain it.",
  "Your tea.",
];

/** One cup's state: what was chosen, and how far each step has gone (0 not yet, 1 happening, 2 done). */
type Brew = {
  stage: number;
  chosen: Record<Spice, boolean>;
  milk: boolean;
  sweet: Sweet;
  inspect: Ing | "milk" | null;
  crush: number;
  gathered: boolean;
  water: 0 | 1 | 2;
  flame: 0 | 1 | 2;
  boil: 0 | 1 | 2;
  spices: 0 | 1 | 2;
  steep: boolean;
  tea: 0 | 1 | 2;
  milkIn: 0 | 1 | 2;
  sweetIn: 0 | 1 | 2;
  rise: 0 | 1 | 2;
  poured: boolean;
  lifted: boolean;
};

const fresh = (chosen: Record<Spice, boolean> = DEFAULT, milk = true, sweet: Sweet = "sugar"): Brew => ({
  stage: 0,
  chosen,
  milk,
  sweet,
  inspect: null,
  crush: 0,
  gathered: false,
  water: 0,
  flame: 0,
  boil: 0,
  spices: 0,
  steep: false,
  tea: 0,
  milkIn: 0,
  sweetIn: 0,
  rise: 0,
  poured: false,
  lifted: false,
});

const hasCrush = (c: Record<Spice, boolean>) => SPICES.some((k) => c[k] && ING[k].crush);
const hasSpices = (c: Record<Spice, boolean>) => SPICES.some((k) => c[k]);

/** The state at the start of step i, with every step before it done — for going back to a step. */
function startOf(i: number, b: Brew): Brew {
  const s = fresh(b.chosen, b.milk, b.sweet);
  s.stage = i;
  if (i > 1) Object.assign(s, { crush: 1, gathered: true });
  if (i > 2) Object.assign(s, { water: 2, flame: 2, boil: 2 });
  if (i > 3) Object.assign(s, { spices: hasSpices(b.chosen) ? 2 : 0, steep: true });
  if (i > 4) Object.assign(s, { tea: 2, milkIn: b.milk ? 2 : 0, sweetIn: b.sweet ? 2 : 0, rise: 2, flame: 0 });
  if (i > 5) Object.assign(s, { poured: true });
  return s;
}

/** What changes on arriving at step i by going on from the step before. */
function arrive(i: number, s: Brew): Partial<Brew> {
  const p: Partial<Brew> = { stage: i, inspect: null };
  if (i === 2) Object.assign(p, { crush: 1, gathered: true });
  if (i === 4 && !hasSpices(s.chosen)) p.steep = true;
  if (i === 5) p.flame = 0;
  return p;
}

/** The colour of what is in the pan, step by step. */
function liquor(b: Brew) {
  const jag = b.sweet === "jaggery" && b.sweetIn > 0;
  if (b.tea === 2 && b.milkIn > 0) return { fill: jag ? "#a4663a" : "#b97b45", o: 1 };
  if (b.tea === 2) return { fill: jag ? "#5e230d" : "#6a2911", o: 0.95 };
  if (b.tea === 1) return { fill: "#8a4a1c", o: 0.88 };
  if (b.spices === 2 && b.steep) return { fill: "#b8862f", o: 0.74 };
  if (b.spices > 0) return { fill: "#c7a55a", o: 0.6 };
  return { fill: "#a7bcc8", o: 0.4 };
}

/** The liquid's level in the pan (0 empty – 1 at the rim). */
function level(b: Brew) {
  if (b.water === 0 || b.poured) return 0;
  let l = 0.66;
  if (b.milkIn > 0) l += 0.12;
  if (b.rise === 1) l = 0.95;
  return l;
}

/* ------------------------------------------------------------------ seeded detail */

const rb = seeded(523);
const inEllipse = (rx: number, ry: number) => {
  const t = rb() * Math.PI * 2;
  const r = Math.sqrt(rb());
  return [n1(Math.cos(t) * r * rx), n1(Math.sin(t) * r * ry)] as const;
};
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rb() * xs.length)];

// The granite's flecks, tiled.
const FLECKS = Array.from({ length: 120 }, () => ({ x: n1(rb() * 150), y: n1(rb() * 96), r: n2(0.35 + rb() * 0.95), c: rb() < 0.12 ? pick(["#8c8478", "#b49a6a", "#6f6a66"]) : pick(["#2e2b30", "#38353a", "#454147", "#4f4a50", "#262428"]) }));
const MOTTLE = Array.from({ length: 8 }, () => ({ x: n1(rb() * 150), y: n1(rb() * 96), rx: n1(10 + rb() * 18), ry: n1(5 + rb() * 9), c: pick(["#2b282d", "#121013", "#24212a"]) }));
// What shows in each opened tin, seen from above (in the tin's opening, centred).
const PILES: Record<Ing, { x: number; y: number; a: number; s: number; c: string }[]> = Object.fromEntries(
  (Object.keys(ING) as Ing[]).map((k) => {
    const { r } = ING[k];
    const n = { ginger: 4, sukku: 4, clove: 16, cardamom: 11, pepper: 26, cinnamon: 3, tulasi: 9, tea: 70, sugar: 46, jaggery: 3 }[k];
    return [
      k,
      Array.from({ length: n }, () => {
        const [x, y] = inEllipse(r * 0.66, r * 0.17);
        return { x, y, a: Math.round(rb() * 360), s: n2(0.8 + rb() * 0.4), c: pick({ tea: ["#2a1a10", "#3a2414", "#4b2e17", "#1f130b"], sugar: ["#fbfaf5", "#ecebe4", "#ffffff"], pepper: ["#1d1915", "#2b2520", "#151210"] }[k as "tea"] ?? ["#000"]) };
      }),
    ];
  }),
) as Record<Ing, { x: number; y: number; a: number; s: number; c: string }[]>;
// Bubbles on the surface of the pan (in the surface's own frame: its centre at 0,0, radius ~100 × 27).
const BUBBLES = Array.from({ length: 30 }, (_, i) => {
  const edge = i < 12;
  const t = rb() * Math.PI * 2;
  const r = edge ? 0.8 + rb() * 0.14 : Math.sqrt(rb()) * 0.78;
  return { x: n1(Math.cos(t) * r * 96), y: n1(Math.sin(t) * r * 24), r: n2(edge ? 1.6 + rb() * 1.6 : 2 + rb() * 3.6), d: n2(rb() * 1.6), t: n2(0.7 + rb() * 0.9), edge };
});
const FROTH = Array.from({ length: 46 }, () => {
  const t = rb() * Math.PI * 2;
  const r = 0.78 + rb() * 0.2;
  return { x: n1(Math.cos(t) * r * 98), y: n1(Math.sin(t) * r * 25), r: n2(1.2 + rb() * 2.6) };
});
// What drifts on the surface once the spices are in (in an unsquashed frame — the group flattens it).
const DRIFT = Array.from({ length: 14 }, (_, i) => ({ a: n1((i / 14) * 360 + rb() * 18), r: n1(26 + rb() * 58), k: i % 5, rot: Math.round(rb() * 360) }));
// The pieces that fall from the bowl, the spoon and the strainer's catch.
const FALL = Array.from({ length: 18 }, () => ({ dx: n1(-10 + rb() * 40), dy: n1(40 + rb() * 22), d: n2(rb() * 0.5), k: Math.floor(rb() * 5) }));
const GRAINS = Array.from({ length: 22 }, () => ({ dx: n1(-12 + rb() * 26), dy: n1(52 + rb() * 18), d: n2(rb() * 0.45) }));
const CATCH = Array.from({ length: 34 }, () => {
  const [x, y] = inEllipse(22, 5.4);
  return { x, y, r: n2(0.9 + rb() * 1.5), c: pick(["#2a170c", "#3a2212", "#4b2c16", "#c9a46a", "#6f8a43"]) };
});
const HEAP = Array.from({ length: 30 }, () => {
  const [x, y] = inEllipse(24, 6);
  return { x, y, r: n2(0.9 + rb() * 1.7), c: pick(["#c9a46a", "#b88f55", "#e0c48c", "#6f8a43", "#5e2e14", "#d9cfb2"]) };
});

/* ------------------------------------------------------------------ the component */

export function GingerTea({
  title = "Ginger, sukku and clove tea",
  lead = "Fresh ginger and sukku, cloves and cardamom, boiled strong and strained — choose what goes in, and make a cup.",
}: {
  title?: string;
  lead?: string;
}) {
  const a = useAtlas();
  const enhanced = useEnhancedMotion();
  const p = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [b, setB] = useState<Brew>(() => fresh());
  const [say, setSay] = useState<string>(ARRIVE[0]);
  /** The brew as last drawn — read by handlers and timers, so no decision is made inside a state update. */
  const live = useRef(b);
  const timers = useRef<number[]>([]);
  const touched = useRef(false);
  const calm = useRef(!enhanced);
  const audio = useRef(a.audio);
  const atlas = useRef(a);
  useLayoutEffect(() => {
    live.current = b;
    calm.current = !enhanced;
    audio.current = a.audio;
    atlas.current = a;
  }, [b, enhanced, a]);

  /** A beat later — or at once, in calm modes. */
  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, calm.current ? Math.min(ms, 40) : ms));
  }, [calm]);
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const set = useCallback((patch: Partial<Brew> | ((s: Brew) => Partial<Brew>)) => setB((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) })), []);
  const sound = useCallback((k: Sound) => {
    if (audio.current) chime(k);
  }, [audio]);
  const touch = useCallback(() => {
    if (touched.current) return;
    touched.current = true;
    atlas.current.explore("ginger-tea");
  }, [atlas]);

  // The stage's shape, so the camera can frame each step to fill it.
  const stageEl = useRef<HTMLDivElement>(null);
  const [ar, setAr] = useState(AR0);
  useEffect(() => {
    const el = stageEl.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) return;
      const v = +(r.width / r.height).toFixed(3);
      setAr((o) => (Math.abs(o - v) / o > 0.004 ? v : o));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // A cup already made this visit: come back to it, poured, as it was made.
  const madeBefore = !!a.opened["tea-poured"];
  const madeMilk = a.opened["tea-milk"] !== false;
  const madeSweet: Sweet = a.opened["tea-jaggery"] ? "jaggery" : a.opened["tea-unsweet"] ? null : "sugar";
  useEffect(() => {
    if (!madeBefore || touched.current) return;
    setB((s) => (s.stage === 0 ? startOf(6, { ...s, milk: madeMilk, sweet: madeSweet }) : s));
    setSay("Your tea, from earlier — still warm. Or make another.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [madeBefore]);

  /* ---------------------------------------------- step by step */

  // A finished step leads on by itself, after a breath.
  const advance = useCallback(
    (from: number, ms: number) =>
      later(ms, () => {
        const s = live.current;
        if (s.stage !== from) return;
        let to = from + 1;
        if (to === 1 && !hasCrush(s.chosen)) to = 2;
        if (to === 3 && !hasSpices(s.chosen)) to = 4;
        setB((cur) => (cur.stage !== from ? cur : { ...cur, ...arrive(to, cur) }));
        setSay(ARRIVE[to]);
      }),
    [later, live],
  );

  const toggleSpice = (k: Spice) => {
    touch();
    const on = !live.current.chosen[k];
    set((s) => ({ chosen: { ...s.chosen, [k]: on }, inspect: k }));
    setSay(on ? `${ING[k].name} — in.` : `${ING[k].name} — left out.`);
    sound("lid");
  };
  const toggleMilk = () => {
    touch();
    const on = !live.current.milk;
    set({ milk: on, inspect: "milk" });
    setSay(on ? "With milk." : "No milk — a dark, clear tea.");
  };
  const chooseSweet = (v: Sweet) => {
    touch();
    set({ sweet: v, inspect: v });
    setSay(v === "sugar" ? "Sweetened with sugar." : v === "jaggery" ? "Sweetened with jaggery." : "No sugar.");
    if (v) sound("lid");
  };
  const inspectTea = () => {
    touch();
    set({ inspect: "tea" });
    setSay("Tea leaves — they go in after the spices.");
    sound("lid");
  };

  const rose = useRef(false);
  const crushed = useRef(0);
  const begin = () => {
    touch();
    clear();
    rose.current = false;
    crushed.current = 0;
    const s = live.current;
    const to = hasCrush(s.chosen) ? 1 : 2;
    setB(startOf(to, s));
    setSay(to === 1 ? ARRIVE[1] : "Nothing to crush — pour the water into the pan, then light the stove.");
  };

  // Crushing: called as the pestle moves (or as the button turns it once round the bowl).
  const addCrush = useCallback(
    (d: number) => {
      const before = crushed.current;
      if (before >= 1 || live.current.stage !== 1) return;
      const sum = clamp(before + d);
      const c = sum > 0.996 ? 1 : sum;
      crushed.current = c;
      // Quantised, so the mortar redraws a few dozen times in all, not on every move.
      if (Math.floor(c * 40) !== Math.floor(before * 40) || c === 1) setB((s) => ({ ...s, crush: c }));
      if (Math.floor(c * 6) !== Math.floor(before * 6)) sound("crunch");
      if (c < 0.34) setSay("The cardamom pods split open…");
      else if (c < 0.72) setSay("The ginger flattens, its juice running…");
      else if (c < 1) setSay("Nearly there — the cloves broken, the sukku in pieces.");
      if (c >= 1) {
        setSay("Crushed — and gathered into a small bowl.");
        later(520, () => setB((s) => ({ ...s, gathered: true })));
        advance(1, 1700);
      }
    },
    [advance, later, live, sound],
  );

  const pourWater = () => {
    if (live.current.water) return;
    touch();
    set({ water: 1 });
    setSay("Water, into the pan…");
    sound("pour");
    later(1800, () => {
      set({ water: 2 });
      setSay("Now light the stove.");
    });
  };
  const light = () => {
    const s = live.current;
    if (s.water < 2 || s.flame) return;
    touch();
    set({ flame: 2 });
    setSay("The flame catches…");
    later(900, () => {
      set({ boil: 1 });
      setSay("Small bubbles, at the edge of the pan.");
      sound("bubble");
    });
    later(2500, () => {
      set({ boil: 2 });
      setSay("A rolling boil.");
      sound("bubble");
      later(220, () => sound("bubble"));
    });
    advance(2, 3500);
  };
  const tipSpices = () => {
    if (live.current.spices) return;
    touch();
    set({ spices: 1 });
    setSay("In they go…");
    sound("pour");
    later(1600, () => {
      set({ spices: 2 });
      setSay("They steep — the water turns gold.");
    });
    later(3500, () => {
      set({ steep: true });
      setSay("Golden, and fragrant. Now the tea.");
    });
    advance(3, 4500);
  };
  const addTea = () => {
    if (live.current.tea) return;
    touch();
    set({ tea: 1 });
    setSay("The tea leaves go in…");
    sound("clink");
    later(1600, () => {
      set({ tea: 2 });
      const s = live.current;
      setSay(s.milk ? "Dark and strong. Now the milk." : s.sweet === "sugar" ? "Dark and strong — the sugar, if you like." : "Dark and strong.");
    });
  };
  const pourMilk = () => {
    const s = live.current;
    if (s.tea < 2 || s.milkIn) return;
    touch();
    set({ milkIn: 1 });
    setSay("The milk swirls in…");
    sound("pour");
    later(2300, () => {
      set({ milkIn: 2 });
      setSay("Caramel now.");
    });
  };
  const addSweet = () => {
    const s = live.current;
    if (!s.sweet || s.sweetIn || s.tea < 2 || (s.sweet === "jaggery" && s.rise < 2)) return;
    touch();
    set(s.sweet === "jaggery" ? { sweetIn: 1, flame: 0 } : { sweetIn: 1 });
    setSay(s.sweet === "jaggery" ? "Jaggery, grated in off the boil…" : "A spoon of sugar…");
    sound("clink");
    later(1200, () => set({ sweetIn: 2 }));
  };

  // Once everything that boils with it is in, it rises once — and the flame is turned down.
  useEffect(() => {
    if (b.stage !== 4 || b.tea !== 2 || rose.current) return;
    if ((b.milk && b.milkIn !== 2) || (b.sweet === "sugar" && b.sweetIn !== 2)) return;
    rose.current = true;
    later(500, () => {
      set({ rise: 1 });
      setSay("It rises once…");
      sound("bubble");
    });
    later(2400, () => {
      set({ rise: 2, flame: 1 });
      setSay(live.current.sweet === "jaggery" ? "…and the flame is turned down. Now the jaggery, off the boil." : "…and the flame is turned down. Strain it.");
    });
  }, [b.stage, b.tea, b.milk, b.milkIn, b.sweet, b.sweetIn, later, set, sound, live]);
  useEffect(() => {
    if (b.stage !== 4 || b.rise !== 2 || (b.sweet === "jaggery" && b.sweetIn !== 2)) return;
    advance(4, 1300);
  }, [b.stage, b.rise, b.sweet, b.sweetIn, advance]);

  const done = useCallback(() => {
    const s = live.current;
    const at = atlas.current;
    at.open("tea-poured");
    at.open("tea-milk", s.milk);
    at.open("tea-jaggery", s.sweet === "jaggery");
    at.open("tea-unsweet", s.sweet === null);
    at.explore("ginger-tea");
    set({ poured: true });
    setSay("Strained. The leaves and spices stay behind in the strainer.");
    sound("clink");
    later(1300, () => setB((cur) => (cur.stage === 5 ? { ...cur, stage: 6 } : cur)));
  }, [atlas, later, live, set, sound]);

  const again = () => {
    clear();
    rose.current = false;
    crushed.current = 0;
    setB((s) => fresh(s.chosen, s.milk, s.sweet));
    setSay("Another cup. Open the tins for what goes in.");
  };
  const back = (i: number) => {
    if (i >= live.current.stage) return;
    clear();
    rose.current = i > 4;
    crushed.current = i > 1 ? 1 : 0;
    setB((s) => startOf(i, s));
    setSay(["Choose again — open the tins.", "Crush them again.", "Pour the water, then light the stove.", "Tip in the spices.", "Add the tea leaves.", ARRIVE[5], "Your tea."][i]);
  };

  const lift = () => {
    const up = !live.current.lifted;
    set({ lifted: up });
    if (up) sound("clink");
    setSay(up ? "Careful — it’s hot. Ginger and steam." : "Set down, still steaming.");
  };

  /* ---------------------------------------------- the strain: a drag, a slider or a button */

  const strain = useRef({ tilt: 0, target: 0, dragging: false, base: 0, poured: 0, raf: 0, last: 0, done: false });
  const panG = useRef<SVGGElement>(null);
  const panSurf = useRef<SVGGElement>(null);
  const streamP = useRef<SVGPathElement>(null);
  const streamHi = useRef<SVGPathElement>(null);
  const cupSurf = useRef<SVGGElement>(null);
  const catchG = useRef<SVGGElement>(null);
  const splash = useRef<SVGGElement>(null);
  const tiltIn = useRef<HTMLInputElement>(null);
  const doneRef = useRef(done);
  useLayoutEffect(() => { doneRef.current = done; }, [done]);

  /** Draws the strain as it is: the pan's tilt, the liquid kept level and running low, the stream, the cup filling. */
  const paintStrain = useCallback((tilt: number, rate: number, poured: number) => {
    panG.current?.setAttribute("transform", `rotate(${n2(tilt)} ${LIP.x} ${LIP.y})`);
    const sf = panSurf.current;
    if (sf) {
      // The surface stays level as the pan tips: counter-turned, drawn toward the lip, lower as it empties.
      const l = 0.74 * (1 - poured);
      sf.style.transform = `translate(${n1(tilt * 0.62)}px, ${n1((1 - l) * DEPTH - tilt * 0.1)}px) rotate(${n2(-tilt * 0.9)}deg)`;
      sf.style.opacity = poured > 0.985 ? "0" : "1";
    }
    const s = streamP.current;
    const hi = streamHi.current;
    if (s && hi) {
      const on = rate > 0.02 && poured < 1;
      s.style.opacity = on ? "1" : "0";
      hi.style.opacity = on ? "0.7" : "0";
      if (on) {
        const x0 = LIP.x + CARRY.x + 2;
        const y0 = LIP.y + CARRY.y + 2;
        const x1 = TX - 16 + 12 * rate;
        const y1 = TRY - 7;
        s.setAttribute("d", stream(x0, y0, x1, y1, 2.4 + 5.6 * rate, 1.5 + 2.6 * rate));
        hi.setAttribute("d", `M${n1(x0 + 1)} ${n1(y0 + 1)} Q${n1(x0 + (x1 - x0) * 0.7)} ${n1(y0 + 2)} ${n1(x1 - 1)} ${n1(y1)}`);
      }
    }
    if (splash.current) splash.current.style.opacity = rate > 0.02 && poured < 1 ? String(n2(0.4 + rate * 0.6)) : "0";
    cupSurf.current?.setAttribute("transform", `translate(0 ${n1((1 - poured * 0.9) * TD)})`);
    cupSurf.current?.setAttribute("opacity", poured > 0.02 ? "1" : "0");
    catchG.current?.setAttribute("opacity", String(n2(Math.min(1, poured * 1.4))));
    if (tiltIn.current && strain.current.dragging) {
      tiltIn.current.value = String(Math.round(tilt / 4) * 4);
      tiltIn.current.style.setProperty("--v", String(n2(Math.min(1, tilt / 56))));
    }
  }, []);

  const kick = useCallback(() => {
    const L = strain.current;
    if (L.raf) return;
    L.last = performance.now();
    const loop = (now: number) => {
      L.raf = 0;
      const dt = Math.min(0.05, (now - L.last) / 1000);
      L.last = now;
      if (!L.dragging) L.tilt += (L.target - L.tilt) * (1 - Math.exp(-dt / (calm.current ? 0.02 : 0.22)));
      // A full pan pours at a small tilt; the emptier it gets, the further it has to tip.
      const rate = L.poured < 1 ? clamp((L.tilt - (10 + 36 * L.poured)) / 14) : 0;
      L.poured = Math.min(1, L.poured + rate * dt * 0.42);
      paintStrain(L.tilt, rate, L.poured);
      if (L.poured >= 1 && !L.done) {
        L.done = true;
        L.target = 0;
        L.dragging = false;
        doneRef.current();
      }
      const idle = !L.dragging && Math.abs(L.tilt - L.target) < 0.05 && rate === 0;
      if (!idle) L.raf = requestAnimationFrame(loop);
      else {
        L.tilt = L.target;
        paintStrain(L.tilt, 0, L.poured);
      }
    };
    L.raf = requestAnimationFrame(loop);
  }, [calm, doneRef, paintStrain]);

  // Entering the strain step: the pan upright and full, the tumbler empty. Leaving it: stop.
  useEffect(() => {
    const L = strain.current;
    if (b.stage === 5 && !b.poured) {
      Object.assign(L, { tilt: 0, target: 0, dragging: false, poured: 0, done: false });
      paintStrain(0, 0, 0);
      if (tiltIn.current) tiltIn.current.value = "0";
    }
    if (b.stage !== 5) {
      cancelAnimationFrame(L.raf);
      L.raf = 0;
      panG.current?.removeAttribute("transform");
      if (panSurf.current) panSurf.current.style.removeProperty("transform");
      if (streamP.current) streamP.current.style.opacity = "0";
      if (streamHi.current) streamHi.current.style.opacity = "0";
      if (splash.current) splash.current.style.opacity = "0";
    }
    return () => {
      cancelAnimationFrame(L.raf);
      L.raf = 0;
    };
  }, [b.stage, b.poured, paintStrain]);

  const panDrag = useDrag({
    onStart: () => {
      if (live.current.stage !== 5 || live.current.poured) return;
      const L = strain.current;
      L.dragging = true;
      L.base = L.tilt;
      touch();
      kick();
    },
    onMove: ({ dx, dy }) => {
      const L = strain.current;
      if (!L.dragging || L.done) return;
      // Lift the handle (drag up) or push it toward the tumbler (drag right): the pan tips toward its lip.
      L.base = clamp(L.base + (-dy * 1.3 + dx * 0.45) * 92, 0, 58);
      L.tilt = L.base;
      if (L.tilt > 20 && audio.current && Math.random() < 0.025) chime("pour");
      kick();
    },
    onEnd: () => {
      const L = strain.current;
      L.dragging = false;
      L.target = 0;
      kick();
    },
  });
  const onTilt = (v: number) => {
    const L = strain.current;
    if (live.current.stage !== 5 || L.done) return;
    touch();
    L.dragging = false;
    L.target = v;
    tiltIn.current?.style.setProperty("--v", String(n2(v / 56)));
    if (v > 20) sound("pour");
    kick();
  };
  const pourAll = () => {
    const L = strain.current;
    if (L.done) return;
    touch();
    sound("pour");
    if (calm.current) {
      // Calm modes: no slow tilt — the tea is strained at once.
      L.poured = 1;
      L.done = true;
      paintStrain(0, 0, 1);
      done();
      return;
    }
    L.target = 54;
    if (tiltIn.current) tiltIn.current.value = "52";
    kick();
  };

  /* ---------------------------------------------- the mortar: drag the pestle, or press Crush */

  const pestle = useRef<SVGGElement>(null);
  const rest = `translate(${MX + 88} ${MY - 6}) rotate(28)`;
  const place = (x: number, y: number) => {
    // The pestle's head stays inside the bowl.
    const dx = (x - MX) / 78;
    const dy = (y - (MY + 6)) / 16;
    const k = Math.hypot(dx, dy);
    const cx = k > 1 ? MX + (dx / k) * 78 : x;
    const cy = k > 1 ? MY + 6 + (dy / k) * 16 : y;
    pestle.current?.setAttribute("transform", `translate(${n1(cx)} ${n1(cy)}) rotate(${n1(14 + (cx - MX) * 0.08)})`);
    return [cx, cy] as const;
  };
  const prev = useRef<readonly [number, number] | null>(null);
  /** A point on the drag surface (0–1 across and down), in the mortar's own frame. */
  const inMortar = (x: number, y: number) => [MX + (MHIT[0] + x * MHIT[2] - MX) / MS, MY + (MHIT[1] + y * MHIT[3] - MY) / MS] as const;
  const [grinding, setGrinding] = useState(false);
  const mortarDrag = useDrag({
    onStart: ({ x, y }) => {
      if (live.current.stage !== 1 || crushed.current >= 1) return;
      touch();
      setGrinding(true);
      prev.current = place(...inMortar(x, y));
    },
    onMove: ({ x, y }) => {
      if (!prev.current) return;
      const at = place(...inMortar(x, y));
      const d = Math.hypot(at[0] - prev.current[0], (at[1] - prev.current[1]) * 2.6);
      prev.current = at;
      addCrush(d / 1250);
    },
    onEnd: () => {
      prev.current = null;
      setGrinding(false);
      pestle.current?.setAttribute("transform", rest);
    },
  });
  const grindOnce = () => {
    touch();
    if (calm.current) {
      addCrush(0.25);
      return;
    }
    const t0 = performance.now();
    let given = 0;
    setGrinding(true);
    const turn = (now: number) => {
      const t = Math.min(1, (now - t0) / 700);
      const ang = t * Math.PI * 2;
      place(MX + Math.cos(ang) * 56, MY + 6 + Math.sin(ang) * 11);
      const want = 0.25 * t;
      addCrush(want - given);
      given = want;
      if (t < 1) requestAnimationFrame(turn);
      else {
        setGrinding(false);
        pestle.current?.setAttribute("transform", rest);
      }
    };
    requestAnimationFrame(turn);
  };

  /* ---------------------------------------------- what the panel says and offers */

  const spiceList = SPICES.filter((k) => b.chosen[k]).map((k) => ING[k].short);
  const listed = spiceList.length > 1 ? `${spiceList.slice(0, -1).join(", ")} and ${spiceList.at(-1)}` : (spiceList[0] ?? "no spices");
  const made = `${listed}${b.milk ? ", with milk" : ", without milk"}${b.sweet ? ` and ${b.sweet}` : ""}`;
  const liq = liquor(b);
  const lv = level(b);
  const stage = b.stage;
  const c = cam(stage, ar);

  const controls: Record<number, ReactNode> = {
    0: (
      <div className="tea-choose">
        <div className="tea-group" role="group" aria-label="What goes in">
          <span className="tea-group-label">In the pan</span>
          <span className="tea-chips">
            {SPICES.map((k) => (
              <XpButton key={k} className="tea-chip" pressed={b.chosen[k]} onClick={() => toggleSpice(k)}>
                {ING[k].name}
              </XpButton>
            ))}
          </span>
        </div>
        <div className="tea-group" role="group" aria-label="Milk and sweetness">
          <span className="tea-group-label">Milk, sweetness</span>
          <span className="tea-chips">
            <XpButton className="tea-chip" pressed={b.milk} onClick={toggleMilk}>
              Milk
            </XpButton>
            {(["sugar", "jaggery", null] as const).map((v) => (
              <XpButton key={String(v)} className="tea-chip" pressed={b.sweet === v} onClick={() => chooseSweet(v)}>
                {v === "sugar" ? "Sugar" : v === "jaggery" ? "Jaggery" : "No sugar"}
              </XpButton>
            ))}
          </span>
        </div>
        <span className="xp-btns">
          <XpButton primary onClick={begin}>
            {hasCrush(b.chosen) ? "Begin — crush the spices" : "Begin — boil the water"}
          </XpButton>
        </span>
      </div>
    ),
    1: (
      <span className="xp-btns">
        <XpButton onClick={grindOnce} disabled={b.crush >= 1}>
          Crush
        </XpButton>
      </span>
    ),
    2: (
      <span className="xp-btns">
        <XpButton onClick={pourWater} disabled={b.water > 0} pressed={b.water === 2 || undefined}>
          Pour in the water
        </XpButton>
        <XpButton onClick={light} disabled={b.water < 2 || b.flame > 0} pressed={b.flame > 0 || undefined}>
          Light the stove
        </XpButton>
      </span>
    ),
    3: (
      <span className="xp-btns">
        <XpButton onClick={tipSpices} disabled={b.spices > 0} pressed={b.spices > 0 || undefined}>
          Tip in the spices
        </XpButton>
      </span>
    ),
    4: (
      <span className="xp-btns">
        <XpButton onClick={addTea} disabled={b.tea > 0} pressed={b.tea > 0 || undefined}>
          Add the tea leaves
        </XpButton>
        {b.milk && (
          <XpButton onClick={pourMilk} disabled={b.tea < 2 || b.milkIn > 0} pressed={b.milkIn > 0 || undefined}>
            Pour in the milk
          </XpButton>
        )}
        {b.sweet && (
          <XpButton onClick={addSweet} disabled={b.tea < 2 || b.sweetIn > 0 || (b.sweet === "jaggery" && b.rise < 2)} pressed={b.sweetIn > 0 || undefined}>
            {b.sweet === "jaggery" ? "Grate in the jaggery" : "Add sugar"}
          </XpButton>
        )}
      </span>
    ),
    5: (
      <div className="tea-tilt">
        <label className="tea-group-label" htmlFor={`${p}-tilt`}>
          Tilt the pan
        </label>
        <input
          ref={tiltIn}
          id={`${p}-tilt`}
          className="rwin-range tea-range"
          type="range"
          min={0}
          max={56}
          step={4}
          defaultValue={0}
          disabled={b.poured}
          aria-valuetext="Tilt the pan toward the tumbler to pour"
          onChange={(e) => onTilt(Number(e.currentTarget.value))}
        />
        <XpButton onClick={pourAll} disabled={b.poured}>
          Pour it all
        </XpButton>
      </div>
    ),
    6: (
      <span className="xp-btns">
        <XpButton onClick={lift} pressed={b.lifted}>
          {b.lifted ? "Set it down" : "Lift the cup"}
        </XpButton>
        <a className="xp-btn xp-btn-primary" href="#home-night">
          Take it to the window <span aria-hidden>↓</span>
        </a>
        <XpButton onClick={again}>Make another</XpButton>
      </span>
    ),
  };

  const state = {
    "data-stage": stage,
    "data-water": b.water,
    "data-flame": b.flame,
    "data-boil": b.boil,
    "data-spices": b.spices,
    "data-steep": b.steep || undefined,
    "data-tea": b.tea,
    "data-milk": b.milkIn,
    "data-sweet": b.sweetIn,
    "data-rise": b.rise,
    "data-gathered": b.gathered || undefined,
    "data-poured": b.poured || undefined,
    "data-lifted": b.lifted || undefined,
    "data-grinding": grinding || undefined,
    "data-crush": n2(b.crush),
    "data-calm": !enhanced || undefined,
  };
  const inspectX = b.inspect === "milk" ? MPX : b.inspect ? ING[b.inspect].x : 0;

  return (
    <Xp
      id="ginger-tea"
      kicker="Tea, made from scratch"
      title={title}
      lead={lead}
      prov="illustration"
      tone="warm"
      layout="wide"
      className="tea"
      links={[
        { href: "#home-night", label: "Your cup, at the monsoon window" },
        { href: "#home-kitchen", label: "The spice box" },
      ]}
      stage={
        <div className="tea-wrap">
          <div ref={stageEl} className="tea-stage" {...state}>
            <svg className="tea-svg" viewBox={`0 0 ${W} ${n1(W / ar)}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`A drawing of tea being made on a granite kitchen counter: ${STEPS[stage].label.toLowerCase()}.`}>
              <Defs p={p} />
              <g className="tea-cam" style={{ transform: camTransform(c) }}>
                <Room p={p} />
                {(Object.keys(ING) as Ing[]).map((k) => {
                  const isSpice = (SPICES as readonly string[]).includes(k);
                  const chosen = isSpice ? b.chosen[k as Spice] : k === "tea" ? true : b.sweet === k;
                  const open = (stage === 0 && (chosen || b.inspect === k)) || (k === "tea" && stage === 4 && b.tea === 1) || ((k === "sugar" || k === "jaggery") && b.sweet === k && b.sweetIn === 1);
                  return (
                    <Jar
                      key={k}
                      p={p}
                      id={k}
                      open={open}
                      chosen={chosen && stage === 0}
                      used={stage > 0 && chosen}
                      onPick={stage === 0 ? () => (isSpice ? toggleSpice(k as Spice) : k === "tea" ? inspectTea() : chooseSweet(b.sweet === k ? null : (k as Sweet))) : undefined}
                    />
                  );
                })}
                <Props p={p} />
                <Stove p={p} flame={b.flame} />
                <g className="tea-carry" data-on={stage === 5 || undefined}>
                  <Pan p={p} liq={liq} lv={lv} b={b} panG={panG} panSurf={panSurf} />
                </g>
                <Flames front flame={b.flame} />
                <Steam p={p} className="tea-steam-pan" x={PX} y={RIM - 10} n={4} w={34} on={b.boil > 0 && stage < 5} />
                <Mortar p={p} chosen={b.chosen} c={b.crush} gathered={b.gathered} pestle={pestle} rest={rest} />
                <Katori p={p} heap={b.gathered && b.spices === 0} pouring={b.spices === 1} />
                <MilkPan p={p} chosen={b.milk} pouring={b.milkIn === 1} empty={b.milkIn === 2 || stage > 4} picked={stage === 0 && b.inspect === "milk"} onPick={stage === 0 ? toggleMilk : undefined} />
                <Sombu p={p} />
                <Spoon p={p} kind="tea" />
                <Spoon p={p} kind={b.sweet === "jaggery" ? "jaggery" : "sugar"} />
                <Tumbler p={p} liq={liq} stage={stage} lifted={b.lifted} poured={b.poured} cupSurf={cupSurf} catchG={catchG} milk={b.milk} />
                <path ref={streamP} className="tea-stream-strain" d="M0 0" fill={liq.fill} style={{ opacity: 0 }} />
                <path ref={streamHi} className="tea-stream-hi" d="M0 0" style={{ opacity: 0 }} />
                <g ref={splash} className="tea-splash" style={{ opacity: 0 }} transform={`translate(${TX - 8} ${TRY - 6})`}>
                  {[-9, -4, 2, 7, 11].map((x, i) => (
                    <circle key={x} className="tea-splash-b" style={{ "--i": i } as CSSProperties} cx={x} cy={i % 2 ? 1.5 : -0.5} r={i % 2 ? 1.6 : 2.2} />
                  ))}
                </g>
              </g>
            </svg>
            {/* Where the hands go: the mortar while crushing, the pan's handle while straining. */}
            {stage === 1 && b.crush < 1 && <div className="tea-hit tea-hit-mortar" style={onStage(c, MHIT[0], MHIT[1], MHIT[2], MHIT[3])} aria-hidden {...mortarDrag} />}
            {stage === 5 && !b.poured && <div className="tea-hit tea-hit-pan" style={onStage(c, 630, 300, 390, 250)} aria-hidden {...panDrag} />}
            <span className="tea-hint" aria-hidden data-on={(stage === 1 && b.crush < 1) || (stage === 5 && !b.poured) || undefined}>
              {stage === 1 ? "Drag the pestle round the mortar" : stage === 5 ? "Lift the handle to pour" : ""}
            </span>
          </div>
          {stage === 0 && b.inspect && <Inspect id={b.inspect} p={p} x={n2(((inspectX - c.x) / c.w) * 100)} />}
        </div>
      }
    >
      <XpSteps steps={STEPS} at={stage} done={stage === 6 && b.poured ? 7 : stage} onPick={back} label="The steps of making tea" />
      <XpStatus>{stage === 6 ? (b.lifted ? say : `Your tea — ${made}. A cup waits for you at the monsoon window, too.`) : say}</XpStatus>
      <div className="tea-controls">{controls[stage]}</div>
      <p className="xp-note">An illustration of how such tea is commonly made, and as you choose it — not a family recipe. Time is compressed.</p>
    </Xp>
  );
}

/* ------------------------------------------------------------------ drawing: shared paint */

function Defs({ p }: { p: string }) {
  return (
    <defs>
      <linearGradient id={`${p}-wall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#efdfc0" />
        <stop offset="0.75" stopColor="#e4cba0" />
        <stop offset="1" stopColor="#c9ab7d" />
      </linearGradient>
      <radialGradient id={`${p}-wallLight`} cx="0.24" cy="0.55" r="0.75">
        <stop offset="0" stopColor="#fff3d6" stopOpacity="0.45" />
        <stop offset="0.55" stopColor="#fff3d6" stopOpacity="0" />
        <stop offset="1" stopColor="#5a3e22" stopOpacity="0.28" />
      </radialGradient>
      <pattern id={`${p}-tile`} width="46" height="46" patternUnits="userSpaceOnUse" y={COUNTER - 92}>
        <rect width="46" height="46" fill="#ece3cf" />
        <rect x="1" y="1" width="44" height="44" rx="2" fill="#f6efdf" />
        <path d="M3 4 H40" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.4" />
        <path d="M0 0.5 H46 M0.5 0 V46" stroke="#cbbd9c" strokeWidth="1" />
      </pattern>
      <linearGradient id={`${p}-tileShade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6d5130" stopOpacity="0.05" />
        <stop offset="1" stopColor="#3a2814" stopOpacity="0.42" />
      </linearGradient>
      <linearGradient id={`${p}-edge`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6e6a70" />
        <stop offset="0.18" stopColor="#2a272c" />
        <stop offset="0.7" stopColor="#141216" />
        <stop offset="1" stopColor="#050405" />
      </linearGradient>
      <linearGradient id={`${p}-cupboard`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0c0807" />
        <stop offset="0.12" stopColor="#2c1c13" />
        <stop offset="1" stopColor="#1a100b" />
      </linearGradient>
      <linearGradient id={`${p}-water`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#cfe0ea" stopOpacity="0.5" />
        <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.92" />
        <stop offset="1" stopColor="#b8cdd9" stopOpacity="0.55" />
      </linearGradient>
      <linearGradient id={`${p}-board`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c99a62" />
        <stop offset="0.55" stopColor="#b07f4a" />
        <stop offset="1" stopColor="#8c5e33" />
      </linearGradient>
      <pattern id={`${p}-check`} width="14" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-12)">
        <rect width="14" height="10" fill="#f3e7d2" />
        <rect width="5" height="10" fill="#c0503c" opacity="0.75" />
        <rect width="14" height="3.6" fill="#c0503c" opacity="0.55" />
      </pattern>
      <linearGradient id={`${p}-vshade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#0c0a0c" stopOpacity="0.34" />
      </linearGradient>
      <linearGradient id={`${p}-glint`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe9bf" stopOpacity="0.3" />
        <stop offset="0.5" stopColor="#ffe0a8" stopOpacity="0.12" />
        <stop offset="1" stopColor="#ffe0a8" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${p}-sun`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff6dc" stopOpacity="0.85" />
        <stop offset="1" stopColor="#ffe3a6" stopOpacity="0.35" />
      </linearGradient>
      <pattern id={`${p}-granite`} width="150" height="96" patternUnits="userSpaceOnUse">
        <rect width="150" height="96" fill="#1b191d" />
        {MOTTLE.map((m, i) => (
          <ellipse key={`m${i}`} cx={m.x} cy={m.y} rx={m.rx} ry={m.ry} fill={m.c} opacity="0.3" />
        ))}
        {FLECKS.map((f, i) => (
          <circle key={i} cx={f.x} cy={f.y} r={f.r} fill={f.c} />
        ))}
      </pattern>
      <linearGradient id={`${p}-depth`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0.5" />
        <stop offset="0.45" stopColor="#000" stopOpacity="0.12" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${p}-sheen`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff2d2" stopOpacity="0.2" />
        <stop offset="1" stopColor="#fff2d2" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${p}-shadow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#000" stopOpacity="0.62" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      {/* Brushed steel: bands of the room's light round a cylinder, the window's warmth on its left. */}
      <linearGradient id={`${p}-steel`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5b6168" />
        <stop offset="0.07" stopColor="#c9b79a" />
        <stop offset="0.16" stopColor="#f3ecdd" />
        <stop offset="0.27" stopColor="#a3a9b0" />
        <stop offset="0.42" stopColor="#eef1f3" />
        <stop offset="0.55" stopColor="#868d95" />
        <stop offset="0.72" stopColor="#c6cbd0" />
        <stop offset="0.86" stopColor="#eceff1" />
        <stop offset="1" stopColor="#5e646b" />
      </linearGradient>
      <linearGradient id={`${p}-steelDark`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3a3f45" />
        <stop offset="0.3" stopColor="#8d949b" />
        <stop offset="0.55" stopColor="#5d636a" />
        <stop offset="0.8" stopColor="#a4abb2" />
        <stop offset="1" stopColor="#3f444a" />
      </linearGradient>
      <linearGradient id={`${p}-inside`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c7ccd1" />
        <stop offset="0.55" stopColor="#6c737a" />
        <stop offset="1" stopColor="#3b4046" />
      </linearGradient>
      <linearGradient id={`${p}-rim`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8c939a" />
        <stop offset="0.2" stopColor="#fff8ea" />
        <stop offset="0.5" stopColor="#9aa1a8" />
        <stop offset="0.8" stopColor="#f4f6f7" />
        <stop offset="1" stopColor="#7a8188" />
      </linearGradient>
      <linearGradient id={`${p}-brass`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5a3b0c" />
        <stop offset="0.14" stopColor="#b5832a" />
        <stop offset="0.3" stopColor="#f6dc8e" />
        <stop offset="0.46" stopColor="#c48f2e" />
        <stop offset="0.72" stopColor="#8f6117" />
        <stop offset="0.88" stopColor="#c99a43" />
        <stop offset="1" stopColor="#4c320a" />
      </linearGradient>
      <linearGradient id={`${p}-brassTop`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fbe6a6" />
        <stop offset="0.5" stopColor="#c9952f" />
        <stop offset="1" stopColor="#7c5313" />
      </linearGradient>
      <linearGradient id={`${p}-ceramic`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#b9b2a4" />
        <stop offset="0.25" stopColor="#fbf8f0" />
        <stop offset="0.6" stopColor="#e7e1d3" />
        <stop offset="1" stopColor="#9e9789" />
      </linearGradient>
      <linearGradient id={`${p}-wood`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5b3519" />
        <stop offset="0.35" stopColor="#a8703f" />
        <stop offset="1" stopColor="#4e2c13" />
      </linearGradient>
      <linearGradient id={`${p}-cane`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7d5a2c" />
        <stop offset="0.3" stopColor="#d9b679" />
        <stop offset="0.7" stopColor="#b38b4f" />
        <stop offset="1" stopColor="#6e4d22" />
      </linearGradient>
      <pattern id={`${p}-weave`} width="7" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 3 Q1.75 0.5 3.5 3 T7 3" stroke="#6b4a20" strokeWidth="0.8" fill="none" opacity="0.6" />
        <path d="M3.5 0 V6" stroke="#f0d49a" strokeWidth="0.6" opacity="0.35" />
      </pattern>
      <linearGradient id={`${p}-glass`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2b2a30" />
        <stop offset="0.35" stopColor="#111014" />
        <stop offset="1" stopColor="#060507" />
      </linearGradient>
      <linearGradient id={`${p}-pestle`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3a383d" />
        <stop offset="0.3" stopColor="#8c8890" />
        <stop offset="0.55" stopColor="#5d5a61" />
        <stop offset="1" stopColor="#2c2a2f" />
      </linearGradient>
      <radialGradient id={`${p}-bowl`} cx="0.5" cy="0.15" r="0.9">
        <stop offset="0" stopColor="#6b686f" />
        <stop offset="0.55" stopColor="#38363b" />
        <stop offset="1" stopColor="#1f1d21" />
      </radialGradient>
      <radialGradient id={`${p}-flameGlow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#6ea8ff" stopOpacity="0.55" />
        <stop offset="1" stopColor="#3a5bff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${p}-hi`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fffaf0" stopOpacity="0.75" />
        <stop offset="1" stopColor="#fffaf0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${p}-steam`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.72" />
        <stop offset="0.6" stopColor="#ffffff" stopOpacity="0.26" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <pattern id={`${p}-mesh`} width="2.4" height="2.4" patternUnits="userSpaceOnUse">
        <rect width="2.4" height="2.4" fill="#2b2622" />
        <path d="M0 0 L2.4 2.4 M2.4 0 L0 2.4" stroke="#b7bcc1" strokeWidth="0.35" />
      </pattern>
      <clipPath id={`${p}-panMouth`}>
        <ellipse cx={PX} cy={RIM} rx={PRX - 3} ry={PRY - 2.4} />
      </clipPath>
      <clipPath id={`${p}-cupMouth`}>
        <ellipse cx={TX} cy={TRY} rx={TRX - 2.5} ry={TRRY - 2} />
      </clipPath>
      <clipPath id={`${p}-counter`}>
        <rect x="0" y={COUNTER} width={W} height={EDGE - COUNTER} />
      </clipPath>
      <linearGradient id={`${p}-fade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <mask id={`${p}-reflect`} maskUnits="userSpaceOnUse" x={TX - 60} y={TBOT} width="120" height="90">
        <rect x={TX - 60} y={TBOT} width="120" height={EDGE - TBOT} fill={`url(#${p}-fade)`} />
      </mask>
    </defs>
  );
}

/** The kitchen: a lime-washed wall with the afternoon sun falling on it through the window bars, and a polished granite counter. */
function Room({ p }: { p: string }) {
  const x0 = ROOM.x0 - 360;
  const x1 = ROOM.x1 + 360;
  const { y0, y1 } = ROOM;
  const w = x1 - x0;
  return (
    <g className="tea-room">
      <rect x={x0} y={y0} width={w} height={COUNTER - y0} fill={`url(#${p}-wall)`} />
      <rect x={x0} y={y0} width={w} height={COUNTER - y0} fill={`url(#${p}-wallLight)`} />
      {/* The dado of glazed tiles behind the counter. */}
      <rect x={x0} y={COUNTER - 92} width={w} height="92" fill={`url(#${p}-tile)`} />
      <rect x={x0} y={COUNTER - 92} width={w} height="92" fill={`url(#${p}-tileShade)`} />
      <path d={`M${x0} ${COUNTER - 92.5} H${x1}`} stroke="#fff8e6" strokeOpacity="0.5" strokeWidth="1.2" />
      {/* The afternoon sun through the window bars, falling across the wall and the tiles. */}
      <g className="tea-sunpatch">
        <path d="M96 40 L520 78 L556 300 L134 300 Z" fill={`url(#${p}-sun)`} opacity="0.62" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const b0 = 150 + i * 64;
          return <path key={i} d={`M${b0} ${46 + i * 6} L${b0 + 11} ${47 + i * 6} L${b0 + 40} ${300} L${b0 + 29} ${300} Z`} fill="#7a5626" opacity="0.13" />;
        })}
        <path d="M110 150 L534 182" stroke="#7a5626" strokeOpacity="0.12" strokeWidth="10" />
      </g>
      {/* The counter: black granite, its flecks, the far edge in shade, and the bright window caught in its polish. */}
      <rect x={x0} y={COUNTER} width={w} height={EDGE - COUNTER} fill={`url(#${p}-granite)`} />
      <rect x={x0} y={COUNTER} width={w} height={EDGE - COUNTER} fill={`url(#${p}-depth)`} />
      <g className="tea-glint" opacity="0.9">
        <path d={`M110 ${COUNTER + 2} L560 ${COUNTER + 2} L640 ${COUNTER + 120} L150 ${COUNTER + 120} Z`} fill={`url(#${p}-glint)`} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${190 + i * 80} ${COUNTER + 2} L${202 + i * 80} ${COUNTER + 2} L${232 + i * 84} ${COUNTER + 120} L${218 + i * 84} ${COUNTER + 120} Z`} fill="#141216" opacity="0.5" />
        ))}
      </g>
      <ellipse cx="330" cy={COUNTER + 40} rx="380" ry="40" fill={`url(#${p}-sheen)`} />
      <path d={`M${x0} ${COUNTER + 0.6} H${x1}`} stroke="#4a463f" strokeWidth="1.2" />
      {/* Its polished front edge, and the cupboard under it in the counter's shade. */}
      <rect x={x0} y={EDGE} width={w} height="20" fill={`url(#${p}-edge)`} />
      <rect x={x0} y={EDGE + 20} width={w} height={y1 - EDGE - 20} fill={`url(#${p}-cupboard)`} />
      {[-300, 0, 300, 600, 900, 1200, 1500].map((x) => (
        <g key={x}>
          <path d={`M${x} ${EDGE + 26} V${y1}`} stroke="#000" strokeOpacity="0.55" strokeWidth="2" />
          <path d={`M${x + 2} ${EDGE + 26} V${y1}`} stroke="#8a6040" strokeOpacity="0.18" strokeWidth="1" />
          <rect x={x - 22} y={EDGE + 46} width="8" height="26" rx="3" fill="#b88a3e" opacity="0.7" />
          <rect x={x + 14} y={EDGE + 46} width="8" height="26" rx="3" fill="#b88a3e" opacity="0.7" />
        </g>
      ))}
    </g>
  );
}

/** What else is on the counter: a board where a knob of ginger has been cut, and a folded cotton towel for the hot handle. */
function Props({ p }: { p: string }) {
  return (
    <g className="tea-props">
      {/* The board, in perspective: its top, its front edge, the grain; on it the cut knob and three slices. */}
      <g transform="translate(408 470)">
        <ellipse cx="10" cy="22" rx="92" ry="12" fill={`url(#${p}-shadow)`} />
        <path d="M-78 -16 L70 -22 L92 12 L-58 20 Z" fill={`url(#${p}-board)`} />
        <path d="M-58 20 L92 12 L92 18 L-58 26 Z" fill="#6a4122" />
        {[-8, -2, 4, 10].map((y, i) => (
          <path key={y} d={`M${-70 + i * 4} ${y - 4} C-20 ${y - 8} 30 ${y - 2} ${82 - i * 2} ${y - 10}`} stroke="#8a5a30" strokeOpacity="0.35" strokeWidth="0.8" fill="none" />
        ))}
        <g transform="translate(-10 -2) scale(0.36)">
          {RHIZOME.map((s, i) => (
            <path key={`o${i}`} d={s.d} transform="translate(-120 -100)" stroke="#8f6436" strokeWidth={s.w + 3} strokeLinecap="round" fill="none" />
          ))}
          {RHIZOME.map((s, i) => (
            <path key={`s${i}`} d={s.d} transform="translate(-120 -100)" stroke="#d4a86e" strokeWidth={s.w} strokeLinecap="round" fill="none" />
          ))}
          <ellipse cx="-82" cy="8" rx="9" ry="15" fill="#f4d982" stroke="#c99a4a" strokeWidth="1.4" />
        </g>
        {[
          [46, 2, -14],
          [60, 6, 12],
          [52, -6, 30],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <ellipse rx="8" ry="3.4" fill="#f1d88a" stroke="#c49a52" strokeWidth="0.8" />
            <ellipse rx="4.6" ry="1.9" fill="none" stroke="#e3be62" strokeWidth="0.6" />
          </g>
        ))}
      </g>
      {/* The towel, folded: cotton in a red and cream check. */}
      <g transform="translate(1146 540)">
        <ellipse cx="8" cy="18" rx="66" ry="10" fill={`url(#${p}-shadow)`} />
        <path d="M-58 -10 C-30 -14 30 -16 52 -12 L62 14 C30 18 -30 20 -66 16 Z" fill={`url(#${p}-check)`} />
        <path d="M-66 16 C-30 20 30 18 62 14 L62 20 C30 24 -30 26 -66 22 Z" fill="#9c3b2c" opacity="0.9" />
        <path d="M-58 -10 C-30 -14 30 -16 52 -12" stroke="#fff4e4" strokeOpacity="0.6" strokeWidth="1.2" fill="none" />
        <path d="M-62 4 C-28 6 26 4 57 1" stroke="#5a1d14" strokeOpacity="0.28" strokeWidth="1.4" fill="none" />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ drawing: the tins */

function Jar({ p, id, open, chosen, used, onPick }: { p: string; id: Ing; open: boolean; chosen: boolean; used: boolean; onPick?: () => void }) {
  const { x, r, h, vessel } = ING[id];
  const ry = n1(r * 0.3);
  const body = vessel === "brass" ? `url(#${p}-brass)` : vessel === "ceramic" ? `url(#${p}-ceramic)` : vessel === "basket" ? `url(#${p}-cane)` : vessel === "bowl" ? `url(#${p}-brass)` : `url(#${p}-steel)`;
  const lidFill = vessel === "ceramic" ? `url(#${p}-wood)` : body;
  const shape = vessel === "bowl" ? `M${-r} ${-h} C${-r} ${-h * 0.2} ${-r * 0.55} 0 0 0 C${r * 0.55} 0 ${r} ${-h * 0.2} ${r} ${-h} A${r} ${ry} 0 0 1 ${-r} ${-h}Z` : `M${-r} ${-h} V0 A${r} ${ry} 0 0 0 ${r} 0 V${-h} A${r} ${ry} 0 0 1 ${-r} ${-h}Z`;
  return (
    <g className="tea-jar" data-ing={id} data-open={open || undefined} data-chosen={chosen || undefined} data-used={used || undefined} transform={`translate(${x} ${ROW})`} onClick={onPick} style={onPick ? { cursor: "pointer" } : undefined}>
      <ellipse className="tea-jar-glow" cx="0" cy="2" rx={r * 1.5} ry={r * 0.42} fill="#ffcf7a" />
      <ellipse cx={r * 0.38} cy="3" rx={r * 1.3} ry={r * 0.32} fill={`url(#${p}-shadow)`} />
      <path d={shape} fill={body} />
      {vessel === "basket" && <path d={shape} fill={`url(#${p}-weave)`} />}
      {vessel === "brass" && (
        <path d={`M${-r} ${-h * 0.28} A${r} ${ry} 0 0 0 ${r} ${-h * 0.28} M${-r} ${-h * 0.78} A${r} ${ry} 0 0 0 ${r} ${-h * 0.78}`} stroke="#5a3b0c" strokeOpacity="0.55" strokeWidth="0.9" fill="none" />
      )}
      {vessel === "ceramic" && <path d={`M${-r} ${-h * 0.5} A${r} ${ry} 0 0 0 ${r} ${-h * 0.5} V${-h * 0.5 + 6} A${r} ${ry} 0 0 1 ${-r} ${-h * 0.5 + 6}Z`} fill="#2f4f86" opacity="0.85" />}
      <path d={`M${-r} 0 A${r} ${ry} 0 0 0 ${r} 0`} stroke="#000" strokeOpacity="0.35" fill="none" />
      {/* The opening, and what is in it. */}
      <ellipse cx="0" cy={-h} rx={r} ry={ry} fill={vessel === "basket" || vessel === "bowl" ? "#4a3418" : `url(#${p}-inside)`} />
      <g className="tea-jar-in" transform={`translate(0 ${-h + 1})`}>
        <Pile id={id} />
      </g>
      <ellipse cx="0" cy={-h} rx={r} ry={ry} fill="none" stroke={vessel === "basket" ? "#8a6533" : `url(#${p}-rim)`} strokeWidth={vessel === "basket" ? 3.4 : 1.8} />
      {vessel === "bowl" ? null : vessel === "basket" ? (
        // A cotton cloth over the basket, lifted to one side when it is opened.
        <g className="tea-lid tea-cloth" style={{ "--lift": `translate(${n1(r * 0.86)}px, 4px) rotate(17deg)`, "--o": `${-r - 4}px ${-h + 3}px` } as CSSProperties}>
          <path d={`M${-r - 4} ${-h + 3} C${-r} ${-h - 18} ${r} ${-h - 20} ${r + 4} ${-h + 3} C${r * 0.4} ${-h + 9} ${-r * 0.4} ${-h + 10} ${-r - 4} ${-h + 3}Z`} fill="#f4ecdc" />
          <path d={`M${-r - 2} ${-h + 1} C${-r * 0.4} ${-h + 7} ${r * 0.4} ${-h + 6} ${r + 2} ${-h + 1}`} stroke="#b0412e" strokeWidth="2.2" fill="none" />
          <path d={`M${-r * 0.5} ${-h - 10} C${-r * 0.2} ${-h - 4} ${r * 0.2} ${-h - 4} ${r * 0.5} ${-h - 11}`} stroke="#d8ccb4" strokeWidth="1" fill="none" />
        </g>
      ) : (
        <g className="tea-lid" style={{ "--lift": `translate(${n1(r * 0.62)}px, ${n1(h + 17)}px) rotate(4deg)`, "--o": `${n1(-r - 1.6)}px ${-h}px` } as CSSProperties}>
          <path d={`M${-r - 1.6} ${-h} V${-h - 8} A${r + 1.6} ${ry} 0 0 1 ${r + 1.6} ${-h - 8} V${-h} A${r + 1.6} ${ry} 0 0 1 ${-r - 1.6} ${-h}Z`} fill={lidFill} />
          <ellipse cx="0" cy={-h - 8} rx={r + 1.6} ry={ry} fill={vessel === "brass" ? `url(#${p}-brassTop)` : vessel === "ceramic" ? "#8a5a32" : "#dfe3e6"} />
          <ellipse cx={-r * 0.3} cy={-h - 9} rx={r * 0.5} ry={ry * 0.4} fill="#fff" opacity="0.3" />
          <ellipse cx="0" cy={-h - 10.5} rx={r * 0.22} ry={ry * 0.5} fill={vessel === "ceramic" ? "#5b3519" : vessel === "brass" ? "#a87a26" : "#9aa1a8"} />
        </g>
      )}
    </g>
  );
}

/** What is in a tin, from above — small, but each thing its own shape. */
function Pile({ id }: { id: Ing }) {
  const pts = PILES[id];
  switch (id) {
    case "ginger":
      return (
        <>
          {pts.map((q, i) => (
            <path key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.a}) scale(${q.s})`} d="M-9 0 C-9 -4 -3 -5 1 -4 C5 -6 9 -2 8 1 C7 4 -4 5 -9 0Z" fill="#d6ab72" stroke="#94693a" strokeWidth="0.6" />
          ))}
        </>
      );
    case "sukku":
      return (
        <>
          {pts.map((q, i) => (
            <path key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.a}) scale(${q.s * 0.85})`} d="M-9 0 C-8 -3 -3 -4 1 -3 C5 -4 8 -1 7 1 C5 3 -5 4 -9 0Z" fill="#e6dbc0" stroke="#a9966e" strokeWidth="0.6" />
          ))}
        </>
      );
    case "clove":
      return (
        <>
          {pts.map((q, i) => (
            <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.a}) scale(${q.s * 0.7})`}>
              <path d="M0 -0.8 L8 -0.5 L8 0.5 L0 0.8Z" fill="#5e2e14" />
              <circle cx="9.4" cy="0" r="1.9" fill="#8f4d22" />
            </g>
          ))}
        </>
      );
    case "cardamom":
      return (
        <>
          {pts.map((q, i) => (
            <path key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.a}) scale(${q.s * 0.75})`} d="M-6 0 C-4 -3 4 -3 6 0 C4 3 -4 3 -6 0Z M-5 0 H5" fill="#9cb46a" stroke="#6f8a43" strokeWidth="0.5" />
          ))}
        </>
      );
    case "pepper":
      return (
        <>
          {pts.map((q, i) => (
            <circle key={i} cx={q.x} cy={q.y} r={n2(1.5 * q.s)} fill={q.c} />
          ))}
        </>
      );
    case "cinnamon":
      return (
        <>
          {pts.map((q, i) => (
            <g key={i} transform={`translate(${q.x * 0.6} ${q.y}) rotate(${(q.a % 40) - 20})`}>
              <rect x="-12" y="-2.4" width="24" height="4.8" rx="2.4" fill="#8a4b22" />
              <path d="M-11 -0.6 H11" stroke="#b46d36" strokeWidth="0.7" />
            </g>
          ))}
        </>
      );
    case "tulasi":
      return (
        <>
          {pts.map((q, i) => (
            <path key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.a}) scale(${q.s})`} d="M0 0 C3 -3 9 -3 11 0 C9 3 3 3 0 0Z" fill={i % 2 ? "#4f7a35" : "#3f6a2a"} />
          ))}
          <path d="M-14 0 C-4 -2 6 1 14 -1" stroke="#5b4a5e" strokeWidth="1" fill="none" />
        </>
      );
    case "tea":
      return (
        <>
          {pts.map((q, i) => (
            <circle key={i} cx={q.x} cy={q.y} r={n2(0.9 * q.s)} fill={q.c} />
          ))}
        </>
      );
    case "sugar":
      return (
        <>
          {pts.map((q, i) => (
            <rect key={i} x={q.x - 0.8} y={q.y - 0.8} width="1.6" height="1.6" fill={q.c} transform={`rotate(${q.a} ${q.x} ${q.y})`} />
          ))}
        </>
      );
    case "jaggery":
      return (
        <>
          {pts.map((q, i) => (
            <path key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.a % 30}) scale(${q.s})`} d="M-8 -3 L5 -5 L9 1 L2 5 L-7 3Z" fill="#b97a2a" stroke="#7e4f16" strokeWidth="0.6" />
          ))}
        </>
      );
  }
}

/* ------------------------------------------------------------------ drawing: stove, pan, flames */

function Stove({ p, flame }: { p: string; flame: number }) {
  return (
    <g className="tea-stove">
      <ellipse cx={PX + 30} cy="520" rx="196" ry="20" fill={`url(#${p}-shadow)`} />
      <path d="M598 404 L922 404 L956 512 L564 512 Z" fill={`url(#${p}-glass)`} />
      <path d="M612 410 L780 410 L760 470 L600 470 Z" fill="#fff" opacity="0.05" />
      <path d="M598 404 L922 404 L956 512 L564 512 Z" fill="none" stroke="#6b6f74" strokeWidth="1.6" />
      <path d="M600 406 L920 406" stroke="#fff" strokeOpacity="0.18" strokeWidth="1" />
      <rect x="564" y="512" width="392" height="18" fill={`url(#${p}-steelDark)`} />
      {[640, 880].map((kx) => (
        <g key={kx}>
          <ellipse cx={kx} cy="521" rx="11" ry="7" fill="#1d1b1e" stroke="#7d8287" />
          <path d={`M${kx} 516 V522`} stroke="#d8dadc" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      ))}
      {/* The burner and its pan-stand, under the pan; the far half of the flame behind it. */}
      <ellipse cx={PX} cy={BY + 3} rx="66" ry="15" fill="#0b0a0b" />
      <ellipse className="tea-flame-glow" cx={PX} cy={BY - 8} rx="132" ry="38" fill={`url(#${p}-flameGlow)`} />
      <ellipse cx={PX} cy={BY} rx="47" ry="10.5" fill="#6d5226" />
      <ellipse cx={PX} cy={BY - 1.2} rx="31" ry="6.6" fill="#2a2219" />
      {[-1, 1].map((s) => (
        <path key={s} d={`M${PX + s * 116} ${BY + 4} L${PX + s * 86} ${BY - 9}`} stroke="#151515" strokeWidth="5" strokeLinecap="round" />
      ))}
      <Flames flame={flame} />
    </g>
  );
}

/** The gas flame: a ring of blue tongues, flickering; low or high. In front, only their tips show under the pan. */
function Flames({ flame, front = false }: { flame: number; front?: boolean }) {
  return (
    <g className="tea-flames" data-front={front || undefined} data-flame={flame}>
      {Array.from({ length: 24 }, (_, i) => {
        const t = (i / 24) * Math.PI * 2;
        const sn = Math.sin(t);
        if (sn > 0.35 !== front) return null;
        const x = n1(PX + Math.cos(t) * 45);
        const y = n1(BY + sn * 10);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${n1(Math.cos(t) * 30)})${front ? " scale(0.72)" : ""}`}>
            <path className="tea-tongue" style={{ "--i": i } as CSSProperties} d="M0 0 C-3.6 -4 -2.6 -10 0 -17 C2.6 -10 3.6 -4 0 0Z" fill="#3f63ff" opacity="0.82" />
            <path className="tea-tongue" style={{ "--i": i } as CSSProperties} d="M0 -1 C-1.6 -3.5 -1.2 -7 0 -10 C1.2 -7 1.6 -3.5 0 -1Z" fill="#a8e6ff" />
          </g>
        );
      })}
    </g>
  );
}

function Pan({ p, liq, lv, b, panG, panSurf }: { p: string; liq: { fill: string; o: number }; lv: number; b: Brew; panG: RefObject<SVGGElement | null>; panSurf: RefObject<SVGGElement | null> }) {
  const body = `M${PX - PRX} ${RIM} L${PX - PBRX} ${PBOT} A${PBRX} ${PBRY} 0 0 0 ${PX + PBRX} ${PBOT} L${PX + PRX} ${RIM} A${PRX} ${PRY} 0 0 1 ${PX - PRX} ${RIM}Z`;
  const milkSwirl = b.milkIn === 1;
  const drift = b.spices === 2;
  const hx = PX - PRX - 24; // where the grip begins
  const flat = `scale(0.92 ${n2(PRY / 100)})`;
  return (
    <g ref={panG} className="tea-pan">
      {/* The long handle: a steel bracket riveted to the pan, then a black grip with a hole to hang it by. */}
      <path d={`M${PX - PRX + 8} ${RIM + 13} L${hx} ${RIM + 19}`} stroke={`url(#${p}-steelDark)`} strokeWidth="9" strokeLinecap="round" />
      <path d={`M${hx + 4} ${RIM + 19} L${HANDLE.x} ${HANDLE.y}`} stroke="#141112" strokeWidth="13" strokeLinecap="round" />
      <path d={`M${hx + 2} ${RIM + 14.4} L${HANDLE.x + 1} ${HANDLE.y - 5.4}`} stroke="#7a6e66" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      <circle cx={HANDLE.x + 13} cy={HANDLE.y - 2.4} r="2.6" fill="#030202" />
      {[0, 1].map((k) => (
        <circle key={k} cx={PX - PRX + 2 - k * 12} cy={RIM + 14 + k * 2.4} r="1.7" fill="#d9dde0" />
      ))}
      <circle className="tea-grip tea-grip-pan" cx={HANDLE.x + 22} cy={HANDLE.y - 4} r="17" />
      <path d={body} fill={`url(#${p}-steel)`} />
      <path d={body} fill={`url(#${p}-vshade)`} />
      <path d={`M${PX - PBRX} ${PBOT} A${PBRX} ${PBRY} 0 0 0 ${PX + PBRX} ${PBOT}`} stroke="#000" strokeOpacity="0.4" strokeWidth="1.5" fill="none" />
      <path d={`M${PX - PRX + 2} ${RIM + 12} A${PRX} ${PRY} 0 0 0 ${PX + PRX - 2} ${RIM + 12}`} stroke="#fff" strokeOpacity="0.22" strokeWidth="2" fill="none" />
      {/* Inside: the far wall in light; the liquid, its colour and level; what floats; the bubbles. */}
      <ellipse cx={PX} cy={RIM} rx={PRX - 2} ry={PRY - 1.6} fill={`url(#${p}-inside)`} />
      <g clipPath={`url(#${p}-panMouth)`}>
        <g ref={panSurf} className="tea-surface" style={{ transform: `translateY(${n1((1 - lv) * DEPTH)}px)`, transformOrigin: `${PX}px ${RIM + 8}px`, opacity: lv > 0 ? 1 : 0 }}>
          <ellipse className="tea-liquid" cx={PX} cy={RIM + 8} rx={PRX - 4} ry={PRY - 3} style={{ fill: liq.fill, opacity: liq.o }} />
          <ellipse cx={PX - 30} cy={RIM + 1} rx="40" ry="7" fill={`url(#${p}-hi)`} opacity={b.tea === 2 ? 0.55 : 0.8} />
          <path d={`M${PX - 70} ${RIM - 2} L${PX - 40} ${RIM - 6} L${PX - 26} ${RIM + 2} L${PX - 56} ${RIM + 6}Z`} fill="#fff6e2" opacity="0.18" />
          <ellipse cx={PX} cy={RIM + 8} rx={PRX - 6} ry={PRY - 4.6} fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.2" />
          {milkSwirl && (
            <g className="tea-milkswirl" transform={`translate(${PX} ${RIM + 8}) ${flat}`}>
              <g className="tea-swirl-turn">
                <path d="M-70 -10 C-40 -60 30 -70 60 -20 C40 -40 -10 -40 -30 0 C-40 20 -60 20 -70 -10Z" fill="#fbf4e6" />
                <path d="M20 40 C50 20 80 30 70 60 C50 50 30 60 10 70 C0 60 5 50 20 40Z" fill="#f6ead3" />
                <path d="M-20 10 C0 -10 30 0 26 20 C10 14 -6 22 -20 10Z" fill="#fff8ec" />
              </g>
            </g>
          )}
          {drift && (
            <g transform={`translate(${PX} ${RIM + 8}) ${flat}`}>
              <g className="tea-drift">
                {DRIFT.filter((d) => keepDrift(d.k, b.chosen)).map((d, i) => {
                  const x = n1(Math.cos((d.a * Math.PI) / 180) * d.r);
                  const y = n1(Math.sin((d.a * Math.PI) / 180) * d.r);
                  return <DriftBit key={i} k={d.k} x={x} y={y} rot={d.rot} tea={b.tea === 2} />;
                })}
              </g>
            </g>
          )}
          <g transform={`translate(${PX} ${RIM + 8})`}>
            {BUBBLES.map((q, i) => (
              <circle key={i} className="tea-bub" data-edge={q.edge || undefined} style={{ "--d": `${q.d}s`, "--t": `${q.t}s` } as CSSProperties} cx={n1(q.x * 0.92)} cy={n1(q.y * 1.15)} r={q.r} />
            ))}
            {FROTH.map((q, i) => (
              <circle key={`f${i}`} className="tea-froth" cx={n1(q.x * 0.92)} cy={n1(q.y * 1.12)} r={q.r} />
            ))}
            {[0, 1, 2].map((i) => (
              <ellipse key={`r${i}`} className="tea-ripple" style={{ "--i": i } as CSSProperties} cx={-14 + i * 18} cy={-4 + i * 3} rx="16" ry="4.8" />
            ))}
          </g>
        </g>
      </g>
      {/* The rolled rim, and the pouring lip. */}
      <ellipse cx={PX} cy={RIM} rx={PRX} ry={PRY} fill="none" stroke={`url(#${p}-rim)`} strokeWidth="4.5" />
      <path d={`M${PX + PRX - 8} ${RIM - 6} Q${PX + PRX + 9} ${RIM - 5} ${PX + PRX + 12} ${RIM + 1} Q${PX + PRX + 3} ${RIM + 6} ${PX + PRX - 5} ${RIM + 6}Z`} fill="#e9edf0" stroke="#7d848b" strokeWidth="0.8" />
    </g>
  );
}

const keepDrift = (k: number, c: Record<Spice, boolean>) => [c.ginger || c.sukku, c.clove, c.cardamom, c.tulasi, c.cinnamon || c.pepper][k];

/** One thing floating on the tea: a sliver of ginger, a clove, a cardamom husk, a tulasi leaf, a bit of bark. */
function DriftBit({ k, x, y, rot, tea }: { k: number; x: number; y: number; rot: number; tea: boolean }) {
  const t = `translate(${x} ${y}) rotate(${rot})`;
  if (k === 0) return <path transform={t} d="M-9 0 C-7 -4 4 -5 9 -1 C5 3 -5 4 -9 0Z" fill={tea ? "#c9a46a" : "#e2c48a"} opacity="0.95" />;
  if (k === 1)
    return (
      <g transform={t}>
        <path d="M-7 -1 H5 V1 H-7Z" fill="#4b2410" />
        <circle cx="7" cy="0" r="2.6" fill="#6b3416" />
      </g>
    );
  if (k === 2) return <path transform={t} d="M-7 0 C-4 -4 4 -4 7 0 C4 2 -4 2 -7 0Z" fill="#a3b06c" opacity="0.9" />;
  if (k === 3) return <path transform={t} d="M0 0 C4 -5 13 -5 16 0 C13 5 4 5 0 0Z" fill="#4f7a35" />;
  return <rect transform={t} x="-8" y="-1.8" width="16" height="3.6" rx="1.8" fill="#7e4420" />;
}

/* ------------------------------------------------------------------ drawing: mortar, bowl, milk */

const Mortar = memo(function Mortar({ p, chosen, c, gathered, pestle, rest }: { p: string; chosen: Record<Spice, boolean>; c: number; gathered: boolean; pestle: RefObject<SVGGElement | null>; rest: string }) {
  return (
    <g className="tea-mortar">
      <g transform={`translate(${MX} ${MY}) scale(${MS}) translate(${-MX} ${-MY})`}>
      <ellipse cx={MX + 22} cy={MY + 138} rx="138" ry="24" fill={`url(#${p}-shadow)`} />
      <path d={`M${MX - 118} ${MY} C${MX - 120} ${MY + 52} ${MX - 100} ${MY + 118} ${MX - 70} ${MY + 132} L${MX + 70} ${MY + 132} C${MX + 100} ${MY + 118} ${MX + 120} ${MY + 52} ${MX + 118} ${MY}Z`} fill={`url(#${p}-pestle)`} />
      <path d={`M${MX - 118} ${MY} C${MX - 120} ${MY + 52} ${MX - 100} ${MY + 118} ${MX - 70} ${MY + 132} L${MX + 70} ${MY + 132} C${MX + 100} ${MY + 118} ${MX + 120} ${MY + 52} ${MX + 118} ${MY}Z`} fill={`url(#${p}-granite)`} opacity="0.45" />
      <path d={`M${MX - 70} ${MY + 132} L${MX + 70} ${MY + 132}`} stroke="#000" strokeOpacity="0.5" strokeWidth="2" />
      <ellipse cx={MX} cy={MY} rx="118" ry="32" fill="#6f6c73" />
      <ellipse cx={MX} cy={MY} rx="118" ry="32" fill={`url(#${p}-granite)`} opacity="0.35" />
      <ellipse cx={MX} cy={MY + 2} rx="98" ry="25" fill={`url(#${p}-bowl)`} />
      <path d={`M${MX - 104} ${MY - 10} A118 32 0 0 1 ${MX + 60} ${MY - 30}`} stroke="#c9c5cc" strokeOpacity="0.4" strokeWidth="2" fill="none" />
      <g className="tea-mortar-in" data-gathered={gathered || undefined}>
        <g transform={`translate(${MX} ${MY + 8}) scale(1.28) translate(${-MX} ${-(MY + 8)})`}>
          <Mash c={c} />
          <MortarBits chosen={chosen} c={c} />
        </g>
      </g>
      <g ref={pestle} transform={rest} className="tea-pestle">
        <path d="M-14 -4 C-14 4 14 4 14 -4 L11 -156 C11 -166 -11 -166 -11 -156 Z" fill={`url(#${p}-pestle)`} />
        <path d="M-14 -4 C-14 4 14 4 14 -4 L11 -156 C11 -166 -11 -166 -11 -156 Z" fill={`url(#${p}-granite)`} opacity="0.3" />
        <path d="M-6 -12 L-5 -150" stroke="#b9b5bd" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
        <circle className="tea-grip" cx="0" cy="-146" r="18" />
      </g>
      </g>
    </g>
  );
});

/** What crushing leaves in the bottom of the mortar: a bed of torn fibre and crumbs that grows as it goes. */
function Mash({ c }: { c: number }) {
  if (c <= 0.02) return null;
  const k = n2(Math.min(1, c * 1.2));
  return (
    <g transform={`translate(${MX} ${MY + 12}) scale(${n2(0.45 + 0.55 * k)})`} opacity={k}>
      <ellipse rx="52" ry="10" fill="#b48b4e" opacity="0.6" />
      {HEAP.map((q, i) => (
        <circle key={i} cx={n1(q.x * 2)} cy={n1(q.y * 1.6)} r={q.r} fill={q.c} />
      ))}
      {[-30, -14, 4, 20, 34].map((x, i) => (
        <path key={x} d={`M${x} ${(i % 2) * 3 - 2} q6 -3 13 -1`} stroke="#ecd08e" strokeWidth="1" fill="none" opacity="0.8" />
      ))}
    </g>
  );
}

/** The spices in the mortar, each answering the pestle in its own way. */
function MortarBits({ chosen, c }: { chosen: Record<Spice, boolean>; c: number }) {
  const f = (from: number, span: number) => clamp((c - from) / span);
  const cx = MX;
  const cy = MY + 8;
  const jig = (i: number) => {
    const s = Math.floor(c * 12);
    const r = seeded(i * 97 + s);
    return [n1((r() - 0.5) * 6 * Math.min(1, c * 3)), n1((r() - 0.5) * 2.4 * Math.min(1, c * 3))] as const;
  };
  return (
    <>
      {chosen.ginger &&
        [
          [-40, 2],
          [6, 7],
        ].map(([x, y], i) => {
          const k = f(0.08 + i * 0.1, 0.55);
          return (
            <g key={`g${i}`} transform={`translate(${cx + x} ${cy + y})`}>
              <ellipse cx="0" cy="3" rx={n1(12 + 6 * k)} ry={n1(3 + 2 * k)} fill="#e7c25a" opacity={n2(0.55 * k)} />
              <g transform={`scale(${n2(1 + 0.4 * k)} ${n2(1 - 0.55 * k)})`}>
                <path d="M-12 0 C-12 -7 -4 -9 3 -7 C10 -9 14 -3 12 2 C10 7 -6 8 -12 0Z" fill="#d6ab72" stroke="#94693a" strokeWidth="0.8" />
                <path d="M-8 -3 C-2 -5 4 -4 9 -2" stroke="#efd2a2" strokeWidth="1.2" opacity="0.7" fill="none" />
                <path d="M-9 0 L-3 1 M-2 -1 L5 0 M4 2 L10 1" stroke="#f2d77e" strokeWidth="0.9" opacity={n2(k)} />
              </g>
            </g>
          );
        })}
      {chosen.sukku &&
        (c < 0.48 ? (
          <path transform={`translate(${cx + 40} ${cy - 3})`} d="M-14 1 C-13 -6 -2 -8 6 -6 C13 -6 16 0 13 4 C6 8 -8 7 -14 1Z M-10 -1 C-4 -3 4 -3 10 -1" fill="#e6dbc0" stroke="#a9966e" strokeWidth="0.8" />
        ) : (
          <g transform={`translate(${cx + 40} ${cy - 2})`}>
            <path d="M-15 1 L-8 -5 L-3 -2 L-6 4Z" fill="#e3d6b8" stroke="#a9966e" strokeWidth="0.7" />
            <path d="M-1 -4 L7 -6 L9 0 L1 2Z" fill="#ddd0b0" stroke="#a9966e" strokeWidth="0.7" />
            <path d="M5 3 L13 1 L15 5 L7 7Z" fill="#e8dcc2" stroke="#a9966e" strokeWidth="0.7" />
            <circle cx="-2" cy="5" r="1.2" fill="#d4c6a2" />
            <circle cx="11" cy="-3" r="0.9" fill="#d4c6a2" />
          </g>
        ))}
      {chosen.cardamom &&
        [
          [-12, -6, 20],
          [24, 9, -15],
          [-58, -2, 70],
        ].map(([x, y, rot], i) => {
          const k = f(0.12 + i * 0.12, 0.18);
          return (
            <g key={`c${i}`} transform={`translate(${cx + x} ${cy + y}) rotate(${rot})`}>
              {k > 0 && [-3, -1, 1, 3].map((sx) => <circle key={sx} cx={sx} cy={n1(Math.abs(sx) * 0.3 - 0.5)} r="1.15" fill="#2a1a10" />)}
              <path transform={`translate(${n1(-1 * k)} ${n1(-2.4 * k)}) rotate(${n1(-26 * k)})`} d="M-8 0 C-5 -4.2 5 -4.2 8 0 Z" fill="#9cb46a" stroke="#6f8a43" strokeWidth="0.6" />
              <path transform={`translate(${n1(1 * k)} ${n1(2.4 * k)}) rotate(${n1(22 * k)})`} d="M-8 0 C-5 4.2 5 4.2 8 0 Z" fill="#8aa45a" stroke="#6f8a43" strokeWidth="0.6" />
            </g>
          );
        })}
      {chosen.clove &&
        [
          [-26, 9, 10],
          [52, 6, -30],
          [0, -9, 60],
          [34, -9, 160],
        ].map(([x, y, rot], i) => {
          const [jx, jy] = jig(i);
          const off = c > 0.6 + i * 0.08;
          return (
            <g key={`k${i}`} transform={`translate(${cx + x + jx} ${cy + y + jy}) rotate(${rot})`}>
              <path d="M-7 -1 L6 -0.6 L6 0.6 L-7 1Z" fill="#5e2e14" />
              <circle cx={off ? 11 : 8.2} cy={off ? -2.5 : 0} r="2.6" fill="#8f4d22" />
              <path d={off ? "M8.6 -2 L10 -4 M8.6 1 L10.4 2" : "M5.6 -1.6 L7 -3 M5.6 1.6 L7 3"} stroke="#6b3416" strokeWidth="0.8" />
            </g>
          );
        })}
      {chosen.pepper &&
        [
          [-30, -7],
          [-18, 11],
          [16, -4],
          [46, -6],
          [60, 2],
          [-46, 9],
        ].map(([x, y], i) => {
          const [jx, jy] = jig(i + 10);
          const cr = c > 0.35 + i * 0.05;
          return cr ? (
            <g key={`p${i}`} transform={`translate(${cx + x + jx} ${cy + y + jy})`}>
              <path d="M-2.6 0 L0 -2.6 L0.6 0Z" fill="#1d1915" />
              <path d="M0.8 -1.8 L2.8 0.4 L0.6 0.8Z" fill="#2b2520" />
              <path d="M-1.6 1 L1.6 1.4 L0 2.8Z" fill="#151210" />
            </g>
          ) : (
            <g key={`p${i}`}>
              <circle cx={cx + x + jx} cy={cy + y + jy} r="2.5" fill="#1d1915" />
              <circle cx={cx + x + jx - 0.8} cy={cy + y + jy - 0.9} r="0.7" fill="#6b625a" />
            </g>
          );
        })}
      {chosen.cinnamon &&
        (c < 0.5 ? (
          <g transform={`translate(${cx - 66} ${cy + 8}) rotate(-12)`}>
            <rect x="-11" y="-2.6" width="22" height="5.2" rx="2.6" fill="#8a4b22" />
            <path d="M-10 -0.6 H10" stroke="#b46d36" strokeWidth="0.8" />
          </g>
        ) : (
          <g transform={`translate(${cx - 66} ${cy + 8})`}>
            <rect x="-12" y="-2" width="10" height="4" rx="2" fill="#8a4b22" transform="rotate(-24)" />
            <rect x="1" y="-2" width="11" height="4" rx="2" fill="#7e4420" transform="rotate(14)" />
          </g>
        ))}
    </>
  );
}

/** The small steel bowl the crushed spices are gathered into — and tipped from, into the pan. */
function Katori({ p, heap, pouring }: { p: string; heap: boolean; pouring: boolean }) {
  return (
    <g className="tea-katori" data-heap={heap || undefined} data-pouring={pouring || undefined}>
      <g transform={`translate(${KX} ${KY})`}>
        <ellipse className="tea-katori-shadow" cx="6" cy="22" rx="46" ry="9" fill={`url(#${p}-shadow)`} />
        <g className="tea-katori-move" style={{ "--to-x": `${PX - 64 - KX}px`, "--to-y": `${RIM - 42 - KY}px` } as CSSProperties}>
          <path d="M-40 0 C-38 16 -22 24 0 24 C22 24 38 16 40 0 A40 10 0 0 1 -40 0Z" fill={`url(#${p}-steel)`} />
          <path d="M-36 6 C-30 16 -16 20 0 20" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.4" fill="none" />
          <ellipse cx="0" cy="0" rx="40" ry="10" fill={`url(#${p}-inside)`} />
          <g className="tea-heap">
            <ellipse cx="0" cy="1" rx="27" ry="6.4" fill="#a8823f" />
            {HEAP.map((q, i) => (
              <circle key={i} cx={q.x} cy={q.y} r={q.r} fill={q.c} />
            ))}
          </g>
          <ellipse cx="0" cy="0" rx="40" ry="10" fill="none" stroke={`url(#${p}-rim)`} strokeWidth="1.8" />
        </g>
      </g>
      {/* What falls from it, into the pan. */}
      <g className="tea-falling" transform={`translate(${PX - 30} ${RIM - 26})`}>
        {FALL.map((q, i) => (
          <circle key={i} className="tea-fall" style={{ "--dx": `${q.dx}px`, "--dy": `${q.dy}px`, "--d": `${q.d}s` } as CSSProperties} cx="0" cy="0" r={1.6 + (q.k % 3) * 0.7} fill={["#c9a46a", "#5e2e14", "#9cb46a", "#e0c48c", "#4f7a35"][q.k]} />
        ))}
      </g>
    </g>
  );
}

function MilkPan({ p, chosen, pouring, empty, picked, onPick }: { p: string; chosen: boolean; pouring: boolean; empty: boolean; picked: boolean; onPick?: () => void }) {
  return (
    <g className="tea-milkpan" data-chosen={chosen || undefined} data-pouring={pouring || undefined} data-empty={empty || undefined} data-picked={picked || undefined} onClick={onPick} style={onPick ? { cursor: "pointer" } : undefined}>
      <g transform={`translate(${MPX} ${MPY})`}>
        <ellipse className="tea-jar-glow" cx="0" cy="4" rx="70" ry="16" fill="#ffcf7a" />
        <ellipse className="tea-milkpan-shadow" cx="14" cy="6" rx="62" ry="13" fill={`url(#${p}-shadow)`} />
        <g className="tea-milkpan-move" style={{ "--to-x": `${PX + 22 - 56 - MPX}px`, "--to-y": `${RIM - 62 + 40 - MPY}px` } as CSSProperties}>
          <path d="M-46 -40 L-42 0 A42 11 0 0 0 42 0 L46 -40 A46 12 0 0 1 -46 -40Z" fill={`url(#${p}-steel)`} />
          <path d="M-46 -38 L-104 -52" stroke={`url(#${p}-steelDark)`} strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="0" cy="-40" rx="46" ry="12" fill={`url(#${p}-inside)`} />
          <g className="tea-milk-in">
            <ellipse cx="0" cy="-38" rx="42" ry="10" fill="#fbf7ee" />
            <ellipse cx="-12" cy="-40" rx="18" ry="3" fill="#fff" opacity="0.8" />
            <path d="M-30 -36 C-16 -33 10 -34 26 -37" stroke="#efe4cf" strokeWidth="1.2" fill="none" />
          </g>
          <ellipse cx="0" cy="-40" rx="46" ry="12" fill="none" stroke={`url(#${p}-rim)`} strokeWidth="2.4" />
          <path d="M42 -44 Q54 -44 56 -39 Q50 -36 43 -36Z" fill="#e9edf0" stroke="#7d848b" strokeWidth="0.6" />
        </g>
      </g>
      <path className="tea-stream tea-stream-milk" d={stream(PX + 23, RIM - 60, PX + 30, RIM + 30, 6.4, 3.6)} fill="#fbf5e8" />
    </g>
  );
}

/** The brass sombu the water is poured from — seen only while it pours, held at its mouth. */
function Sombu({ p }: { p: string }) {
  return (
    <g className="tea-sombu">
      <g transform="translate(728 300)">
        <g className="tea-sombu-move">
          <g transform="translate(0 46)">
            <path d="M-12 -44 C-12 -30 -36 -28 -36 0 C-36 26 -18 36 0 36 C18 36 36 26 36 0 C36 -28 12 -30 12 -44Z" fill={`url(#${p}-brass)`} />
            <ellipse cx="0" cy="-46" rx="18" ry="5" fill={`url(#${p}-brassTop)`} />
            <ellipse cx="0" cy="-46" rx="12" ry="3" fill="#3e2a0a" />
            <path d="M-30 -2 C-24 14 24 14 30 -2" stroke="#5a3b0c" strokeOpacity="0.6" fill="none" />
            <ellipse cx="-14" cy="-6" rx="7" ry="16" fill="#fff6d0" opacity="0.35" />
          </g>
        </g>
      </g>
      <path className="tea-stream tea-stream-water" d={stream(730, 304, PX - 4, RIM + 30, 6.4, 3.6)} fill={`url(#${p}-water)`} />
    </g>
  );
}

/** A teaspoon, from its tin to over the pan, tipping in tea leaves, or sugar or grated jaggery. */
function Spoon({ p, kind }: { p: string; kind: "tea" | "sugar" | "jaggery" }) {
  const c = kind === "tea" ? ["#2a1a10", "#3a2414", "#4b2e17"] : kind === "sugar" ? ["#ffffff", "#f1f0ea", "#e4e2d9"] : ["#b97a2a", "#9c6320", "#d49a45"];
  const sx = PX + 16;
  const sy = RIM - 52;
  const from = ING[kind];
  return (
    <g className="tea-spoon" data-kind={kind} transform={`translate(${sx} ${sy})`}>
      <g className="tea-spoon-move" style={{ "--from-x": `${from.x - sx}px`, "--from-y": `${ROW - from.h - 8 - sy}px` } as CSSProperties}>
        <path d="M0 0 L-70 -30" stroke={`url(#${p}-steel)`} strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="6" cy="2" rx="13" ry="6" fill={`url(#${p}-steel)`} />
        <ellipse className="tea-spoon-load" cx="6" cy="1" rx="10" ry="4" fill={c[0]} />
      </g>
      {GRAINS.map((q, i) => (
        <circle key={i} className="tea-fall tea-grain" style={{ "--dx": `${q.dx}px`, "--dy": `${q.dy}px`, "--d": `${q.d}s` } as CSSProperties} cx="14" cy="6" r={kind === "jaggery" ? 2.2 : 1.3} fill={c[i % 3]} />
      ))}
    </g>
  );
}

/** A tapered stream of liquid falling from (x0, y0) to (x1, y1): wide where it leaves, thinner as it speeds up. */
function stream(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) {
  const cx = x0 + (x1 - x0) * 0.62;
  const cy = y0 - 2;
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    pts.push([x, y, (w0 + (w1 - w0) * Math.sqrt(t)) / 2]);
  }
  // Offset each point across the curve's direction, both sides.
  const side = (sgn: number) =>
    pts.map(([x, y, w], i) => {
      const [ax, ay] = pts[Math.max(0, i - 1)];
      const [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
      const dx = bx - ax;
      const dy = by - ay;
      const l = Math.hypot(dx, dy) || 1;
      return [n1(x - (dy / l) * w * sgn), n1(y + (dx / l) * w * sgn)] as const;
    });
  const l = side(1);
  const r = side(-1).reverse();
  return `M${l.map((q) => q.join(" ")).join(" L")} L${r.map((q) => q.join(" ")).join(" L")}Z`;
}

/* ------------------------------------------------------------------ drawing: the tumbler */

function Tumbler({ p, liq, stage, lifted, poured, cupSurf, catchG, milk }: { p: string; liq: { fill: string; o: number }; stage: number; lifted: boolean; poured: boolean; cupSurf: RefObject<SVGGElement | null>; catchG: RefObject<SVGGElement | null>; milk: boolean }) {
  const body = `M${TX - TRX} ${TRY} L${TX - TBRX} ${TBOT} A${TBRX} ${TBRY} 0 0 0 ${TX + TBRX} ${TBOT} L${TX + TRX} ${TRY} A${TRX} ${TRRY} 0 0 1 ${TX - TRX} ${TRY}Z`;
  const full = poured || stage === 6;
  return (
    <g className="tea-tumbler" data-in={stage >= 5 || undefined} data-lifted={lifted || undefined}>
      {/* The small plate the strainer rests on. */}
      <g className="tea-plate">
        <ellipse cx={PLATE.x + 10} cy={PLATE.y + 6} rx="54" ry="12" fill={`url(#${p}-shadow)`} />
        <ellipse cx={PLATE.x} cy={PLATE.y} rx="48" ry="14" fill={`url(#${p}-steel)`} />
        <ellipse cx={PLATE.x} cy={PLATE.y - 1} rx="38" ry="10" fill={`url(#${p}-inside)`} opacity="0.85" />
        <ellipse cx={PLATE.x} cy={PLATE.y} rx="48" ry="14" fill="none" stroke={`url(#${p}-rim)`} strokeWidth="2" />
      </g>
      <ellipse className="tea-tumbler-shadow" cx={TX + 14} cy={TBOT + 3} rx="52" ry="12" fill={`url(#${p}-shadow)`} />
      {/* Its reflection in the polished granite. */}
      <g clipPath={`url(#${p}-counter)`} className="tea-tumbler-reflect">
        <g mask={`url(#${p}-reflect)`} opacity="0.32">
          <path transform={`translate(0 ${TBOT * 2}) scale(1 -1)`} d={body} fill={`url(#${p}-steel)`} />
        </g>
      </g>
      <g className="tea-tumbler-lift">
        <path d={body} fill={`url(#${p}-steel)`} />
        <path d={body} fill={`url(#${p}-vshade)`} />
        <path d={`M${TX - TRX + 2} ${TRY + 22} A${TRX - 1} ${TRRY - 1} 0 0 0 ${TX + TRX - 2} ${TRY + 22}`} stroke="#000" strokeOpacity="0.14" strokeWidth="1.2" fill="none" />
        <path d={`M${TX - TBRX} ${TBOT} A${TBRX} ${TBRY} 0 0 0 ${TX + TBRX} ${TBOT}`} stroke="#000" strokeOpacity="0.4" strokeWidth="1.4" fill="none" />
        <ellipse cx={TX} cy={TRY} rx={TRX - 1} ry={TRRY - 0.8} fill={`url(#${p}-inside)`} />
        <g clipPath={`url(#${p}-cupMouth)`}>
          <g ref={cupSurf} transform={`translate(0 ${full ? n1(0.1 * TD) : TD})`} opacity={full ? 1 : 0}>
            <ellipse className="tea-liquid" cx={TX} cy={TRY + 2} rx={TRX - 3} ry={TRRY - 2.4} style={{ fill: liq.fill, opacity: 1 }} />
            {/* The window caught on the tea: a small bright pane, and a soft sheen. */}
            <ellipse cx={TX - 12} cy={TRY - 1} rx="15" ry="3.4" fill={`url(#${p}-hi)`} opacity="0.75" />
            <path d={`M${TX - 18} ${TRY - 3} L${TX - 8} ${TRY - 4.6} L${TX - 4} ${TRY - 1} L${TX - 14} ${TRY + 0.6}Z`} fill="#fff8ea" opacity="0.32" />
            {milk &&
              FROTH.slice(0, 26).map((q, i) => (
                <circle key={i} cx={n1(TX + q.x * 0.34)} cy={n1(TRY + 2 + q.y * 0.42)} r={n2(q.r * 0.36)} fill="#e6c79c" opacity="0.75" />
              ))}
          </g>
        </g>
        <ellipse cx={TX} cy={TRY} rx={TRX} ry={TRRY} fill="none" stroke={`url(#${p}-rim)`} strokeWidth="3" />
        <path d={`M${TX - TRX + 4} ${TRY + 4} V${TBOT - 8}`} stroke="#fffaf0" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
        <Steam p={p} className="tea-steam-cup" x={TX} y={TRY - 14} n={3} w={20} on={full} />
      </g>
      {/* The strainer: on its plate, then resting on the tumbler while the tea goes through it, then set back down. */}
      <g className="tea-strainer" data-in={stage === 5 || undefined} style={{ "--rest": `translate(${PLATE.x - TX - 2}px, ${PLATE.y - TRY - 2}px) rotate(-6deg)`, transformOrigin: `${TX - 1}px ${TRY - 4}px` } as CSSProperties}>
        <path d={`M${TX + 30} ${TRY - 6} L${TX + 116} ${TRY - 30}`} stroke={`url(#${p}-steelDark)`} strokeWidth="3.2" strokeLinecap="round" />
        <path d={`M${TX + 112} ${TRY - 29} a6 4 0 1 1 8 -2`} stroke="#8d949b" strokeWidth="2" fill="none" />
        <ellipse cx={TX - 1} cy={TRY - 4} rx="31" ry="10.4" fill={`url(#${p}-mesh)`} />
        <g ref={catchG} opacity={poured ? 1 : 0}>
          {CATCH.map((q, i) => (
            <circle key={i} cx={n1(TX - 1 + q.x)} cy={n1(TRY - 4 + q.y * 1.3)} r={q.r} fill={q.c} />
          ))}
        </g>
        <ellipse cx={TX - 1} cy={TRY - 4} rx="31" ry="10.4" fill="none" stroke={`url(#${p}-rim)`} strokeWidth="2" />
        <path d={`M${TX - 30} ${TRY - 5} q-6 0 -8 4`} stroke="#9aa1a8" strokeWidth="2" fill="none" />
      </g>
    </g>
  );
}

/** Soft steam, rising and thinning — restrained. */
function Steam({ p, x, y, n, w, on, className }: { p: string; x: number; y: number; n: number; w: number; on: boolean; className: string }) {
  return (
    <g className={`tea-steam ${className}`} data-on={on || undefined} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <ellipse key={i} className="tea-wisp" style={{ "--i": i, "--n": n } as CSSProperties} cx={n1(x + (i - (n - 1) / 2) * w * 0.7)} cy={y} rx={n1(w * 0.7)} ry={n1(w * 1.1)} fill={`url(#${p}-steam)`} />
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ the close look at each ingredient */

function Inspect({ id, p, x }: { id: Ing | "milk"; p: string; x: number }) {
  const name = id === "milk" ? "Milk" : ING[id].name;
  const note = id === "milk" ? MILK_NOTE : ING[id].note;
  return (
    <div key={id} className="tea-inspect" role="note" aria-label={`${name}: ${note}`} style={{ "--x": x } as CSSProperties}>
      <svg viewBox="0 0 240 160" className="tea-inspect-art" aria-hidden>
        <IngArt id={id} p={p} />
      </svg>
      <div className="tea-inspect-text">
        <p className="tea-inspect-name">{name}</p>
        <p className="tea-inspect-note">{note}</p>
      </div>
    </div>
  );
}

// A rhizome's knobbly "hand", as joined round strokes: the main piece, and the fingers off it.
const RHIZOME = [
  { d: "M40 108 C70 116 112 112 152 102", w: 30 },
  { d: "M96 106 C98 88 104 74 114 60", w: 22 },
  { d: "M142 102 C152 88 168 80 188 76", w: 20 },
  { d: "M150 104 C170 108 188 112 206 104", w: 17 },
  { d: "M66 108 C68 96 74 88 84 82", w: 15 },
];
const NODES = [
  [78, 104, 112, 0.5],
  [118, 100, 130, 0.5],
  [104, 80, 20, 0.45],
  [164, 84, 60, 0.45],
  [180, 106, 100, 0.4],
] as const;

function IngArt({ id, p }: { id: Ing | "milk"; p: string }) {
  switch (id) {
    case "ginger":
      return (
        <g>
          <ellipse cx="124" cy="132" rx="96" ry="10" fill="#000" opacity="0.18" />
          {RHIZOME.map((s, i) => (
            <path key={`o${i}`} d={s.d} stroke="#8f6436" strokeWidth={s.w + 3} strokeLinecap="round" fill="none" />
          ))}
          {RHIZOME.map((s, i) => (
            <path key={`s${i}`} d={s.d} stroke="#d4a86e" strokeWidth={s.w} strokeLinecap="round" fill="none" />
          ))}
          {RHIZOME.map((s, i) => (
            <path key={`h${i}`} d={s.d} transform={`translate(0 ${-s.w * 0.24})`} stroke="#f2dbb2" strokeWidth={s.w * 0.32} strokeLinecap="round" fill="none" opacity="0.6" />
          ))}
          {NODES.map(([x, y, r, k], i) => (
            <path key={`n${i}`} transform={`translate(${x} ${y}) rotate(${r})`} d={`M0 ${-12 * k * 2} C3 -4 3 4 0 ${12 * k * 2}`} stroke="#a37440" strokeWidth="1.3" fill="none" opacity="0.8" />
          ))}
          {/* The cut end: pale, fibrous flesh. */}
          <ellipse cx="38" cy="108" rx="9" ry="15" fill="#f4d982" stroke="#c99a4a" strokeWidth="1.4" />
          <ellipse cx="38" cy="108" rx="5.6" ry="10" fill="none" stroke="#e2b95a" strokeWidth="0.9" />
          {[-8, -4, 0, 4, 8].map((y) => (
            <path key={y} d={`M35 ${108 + y} L41 ${108 + y * 0.8}`} stroke="#e3bd60" strokeWidth="0.6" />
          ))}
        </g>
      );
    case "sukku":
      return (
        <g transform="translate(14 8) scale(0.9)">
          <ellipse cx="124" cy="132" rx="90" ry="9" fill="#000" opacity="0.14" />
          {RHIZOME.map((s, i) => (
            <path key={`o${i}`} d={s.d} stroke="#a8956c" strokeWidth={s.w * 0.74 + 3} strokeLinecap="round" fill="none" />
          ))}
          {RHIZOME.map((s, i) => (
            <path key={`s${i}`} d={s.d} stroke="#e6dbc0" strokeWidth={s.w * 0.74} strokeLinecap="round" fill="none" />
          ))}
          {/* Dried: wrinkled along its length, chalky, no shine. */}
          {RHIZOME.map((s, i) => (
            <path key={`w${i}`} d={s.d} stroke="#b6a37a" strokeWidth={s.w * 0.5} strokeDasharray="7 5" strokeLinecap="round" fill="none" opacity="0.75" />
          ))}
          {RHIZOME.map((s, i) => (
            <path key={`v${i}`} d={s.d} transform={`translate(0 ${s.w * 0.16})`} stroke="#a3906a" strokeWidth={s.w * 0.16} strokeDasharray="3 6" strokeLinecap="round" fill="none" opacity="0.8" />
          ))}
          <path d="M30 98 L38 94 L42 102 L37 108 L44 114 L36 120 L30 116Z" fill="#d6c7a0" stroke="#a8956c" strokeWidth="1" />
          {[100, 106, 112].map((y) => (
            <path key={y} d={`M32 ${y} L40 ${y + 1}`} stroke="#b9a680" strokeWidth="0.7" />
          ))}
        </g>
      );
    case "clove":
      return (
        <g>
          {[
            [70, 128, -28],
            [124, 136, 6],
            [180, 124, 32],
          ].map(([x, y, r], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <ellipse cx="3" cy="2" rx="9" ry="3" fill="#000" opacity="0.14" />
              <path d="M-2.2 0 L-4.6 -60 L4.6 -60 L2.2 0Z" fill="#5e2e14" />
              <path d="M-0.6 -2 L-1.6 -58" stroke="#8a4a22" strokeWidth="1.2" opacity="0.7" />
              {[-48, -36, -24, -12].map((yy) => (
                <path key={yy} d={`M-3.6 ${yy} L3.6 ${yy + 1}`} stroke="#3f1d0b" strokeWidth="0.6" opacity="0.6" />
              ))}
              {/* Four pointed sepals, cradling the round bud. */}
              <path d="M0 -58 L-12 -69 L-4 -61Z" fill="#6e3618" />
              <path d="M0 -58 L-5.5 -72 L-1 -62Z" fill="#7a3d1a" />
              <path d="M0 -58 L5.5 -72 L1 -62Z" fill="#7a3d1a" />
              <path d="M0 -58 L12 -69 L4 -61Z" fill="#6e3618" />
              <circle cx="0" cy="-71" r="7.4" fill="#93512a" />
              <path d="M-6 -72 C-2 -68 2 -68 6 -72 M0 -78 C-3 -74 -3 -68 0 -64 M0 -78 C3 -74 3 -68 0 -64" stroke="#5f2c13" strokeWidth="0.9" fill="none" />
              <circle cx="-2.4" cy="-74" r="1.8" fill="#c27a45" opacity="0.6" />
            </g>
          ))}
        </g>
      );
    case "cardamom":
      return (
        <g>
          {[
            [34, 70, -14],
            [70, 114, 10],
          ].map(([x, y, r], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <ellipse cx="30" cy="10" rx="30" ry="4" fill="#000" opacity="0.12" />
              <path d="M0 0 C10 -13 46 -13 58 0 C46 13 10 13 0 0Z" fill="#9cb46a" />
              <path d="M0 0 C10 -13 46 -13 58 0 C46 3 10 3 0 0Z" fill="#b2c784" opacity="0.7" />
              {[-7, -2.5, 2.5, 7].map((o) => (
                <path key={o} d={`M4 ${o * 0.2} C16 ${o} 42 ${o} 54 ${o * 0.2}`} stroke="#6f8a43" strokeWidth="0.9" fill="none" opacity="0.8" />
              ))}
              <path d="M58 0 L63 -1" stroke="#7d8a4a" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
          {/* One split open: the husk's two halves, and the small dark seeds in their chambers. */}
          <g transform="translate(150 92) rotate(-8)">
            <ellipse cx="30" cy="22" rx="40" ry="5" fill="#000" opacity="0.12" />
            <path d="M0 -4 C12 -24 50 -24 62 -4 L56 -1 C46 -14 16 -14 6 -1Z" fill="#8aa45a" />
            <path d="M0 8 C12 28 50 28 62 8 L56 5 C46 18 16 18 6 5Z" fill="#7d974e" />
            <path d="M6 2 C16 -10 46 -10 56 2 C46 14 16 14 6 2Z" fill="#e7e3c6" />
            {[
              [16, 0],
              [22, -4],
              [22, 4],
              [28, 0],
              [34, -4],
              [34, 4],
              [40, 0],
              [46, -3],
              [46, 3],
              [28, -7],
              [40, 6],
              [52, 0],
            ].map(([x, y], i) => (
              <path key={i} transform={`translate(${x} ${y}) rotate(${i * 37})`} d="M-2.8 -1.6 L1.8 -2.4 L3 1 L-0.6 2.8 L-3 0.8Z" fill={i % 3 ? "#2a1a10" : "#3b2616"} />
            ))}
          </g>
        </g>
      );
    case "pepper":
      return (
        <g>
          {[
            [70, 90],
            [96, 102],
            [122, 88],
            [148, 104],
            [110, 116],
            [138, 122],
            [84, 120],
            [168, 92],
          ].map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x + 2} cy={y + 9} rx="9" ry="2.6" fill="#000" opacity="0.15" />
              <circle cx={x} cy={y} r="9" fill="#1d1915" />
              <path d={`M${x - 6} ${y - 2} C${x - 2} ${y - 6} ${x + 3} ${y - 4} ${x + 6} ${y} M${x - 5} ${y + 4} C${x - 1} ${y + 1} ${x + 4} ${y + 3} ${x + 5} ${y + 6} M${x - 1} ${y - 8} C${x - 3} ${y - 2} ${x} ${y + 3} ${x - 2} ${y + 8}`} stroke="#3c342e" strokeWidth="1" fill="none" />
              <circle cx={x - 3} cy={y - 4} r="2" fill="#7b7069" opacity="0.6" />
            </g>
          ))}
        </g>
      );
    case "cinnamon":
      return (
        <g>
          {[
            [30, 74, -6],
            [40, 108, 4],
          ].map(([x, y, r], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <ellipse cx="90" cy="14" rx="90" ry="4" fill="#000" opacity="0.14" />
              <rect x="0" y="-9" width="176" height="18" rx="8" fill="#8a4b22" />
              <rect x="0" y="-9" width="176" height="7" rx="3.5" fill="#a65e2d" opacity="0.8" />
              {[20, 48, 90, 128, 150].map((bx) => (
                <path key={bx} d={`M${bx} -8 C${bx + 4} -2 ${bx + 2} 4 ${bx + 6} 8`} stroke="#6e3a18" strokeWidth="1" fill="none" opacity="0.7" />
              ))}
              {/* The rolled end: the bark curled on itself. */}
              <ellipse cx="176" cy="0" rx="6.5" ry="9" fill="#c37a40" />
              <path d="M176 0 a2 2.8 0 1 1 3 -2 a4.4 6 0 1 1 -6.4 5.6" stroke="#7a4019" strokeWidth="1.2" fill="none" />
            </g>
          ))}
        </g>
      );
    case "tulasi":
      return (
        <g>
          <path d="M120 152 C118 120 122 84 120 30" stroke="#5d4a5c" strokeWidth="3.6" fill="none" strokeLinecap="round" />
          {[
            [126, 0.9],
            [100, 0.8],
            [76, 0.68],
            [56, 0.55],
          ].map(([y, s], i) => (
            <g key={i}>
              {[1, -1].map((sx) => (
                <g key={sx} transform={`translate(120 ${y}) scale(${sx * s} ${s}) rotate(-18)`}>
                  <path d="M2 0 C10 -14 34 -16 48 -2 C34 10 10 10 2 0Z" fill={i % 2 ? "#4f7a35" : "#447030"} stroke="#2f5521" strokeWidth="0.9" strokeDasharray="2.4 1.2" />
                  <path d="M3 0 C16 -4 32 -5 46 -2" stroke="#7aa35a" strokeWidth="1" fill="none" />
                  {[14, 24, 34].map((vx) => (
                    <path key={vx} d={`M${vx} -3 C${vx + 3} -7 ${vx + 6} -8 ${vx + 8} -8`} stroke="#6b9350" strokeWidth="0.7" fill="none" />
                  ))}
                </g>
              ))}
            </g>
          ))}
          {/* The flower spike: small florets in whorls. */}
          {[0, 1, 2, 3, 4].map((k) => (
            <g key={k}>
              <circle cx={115} cy={36 - k * 5} r="2.2" fill="#b58ab4" />
              <circle cx={125} cy={36 - k * 5} r="2.2" fill="#c9a2c7" />
              <circle cx={120} cy={33 - k * 5} r="1.8" fill="#8f6a8e" />
            </g>
          ))}
        </g>
      );
    case "tea":
      return (
        <g>
          <ellipse cx="120" cy="128" rx="84" ry="10" fill="#000" opacity="0.16" />
          <path d="M40 128 C56 86 92 70 120 70 C150 70 184 86 200 128Z" fill="#2a1a10" />
          {Array.from({ length: 150 }, (_, i) => {
            const r = seeded(900 + i);
            const t = r();
            const x = 46 + t * 148;
            const top = 128 - 52 * Math.sin(Math.PI * t);
            const y = top + r() * (128 - top);
            return <circle key={i} cx={n1(x)} cy={n1(y)} r={n2(1.6 + r() * 1.4)} fill={["#2a1a10", "#3a2414", "#4b2e17", "#1f130b"][i % 4]} />;
          })}
          {Array.from({ length: 30 }, (_, i) => {
            const r = seeded(1300 + i);
            return <circle key={`h${i}`} cx={n1(70 + r() * 100)} cy={n1(90 + r() * 30)} r="0.7" fill="#8a6a4a" />;
          })}
        </g>
      );
    case "sugar":
      return (
        <g>
          <ellipse cx="120" cy="128" rx="80" ry="10" fill="#000" opacity="0.14" />
          <path d="M44 128 C62 92 92 78 120 78 C148 78 178 92 196 128Z" fill="#efeee8" />
          {Array.from({ length: 140 }, (_, i) => {
            const r = seeded(1700 + i);
            const t = r();
            const x = 50 + t * 140;
            const top = 128 - 46 * Math.sin(Math.PI * t);
            const y = top + r() * (128 - top);
            return <rect key={i} x={n1(x)} y={n1(y)} width="3.2" height="3.2" transform={`rotate(${Math.round(r() * 90)} ${n1(x)} ${n1(y)})`} fill={i % 3 ? "#fbfaf6" : "#e2e0d6"} stroke="#cfccc1" strokeWidth="0.4" />;
          })}
          {[
            [92, 96],
            [140, 100],
            [118, 86],
          ].map(([x, y], i) => (
            <path key={i} d={`M${x - 5} ${y} H${x + 5} M${x} ${y - 5} V${y + 5}`} stroke="#fff" strokeWidth="1.2" />
          ))}
        </g>
      );
    case "jaggery":
      return (
        <g>
          <ellipse cx="124" cy="140" rx="86" ry="10" fill="#000" opacity="0.16" />
          <path d="M40 124 L62 72 L150 60 L198 84 L192 134 L92 146Z" fill="#9c6320" />
          <path d="M62 72 L150 60 L198 84 L112 98Z" fill="#c4842f" />
          <path d="M40 124 L62 72 L112 98 L92 146Z" fill="#8a5418" />
          <path d="M150 60 L170 70 L160 82 L140 74Z" fill="#d9a352" />
          {Array.from({ length: 50 }, (_, i) => {
            const r = seeded(2100 + i);
            return <circle key={i} cx={n1(66 + r() * 120)} cy={n1(76 + r() * 60)} r={n2(0.6 + r() * 1.2)} fill={i % 2 ? "#6e4212" : "#e0b064"} opacity="0.7" />;
          })}
        </g>
      );
    case "milk":
      return (
        <g>
          <ellipse cx="124" cy="136" rx="84" ry="10" fill="#000" opacity="0.16" />
          <path d="M44 74 L52 126 A68 14 0 0 0 196 126 L204 74Z" fill={`url(#${p}-steel)`} />
          <ellipse cx="124" cy="74" rx="80" ry="18" fill={`url(#${p}-inside)`} />
          <ellipse cx="124" cy="76" rx="74" ry="15" fill="#fbf7ee" />
          <ellipse cx="100" cy="72" rx="30" ry="5" fill="#fff" opacity="0.85" />
          <path d="M70 80 C96 84 140 84 176 78" stroke="#efe4cf" strokeWidth="1.4" fill="none" />
          <ellipse cx="124" cy="74" rx="80" ry="18" fill="none" stroke={`url(#${p}-rim)`} strokeWidth="3" />
        </g>
      );
  }
}
