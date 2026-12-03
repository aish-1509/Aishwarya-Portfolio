"use client";

import { useState, type CSSProperties } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";

/**
 * Out in Bangalore, late afternoon into dusk — things from the street, to touch. (Hot butta, her memory, has its
 * own stage now: xp/Butta.tsx, beside the pani puri in xp/PaniPuri.tsx.) Masala puri, Bangalore-style, built on a steel plate layer
 * by layer — the inexpensive local food she remembers from near the Raghavendra temple. And an Iyengar
 * bakery's glass case — the kind the city is known for, drawn, not any one shop — slid open on khara buns,
 * dilpasand, benne biscuits and the rest. Vegetarian throughout; no vendor, menu or price.
 */

/** A small seeded generator, so every drawn kernel and crumb is the same on the server and in the browser. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const n1 = (v: number) => +v.toFixed(1);
const n2 = (v: number) => +v.toFixed(2);

/* ------------------------------------------------------------------ masala puri */

const LAYERS = [
  { name: "Crushed puris", short: "Crushed puris", sound: "page" },
  { name: "Hot green-pea masala", short: "Green-pea masala", sound: "pour" },
  { name: "Onion and tomato", short: "Onion and tomato", sound: "page" },
  { name: "Coriander", short: "Coriander", sound: "page" },
  { name: "Sev, on top", short: "Sev", sound: "page" },
] as const;

const rm = seeded(23);
const C = { x: 150, y: 116 };
const around = (max: number) => {
  const t = rm() * Math.PI * 2;
  const r = Math.sqrt(rm()) * max;
  return [n1(C.x + Math.cos(t) * r), n1(C.y + Math.sin(t) * r)] as const;
};
/** Crushed puri: flaky shards, golden and blistered. */
const SHARDS = Array.from({ length: 17 }, () => {
  const [x, y] = around(46);
  const rot = rm() * Math.PI * 2;
  const sides = 5 + Math.floor(rm() * 2);
  const pts = Array.from({ length: sides }, (_, k) => {
    const t = rot + (k / sides) * Math.PI * 2;
    const r = 8 + rm() * 8;
    return `${n1(x + Math.cos(t) * r)},${n1(y + Math.sin(t) * r * 0.8)}`;
  });
  return { pts: pts.join(" "), hx: x, hy: y, b: rm() > 0.5 };
});
/** The masala: a wobbling round of thick gravy, smoothed into curves. */
const MASALA = (() => {
  const P = Array.from({ length: 14 }, (_, k) => {
    const t = (k / 14) * Math.PI * 2;
    const r = 43 + Math.sin(t * 3) * 3.5 + Math.sin(t * 5 + 1) * 2.4 + (rm() - 0.5) * 3;
    return [C.x + Math.cos(t) * r, C.y + Math.sin(t) * r];
  });
  let d = `M${n1(P[0][0])} ${n1(P[0][1])}`;
  for (let i = 0; i < P.length; i++) {
    const p0 = P[(i - 1 + P.length) % P.length];
    const p1 = P[i];
    const p2 = P[(i + 1) % P.length];
    const p3 = P[(i + 2) % P.length];
    d += `C${n1(p1[0] + (p2[0] - p0[0]) / 6)} ${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)} ${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])} ${n1(p2[1])}`;
  }
  return `${d}Z`;
})();
const PEAS = Array.from({ length: 24 }, () => {
  const [x, y] = around(38);
  return { x, y, r: n2(2.4 + rm() * 1.2) };
});
const SPICE = Array.from({ length: 40 }, () => {
  const [x, y] = around(40);
  return { x, y, r: n2(0.4 + rm() * 0.6), c: rm() > 0.5 ? "#3e2a10" : "#9a3c18" };
});
const ONION = Array.from({ length: 16 }, () => {
  const [x, y] = around(37);
  return { x, y, a: Math.round(rm() * 90) };
});
const TOMATO = Array.from({ length: 13 }, () => {
  const [x, y] = around(36);
  return { x, y, a: Math.round(rm() * 90) };
});
const LEAF = Array.from({ length: 22 }, () => {
  const [x, y] = around(39);
  return { x, y, a: Math.round(rm() * 360), s: n2(0.75 + rm() * 0.55), c: rm() > 0.5 ? "#3d8a2c" : "#5ba341" };
});
const SEV = Array.from({ length: 70 }, (_, i) => {
  const [x, y] = around(i < 54 ? 27 : 41);
  const t = rm() * Math.PI * 2;
  const L = 5 + rm() * 8;
  const bx = (rm() - 0.5) * 5;
  return {
    d: `M${x} ${y} q${n1(Math.cos(t) * L * 0.5 + bx)} ${n1(Math.sin(t) * L * 0.5 - bx)} ${n1(Math.cos(t) * L)} ${n1(Math.sin(t) * L)}`,
    c: ["#f2b94c", "#e59d2d", "#f6ca66", "#d98f26"][Math.floor(rm() * 4)],
    w: n2(1.4 + rm() * 0.6),
  };
});
const RINGS = Array.from({ length: 21 }, (_, i) => 12 + i * 3.6);

export function MasalaPuriPlate({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const [said, setSaid] = useState("");
  let n = 0;
  while (n < LAYERS.length && a.opened[`masala-puri-${n + 1}`]) n++;

  const next = () => {
    if (n >= LAYERS.length) return;
    const L = LAYERS[n];
    a.open(`masala-puri-${n + 1}`);
    a.explore("masala-puri");
    setSaid(n + 1 === LAYERS.length ? "Sev on top — masala puri, ready." : `${L.name}, on the plate.`);
    if (a.audio) chime(L.sound);
  };
  const again = () => {
    LAYERS.forEach((_, i) => a.open(`masala-puri-${i + 1}`, false));
    setSaid("A clean plate.");
  };
  const on = (k: number) => (n >= k ? "" : undefined);

  return (
    <figure id="masala-puri" className="home-card street-masala-puri" data-layers={n}>
      <div className="mpuri-art" aria-hidden onClick={next}>
        <svg viewBox="0 0 300 232">
          <defs>
            <radialGradient id="mpuri-steel" cx="0.36" cy="0.3" r="0.85">
              <stop offset="0" stopColor="#fbfcfd" />
              <stop offset="0.4" stopColor="#cfd4da" />
              <stop offset="0.78" stopColor="#8e959e" />
              <stop offset="1" stopColor="#5c626a" />
            </radialGradient>
            <radialGradient id="mpuri-well" cx="0.42" cy="0.38" r="0.75">
              <stop offset="0" stopColor="#eef1f4" />
              <stop offset="0.6" stopColor="#b3b9c1" />
              <stop offset="1" stopColor="#7b828b" />
            </radialGradient>
            <linearGradient id="mpuri-puri" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f7d993" />
              <stop offset="0.55" stopColor="#e4aa52" />
              <stop offset="1" stopColor="#b9772f" />
            </linearGradient>
            <radialGradient id="mpuri-masala" cx="0.42" cy="0.38" r="0.65">
              <stop offset="0" stopColor="#9a7f3a" />
              <stop offset="0.6" stopColor="#7a6026" />
              <stop offset="1" stopColor="#5a4418" />
            </radialGradient>
            <radialGradient id="mpuri-pea" cx="0.36" cy="0.32" r="0.7">
              <stop offset="0" stopColor="#d3e48a" />
              <stop offset="0.6" stopColor="#93b246" />
              <stop offset="1" stopColor="#5d7b28" />
            </radialGradient>
            <filter id="mpuri-soft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>

          {/* A steel plate: its shadow, the rim catching the dusk, the brushed well. */}
          <circle cx={C.x + 5} cy={C.y + 8} r="100" fill="#000" opacity="0.5" filter="url(#mpuri-soft)" />
          <circle cx={C.x} cy={C.y} r="100" fill="url(#mpuri-steel)" />
          <circle cx={C.x} cy={C.y} r="86.5" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="1.2" />
          <circle cx={C.x} cy={C.y} r="85" fill="url(#mpuri-well)" />
          {RINGS.map((r, i) => (
            <circle key={r} cx={C.x} cy={C.y} r={n1(r)} fill="none" stroke={i % 2 ? "#fff" : "#000"} strokeOpacity={i % 2 ? 0.07 : 0.05} strokeWidth="0.8" />
          ))}
          <path d="M66 70 A100 100 0 0 1 138 17" stroke="#fff" strokeOpacity="0.75" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M238 150 A100 100 0 0 1 196 205" stroke="#ffb878" strokeOpacity="0.45" strokeWidth="2.2" fill="none" strokeLinecap="round" />

          {/* 1 · Crushed puris. */}
          <g className="mpuri-layer" data-on={on(1)}>
            {SHARDS.map((s, i) => (
              <g key={i}>
                <polygon points={s.pts} fill="url(#mpuri-puri)" stroke="#a5672a" strokeWidth="0.7" strokeLinejoin="round" />
                {s.b && <ellipse cx={s.hx} cy={s.hy} rx="2.6" ry="1.6" fill="#fbe7b2" opacity="0.65" />}
              </g>
            ))}
          </g>
          {/* 2 · Hot green-pea masala, poured over. */}
          <g className="mpuri-layer mpuri-pour" data-on={on(2)}>
            <path d={MASALA} fill="url(#mpuri-masala)" />
            <path d={MASALA} fill="none" stroke="#4e4113" strokeOpacity="0.5" />
            {SPICE.map((p, i) => (
              <circle key={`s${i}`} cx={p.x} cy={p.y} r={p.r} fill={p.c} />
            ))}
            <ellipse cx="136" cy="100" rx="17" ry="8" fill="#fff4cc" opacity="0.2" />
            <ellipse cx="160" cy="132" rx="9" ry="4" fill="#ffe2a0" opacity="0.12" />
            {PEAS.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r={p.r} fill="url(#mpuri-pea)" />
                <circle cx={n1(p.x - p.r * 0.35)} cy={n1(p.y - p.r * 0.35)} r={n2(p.r * 0.3)} fill="#f4f9d6" opacity="0.6" />
              </g>
            ))}
          </g>
          {/* 3 · Onion and tomato. */}
          <g className="mpuri-layer" data-on={on(3)}>
            {ONION.map((o, i) => (
              <rect key={`o${i}`} x={o.x - 1.9} y={o.y - 1.6} width="3.8" height="3.2" rx="0.6" fill="#f6eaf0" stroke="#d2a9bd" strokeWidth="0.5" transform={`rotate(${o.a} ${o.x} ${o.y})`} />
            ))}
            {TOMATO.map((t, i) => (
              <g key={`t${i}`} transform={`rotate(${t.a} ${t.x} ${t.y})`}>
                <rect x={t.x - 2} y={t.y - 1.8} width="4" height="3.6" rx="0.7" fill="#c8352a" />
                <rect x={t.x - 0.9} y={t.y - 0.8} width="1.8" height="1.6" rx="0.5" fill="#ef7a5c" />
              </g>
            ))}
          </g>
          {/* 4 · Coriander. */}
          <g className="mpuri-layer" data-on={on(4)}>
            {LEAF.map((l, i) => (
              <path key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.a}) scale(${l.s})`} d="M0 0 C-2.6 -1.4 -3 -4 -1.2 -5 C-0.6 -6.6 1.4 -6.4 1.8 -4.8 C3.6 -4.2 3.4 -1.6 0 0Z" fill={l.c} />
            ))}
          </g>
          {/* 5 · Sev, on top. */}
          <g className="mpuri-layer" data-on={on(5)} fill="none" strokeLinecap="round">
            {SEV.map((s, i) => (
              <path key={i} d={s.d} stroke={s.c} strokeWidth={s.w} />
            ))}
          </g>
          {/* Steam, while it's hot. */}
          <g className="mpuri-steam" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="4">
            {[132, 152, 170].map((x, i) => (
              <path key={x} style={{ "--i": i } as CSSProperties} d={`M${x} 96 C${x - 8} 82 ${x + 8} 70 ${x} 56 C${x - 6} 46 ${x + 6} 38 ${x} 28`} />
            ))}
          </g>
        </svg>
      </div>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" onClick={next} disabled={n >= LAYERS.length}>
            {n >= LAYERS.length ? "Ready" : `Next: ${LAYERS[n].short}`}
          </button>
          <button type="button" className="bath-btn" onClick={again} disabled={n === 0}>
            Again
          </button>
        </span>
        <span className="bath-note">{note}</span>
        <span className="sr-only" aria-live="polite">
          {said}
        </span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ the bakery case */

type Bake = { id: string; name: string; text: string; box: [number, number, number, number] };
/** What's on the shelves, and where (in the drawing's own units: x, y, width, height). */
const BAKES: Bake[] = [
  { id: "khara-bun", name: "Khara bun", text: "A soft bun, savoury and spiced — khara means spicy.", box: [30, 54, 120, 42] },
  { id: "dilpasand", name: "Dilpasand", text: "Flaky pastry round a sweet coconut filling, cut in wedges.", box: [166, 50, 126, 46] },
  { id: "benne", name: "Benne biscuits", text: "Benne means butter: short, crumbly butter biscuits.", box: [30, 110, 82, 40] },
  { id: "nippattu", name: "Nippattu", text: "Thin, crisp rice crackers with peanuts and curry leaves.", box: [118, 108, 84, 42] },
  { id: "coconut", name: "Coconut biscuits", text: "Crisp biscuits, baked with grated coconut.", box: [208, 110, 84, 40] },
  { id: "rusk", name: "Rusk", text: "Bread baked twice, until dry and crisp — for dipping in tea or coffee.", box: [30, 154, 262, 26] },
];

const rk = seeded(37);
const FLECKS = Array.from({ length: 3 }, (_, b) =>
  Array.from({ length: 9 }, () => ({ x: n1(48 + b * 36 + (rk() - 0.5) * 22), y: n1(78 + (rk() - 0.5) * 12), c: rk() > 0.4 ? "#2f5a1c" : "#b0301c", r: n2(0.55 + rk() * 0.5) })),
);
const COCONUT = Array.from({ length: 3 }, (_, b) =>
  Array.from({ length: 14 }, () => ({ x: n1(224 + b * 24 + (rk() - 0.5) * 16), y: n1(134 + (rk() - 0.5) * 6), a: Math.round(rk() * 180), c: rk() > 0.5 ? "#fbf3df" : "#c88c48" })),
);
const NIP = Array.from({ length: 16 }, () => ({ x: n1(132 + rk() * 56), y: n1(126 + rk() * 18), c: rk() > 0.55 ? "#2e5418" : "#7a4a1c", r: n2(0.6 + rk() * 0.7) }));

export function BakeryCase({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const open = !!a.opened["bakery-open"];
  const [sel, setSel] = useState<string | null>(null);
  const item = BAKES.find((b) => b.id === sel);
  const lit = (id: string) => (sel === id ? "" : undefined);

  const slide = () => {
    a.open("bakery-open", !open);
    a.explore("bakery");
    if (open) setSel(null);
    if (a.audio) chime("page");
  };
  const look = (id: string) => {
    if (!open) {
      a.open("bakery-open");
      if (a.audio) chime("page");
    }
    a.explore("bakery");
    setSel(sel === id ? null : id);
  };

  return (
    <figure className="home-card street-bakery" data-open={open || undefined}>
      <div className="bakery-art">
        <svg viewBox="0 0 320 250" aria-hidden>
          <defs>
            <linearGradient id="bakery-steel" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#6c7178" />
              <stop offset="0.22" stopColor="#d8dce1" />
              <stop offset="0.5" stopColor="#a4aab1" />
              <stop offset="0.78" stopColor="#eceef1" />
              <stop offset="1" stopColor="#7a8087" />
            </linearGradient>
            <linearGradient id="bakery-back" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4a2e1b" />
              <stop offset="1" stopColor="#2a190e" />
            </linearGradient>
            <linearGradient id="bakery-light" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffe3ad" stopOpacity="0.6" />
              <stop offset="1" stopColor="#ffe3ad" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="bakery-wood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6a4429" />
              <stop offset="1" stopColor="#3c2616" />
            </linearGradient>
            <linearGradient id="bakery-glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#dcebf2" stopOpacity="0.2" />
              <stop offset="1" stopColor="#dcebf2" stopOpacity="0.07" />
            </linearGradient>
            <linearGradient id="bakery-glint" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.42" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="bakery-bun" cx="0.4" cy="0.3" r="0.75">
              <stop offset="0" stopColor="#f6c271" />
              <stop offset="0.55" stopColor="#d1862f" />
              <stop offset="1" stopColor="#8f4f18" />
            </radialGradient>
            <linearGradient id="bakery-pastry" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f3c26a" />
              <stop offset="1" stopColor="#b97a34" />
            </linearGradient>
            <radialGradient id="bakery-biscuit" cx="0.42" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#f9e6b4" />
              <stop offset="0.7" stopColor="#e8c27a" />
              <stop offset="1" stopColor="#c99a4e" />
            </radialGradient>
            <radialGradient id="bakery-nip" cx="0.42" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#ecbd62" />
              <stop offset="1" stopColor="#bf8331" />
            </radialGradient>
            <linearGradient id="bakery-rusk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e6ab5a" />
              <stop offset="1" stopColor="#a9672a" />
            </linearGradient>
            <clipPath id="bakery-inside">
              <rect x="22" y="32" width="276" height="148" />
            </clipPath>
          </defs>

          {/* The counter beneath, and the case on it. */}
          <rect x="12" y="182" width="296" height="62" rx="3" fill="url(#bakery-wood)" />
          <path d="M20 192 H300 M20 228 H300" stroke="#000" strokeOpacity="0.25" />
          <rect x="12" y="236" width="296" height="8" fill="url(#bakery-steel)" />
          <rect x="12" y="22" width="296" height="162" rx="4" fill="url(#bakery-steel)" />
          <g clipPath="url(#bakery-inside)">
            <rect x="22" y="32" width="276" height="148" fill="url(#bakery-back)" />
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d={`M${34 + i * 23} 32 V180`} stroke="#000" strokeOpacity="0.16" />
            ))}
            {/* The tube light at the top, and its warm light falling over the shelves. */}
            <rect x="34" y="34" width="252" height="4" rx="2" fill="#fff6dc" />
            <rect className="bakery-wash" x="22" y="38" width="276" height="110" fill="url(#bakery-light)" />

            {/* Top shelf: khara buns, and a dilpasand with a wedge cut. */}
            <rect x="26" y="96" width="268" height="3" fill="#cfe3e6" opacity="0.55" />
            <path d="M26 99 H294" stroke="#e7eaed" strokeWidth="1" />
            <g data-item="khara-bun" data-on={lit("khara-bun")}>
              <ellipse cx="88" cy="94" rx="56" ry="4" fill="#9aa1a8" opacity="0.6" />
              {[0, 1, 2].map((b) => (
                <g key={b}>
                  <path d={`M${30 + b * 36} 93 C${30 + b * 36} 70 ${66 + b * 36} 70 ${66 + b * 36} 93Z`} fill="url(#bakery-bun)" />
                  <path d={`M${36 + b * 36} 80 C${42 + b * 36} 74 ${52 + b * 36} 73 ${58 + b * 36} 76`} stroke="#fff3cf" strokeOpacity="0.55" strokeWidth="2" fill="none" strokeLinecap="round" />
                  {FLECKS[b].map((f, k) => (
                    <circle key={k} cx={f.x} cy={f.y} r={f.r} fill={f.c} />
                  ))}
                </g>
              ))}
            </g>
            <g data-item="dilpasand" data-on={lit("dilpasand")}>
              <ellipse cx="229" cy="93" rx="60" ry="5" fill="#9aa1a8" opacity="0.6" />
              <path d="M172 80 C174 70 284 70 286 80 L286 90 C286 97 172 97 172 90Z" fill="url(#bakery-pastry)" />
              <path d="M172 80 C174 70 284 70 286 80" fill="none" stroke="#8a5320" strokeOpacity="0.55" />
              {/* The flaky side: thin layers of pastry. */}
              {[83, 85.6, 88.2, 90.8].map((y) => (
                <path key={y} d={`M173 ${y} C200 ${y + 2.2} 258 ${y + 2.2} 285 ${y}`} stroke="#fbe2a6" strokeOpacity="0.5" strokeWidth="0.7" fill="none" />
              ))}
              {/* A glazed, crimped top. */}
              <path d="M178 76 C204 71.5 254 71.5 280 76" stroke="#fff0c4" strokeOpacity="0.55" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              {Array.from({ length: 19 }, (_, k) => (
                <circle key={k} cx={176 + k * 5.9} cy={79.6 - Math.sin((k / 18) * Math.PI) * 4.4} r="1.1" fill="#9a5f24" opacity="0.55" />
              ))}
              {/* The cut wedge: layers of pastry round the coconut filling. */}
              <path d="M229 76 L262 84 L262 94 L229 86Z" fill="#f2dba3" />
              <path d="M229 79 L262 87 M229 82.5 L262 90.5" stroke="#d9a75a" strokeWidth="0.7" />
              <path d="M231 80.5 L260 87.6" stroke="#f8f2e2" strokeWidth="2.2" />
              {[234, 241, 248, 255].map((x, k) => (
                <circle key={x} cx={x} cy={81.6 + k * 1.7} r="0.9" fill={k % 2 ? "#3f8f3a" : "#d6344a"} />
              ))}
            </g>

            {/* Middle shelf: benne biscuits, nippattu, coconut biscuits. */}
            <rect x="26" y="150" width="268" height="3" fill="#cfe3e6" opacity="0.55" />
            <path d="M26 153 H294" stroke="#e7eaed" strokeWidth="1" />
            <g data-item="benne" data-on={lit("benne")}>
              {[0, 1, 2].map((c) =>
                [0, 1, 2, 3].map((k) => <ellipse key={`${c}-${k}`} cx={44 + c * 24} cy={146 - k * 4.6} rx="11" ry="4.4" fill="url(#bakery-biscuit)" stroke="#b78a43" strokeWidth="0.5" />),
              )}
              {[0, 1, 2].map((c) => (
                <g key={c} fill="#b78a43" opacity="0.7">
                  <circle cx={40 + c * 24} cy="131.6" r="0.6" />
                  <circle cx={44 + c * 24} cy="132.6" r="0.6" />
                  <circle cx={48 + c * 24} cy="131.6" r="0.6" />
                </g>
              ))}
            </g>
            <g data-item="nippattu" data-on={lit("nippattu")}>
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <ellipse key={k} cx={160 + (k % 2) * 2} cy={146 - k * 3.4} rx="30" ry="6" fill="url(#bakery-nip)" stroke="#9a6526" strokeWidth="0.6" />
              ))}
              {NIP.map((p, k) => (
                <ellipse key={k} cx={p.x} cy={n1(p.y - 4)} rx={p.r * 1.4} ry={p.r} fill={p.c} opacity="0.85" />
              ))}
            </g>
            <g data-item="coconut" data-on={lit("coconut")}>
              {[0, 1, 2].map((b) => (
                <g key={b}>
                  <ellipse cx={224 + b * 24} cy="140" rx="11.5" ry="7" fill="url(#bakery-biscuit)" />
                  <ellipse cx={224 + b * 24} cy="142" rx="11.5" ry="6" fill="none" stroke="#a87634" strokeOpacity="0.6" />
                  {COCONUT[b].map((c, k) => (
                    <path key={k} d={`M${c.x} ${c.y} l1.6 0.4`} stroke={c.c} strokeWidth="0.9" strokeLinecap="round" transform={`rotate(${c.a} ${c.x} ${c.y})`} />
                  ))}
                </g>
              ))}
            </g>

            {/* The bottom tray: rusks, standing in a row. */}
            <rect x="26" y="176" width="268" height="4" fill="#9aa1a8" />
            <g data-item="rusk" data-on={lit("rusk")}>
              {Array.from({ length: 13 }, (_, k) => (
                <g key={k} transform={`rotate(${-8 + (k % 3) * 2} ${44 + k * 19.5} 176)`}>
                  <rect x={36 + k * 19.5} y="156" width="16" height="21" rx="3" fill="url(#bakery-rusk)" />
                  <rect x={38 + k * 19.5} y="158" width="12" height="3" rx="1.5" fill="#f2c47a" opacity="0.6" />
                </g>
              ))}
            </g>

            {/* The glass doors, sliding apart. */}
            <g className="bakery-door bakery-door-l">
              <rect x="22" y="32" width="140" height="148" fill="url(#bakery-glass)" />
              <path d="M44 32 L84 180 H62 L22 66Z" fill="url(#bakery-glint)" opacity="0.5" />
              <path d="M110 32 L126 92" stroke="#fff" strokeOpacity="0.32" strokeWidth="5" />
              <rect x="158" y="32" width="4" height="148" fill="url(#bakery-steel)" />
              <rect x="150" y="96" width="5" height="22" rx="2" fill="#c9ced4" />
            </g>
            <g className="bakery-door bakery-door-r">
              <rect x="158" y="32" width="140" height="148" fill="url(#bakery-glass)" />
              <path d="M196 32 L232 180 H214 L176 52Z" fill="url(#bakery-glint)" opacity="0.4" />
              <path d="M262 40 L280 108" stroke="#fff" strokeOpacity="0.28" strokeWidth="4" />
              <rect x="158" y="32" width="4" height="148" fill="url(#bakery-steel)" />
              <rect x="165" y="96" width="5" height="22" rx="2" fill="#c9ced4" />
            </g>
          </g>
          <rect x="22" y="32" width="276" height="148" fill="none" stroke="#000" strokeOpacity="0.35" />
        </svg>
        {BAKES.map((b) => (
          <button
            key={b.id}
            type="button"
            className="bakery-item"
            style={{ left: `${((b.box[0] + b.box[2] / 2) / 320) * 100}%`, top: `${((b.box[1] + b.box[3] / 2) / 250) * 100}%`, width: `${(b.box[2] / 320) * 100}%`, height: `${(b.box[3] / 250) * 100}%` }}
            aria-pressed={sel === b.id}
            aria-label={b.name}
            onClick={() => look(b.id)}
          />
        ))}
      </div>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" aria-pressed={open} onClick={slide}>
            {open ? "Slide the glass closed" : "Slide the glass open"}
          </button>
        </span>
        <span className="bakery-label" aria-live="polite">
          {item ? (
            <>
              <strong>{item.name}</strong> — {item.text}
            </>
          ) : open ? (
            "Touch anything in the case."
          ) : null}
        </span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}
