"use client";

import { useLatest } from "@/lib/useLatest";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { Xp, XpButton, XpStatus, XpSteps, useDrag } from "@/components/roots/xp/Xp";
import { MetalDefs, Steam, calm, css, r1, r2, scatter, seq, useLater, type Dot } from "@/components/roots/xp/food";
import { prepaint, useNear, usePaint, type Paint } from "@/components/roots/xp/paint";
import {
  BANDS,
  BIRYANI_PAINTS,
  COOK as COOK_AT,
  COOK_BOX,
  HEAPS,
  MOUND,
  MOUND_BOX,
  ONION_PLATE,
  P_BANDS,
  P_COOK_GINGER,
  P_COOK_MASALA,
  P_COOK_SPICES,
  P_COOK_VEG,
  P_HEAPS,
  P_MOUND,
  P_ONIONS,
  P_SPREAD_RICE,
  P_TOP,
  P_WASH,
  SPREAD_RICE,
  TOPS,
  TOP_BOX,
  WASH_R,
} from "@/components/roots/xp/biryaniPaint";

/**
 * A vegetable biryani, made from scratch — an illustration of the dish, time-compressed, not a family recipe.
 * Nine shots on one stage: the ingredients laid out; the basmati washed (swirl it — the water turns milky as the
 * starch lifts; pour it off until it runs clear); the vegetables and the whole spices, to look at; the masala in
 * a copper handi (ghee, the spices blooming, ginger and chillies, the vegetables, curd and mint); the layers,
 * seen in a cutaway; the dum (the lid sealed with a rope of dough, low heat, a little steam at the rim); the lid
 * lifted on saffron-streaked rice; and the plate, with raita or salan. Every drag has a button; calm modes show
 * each step's end at once. Vegetarian throughout.
 */

const P = "by";
const STEPS = [
  { id: "ingredients", label: "Ingredients" },
  { id: "wash", label: "Wash" },
  { id: "veg", label: "Vegetables" },
  { id: "spices", label: "Spices" },
  { id: "cook", label: "Masala" },
  { id: "layer", label: "Layer" },
  { id: "dum", label: "Dum" },
  { id: "lid", label: "The lid" },
  { id: "serve", label: "Serve" },
] as const;

const INGREDIENTS = [
  { id: "rice", name: "Basmati rice", line: "Long, slender grains — washed, soaked, then boiled until nearly done. They lengthen as they cook and stay separate." },
  { id: "veg", name: "Vegetables", line: "Carrot, French beans, green peas, potato and cauliflower." },
  { id: "spices", name: "Whole spices", line: "Bay leaf, cinnamon, cloves, green cardamom, star anise and shahi jeera." },
  { id: "curd", name: "Curd", line: "Thick curd, for the masala the vegetables cook in." },
  { id: "ghee", name: "Ghee", line: "To bloom the spices in, and a little over the top before the dum." },
  { id: "saffron", name: "Saffron in warm milk", line: "A few threads, soaked until the milk turns gold." },
  { id: "onions", name: "Fried onions", line: "Sliced thin and fried slowly to a deep gold — birista." },
  { id: "herbs", name: "Mint and coriander", line: "Fresh leaves, scattered between the layers." },
  { id: "ginger", name: "Ginger and green chillies", line: "Ginger crushed, the chillies slit — for warmth and heat." },
] as const;
type IngId = (typeof INGREDIENTS)[number]["id"];

const VEG = [
  { id: "carrot", name: "Carrot", line: "Cut into batons." },
  { id: "beans", name: "French beans", line: "In short lengths." },
  { id: "peas", name: "Green peas", line: "Shelled, sweet and bright." },
  { id: "potato", name: "Potato", line: "Cubed — it holds its shape through the dum." },
  { id: "cauli", name: "Cauliflower", line: "Small florets." },
] as const;
type VegId = (typeof VEG)[number]["id"];

const SPICES = [
  { id: "bay", name: "Bay leaf", line: "Dried, leathery leaves; their fragrance comes out in hot ghee." },
  { id: "cinnamon", name: "Cinnamon", line: "Rolled quills of bark — warm and sweet." },
  { id: "clove", name: "Cloves", line: "Dried flower buds, shaped like small nails." },
  { id: "cardamom", name: "Green cardamom", line: "Small ridged pods, the seeds inside fragrant." },
  { id: "star", name: "Star anise", line: "Eight-pointed pods, each holding a glossy seed." },
  { id: "jeera", name: "Shahi jeera", line: "Slender, darker seeds than everyday cumin — kept for biryani and pulao." },
] as const;
type SpiceId = (typeof SPICES)[number]["id"];

const COOK = [
  { id: "ghee", label: "Ghee into the handi", done: "Ghee, melting in the handi." },
  { id: "spices", label: "The whole spices", done: "The whole spices bloom in the ghee — the kitchen smells of them." },
  { id: "ginger", label: "Ginger and chillies", done: "Ginger and slit green chillies, softening." },
  { id: "veg", label: "The vegetables", done: "The vegetables, turned through the ghee and spices." },
  { id: "masala", label: "Curd, mint and masala", done: "Curd, mint and ground spices: the vegetable masala, half-cooked." },
] as const;
const LAYERS = [
  { id: "rice1", label: "Half the rice", done: "Half the par-boiled rice over the masala." },
  { id: "herbs", label: "Mint, coriander, fried onions", done: "Mint, coriander and fried onions, scattered over it." },
  { id: "rice2", label: "The rest of the rice", done: "The rest of the rice on top." },
  { id: "saffron", label: "Saffron milk and ghee", done: "Saffron milk and a little ghee, drizzled over — it seeps down in streaks." },
] as const;
const SIDES = [
  { id: "raita", label: "Onion raita" },
  { id: "salan", label: "Mirchi ka salan" },
] as const;

const KEY = {
  washed: "biryani-washed",
  cook: (n: number) => `biryani-cook-${n}`,
  layer: (n: number) => `biryani-layer-${n}`,
  sealed: "biryani-sealed",
  dum: "biryani-dum",
  open: "biryani-open",
  raita: "biryani-raita",
  salan: "biryani-salan",
} as const;

/* ------------------------------------------------------------------ drawn things */

/** A bay leaf, base at the origin. */
function BayLeaf({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M0 0 C6 -4 9 -14 7 -24 C5 -32 1 -37 0 -40 C-1 -37 -5 -32 -7 -24 C-9 -14 -6 -4 0 0Z" fill={`url(#${P}-bay)`} />
      <path d="M0 -1 L0 -38" stroke="#d8d4a0" strokeOpacity="0.55" strokeWidth="0.7" />
      {[-8, -15, -22, -29].map((yy) => (
        <path key={yy} d={`M0 ${yy} L5 ${yy - 5} M0 ${yy} L-5 ${yy - 5}`} stroke="#d8d4a0" strokeOpacity="0.3" strokeWidth="0.45" />
      ))}
    </g>
  );
}

function Cinnamon({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <rect x="-16" y="-3.6" width="32" height="7.2" rx="3.4" fill={`url(#${P}-cinn)`} />
      <path d="M-15 0 H15" stroke="#3d1c0c" strokeOpacity="0.55" strokeWidth="0.8" />
      <path d="M-13 -2 H12 M-12 2.4 H13" stroke="#c98a55" strokeOpacity="0.35" strokeWidth="0.5" />
      <path d="M15.4 -3.4 C18.6 -2.6 18.6 2.6 15.4 3.4 C13.6 2 13.6 -1 15.6 -1.4" fill="#5c2c12" stroke="#a5653a" strokeWidth="0.5" />
    </g>
  );
}

function Clove({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M-0.9 0 L-0.5 13 L0.5 13 L0.9 0Z" fill="#5a2f17" />
      {[0, 90, 180, 270].map((t) => (
        <ellipse key={t} cx={r1(Math.cos((t * Math.PI) / 180) * 1.7)} cy={r1(-0.6 + Math.sin((t * Math.PI) / 180) * 1.1)} rx="1.5" ry="1.2" fill="#6b3a1c" />
      ))}
      <circle cx="0" cy="-1.4" r="1.5" fill="#8a5330" />
      <circle cx="-0.4" cy="-1.9" r="0.45" fill="#c9905c" />
    </g>
  );
}

function Cardamom({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M0 -8.5 C4 -6 4.6 4 1.4 8 L0 9.4 L-1.4 8 C-4.6 4 -4 -6 0 -8.5Z" fill={`url(#${P}-card)`} />
      <path d="M0 -8 C1.6 -3 1.6 3 0.6 8.6 M0 -8 C-1.6 -3 -1.6 3 -0.6 8.6" fill="none" stroke="#6f8a35" strokeOpacity="0.6" strokeWidth="0.45" />
      <path d="M0 -8.5 L0 -10.6" stroke="#8c9b5a" strokeWidth="0.7" />
    </g>
  );
}

function StarAnise({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 45})`}>
          <path d="M0 -1 C2.4 -3 2.6 -9 0 -12 C-2.6 -9 -2.4 -3 0 -1Z" fill={`url(#${P}-star)`} />
          <ellipse cx="0" cy="-6.4" rx="0.9" ry="1.7" fill="#c98a4a" opacity="0.9" />
          <path d="M0 -2 L0 -11" stroke="#3b1708" strokeOpacity="0.5" strokeWidth="0.4" />
        </g>
      ))}
      <circle r="1.8" fill="#4a1f0c" />
    </g>
  );
}

function Jeera({ dots, s = 1 }: { dots: readonly Dot[]; s?: number }) {
  return (
    <g>
      {dots.map((d, i) => (
        <path key={i} d="M-2.6 0.4 C-1 -0.9 1 -0.9 2.6 0.4" fill="none" stroke={d.k > 0.5 ? "#3a2a1c" : "#4c3826"} strokeWidth={r2(0.95 * s)} strokeLinecap="round" transform={`translate(${d.x} ${d.y}) rotate(${d.a}) scale(${s})`} />
      ))}
    </g>
  );
}

function Chilli({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M-24 0 C-14 -4.5 6 -4.5 20 -1 C23 -0.2 23 2 20 2.2 C6 3.6 -14 3.2 -24 0Z" fill={`url(#${P}-chilli)`} />
      <path d="M-20 -1.5 C-8 -3.4 6 -3.2 18 -1" stroke="#b9e08a" strokeOpacity="0.55" strokeWidth="0.7" fill="none" />
      <path d="M-24 0 C-27 -1 -28 -3 -30 -2.4" stroke="#6b8f3a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <ellipse cx="-24.5" cy="0" rx="2.6" ry="2.4" fill="#5f8a33" />
    </g>
  );
}

function Ginger({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-22 4 C-26 -4 -18 -10 -10 -8 C-8 -16 2 -18 6 -11 C12 -16 22 -12 20 -4 C26 0 24 10 14 10 C6 14 -4 12 -10 11 C-18 12 -22 9 -22 4Z" fill={`url(#${P}-ginger)`} />
      <path d="M-14 -2 C-12 0 -12 3 -14 5 M-2 -6 C0 -3 0 1 -2 4 M10 -4 C12 -1 12 3 10 6" stroke="#9c7440" strokeOpacity="0.55" strokeWidth="0.7" fill="none" />
      <path d="M-18 -4 C-12 -9 -4 -12 4 -12" stroke="#fff1cf" strokeOpacity="0.5" strokeWidth="1" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Leaf({ x, y, a, s = 1, kind = "mint" }: { x: number; y: number; a: number; s?: number; kind?: "mint" | "coriander" }) {
  if (kind === "coriander")
    return (
      <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
        <path d="M0 0 C-3 -3 -7 -4 -8 -8 C-6 -9 -5 -11 -3 -11 C-2 -14 2 -14 3 -11 C5 -11 6 -9 8 -8 C7 -4 3 -3 0 0Z" fill="#4f9a38" />
        <path d="M0 0 L0 -11 M0 -5 L-5 -8 M0 -5 L5 -8" stroke="#a6d77a" strokeOpacity="0.55" strokeWidth="0.45" />
        <path d="M0 0 L0 5" stroke="#6aa64a" strokeWidth="0.8" />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M0 0 C5 -2 8 -8 7 -13 C6 -17 2 -20 0 -21 C-2 -20 -6 -17 -7 -13 C-8 -8 -5 -2 0 0Z" fill={`url(#${P}-mint)`} />
      <path d="M0 -1 L0 -20 M0 -6 L4 -10 M0 -6 L-4 -10 M0 -12 L3 -15 M0 -12 L-3 -15" stroke="#c1e59a" strokeOpacity="0.5" strokeWidth="0.45" />
    </g>
  );
}

/** A top-down steel bowl: rim, inner wall, contents laid inside. */
function TopBowl({ x, y, r, children, brass = false }: { x: number; y: number; r: number; children?: ReactNode; brass?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 3} fill={`url(#${P}-shadow)`} transform="translate(5 7)" />
      <circle r={r} fill={brass ? `url(#${P}-brass)` : `url(#${P}-steel)`} />
      <circle r={r1(r * 0.9)} fill={brass ? `url(#${P}-brass-in)` : `url(#${P}-steel-in)`} />
      {children}
      <path d={`M${r1(-r * 0.62)} ${r1(-r * 0.62)} A${r1(r * 0.88)} ${r1(r * 0.88)} 0 0 1 ${r1(r * 0.4)} ${r1(-r * 0.8)}`} stroke="#fff" strokeOpacity="0.45" strokeWidth={r1(Math.max(1.2, r * 0.04))} fill="none" strokeLinecap="round" />
    </g>
  );
}

/* Garnish placed once. */
const JEERA_HEAP = scatter(323, 46, 0, 0, 20, 9);
const JEERA_LENS = scatter(325, 26, 0, 0, 52, 40);
/** The washing bowl's water, seen from a little above: how much its circle is foreshortened. */
const WASH_FY = 0.43;

/* ------------------------------------------------------------------ the component */

export function VegBiryani({ title, lead }: { title: string; lead: string }) {
  const a = useAtlas();
  const later = useLater();
  const o = a.opened;
  // Paint the rice, the heaps and the rest once the dish comes near the screen.
  const stageRef = useRef<HTMLDivElement>(null);
  const near = useNear(stageRef);
  useEffect(() => {
    if (near) prepaint(BIRYANI_PAINTS);
  }, [near]);
  const cookN = COOK.reduce((n, _, i) => (o[KEY.cook(i + 1)] ? i + 1 : n), 0);
  const layerN = LAYERS.reduce((n, _, i) => (o[KEY.layer(i + 1)] ? i + 1 : n), 0);
  const washed = !!o[KEY.washed];
  const sealed = !!o[KEY.sealed];
  const dumDone = !!o[KEY.dum];
  const lidOpen = !!o[KEY.open];
  const sides = { raita: !!o[KEY.raita], salan: !!o[KEY.salan] };

  // How far the visit has got: where to come back to.
  const reached = lidOpen ? 8 : dumDone ? 7 : layerN === LAYERS.length ? 6 : cookN === COOK.length ? 5 : washed ? 2 : 0;
  const [step, setStep] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const reachedRef = useLatest(reached);
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    // Picked up where the visit left it (sessionStorage hydrates after the first render).
    later(() => setStep((s) => (s === 0 ? reachedRef.current : s)), 60);
  }, [later, reachedRef]);

  const [ing, setIng] = useState<IngId | null>(null);
  const [veg, setVeg] = useState<VegId | null>(null);
  const [spiceOpen, setSpiceOpen] = useState<SpiceId[]>([]);
  const [lens, setLens] = useState<SpiceId | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [close, setClose] = useState(false);

  const flash = (id: string, ms = 1600) => {
    setFresh(id);
    later(() => setFresh((f) => (f === id ? null : f)), ms);
  };
  const go = (i: number) => {
    if (i === step) return;
    setPrev(step);
    setStep(i);
    setClose(false);
    later(() => setPrev((p) => (p === step ? null : p)), 750);
    a.explore("biryani");
  };

  /* ---- washing: starch in the rice R, cloudiness in the water W */
  const [wash, setWash] = useState({ R: 1, W: 0.32, rot: 0, rinses: 0 });
  const [draining, setDraining] = useState(false);
  const washRef = useLatest(wash);
  const swirl = (rad: number) => {
    const w = washRef.current;
    const moved = w.R * (1 - Math.exp(-0.085 * Math.abs(rad)));
    const R = w.R - moved;
    const W = Math.min(1, w.W + moved * 1.7);
    const next = { ...w, R, W, rot: w.rot + (rad * 180) / Math.PI };
    setWash(next);
    if (R < 0.1 && W < 0.2 && !washed) markWashed();
  };
  const markWashed = () => {
    a.open(KEY.washed);
    a.explore("biryani");
  };
  const drain = () => {
    if (draining) return;
    setDraining(true);
    if (a.audio) chime("pour");
    const settle = () => {
      const w = washRef.current;
      const W = Math.max(0.04, w.R * 0.3);
      setWash({ ...w, W, rinses: w.rinses + 1 });
      if (w.R < 0.1 && W < 0.2) markWashed();
    };
    if (calm()) {
      settle();
      setDraining(false);
      return;
    }
    later(settle, 650);
    later(() => setDraining(false), 1300);
  };
  const autoSwirl = () => {
    if (calm()) {
      swirl(Math.PI * 2);
      return;
    }
    let t0 = 0;
    let done = 0;
    const tick = (t: number) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / 900);
      const e = 1 - (1 - k) ** 3;
      const target = e * Math.PI * 2;
      swirl(target - done);
      done = target;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const bowlAngle = useRef<number | null>(null);
  const washDrag = useDrag({
    onStart: (p) => {
      bowlAngle.current = Math.atan2((p.y - 0.5) * 1.23, p.x - 0.5);
    },
    onMove: (p) => {
      const ang = Math.atan2((p.y - 0.5) * 1.23, p.x - 0.5);
      if (bowlAngle.current === null) return;
      let d = ang - bowlAngle.current;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      bowlAngle.current = ang;
      swirl(d);
    },
    onEnd: () => {
      bowlAngle.current = null;
    },
  });

  /* ---- the masala and the layers */
  const addCook = () => {
    if (cookN >= COOK.length) return;
    a.open(KEY.cook(cookN + 1));
    a.explore("biryani");
    flash(`cook-${cookN + 1}`, 1800);
    if (a.audio) chime(cookN === 1 || cookN === 3 ? "sizzle" : cookN === 0 ? "pour" : "rustle");
  };
  const addLayer = () => {
    if (layerN >= LAYERS.length) return;
    a.open(KEY.layer(layerN + 1));
    flash(`layer-${layerN + 1}`, 1800);
    if (a.audio) chime(layerN === 3 ? "pour" : "rustle");
  };

  /* ---- the dum: a sealed lid, low heat, and the minutes compressed to seconds */
  const [dumRun, setDumRun] = useState(false);
  const seal = () => {
    if (sealed) return;
    a.open(KEY.sealed);
    flash("seal", 1600);
  };
  const startDum = () => {
    if (!sealed || dumDone || dumRun) return;
    if (calm()) {
      a.open(KEY.dum);
      return;
    }
    setDumRun(true);
    later(() => {
      a.open(KEY.dum);
      setDumRun(false);
      if (a.audio) chime("bubble");
    }, 5200);
  };

  /* ---- the lid, lifted by a drag upward or the button */
  const [lift, setLift] = useState(0);
  const openLid = () => {
    if (lidOpen) return;
    a.open(KEY.open);
    a.explore("biryani");
    flash("steam", 4200);
    setLift(0);
    if (a.audio) chime("lid");
  };
  const lidDrag = useDrag({
    onMove: (p) => {
      if (lidOpen) return;
      setLift((l) => Math.max(0, Math.min(1, l - p.dy * 2.2)));
    },
    onEnd: () => {
      setLift((l) => {
        if (l > 0.35) openLid();
        return 0;
      });
    },
  });

  const toggleSide = (id: "raita" | "salan") => {
    a.open(KEY[id], !sides[id]);
    a.explore("biryani");
    if (a.audio) chime("clink");
  };
  const again = () => {
    [KEY.washed, KEY.sealed, KEY.dum, KEY.open, KEY.raita, KEY.salan, ...COOK.map((_, i) => KEY.cook(i + 1)), ...LAYERS.map((_, i) => KEY.layer(i + 1))].forEach((k) => a.open(k, false));
    setWash({ R: 1, W: 0.32, rot: 0, rinses: 0 });
    setSpiceOpen([]);
    setLens(null);
    setIng(null);
    setVeg(null);
    go(0);
  };

  const openSpice = (id: SpiceId) => {
    setSpiceOpen((s) => (s.includes(id) ? s : [...s, id]));
    setLens(id);
    a.explore("biryani");
    if (a.audio) chime("clink");
  };

  /* ---- what each step says, and lets you do */
  const canNext = step === 1 ? washed : step === 4 ? cookN === COOK.length : step === 5 ? layerN === LAYERS.length : step === 6 ? dumDone : step === 7 ? lidOpen : step < 8;
  const status = (() => {
    switch (step) {
      case 0:
        return ing ? INGREDIENTS.find((x) => x.id === ing)!.line : "Everything laid out on the counter. Touch any of it to see what it is.";
      case 1:
        if (washed) return "Clear — rinsed until the water runs clear, then soaked a while (half an hour, here in a moment).";
        if (wash.W > 0.62) return "Milky. Pour it off and add fresh water.";
        return wash.rinses ? `Fresh water — swirl again. Clearer each time (${wash.rinses} ${wash.rinses === 1 ? "rinse" : "rinses"}).` : "Swirl the rice in the water — it turns milky as the starch lifts off.";
      case 2:
        return veg ? `${VEG.find((x) => x.id === veg)!.name} — ${VEG.find((x) => x.id === veg)!.line}` : "Already cut — nothing to chop. Touch one to look closer.";
      case 3:
        return lens ? `${SPICES.find((x) => x.id === lens)!.name} — ${SPICES.find((x) => x.id === lens)!.line}` : "Six small brass katoris. Lift a lid.";
      case 4:
        return cookN ? COOK[cookN - 1].done : "The handi on the flame, empty and warm.";
      case 5:
        return layerN ? LAYERS[layerN - 1].done : "The rice, boiled with salt and a few whole spices until nearly done, then drained — it finishes in the dum.";
      case 6:
        return dumDone ? "Done — about twenty minutes on low heat, shown here in a few seconds." : dumRun ? "Dum: low heat, the lid sealed, the rice steaming in its own aroma…" : sealed ? "Sealed. Now the lowest heat." : "Seal the lid with a rope of dough, so no steam escapes.";
      case 7:
        return lidOpen ? "Steam rises. Long grains, separate, gold where the saffron ran — mint, fried onions, the whole spices." : "Break the seal and lift the lid — drag it up, or use the button.";
      default:
        return sides.raita && sides.salan ? "With onion raita and mirchi ka salan." : sides.raita ? "With onion raita — cool against the spice." : sides.salan ? "With mirchi ka salan — green chillies in a peanut and sesame gravy." : "Served. Add an accompaniment.";
    }
  })();

  const controls = (() => {
    switch (step) {
      case 0:
        return (
          <div className="by-chips" role="group" aria-label="The ingredients">
            {INGREDIENTS.map((x) => (
              <XpButton key={x.id} pressed={ing === x.id} onClick={() => setIng(ing === x.id ? null : x.id)}>
                {x.name}
              </XpButton>
            ))}
          </div>
        );
      case 1:
        return (
          <div className="xp-btns">
            <XpButton onClick={autoSwirl} disabled={washed}>
              Swirl the rice
            </XpButton>
            <XpButton onClick={drain} disabled={washed || draining}>
              Pour off, add fresh water
            </XpButton>
          </div>
        );
      case 2:
        return (
          <div className="by-chips" role="group" aria-label="The vegetables">
            {VEG.map((x) => (
              <XpButton key={x.id} pressed={veg === x.id} onClick={() => setVeg(veg === x.id ? null : x.id)}>
                {x.name}
              </XpButton>
            ))}
          </div>
        );
      case 3:
        return (
          <div className="by-chips" role="group" aria-label="The whole spices">
            {SPICES.map((x) => (
              <XpButton key={x.id} pressed={lens === x.id} onClick={() => openSpice(x.id)}>
                {x.name}
              </XpButton>
            ))}
          </div>
        );
      case 4:
        return (
          <div className="xp-btns">
            <XpButton primary={cookN < COOK.length} onClick={addCook} disabled={cookN >= COOK.length}>
              {cookN < COOK.length ? COOK[cookN].label : "The masala is ready"}
            </XpButton>
          </div>
        );
      case 5:
        return (
          <div className="xp-btns">
            <XpButton primary={layerN < LAYERS.length} onClick={addLayer} disabled={layerN >= LAYERS.length}>
              {layerN < LAYERS.length ? LAYERS[layerN].label : "Layered"}
            </XpButton>
          </div>
        );
      case 6:
        return (
          <div className="xp-btns">
            <XpButton pressed={sealed} onClick={seal} disabled={sealed}>
              Seal the lid with dough
            </XpButton>
            <XpButton pressed={dumRun || dumDone} onClick={startDum} disabled={!sealed || dumDone || dumRun}>
              Low heat — the dum
            </XpButton>
          </div>
        );
      case 7:
        return (
          <div className="xp-btns">
            <XpButton primary={!lidOpen} onClick={openLid} disabled={lidOpen}>
              {lidOpen ? "The lid is off" : "Lift the lid"}
            </XpButton>
          </div>
        );
      default:
        return (
          <div className="xp-btns">
            {SIDES.map((x) => (
              <XpButton key={x.id} pressed={sides[x.id]} onClick={() => toggleSide(x.id)}>
                {x.label}
              </XpButton>
            ))}
            <XpButton pressed={close} onClick={() => setClose(!close)}>
              {close ? "Step back" : "Look closer"}
            </XpButton>
          </div>
        );
    }
  })();

  const shot = (i: number) => {
    switch (i) {
      case 0:
        return <ShotSpread sel={ing} onSel={(id) => setIng(ing === id ? null : id)} />;
      case 1:
        return <ShotWash wash={wash} draining={draining} washed={washed} drag={washDrag} />;
      case 2:
        return <ShotVeg sel={veg} onSel={(id) => setVeg(veg === id ? null : id)} />;
      case 3:
        return <ShotSpices open={spiceOpen} lens={lens} onOpen={openSpice} />;
      case 4:
        return <ShotCook n={cookN} fresh={fresh} onTap={addCook} />;
      case 5:
        return <ShotLayer n={layerN} fresh={fresh} onTap={addLayer} />;
      case 6:
        return <ShotDum sealed={sealed} running={dumRun} done={dumDone} fresh={fresh} />;
      case 7:
        return <ShotReveal open={lidOpen} lift={lift} drag={lidDrag} />;
      default:
        return <ShotServe sides={sides} close={close} />;
    }
  };

  // Steam, over the drawing (in its own layer, so it rises without repainting the rice under it).
  const steam =
    step === 4 && cookN >= 2 ? (
      <Steam key="cook" at={[320, 176]} spread={230} n={5} size={11} o={0.32} />
    ) : step === 6 && (dumRun || dumDone) ? (
      <Steam key="dum" at={[320, 150]} spread={400} n={2} size={5} o={0.4} edge />
    ) : step === 7 && lidOpen ? (
      <Steam key="lid" at={[320, 236]} spread={400} n={9} size={15} o={0.42} burst={fresh === "steam"} />
    ) : step === 8 ? (
      <Steam key="serve" at={[250, 214]} spread={210} n={5} size={10} o={0.3} />
    ) : null;

  return (
    <Xp
      id="biryani"
      kicker="From scratch · time-compressed"
      title={title}
      lead={lead}
      prov="illustration"
      tone="warm"
      className="by"
      stage={
        <div ref={stageRef} className="by-stage" data-step={STEPS[step].id} data-close={close || undefined}>
          <svg className="by-svg" viewBox="0 0 640 460" role="img" aria-label={`Vegetable biryani — ${STEPS[step].label}: ${status}`}>
            <defs>
              <MetalDefs p={P} />
              <BiryaniDefs />
            </defs>
            {prev !== null && prev !== step && (
              <g className="by-shot by-leave" key={`leave-${prev}`} aria-hidden>
                {shot(prev)}
              </g>
            )}
            <g className="by-shot by-enter" key={`shot-${step}`}>
              {shot(step)}
            </g>
          </svg>
          {steam}
        </div>
      }
      links={[
        { href: "#rasmalai", label: "Rasmalai, to finish" },
        { href: "#banana-leaf", label: "The banana-leaf meal" },
        { href: "#home-kitchen", label: "Paati's kitchen" },
      ]}
    >
      <XpSteps steps={STEPS} at={step} done={Math.max(reached, step)} onPick={go} label="The steps of the biryani" />
      {controls}
      <XpStatus>{status}</XpStatus>
      <div className="xp-btns by-nav">
        {step < 8 ? (
          <XpButton primary onClick={() => go(step + 1)} disabled={!canNext}>
            Next: {STEPS[step + 1].label} <span aria-hidden>→</span>
          </XpButton>
        ) : (
          <XpButton onClick={again}>Make it again</XpButton>
        )}
      </div>
      <p className="xp-note">An illustration of a vegetable biryani, cooking time compressed — not a family recipe.</p>
    </Xp>
  );
}

/* ------------------------------------------------------------------ gradients */

function BiryaniDefs() {
  const lin = (id: string, stops: [number, string, number?][], v = true) => (
    <linearGradient id={`${P}-${id}`} x1="0" y1="0" x2={v ? "0" : "1"} y2={v ? "1" : "0"}>
      {stops.map(([o, c, op], i) => (
        <stop key={i} offset={o} stopColor={c} stopOpacity={op ?? 1} />
      ))}
    </linearGradient>
  );
  const rad = (id: string, stops: [number, string, number?][], cx = 0.42, cy = 0.38, r = 0.7) => (
    <radialGradient id={`${P}-${id}`} cx={cx} cy={cy} r={r}>
      {stops.map(([o, c, op], i) => (
        <stop key={i} offset={o} stopColor={c} stopOpacity={op ?? 1} />
      ))}
    </radialGradient>
  );
  return (
    <>
      {lin("bay", [[0, "#9a9a52"], [0.5, "#7e7f3c"], [1, "#5c5c26"]], false)}
      {lin("cinn", [[0, "#a8653a"], [0.45, "#7c3e1d"], [1, "#4a210c"]])}
      {lin("card", [[0, "#c3d38a"], [0.5, "#97ae55"], [1, "#6b8333"]], false)}
      {lin("star", [[0, "#9a4a20"], [0.6, "#6d2e12"], [1, "#4a1d09"]])}
      {lin("chilli", [[0, "#7fc04f"], [0.5, "#3f8a2a"], [1, "#285e18"]])}
      {rad("ginger", [[0, "#efd3a2"], [0.7, "#d3a96c"], [1, "#a77d45"]], 0.4, 0.35, 0.8)}
      {lin("mint", [[0, "#7cc35a"], [0.6, "#4f9a38"], [1, "#2f6e22"]])}
      {lin("wood", [[0, "#c8915a"], [0.35, "#ad743f"], [0.7, "#bd844c"], [1, "#8f5b2e"]], false)}
      {lin("wood-grain", [[0, "#5a3010", 0], [0.18, "#5a3010", 0.18], [0.3, "#5a3010", 0], [0.52, "#ffe2b8", 0.14], [0.7, "#5a3010", 0], [0.86, "#5a3010", 0.16], [1, "#5a3010", 0]])}
      {rad("curd", [[0, "#ffffff"], [0.7, "#f7f3ea"], [1, "#e0dacb"]], 0.4, 0.36, 0.75)}
      {rad("ghee", [[0, "#fff3b8"], [0.5, "#f4c955"], [1, "#c99128"]], 0.38, 0.34, 0.8)}
      {rad("dimple-l", [[0, "#ffe6c8", 0.16], [1, "#ffe6c8", 0]], 0.5, 0.5, 0.5)}
      {rad("dimple-d", [[0, "#2a0c02", 0.14], [1, "#2a0c02", 0]], 0.5, 0.5, 0.5)}
      {rad("saffmilk", [[0, "#ffeac0"], [0.6, "#f7cd80"], [1, "#e2a54c"]], 0.4, 0.36, 0.8)}
      {rad("saff-halo", [[0, "#f39a2c", 0.6], [1, "#f39a2c", 0]], 0.5, 0.5, 0.5)}
      {rad("brass-in", [[0, "#f1d68f"], [0.6, "#b8892f"], [1, "#6c4a14"]], 0.42, 0.36, 0.75)}
      {lin("tin", [[0, "#3c4046"], [0.3, "#8d939a"], [0.5, "#c8cdd2"], [0.7, "#8d939a"], [1, "#3c4046"]], false)}
      {rad("tin-shade", [[0, "#ffffff", 0.12], [0.7, "#000000", 0.18], [1, "#000000", 0.5]], 0.5, 0.25, 0.75)}
      {lin("tin-deep", [[0, "#0c0c0e", 0], [0.4, "#0c0c0e", 0.15], [1, "#0c0c0e", 0.6]])}
      {lin("cu-shade", [[0, "#ffdcb4", 0.12], [0.35, "#ffdcb4", 0], [1, "#1e0802", 0.55]])}
      {lin("lid-shade", [[0, "#ffe2c0", 0.14], [0.6, "#ffe2c0", 0], [1, "#1e0802", 0.42]])}
      {lin("iron", [[0, "#161312"], [0.3, "#3c3633"], [0.5, "#57504c"], [0.7, "#2e2927"], [1, "#121010"]], false)}
      {lin("bowl-shade", [[0, "#000000", 0], [0.5, "#000000", 0.08], [1, "#000000", 0.38]])}
      {lin("dough", [[0, "#f7e6c0"], [0.5, "#e4c993"], [1, "#b99260"]])}
      {rad("flame", [[0, "#cfe9ff"], [0.5, "#4f8ff0"], [1, "#1f3f9a", 0]], 0.5, 0.7, 0.6)}
      {rad("glow", [[0, "#ffd48a", 0.55], [1, "#ffb04a", 0]], 0.5, 0.5, 0.5)}
      {rad("warm-rice", [[0, "#ffd696", 0.32], [1, "#ffd696", 0]], 0.5, 0.5, 0.5)}
      {rad("plate", [[0, "#ffffff"], [0.7, "#f3f0ea"], [0.86, "#e3ded4"], [1, "#c9c2b5"]], 0.45, 0.4, 0.62)}
      {rad("raita", [[0, "#ffffff"], [0.65, "#f7f4ec"], [1, "#e2dccd"]], 0.4, 0.36, 0.75)}
      {rad("salan", [[0, "#b9783a"], [0.6, "#8e4e1c"], [1, "#5e2e0e"]], 0.42, 0.38, 0.75)}
      {rad("salan-oil", [[0, "#ffc56a", 0.45], [0.55, "#e0802a", 0.12], [1, "#e0802a", 0]], 0.36, 0.3, 0.7)}
      {rad("water", [[0, "#e6eff1", 0.1], [0.7, "#b8cad0", 0.18], [1, "#7a9098", 0.44]], 0.45, 0.4, 0.75)}
      {rad("milky", [[0, "#faf7f0", 0.92], [0.7, "#f0ece2", 0.86], [1, "#e2ddd0", 0.9]], 0.45, 0.4, 0.75)}
      {rad("warm", [[0, "#fff1d0", 0.32], [1, "#fff1d0", 0]], 0.3, 0.1, 0.8)}
      <clipPath id={`${P}-wash-water`}>
        <ellipse cx="320" cy="214" rx="216" ry="93" />
      </clipPath>
      <clipPath id={`${P}-cook-mouth`}>
        <ellipse cx="320" cy="199" rx="187" ry="69" />
      </clipPath>
      <clipPath id={`${P}-side-in`}>
        <path d={SIDE_IN} />
      </clipPath>
      <clipPath id={`${P}-reveal-mouth`}>
        <ellipse cx="320" cy="264" rx="252" ry="114" />
      </clipPath>
    </>
  );
}

/** A heap of one whole spice, centred on the origin. */
function SpiceHeap({ id, s = 1 }: { id: SpiceId; s?: number }) {
  switch (id) {
    case "bay":
      return (
        <g transform={`scale(${s})`}>
          <BayLeaf x={-6} y={14} a={-30} s={0.85} />
          <BayLeaf x={6} y={16} a={26} s={0.8} />
          <BayLeaf x={0} y={18} a={-4} s={0.9} />
        </g>
      );
    case "cinnamon":
      return (
        <g transform={`scale(${s})`}>
          <Cinnamon x={-2} y={-8} a={-18} s={0.85} />
          <Cinnamon x={3} y={2} a={12} s={0.8} />
          <Cinnamon x={-1} y={11} a={-6} s={0.82} />
        </g>
      );
    case "clove":
      return (
        <g transform={`scale(${s})`}>
          {[
            [-14, -8, 30],
            [-4, -14, -40],
            [8, -10, 80],
            [14, 2, 150],
            [4, 6, -120],
            [-10, 6, 200],
            [-2, -2, 10],
            [10, 12, 60],
            [-16, 12, -10],
          ].map(([x, y, a2], i) => (
            <Clove key={i} x={x} y={y} a={a2} s={0.9} />
          ))}
        </g>
      );
    case "cardamom":
      return (
        <g transform={`scale(${s})`}>
          {[
            [-12, -6, 40],
            [0, -12, -30],
            [12, -4, 70],
            [-6, 6, -60],
            [8, 10, 20],
            [-16, 12, 100],
            [16, 12, -10],
          ].map(([x, y, a2], i) => (
            <Cardamom key={i} x={x} y={y} a={a2} s={1} />
          ))}
        </g>
      );
    case "star":
      return (
        <g transform={`scale(${s})`}>
          <StarAnise x={-8} y={-4} a={10} s={1} />
          <StarAnise x={10} y={6} a={-20} s={0.9} />
        </g>
      );
    default:
      return (
        <g transform={`scale(${s})`}>
          <Jeera dots={JEERA_HEAP} s={1.1} />
        </g>
      );
  }
}

/* ------------------------------------------------------------------ the shots */

type Box = { x: number; y: number; w: number; h: number };
/** A painting, placed in its box; until it is ready, `fallback` (a plain fill) stands in. */
function Painted({ p, box, fallback, className, clip, style }: { p: Paint; box: Box; fallback?: ReactNode; className?: string; clip?: string; style?: CSSProperties }) {
  const u = usePaint(p);
  if (!u) return <>{fallback ?? null}</>;
  return <image className={`by-img${className ? ` ${className}` : ""}`} href={u} x={box.x} y={box.y} width={box.w} height={box.h} preserveAspectRatio="none" clipPath={clip} style={style} />;
}

/** A light from the window, top left, over every shot. */
function Light() {
  return <rect width="640" height="460" fill={`url(#${P}-warm)`} pointerEvents="none" />;
}

function ShotSpread({ sel, onSel }: { sel: IngId | null; onSel: (id: IngId) => void }) {
  const item = (id: IngId, cx: number, cy: number, r: number, children: ReactNode) => (
    <g className="by-item" data-sel={sel === id || undefined} onClick={() => onSel(id)}>
      <circle className="by-ring" cx={cx} cy={cy} r={r} />
      {children}
    </g>
  );
  return (
    <g>
      {/* The basmati, raw, in a steel bowl. */}
      {item(
        "rice",
        128,
        140,
        106,
        <TopBowl x={128} y={140} r={98}>
          <g transform="translate(-128 -140)">
            <Painted p={P_SPREAD_RICE} box={SPREAD_RICE} fallback={<circle cx="128" cy="140" r="80" fill="#e4d8bb" />} />
          </g>
        </TopBowl>,
      )}
      {/* The vegetables, cut, on a wooden board. */}
      {item(
        "veg",
        360,
        122,
        118,
        <g>
          <rect x="246" y="40" width="228" height="166" rx="16" fill={`url(#${P}-shadow)`} transform="translate(6 8)" />
          <Board x={246} y={40} w={228} h={166} r={16} />
          <g transform={`translate(${r2(-BOARD.dx / BOARD.k)} ${r2(-BOARD.dy / BOARD.k)}) scale(${r2(1 / BOARD.k)})`}>
            {VEG.map((v) => (
              <Painted key={v.id} p={P_HEAPS[v.id]} box={HEAPS[v.id]} />
            ))}
          </g>
        </g>,
      )}
      {/* The whole spices, in brass katoris. */}
      {item(
        "spices",
        562,
        152,
        92,
        <g>
          {SPICES.map((sp, i) => {
            const cx = i % 2 ? 598 : 528;
            const cy = 74 + Math.floor(i / 2) * 76;
            return (
              <TopBowl key={sp.id} x={cx} y={cy} r={31} brass>
                <SpiceHeap id={sp.id} s={0.62} />
              </TopBowl>
            );
          })}
        </g>,
      )}
      {item(
        "curd",
        86,
        362,
        62,
        <TopBowl x={86} y={362} r={56}>
          <circle r="45" fill={`url(#${P}-curd)`} />
          <path d="M-30 -6 C-18 -22 14 -24 28 -8 C18 -14 -10 -16 -30 -6Z" fill="#fff" opacity="0.9" />
          <path d="M-26 8 C-12 20 14 20 28 6 M-14 -2 C-4 6 10 6 18 -2" stroke="#e2dccd" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M-20 4 C-8 12 8 12 20 2" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <ellipse cx="-14" cy="-16" rx="9" ry="3.4" fill="#fff" transform="rotate(-18 -14 -16)" />
        </TopBowl>,
      )}
      {item(
        "ghee",
        184,
        396,
        40,
        <TopBowl x={184} y={396} r={34} brass>
          <circle r="26" fill={`url(#${P}-ghee)`} />
          {GHEE_GRAIN.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={r2(0.5 + d.k * 0.8)} fill={d.k > 0.5 ? "#fff6cc" : "#d79f36"} opacity="0.6" />
          ))}
          <ellipse cx="-8" cy="-10" rx="9" ry="3.4" fill="#fff8da" opacity="0.75" transform="rotate(-20 -8 -10)" />
        </TopBowl>,
      )}
      {item(
        "saffron",
        272,
        360,
        44,
        <TopBowl x={272} y={360} r={38}>
          <circle r="30" fill={`url(#${P}-saffmilk)`} />
          {SAFFRON_THREADS.map(([x, y, rr], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${rr})`}>
              <ellipse rx="9" ry="4.5" fill={`url(#${P}-saff-halo)`} />
              <path d="M-6 0 C-2 -1.4 2 1.4 6 0" stroke="#b8200c" strokeWidth="1.2" fill="none" strokeLinecap="round" />
              <path d="M5 -0.4 L7 0.6" stroke="#f08a2a" strokeWidth="1.3" strokeLinecap="round" />
            </g>
          ))}
          <ellipse cx="-10" cy="-14" rx="8" ry="2.6" fill="#fff" opacity="0.5" transform="rotate(-24 -10 -14)" />
        </TopBowl>,
      )}
      {item(
        "onions",
        372,
        372,
        58,
        <g>
          <circle cx="372" cy="372" r="54" fill={`url(#${P}-shadow)`} transform="translate(4 6)" />
          <circle cx="372" cy="372" r="52" fill={`url(#${P}-plate)`} />
          <circle cx="372" cy="372" r="44" fill="none" stroke="#d6cfc2" strokeWidth="1" />
          <Painted p={P_ONIONS} box={ONION_PLATE} />
        </g>,
      )}
      {item(
        "herbs",
        478,
        362,
        56,
        <g>
          <path d="M470 404 C468 384 462 366 456 350 M476 404 C478 382 486 362 496 348 M473 404 C472 380 474 360 472 340" stroke="#5e8f3c" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          {HERB_BUNCH.map(([x, y, rr, k], i) => (
            <Leaf key={i} x={x} y={y} a={rr} s={1.3} kind={k ? "coriander" : "mint"} />
          ))}
        </g>,
      )}
      {item(
        "ginger",
        582,
        370,
        54,
        <g>
          <ellipse cx="584" cy="352" rx="28" ry="10" fill={`url(#${P}-shadow)`} transform="translate(3 6)" />
          <Ginger x={580} y={346} s={1.15} />
          <Chilli x={584} y={384} a={-8} s={1.1} />
          <Chilli x={588} y={402} a={4} s={1} />
          <Chilli x={578} y={418} a={-2} s={1.05} />
        </g>,
      )}
      <Light />
    </g>
  );
}
const GHEE_GRAIN = scatter(371, 46, 0, 0, 22, 22);
const SAFFRON_THREADS = [
  [-10, -6, 30],
  [4, -12, -20],
  [10, 4, 60],
  [-4, 8, -50],
  [-14, 6, 10],
  [14, -4, 100],
] as const;
const HERB_BUNCH = [
  [452, 352, -30, 0],
  [470, 334, 10, 0],
  [492, 348, 40, 0],
  [462, 372, -70, 1],
  [488, 378, 80, 1],
  [502, 362, 120, 1],
  [446, 380, -120, 1],
  [478, 354, -5, 0],
  [458, 336, -50, 0],
  [500, 334, 60, 1],
] as const;

/** A wooden chopping board, its grain running along it. */
function Board({ x, y, w, h, r }: { x: number; y: number; w: number; h: number; r: number }) {
  const lines = 9;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={`url(#${P}-wood)`} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={`url(#${P}-wood-grain)`} opacity="0.5" />
      {Array.from({ length: lines }, (_, i) => {
        const yy = r1(y + ((i + 0.6) * h) / lines);
        const d = r1(h / lines / 3);
        return <path key={i} d={`M${x + 8} ${yy} C${r1(x + w * 0.3)} ${r1(yy + (i % 2 ? d : -d))} ${r1(x + w * 0.66)} ${r1(yy + (i % 2 ? -d : d))} ${x + w - 8} ${yy}`} stroke="#6a3c18" strokeOpacity="0.2" strokeWidth={r2(Math.max(0.8, h / 220))} fill="none" />;
      })}
      <rect x={x + 1.5} y={y + 1.5} width={w - 3} height={h - 3} rx={r - 1} fill="none" stroke="#f3c88f" strokeOpacity="0.3" strokeWidth="1.5" />
    </g>
  );
}

function ShotWash({ wash, draining, washed, drag }: { wash: { R: number; W: number; rot: number; rinses: number }; draining: boolean; washed: boolean; drag: ReturnType<typeof useDrag> }) {
  const rates = [1.3, 1, 0.74];
  const W = wash.W;
  return (
    <g>
      <ellipse cx="320" cy="424" rx="250" ry="26" fill={`url(#${P}-shadow)`} />
      <g className="by-wash-bowl" data-draining={draining || undefined}>
        {/* The bowl: polished steel, from a little above. */}
        <path d="M82 200 C88 330 196 418 320 420 C444 418 552 330 558 200Z" fill={`url(#${P}-steel)`} />
        <path d="M82 200 C88 330 196 418 320 420 C444 418 552 330 558 200Z" fill={`url(#${P}-bowl-shade)`} />
        <path d="M120 300 C190 360 450 360 520 300" stroke="#fff" strokeOpacity="0.16" strokeWidth="3" fill="none" />
        <ellipse cx="320" cy="200" rx="238" ry="106" fill={`url(#${P}-steel)`} />
        <ellipse cx="320" cy="202" rx="226" ry="99" fill={`url(#${P}-steel-in)`} />
        {/* Under the water: the grains, turning with it — the middle fastest. */}
        <g clipPath={`url(#${P}-wash-water)`}>
          <ellipse cx="320" cy="214" rx="216" ry="93" fill="#cdc1a0" />
          <g transform={`translate(320 216) scale(1 ${WASH_FY})`}>
            {P_WASH.map((p, i) => {
              const size = WASH_R[i] * 2 + 16;
              return (
                <g key={i} style={{ transform: `rotate(${r1(wash.rot * rates[i])}deg)` }} className="by-ring-turn">
                  <Painted p={p} box={{ x: -size / 2, y: -size / 2, w: size, h: size }} />
                </g>
              );
            })}
          </g>
          {/* The water itself: a cool tint, deeper at the far side. */}
          <ellipse cx="320" cy="214" rx="216" ry="93" fill={`url(#${P}-water)`} />
          {/* The starch, clouding it. */}
          <g className="by-cloud" style={{ opacity: r2(Math.min(0.95, W)) }}>
            <ellipse cx="320" cy="214" rx="216" ry="93" fill={`url(#${P}-milky)`} />
            <g transform={`translate(320 216) scale(1 ${WASH_FY})`}>
              <g style={{ transform: `rotate(${r1(wash.rot * 0.9)}deg)` }} className="by-ring-turn">
                {[46, 92, 138, 184].map((rr, i) => (
                  <path key={rr} d={`M${rr} 0 A${rr} ${rr} 0 0 1 ${r1(-rr * 0.5)} ${r1(rr * 0.86)}`} stroke="#fff" strokeOpacity={r2(0.42 - i * 0.07)} strokeWidth="22" fill="none" strokeLinecap="round" />
                ))}
              </g>
            </g>
          </g>
          {/* The window, reflected; small ripples where the swirl was. */}
          <ellipse cx="236" cy="168" rx="92" ry="16" fill="#fff" opacity="0.2" transform="rotate(-6 236 168)" />
          <path d="M150 220 C200 252 280 262 340 258 M300 172 C360 168 420 178 470 198" stroke="#fff" strokeOpacity="0.22" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
        <ellipse cx="320" cy="214" rx="216" ry="93" fill="none" stroke="#eef3f4" strokeOpacity="0.45" strokeWidth="1.4" />
        <path d="M110 176 C180 120 300 104 380 108" stroke="#fff" strokeOpacity="0.65" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M96 236 C120 292 170 330 230 350" stroke="#fff" strokeOpacity="0.32" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
      {/* Fresh water, poured in after the milky water is tipped away. */}
      <g className="by-stream" data-on={draining || undefined}>
        <path d="M470 -6 C468 60 446 140 402 214" stroke="#dfeaee" strokeOpacity="0.75" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d="M466 -6 C464 60 442 140 398 214" stroke="#fff" strokeOpacity="0.6" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>
      <g className="by-wash-hit" {...drag}>
        <ellipse cx="320" cy="214" rx="230" ry="104" fill="transparent" />
      </g>
      {washed && <ellipse className="by-glint" cx="290" cy="196" rx="70" ry="9" fill="#fff" opacity="0.3" />}
      <Light />
    </g>
  );
}

/** Where each heap's tag sits, over it, in the close view of the board. */
const tagAt = (id: VegId) => ({ x: r1(HEAPS[id].x + HEAPS[id].w / 2), y: r1(HEAPS[id].y + 4) });
/** The spread's board is the close view's, scaled: spread = (close − d) / k. */
const BOARD = { k: 2.35, dx: -554, dy: -58 };

function ShotVeg({ sel, onSel }: { sel: VegId | null; onSel: (id: VegId) => void }) {
  return (
    <g>
      <rect x="24" y="36" width="592" height="388" rx="30" fill={`url(#${P}-shadow)`} transform="translate(8 12)" />
      <Board x={24} y={36} w={592} h={388} r={30} />
      {VEG.map((v) => (
        <g key={v.id} className="by-heap" data-sel={sel === v.id || undefined} data-veg={v.id} onClick={() => onSel(v.id)}>
          <rect x={HEAPS[v.id].x} y={HEAPS[v.id].y} width={HEAPS[v.id].w} height={HEAPS[v.id].h} fill="transparent" />
          <Painted p={P_HEAPS[v.id]} box={HEAPS[v.id]} />
        </g>
      ))}
      {VEG.map((v) => {
        const { x, y } = tagAt(v.id);
        const w = r1(v.name.length * 8.6 + 26);
        return (
          <g key={v.id} className="by-tag" data-on={sel === v.id || undefined} transform={`translate(${x} ${y})`}>
            <rect x={r1(-w / 2)} y="-15" width={w} height="27" rx="13.5" />
            <text x="0" y="4" textAnchor="middle">
              {v.name}
            </text>
          </g>
        );
      })}
      <Light />
    </g>
  );
}

function ShotSpices({ open, lens, onOpen }: { open: SpiceId[]; lens: SpiceId | null; onOpen: (id: SpiceId) => void }) {
  return (
    <g>
      {/* The lens: the last spice opened, close enough to see its shape. */}
      <g className="by-lens" data-on={lens || undefined}>
        <circle cx="320" cy="126" r="102" fill={`url(#${P}-shadow)`} transform="translate(5 10)" />
        <circle cx="320" cy="126" r="98" fill={`url(#${P}-brass-in)`} />
        <circle cx="320" cy="126" r="98" fill="#2a1a10" opacity="0.55" />
        {lens && (
          <g key={lens} className="by-lens-spice" transform="translate(320 126)">
            <g transform="translate(4 7)" opacity="0.35" filter={`url(#${P}-soft)`}>
              {lens === "jeera" ? <Jeera dots={JEERA_LENS} s={2.2} /> : <SpiceHeap id={lens} s={2.6} />}
            </g>
            {lens === "jeera" ? <Jeera dots={JEERA_LENS} s={2.2} /> : <SpiceHeap id={lens} s={2.6} />}
          </g>
        )}
        <circle cx="320" cy="126" r="98" fill="none" stroke={`url(#${P}-brass)`} strokeWidth="8" />
        <path d="M244 70 C270 44 318 34 356 42" stroke="#fff6d0" strokeOpacity="0.5" strokeWidth="3" fill="none" strokeLinecap="round" />
        {!lens && (
          <text className="by-lens-hint" x="320" y="132" textAnchor="middle">
            Lift a lid
          </text>
        )}
      </g>
      {SPICES.map((sp, i) => {
        const x = 70 + i * 100;
        const y = 330;
        const isOpen = open.includes(sp.id);
        return (
          <g key={sp.id} className="by-katori" data-open={isOpen || undefined} onClick={() => onOpen(sp.id)}>
            <ellipse cx={x} cy={y + 54} rx="48" ry="10" fill={`url(#${P}-shadow)`} />
            <path d={`M${x - 42} ${y} C${x - 40} ${y + 40} ${x - 20} ${y + 54} ${x} ${y + 54} C${x + 20} ${y + 54} ${x + 40} ${y + 40} ${x + 42} ${y}Z`} fill={`url(#${P}-brass)`} />
            <path d={`M${x - 30} ${y + 18} C${x - 24} ${y + 38} ${x - 10} ${y + 46} ${x + 4} ${y + 47}`} stroke="#fff3c4" strokeOpacity="0.35" strokeWidth="3" fill="none" strokeLinecap="round" />
            <ellipse cx={x} cy={y} rx="42" ry="12" fill={`url(#${P}-brass)`} />
            <ellipse cx={x} cy={y + 1} rx="37" ry="9.5" fill={`url(#${P}-brass-in)`} />
            <g transform={`translate(${x} ${y - 6}) scale(1 0.62)`}>
              <SpiceHeap id={sp.id} s={0.9} />
            </g>
            <g className="by-katori-lid" style={css({ "--x": `${x}px`, "--y": `${y}px` })}>
              <path d={`M${x - 44} ${y + 1} C${x - 40} ${y - 26} ${x + 40} ${y - 26} ${x + 44} ${y + 1} A44 11 0 0 1 ${x - 44} ${y + 1}Z`} fill={`url(#${P}-brass)`} />
              <path d={`M${x - 30} ${y - 12} C${x - 18} ${y - 20} ${x + 2} ${y - 22} ${x + 12} ${y - 21}`} stroke="#fff3c4" strokeOpacity="0.6" strokeWidth="2" fill="none" strokeLinecap="round" />
              <circle cx={x} cy={y - 21} r="6" fill={`url(#${P}-brass)`} />
            </g>
            <text className="by-label" x={x} y={y + 84} textAnchor="middle">
              {sp.name}
            </text>
          </g>
        );
      })}
      <Light />
    </g>
  );
}

/** Hammered dimples on copper: a few soft lights and darks, placed once. */
const DIMPLES = (() => {
  const r = seq(377);
  return Array.from({ length: 30 }, () => ({ x: r2(r()), y: r2(r()), rx: r1(8 + r() * 10), ry: r1(5 + r() * 5), d: r() < 0.5 }));
})();
function Dimples({ x0, y0, w, h }: { x0: number; y0: number; w: number; h: number }) {
  return (
    <g>
      {DIMPLES.map((d, i) => (
        <ellipse key={i} cx={r1(x0 + d.x * w)} cy={r1(y0 + d.y * h)} rx={d.rx} ry={d.ry} fill={`url(#${P}-${d.d ? "dimple-d" : "dimple-l"})`} />
      ))}
    </g>
  );
}

/** The handi in the cook's view — from above, looking in: copper outside, tinned inside. */
function HandiOpen({ children }: { children?: ReactNode }) {
  return (
    <g>
      <ellipse cx="320" cy="404" rx="200" ry="20" fill={`url(#${P}-shadow)`} />
      <path d="M122 196 C98 250 104 336 170 380 C220 412 420 412 470 380 C536 336 542 250 518 196Z" fill={`url(#${P}-copper)`} />
      <path d="M122 196 C98 250 104 336 170 380 C220 412 420 412 470 380 C536 336 542 250 518 196Z" fill={`url(#${P}-cu-shade)`} />
      <Dimples x0={140} y0={230} w={360} h={150} />
      <path d="M160 238 C170 300 196 346 244 378" stroke="#ffe3c2" strokeOpacity="0.4" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M138 300 C220 340 420 340 502 300" stroke="#3f170a" strokeOpacity="0.28" strokeWidth="2" fill="none" />
      <ellipse cx="320" cy="196" rx="200" ry="76" fill={`url(#${P}-copper)`} />
      <ellipse cx="320" cy="199" rx="187" ry="69" fill={`url(#${P}-tin)`} />
      <ellipse cx="320" cy="199" rx="187" ry="69" fill={`url(#${P}-tin-shade)`} />
      <g clipPath={`url(#${P}-cook-mouth)`}>{children}</g>
      <ellipse cx="320" cy="199" rx="187" ry="69" fill="none" stroke="#2c1206" strokeOpacity="0.45" strokeWidth="1.6" />
      <path d="M140 170 C196 134 280 122 346 124" stroke="#ffd9b0" strokeOpacity="0.75" strokeWidth="3.4" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Stove({ low = false, y = 404 }: { low?: boolean; y?: number }) {
  return (
    <g className="by-stove" data-low={low || undefined} style={css({ "--fy": `${y}px` })}>
      <ellipse cx="320" cy={y + 2} rx="170" ry="16" fill={`url(#${P}-glow)`} opacity={low ? 0.45 : 0.8} />
      <g className="by-flames">
        {Array.from({ length: 13 }, (_, i) => {
          const x = 212 + i * 18;
          return <path key={i} className="by-flame" style={css({ "--i": i })} d={`M${x - 6.5} ${y} C${x - 6} ${y - 11} ${x - 2} ${y - 20} ${x} ${y - 28} C${x + 2} ${y - 20} ${x + 6} ${y - 11} ${x + 6.5} ${y}Z`} fill={`url(#${P}-flame)`} />;
        })}
      </g>
      <rect x="150" y={y} width="340" height="10" rx="3" fill="#1d1a19" />
      <rect x="196" y={y - 6} width="248" height="6" rx="2" fill="#2b2726" />
    </g>
  );
}

function ShotCook({ n, fresh, onTap }: { n: number; fresh: string | null; onTap: () => void }) {
  const f = (k: number) => (fresh === `cook-${k}` ? "by-drop" : undefined);
  return (
    <g onClick={onTap} className="by-tap">
      <Stove y={412} />
      <HandiOpen>
        {n >= 1 && (
          <g className={f(1)}>
            <ellipse cx={COOK_AT.cx} cy={COOK_AT.cy} rx={COOK_AT.rx} ry={COOK_AT.ry} fill={`url(#${P}-ghee)`} opacity="0.92" />
            <ellipse className="by-shimmer" cx="274" cy="196" rx="70" ry="9" fill="#fff6d0" opacity="0.55" />
          </g>
        )}
        {n >= 2 && <Painted p={P_COOK_SPICES} box={COOK_BOX} className={f(2)} />}
        {n >= 2 && n < 5 && (
          <g className="by-bubbles">
            {COOK_BUBBLES.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={r1(1.2 + d.k * 1.8)} fill="#fff4c8" style={css({ "--i": i % 7 })} />
            ))}
          </g>
        )}
        {n >= 3 && <Painted p={P_COOK_GINGER} box={COOK_BOX} className={f(3)} />}
        {n >= 4 && <Painted p={P_COOK_VEG} box={COOK_BOX} className={f(4)} />}
        {n >= 5 && <Painted p={P_COOK_MASALA} box={COOK_BOX} className={fresh === "cook-5" ? "by-pour-in" : undefined} />}
      </HandiOpen>
      <Light />
    </g>
  );
}
const COOK_BUBBLES = scatter(335, 26, 320, 214, 150, 52);

/* The handi side-on, for the layers and the dum: its outer wall, and inside it (for the cutaway) the inner wall. */
const SIDE_OUT = "M130 152 C128 166 132 176 142 184 C100 226 96 330 160 380 C214 416 426 416 480 380 C544 330 540 226 498 184 C508 176 512 166 510 152Z";
const SIDE_IN = "M146 156 C146 168 150 176 158 186 C118 228 114 326 172 370 C222 404 418 404 468 370 C526 326 522 228 482 186 C490 176 494 168 494 156Z";

function ShotLayer({ n, fresh, onTap }: { n: number; fresh: string | null; onTap: () => void }) {
  const band = (k: number, node: ReactNode) => <g className={fresh === `layer-${k}` ? "by-band-in" : undefined}>{node}</g>;
  return (
    <g onClick={onTap} className="by-tap">
      <g transform="translate(-26 0)">
        <ellipse cx="320" cy="408" rx="200" ry="18" fill={`url(#${P}-shadow)`} />
        {/* The far wall, inside: tinned, darker towards the bottom. */}
        <path d={SIDE_IN} fill={`url(#${P}-tin)`} />
        <path d={SIDE_IN} fill={`url(#${P}-tin-deep)`} />
        <g clipPath={`url(#${P}-side-in)`}>
          <Painted p={P_BANDS.masala} box={BANDS.masala} fallback={<rect x="106" y="330" width="428" height="80" fill="#a24a18" />} />
          {n >= 1 && band(1, <Painted p={P_BANDS.rice1} box={BANDS.rice1} fallback={<rect x="106" y="270" width="428" height="68" fill="#efe6d2" />} />)}
          {n >= 2 && band(2, <Painted p={P_BANDS.herbs} box={BANDS.herbs} />)}
          {n >= 3 && band(3, <Painted p={P_BANDS.rice2} box={BANDS.rice2} fallback={<rect x="106" y="202" width="428" height="60" fill="#efe6d2" />} />)}
          {n >= 4 && <Painted p={P_BANDS.saffron} box={BANDS.rice2} className={fresh === "layer-4" ? "by-seep" : undefined} />}
          {/* Shade where the layers meet the wall. */}
          <path d={SIDE_IN} fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="10" />
        </g>
        {/* The cut wall: copper outside, tin inside, seen edge-on. */}
        <path d={`${SIDE_OUT} ${SIDE_IN}`} fill={`url(#${P}-copper)`} fillRule="evenodd" />
        <path d={SIDE_IN} fill="none" stroke="#c9ced3" strokeOpacity="0.7" strokeWidth="2" />
        <path d="M131 152 A190 32 0 0 1 509 152" stroke={`url(#${P}-copper)`} strokeWidth="9" fill="none" />
        <path d="M140 150 A182 28 0 0 1 500 150" stroke="#ffd9b2" strokeOpacity="0.45" strokeWidth="1.6" fill="none" />
      </g>
      {/* What each layer is, beside the wall. */}
      {LAYER_TAGS.map(([t, y, need]) =>
        n >= need ? (
          <g key={y} className="by-layer-tag">
            <circle cx="466" cy={y} r="2.8" fill="#f1d38a" />
            <path d={`M469 ${y} H524`} stroke="#f1d38a" strokeOpacity="0.75" />
            <text x="529" y={y + 4.5}>
              {t}
            </text>
          </g>
        ) : null,
      )}
      <Light />
    </g>
  );
}
const LAYER_TAGS = [
  ["Saffron milk", 210, 4],
  ["Rice", 234, 3],
  ["Herbs, onions", 264, 2],
  ["Rice", 302, 1],
  ["Masala", 362, 0],
] as const;

/** The rope of dough round the rim, as pinched lengths along the front of the lid, overlapping — pressed on one by one. */
const KNOTS = (() => {
  const r = seq(381);
  return Array.from({ length: 36 }, (_, i) => {
    const t = Math.PI - (i / 35) * Math.PI;
    const x = 320 + Math.cos(t) * 195;
    const y = 155 + Math.sin(t) * 30;
    const a = (Math.atan2(Math.cos(t) * 30, -Math.sin(t) * 195) * 180) / Math.PI;
    return { x: r1(x), y: r1(y), a: Math.round(a + (r() - 0.5) * 8), rx: r1(13 + r() * 3), ry: r1(5.6 + r() * 1.4) };
  });
})();

function ShotDum({ sealed, running, done, fresh }: { sealed: boolean; running: boolean; done: boolean; fresh: string | null }) {
  return (
    <g>
      <Stove low y={418} />
      {/* A tawa under the handi, so the heat stays low and even. */}
      <ellipse cx="320" cy="410" rx="232" ry="16" fill="#1c1918" />
      <ellipse cx="320" cy="406" rx="226" ry="12" fill={`url(#${P}-iron)`} />
      <ellipse cx="320" cy="404" rx="214" ry="9" fill="none" stroke="#fff" strokeOpacity="0.08" />
      <ellipse cx="320" cy="400" rx="176" ry="12" fill={`url(#${P}-shadow)`} />
      <path d={SIDE_OUT} fill={`url(#${P}-copper)`} />
      <path d={SIDE_OUT} fill={`url(#${P}-cu-shade)`} />
      <Dimples x0={140} y0={200} w={360} h={180} />
      <path d="M154 210 C138 270 150 330 196 372" stroke="#ffe3c2" strokeOpacity="0.42" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M136 290 C220 330 420 330 504 290" stroke="#3f170a" strokeOpacity="0.28" strokeWidth="2" fill="none" />
      {/* The lid, a shallow dome on the rim. */}
      <path d="M124 154 C138 120 228 100 320 98 C412 100 502 120 516 154 A196 30 0 0 1 124 154Z" fill={`url(#${P}-copper)`} />
      <path d="M124 154 C138 120 228 100 320 98 C412 100 502 120 516 154 A196 30 0 0 1 124 154Z" fill={`url(#${P}-lid-shade)`} />
      <path d="M170 126 C220 108 270 102 314 102" stroke="#ffdcb4" strokeOpacity="0.7" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M124 154 A196 30 0 0 0 516 154" stroke="#2c1206" strokeOpacity="0.5" strokeWidth="2" fill="none" />
      <path d="M298 100 C298 84 342 84 342 100Z" fill={`url(#${P}-copper)`} />
      <ellipse cx="320" cy="85" rx="24" ry="6.5" fill={`url(#${P}-copper)`} />
      {/* The dough, pressed round the rim. */}
      <g className="by-dough" data-on={sealed || undefined} data-fresh={(sealed && fresh === "seal") || undefined}>
        {KNOTS.map((k, i) => (
          <g key={i} transform={`translate(${k.x} ${k.y}) rotate(${k.a})`}>
            <g className="by-knot" style={css({ "--i": i })}>
              <ellipse rx={k.rx} ry={k.ry} fill={`url(#${P}-dough)`} />
              <path d={`M${r1(-k.rx * 0.6)} ${r1(-k.ry * 0.4)} C${r1(-k.rx * 0.2)} ${r1(-k.ry * 0.75)} ${r1(k.rx * 0.2)} ${r1(-k.ry * 0.75)} ${r1(k.rx * 0.6)} ${r1(-k.ry * 0.4)}`} stroke="#fff6de" strokeOpacity="0.75" strokeWidth="1.3" fill="none" strokeLinecap="round" />
              {i % 3 === 0 && <path d={`M${r1(k.rx * 0.5)} ${r1(-k.ry * 0.8)} C${r1(k.rx * 0.62)} -1 ${r1(k.rx * 0.62)} 1 ${r1(k.rx * 0.5)} ${r1(k.ry * 0.8)}`} stroke="#a8804e" strokeOpacity="0.45" strokeWidth="0.9" fill="none" />}
            </g>
          </g>
        ))}
      </g>
      {/* The minutes, compressed: a dial, its marks lighting one by one. */}
      <g className="by-clock" data-run={running || undefined} data-done={done || undefined} transform="translate(568 78)">
        <circle r="44" fill="rgba(20,10,6,0.6)" stroke="#f1d38a" strokeOpacity="0.4" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} className="by-tick" style={css({ "--i": i })} d="M0 -38 V-30" stroke="#f1d38a" strokeWidth="3.2" strokeLinecap="round" transform={`rotate(${i * 30})`} />
        ))}
        <text className="by-clock-t" y="0" textAnchor="middle">
          {done ? "done" : "20 min"}
        </text>
        <text className="by-clock-s" y="15" textAnchor="middle">
          {done ? "on low heat" : "in seconds"}
        </text>
      </g>
      <Light />
    </g>
  );
}

function ShotReveal({ open, lift, drag }: { open: boolean; lift: number; drag: ReturnType<typeof useDrag> }) {
  return (
    <g>
      {/* Looking down into the open handi. */}
      <ellipse cx="320" cy="436" rx="286" ry="24" fill={`url(#${P}-shadow)`} />
      <path d="M50 268 C60 380 170 440 320 444 C470 440 580 380 590 268Z" fill={`url(#${P}-copper)`} />
      <path d="M50 268 C60 380 170 440 320 444 C470 440 580 380 590 268Z" fill={`url(#${P}-cu-shade)`} />
      <Dimples x0={80} y0={330} w={480} h={90} />
      <ellipse cx="320" cy="262" rx="270" ry="124" fill={`url(#${P}-copper)`} />
      <ellipse cx="320" cy="264" rx="252" ry="114" fill={`url(#${P}-tin)`} />
      <ellipse cx="320" cy="264" rx="252" ry="114" fill={`url(#${P}-tin-shade)`} />
      <g clipPath={`url(#${P}-reveal-mouth)`}>
        <Painted p={P_TOP} box={TOP_BOX} fallback={<ellipse cx={TOPS.cx} cy={TOPS.cy} rx={TOPS.rx} ry={TOPS.ry} fill="#ead9b8" />} />
        <ellipse className="by-warmth" data-on={open || undefined} cx="300" cy="250" rx="210" ry="80" fill={`url(#${P}-warm-rice)`} />
      </g>
      <ellipse cx="320" cy="264" rx="252" ry="114" fill="none" stroke="#2c1206" strokeOpacity="0.4" strokeWidth="1.6" />
      <path d="M92 228 C150 172 240 146 330 144" stroke="#ffd2a6" strokeOpacity="0.7" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* The lid, until it is lifted: sealed with its rope of dough. */}
      <g className="by-lid" data-open={open || undefined} style={css({ "--lift": r2(lift) })} {...drag}>
        <path d="M46 262 C60 150 194 92 320 90 C446 92 580 150 594 262 A274 126 0 0 1 46 262Z" fill={`url(#${P}-copper)`} />
        <path d="M46 262 C60 150 194 92 320 90 C446 92 580 150 594 262 A274 126 0 0 1 46 262Z" fill={`url(#${P}-lid-shade)`} />
        <Dimples x0={90} y0={120} w={460} h={160} />
        <path d="M46 262 A274 126 0 0 0 594 262" stroke={`url(#${P}-dough)`} strokeWidth="11" fill="none" />
        <path d="M52 270 A268 122 0 0 0 588 270" stroke="#fff5dc" strokeOpacity="0.45" strokeWidth="1.6" fill="none" strokeDasharray="10 7" />
        <path d="M110 190 C166 136 248 110 318 106" stroke="#ffd9b2" strokeOpacity="0.62" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M290 94 C290 64 350 64 350 94Z" fill={`url(#${P}-copper)`} />
        <ellipse cx="320" cy="66" rx="36" ry="9" fill={`url(#${P}-copper)`} />
        <ellipse cx="312" cy="63" rx="16" ry="3" fill="#ffe0bc" opacity="0.5" />
      </g>
      <Light />
    </g>
  );
}

function ShotServe({ sides, close }: { sides: { raita: boolean; salan: boolean }; close: boolean }) {
  return (
    <g className="by-serve" data-close={close || undefined}>
      <ellipse cx="300" cy="300" rx="320" ry="170" fill={`url(#${P}-glow)`} opacity="0.34" />
      {/* A steel plate. */}
      <ellipse cx="258" cy="306" rx="238" ry="114" fill={`url(#${P}-shadow)`} transform="translate(8 16)" />
      <ellipse cx="256" cy="300" rx="238" ry="114" fill={`url(#${P}-steel)`} />
      <ellipse cx="256" cy="302" rx="214" ry="100" fill={`url(#${P}-steel-in)`} />
      <ellipse cx="256" cy="302" rx="214" ry="100" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.2" />
      <path d="M44 290 C70 220 170 188 260 186" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <Painted p={P_MOUND} box={MOUND_BOX} fallback={<ellipse cx={MOUND.cx} cy={MOUND.cy - 20} rx={MOUND.R} ry="60" fill="#efe1c3" />} />
      {/* The accompaniments. */}
      <g className="by-side" data-on={sides.raita || undefined}>
        <ellipse cx="534" cy="238" rx="80" ry="34" fill={`url(#${P}-shadow)`} transform="translate(4 12)" />
        <path d="M456 226 C460 264 498 284 532 284 C566 284 604 264 608 226Z" fill={`url(#${P}-steel)`} />
        <ellipse cx="532" cy="226" rx="76" ry="25" fill={`url(#${P}-steel)`} />
        <ellipse cx="532" cy="228" rx="68" ry="21" fill={`url(#${P}-raita)`} />
        <g transform="translate(532 228)">
          {RAITA_ONION.map((d, i) => (
            <path key={i} d="M-3.4 0.4 C-1.6 -1.6 1.6 -1.6 3.4 0.4" stroke={i % 3 ? "#e9d6df" : "#c99ab4"} strokeWidth="1.4" fill="none" strokeLinecap="round" transform={`translate(${d.x} ${d.y}) rotate(${d.a})`} />
          ))}
          {RAITA_HERB.map((d, i) => (
            <Leaf key={i} x={d.x} y={d.y} a={d.a} s={0.5} kind="coriander" />
          ))}
          {RAITA_SPICE.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={r2(0.7 + d.k * 0.6)} fill={d.k > 0.5 ? "#8a4a20" : "#b4401a"} opacity="0.75" />
          ))}
          <ellipse cx="-20" cy="-8" rx="16" ry="3.6" fill="#fff" opacity="0.7" />
        </g>
        <text className="by-label by-label-dark" x="532" y="312" textAnchor="middle">
          Onion raita
        </text>
      </g>
      <g className="by-side" data-on={sides.salan || undefined}>
        <ellipse cx="544" cy="384" rx="74" ry="30" fill={`url(#${P}-shadow)`} transform="translate(4 12)" />
        <path d="M472 372 C476 406 510 422 542 422 C574 422 608 406 612 372Z" fill={`url(#${P}-steel)`} />
        <ellipse cx="542" cy="372" rx="70" ry="22" fill={`url(#${P}-steel)`} />
        <ellipse cx="542" cy="374" rx="62" ry="18" fill={`url(#${P}-salan)`} />
        <ellipse cx="542" cy="374" rx="62" ry="18" fill={`url(#${P}-salan-oil)`} />
        <Chilli x={532} y={372} a={-12} s={0.95} />
        <Chilli x={556} y={380} a={8} s={0.85} />
        <Chilli x={520} y={384} a={14} s={0.7} />
        <ellipse cx="560" cy="366" rx="14" ry="2.6" fill="#ffd28a" opacity="0.55" />
        <text className="by-label by-label-dark" x="542" y="448" textAnchor="middle">
          Mirchi ka salan
        </text>
      </g>
      <Light />
    </g>
  );
}
const RAITA_ONION = scatter(357, 18, 0, 0, 50, 15);
const RAITA_HERB = scatter(359, 7, 0, 0, 44, 13);
const RAITA_SPICE = scatter(361, 10, 0, 0, 40, 12);
