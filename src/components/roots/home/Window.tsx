"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime, rain } from "@/components/roots/home/sound";
import { seeded } from "@/components/roots/home/Street";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/**
 * Two windows of the same house, morning and night: a teak frame, iron bars, two panelled shutters on iron
 * hinges. In the morning, open the shutters and the dim room fills — warm light falls in through the bars in
 * long slanting shafts, a little dust turning in it. At night, open them on the garden in the rain: wet leaves
 * catching a streetlight, rain slanting past at every depth, drops gathering on the glass, growing heavy and
 * running. A slider moves the weather between clear, a light drizzle and rain; the sound of it comes only if
 * sound is on. Illustrations of a Bangalore house and its weather — not a record of any one morning or storm.
 */

/** The opening, in the drawing's own units (the wall is 400 × 300); its HTML layers sit on the same box in CSS. */
const O = { x: 120, y: 40, w: 160, h: 196 };
const BARS = [20, 40, 60, 80, 100, 120, 140];
const n1 = (v: number) => +v.toFixed(1);
const n2 = (v: number) => +v.toFixed(2);
const hole = `M0 0H400V300H0Z M${O.x} ${O.y}V${O.y + O.h}H${O.x + O.w}V${O.y}Z`;

/** The wall around the window — lime-washed, or lamp-lit at night — the teak frame, its lintel and sill. */
function WallFrame({ p, night }: { p: string; night: boolean }) {
  return (
    <svg className="wnd-wall" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={`${p}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#2c1d15" : "#f2e3c5"} />
          <stop offset="1" stopColor={night ? "#160d08" : "#e1caa0"} />
        </linearGradient>
        <filter id={`${p}-lime`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={night ? 8 : 5} />
          <feColorMatrix values={night ? "0 0 0 0 0.04  0 0 0 0 0.02  0 0 0 0 0.01  0 0 0 0.5 0" : "0 0 0 0 0.52  0 0 0 0 0.39  0 0 0 0 0.22  0 0 0 0.2 0"} />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <linearGradient id={`${p}-teak`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={night ? "#5c3721" : "#80502a"} />
          <stop offset="0.5" stopColor={night ? "#3d2314" : "#65391b"} />
          <stop offset="1" stopColor={night ? "#22120a" : "#472812"} />
        </linearGradient>
        <linearGradient id={`${p}-sill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#6e432a" : "#a06a3b"} />
          <stop offset="0.35" stopColor={night ? "#432616" : "#704221"} />
          <stop offset="1" stopColor={night ? "#22120a" : "#472812"} />
        </linearGradient>
        <linearGradient id={`${p}-under`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={night ? 0.6 : 0.26} />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        {night && (
          <radialGradient id={`${p}-lamp`} cx="0.04" cy="1.04" r="1">
            <stop offset="0" stopColor="#ffb466" stopOpacity="0.55" />
            <stop offset="0.42" stopColor="#ff9a4a" stopOpacity="0.16" />
            <stop offset="1" stopColor="#ff9a4a" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      <path d={hole} fillRule="evenodd" fill={`url(#${p}-wall)`} />
      <path d={hole} fillRule="evenodd" fill="#fff" filter={`url(#${p}-lime)`} />
      {/* The jambs: the wall's depth, just inside the opening. */}
      <path d={`M${O.x} ${O.y} H${O.x + O.w} L${O.x + O.w - 8} ${O.y + 8} H${O.x + 8}Z`} fill="#000" opacity={night ? 0.55 : 0.24} />
      <path d={`M${O.x} ${O.y} L${O.x + 8} ${O.y + 8} V${O.y + O.h - 8} L${O.x} ${O.y + O.h}Z`} fill="#000" opacity={night ? 0.42 : 0.14} />
      <path d={`M${O.x + O.w} ${O.y} L${O.x + O.w - 8} ${O.y + 8} V${O.y + O.h - 8} L${O.x + O.w} ${O.y + O.h}Z`} fill="#000" opacity={night ? 0.6 : 0.28} />
      {/* The teak frame, its lintel and the projecting sill. */}
      <path d={`M104 26H296V252H104Z M${O.x} ${O.y}V${O.y + O.h}H${O.x + O.w}V${O.y}Z`} fillRule="evenodd" fill={`url(#${p}-teak)`} />
      <path d="M104.5 26.5H295.5V251.5H104.5Z" fill="none" stroke="#000" strokeOpacity="0.45" />
      <path d={`M${O.x - 0.5} ${O.y - 0.5}H${O.x + O.w + 0.5}V${O.y + O.h + 0.5}H${O.x - 0.5}Z`} fill="none" stroke={night ? "#8a5a36" : "#b98552"} strokeOpacity="0.6" />
      <path d="M109 31 H291 M109 31 V247" stroke={night ? "#8a5a36" : "#c8955f"} strokeOpacity="0.35" fill="none" />
      <rect x="94" y="15" width="212" height="13" rx="1.5" fill={`url(#${p}-sill)`} />
      <path d="M94 15.5 H306" stroke={night ? "#a8774c" : "#e6b77f"} strokeOpacity="0.6" />
      <rect x="88" y="234" width="224" height="16" rx="2" fill={`url(#${p}-sill)`} />
      <path d="M88 234.6 H312" stroke={night ? "#b0804f" : "#ecbc84"} strokeOpacity="0.75" />
      <rect x="92" y="250" width="216" height="20" fill={`url(#${p}-under)`} />
      {night && <path className="wnd-lamp" d={hole} fillRule="evenodd" fill={`url(#${p}-lamp)`} />}
    </svg>
  );
}

/** One shutter: teak stiles and rails round two raised panels, a carved rosette, iron hinge straps, a brass knob. */
function Shutter({ p, side, night }: { p: string; side: "l" | "r"; night: boolean }) {
  const id = `${p}-${side}`;
  return (
    <div className={`wnd-shutter wnd-shutter-${side}`}>
      <svg viewBox="0 0 80 196" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor={night ? "#52311c" : "#8e5c32"} />
            <stop offset="0.55" stopColor={night ? "#3b2213" : "#74461f"} />
            <stop offset="1" stopColor={night ? "#28160b" : "#5a3517"} />
          </linearGradient>
          <pattern id={`${id}-grain`} width="80" height="9" patternUnits="userSpaceOnUse">
            <path d="M0 3 C20 1.5 40 4.5 60 2.8 S78 3.4 80 3 M0 7.2 C24 8.6 46 6 66 7.6 S78 7 80 7.4" stroke="#000" strokeOpacity="0.17" strokeWidth="0.6" fill="none" />
          </pattern>
          <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6dc96" />
            <stop offset="0.5" stopColor="#b98a34" />
            <stop offset="1" stopColor="#6f511b" />
          </linearGradient>
        </defs>
        <rect width="80" height="196" fill={`url(#${id}-wood)`} />
        <rect width="80" height="196" fill={`url(#${id}-grain)`} />
        <rect x="1" y="1" width="78" height="194" fill="none" stroke="#000" strokeOpacity="0.5" strokeWidth="2" />
        {[
          [11, 12, 58, 78],
          [11, 106, 58, 78],
        ].map(([x, y, w, h]) => (
          <g key={y}>
            <rect x={x} y={y} width={w} height={h} fill="#000" fillOpacity="0.13" />
            <path d={`M${x} ${y + h} V${y} H${x + w}`} stroke="#000" strokeOpacity="0.5" strokeWidth="1.6" fill="none" />
            <path d={`M${x + w} ${y} V${y + h} H${x}`} stroke={night ? "#b07a50" : "#ebb985"} strokeOpacity="0.42" strokeWidth="1.2" fill="none" />
            <rect x={x + 7} y={y + 7} width={w - 14} height={h - 14} fill="none" stroke="#000" strokeOpacity="0.22" />
            <path d={`M${x + 8} ${y + h - 7} V${y + 8} H${x + w - 7}`} stroke={night ? "#b07a50" : "#ebb985"} strokeOpacity="0.2" fill="none" />
          </g>
        ))}
        <g transform="translate(40 98)">
          {[0, 60, 120, 180, 240, 300].map((r) => (
            <ellipse key={r} rx="1.6" ry="3.4" cy="-3" transform={`rotate(${r})`} fill="#000" fillOpacity="0.26" />
          ))}
          <circle r="1.7" fill={`url(#${id}-brass)`} />
        </g>
        {[22, 174].map((y) => (
          <g key={y}>
            <rect x="0" y={y - 3} width="24" height="6" rx="1.2" fill="#221e1c" />
            <path d={`M0 ${y - 2.2} H23`} stroke="#6d635c" strokeOpacity="0.6" strokeWidth="0.5" />
            <circle cx="6" cy={y} r="1.1" fill="#7d736c" />
            <circle cx="17" cy={y} r="1.1" fill="#7d736c" />
          </g>
        ))}
        <circle cx="71" cy="98" r="3.3" fill={`url(#${id}-brass)`} />
        <circle cx="71" cy="98" r="3.3" fill="none" stroke="#000" strokeOpacity="0.35" />
      </svg>
    </div>
  );
}

/** The iron grille: round bars, two flat bars across — lit by the morning, or by the room's lamp and the street. */
function Bars({ p, night }: { p: string; night: boolean }) {
  return (
    <svg className="wnd-bars" viewBox={`0 0 ${O.w} ${O.h}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={`${p}-bar`} x1="0" y1="0" x2="1" y2="0">
          {night ? (
            <>
              <stop offset="0" stopColor="#090a0a" />
              <stop offset="0.26" stopColor="#74502f" />
              <stop offset="0.5" stopColor="#141716" />
              <stop offset="0.84" stopColor="#3f4955" />
              <stop offset="1" stopColor="#090a0a" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#1e2722" />
              <stop offset="0.3" stopColor="#64776b" />
              <stop offset="0.56" stopColor="#2a342e" />
              <stop offset="1" stopColor="#131915" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`${p}-flat`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#5a4029" : "#6f8276"} />
          <stop offset="0.5" stopColor={night ? "#141716" : "#29332d"} />
          <stop offset="1" stopColor="#0c0f0d" />
        </linearGradient>
      </defs>
      {[62, 136].map((y) => (
        <rect key={y} x="0" y={y} width={O.w} height="3.4" fill={`url(#${p}-flat)`} />
      ))}
      {BARS.map((x) => (
        <rect key={x} x={x - 2.3} y="0" width="4.6" height={O.h} fill={`url(#${p}-bar)`} />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ morning */

const rw = seeded(53);
/** A coconut palm beyond the neighbour's roof: fronds arching from the crown, leaflets along each. */
const CROWN = [98, 60] as const;
const FRONDS = [-168, -146, -126, -104, -82, -60, -38, -16, 8, 150, 172].map((deg, i) => {
  const t = ((deg + (rw() - 0.5) * 8) * Math.PI) / 180;
  const L = 44 + rw() * 18;
  const [x0, y0] = CROWN;
  const x1 = x0 + Math.cos(t) * L;
  const y1 = y0 + Math.sin(t) * L + L * 0.38;
  const cx = x0 + Math.cos(t) * L * 0.55;
  const cy = y0 + Math.sin(t) * L * 0.55 - L * 0.08;
  let d = `M${x0} ${y0} Q${n1(cx)} ${n1(cy)} ${n1(x1)} ${n1(y1)}`;
  for (let k = 1; k <= 15; k++) {
    const u = k / 16;
    const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
    const py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
    const tx = 2 * (1 - u) * (cx - x0) + 2 * u * (x1 - cx);
    const ty = 2 * (1 - u) * (cy - y0) + 2 * u * (y1 - cy);
    const m = Math.hypot(tx, ty) || 1;
    const len = 10 * (1 - u * 0.62);
    for (const s of [1, -1]) {
      const a = Math.atan2(ty, tx) + s * 2.2;
      d += ` M${n1(px)} ${n1(py)} l${n1(Math.cos(a) * len + (tx / m) * 1.5)} ${n1(Math.sin(a) * len + 2.4)}`;
    }
  }
  return { d, near: i % 3 === 0 };
});
/** The trunk's curve, and its rings along it. */
const TRUNK_PTS = [
  [46, 196],
  [52, 150],
  [76, 104],
  [CROWN[0], CROWN[1]],
] as const;
const TRUNK = Array.from({ length: 15 }, (_, k) => {
  const u = (k + 0.5) / 16;
  const w = [(1 - u) ** 3, 3 * (1 - u) ** 2 * u, 3 * (1 - u) * u ** 2, u ** 3];
  const x = w.reduce((s, c, i) => s + c * TRUNK_PTS[i][0], 0);
  const y = w.reduce((s, c, i) => s + c * TRUNK_PTS[i][1], 0);
  return `M${n1(x - 2.8)} ${n1(y + 0.6)} l5.6 -1.2`;
}).join(" ");

function MorningView() {
  return (
    <svg className="wnd-view" viewBox={`0 0 ${O.w} ${O.h}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="mwin-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e2bb" />
          <stop offset="0.5" stopColor="#efe6d2" />
          <stop offset="1" stopColor="#dfe5d6" />
        </linearGradient>
        <radialGradient id="mwin-sun" cx="0.05" cy="0.03" r="0.8">
          <stop offset="0" stopColor="#fffbef" stopOpacity="0.85" />
          <stop offset="0.3" stopColor="#fff1d0" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffe9c0" stopOpacity="0" />
        </radialGradient>
        <pattern id="mwin-tiles" width="10" height="6.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-9)">
          <rect width="10" height="6.5" fill="#a9532c" />
          <path d="M0 6.5 Q5 -0.4 10 6.5" fill="#c4683a" stroke="#86401f" strokeWidth="0.6" />
          <path d="M2 3.4 Q5 1.2 8 3.4" stroke="#e79a68" strokeOpacity="0.55" strokeWidth="0.6" fill="none" />
        </pattern>
        <linearGradient id="mwin-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff8ea" stopOpacity="0.28" />
          <stop offset="0.6" stopColor="#fff8ea" stopOpacity="0.04" />
          <stop offset="1" stopColor="#fff8ea" stopOpacity="0.14" />
        </linearGradient>
      </defs>
      <rect width={O.w} height={O.h} fill="url(#mwin-sky)" />
      <path d="M0 132 C10 124 18 128 26 122 C34 116 44 124 52 120 C62 112 72 122 82 118 C92 112 104 120 114 116 C126 110 140 120 160 114 V160 H0Z" fill="#b6c2a4" opacity="0.9" />
      <g className="mwin-palm">
        <path d={`M${TRUNK_PTS[0].join(" ")} C${TRUNK_PTS[1].join(" ")} ${TRUNK_PTS[2].join(" ")} ${TRUNK_PTS[3].join(" ")}`} stroke="#7f6e52" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d={TRUNK} stroke="#6f6149" strokeWidth="0.8" fill="none" />
        {FRONDS.map((f, i) => (
          <path key={i} d={f.d} stroke={f.near ? "#4b6a46" : "#6a875e"} strokeWidth="1.15" fill="none" strokeLinecap="round" />
        ))}
        <circle cx={CROWN[0]} cy={CROWN[1] + 2} r="3.4" fill="#6c6a44" />
      </g>
      {/* The neighbour's Mangalore-tiled roof, its ridge catching the sun. */}
      <path d="M0 160 L84 142 L160 154 V196 H0Z" fill="url(#mwin-tiles)" />
      <path d="M0 160 L84 142 L160 154" stroke="#f1b07c" strokeWidth="1.6" fill="none" />
      <path d="M0 196 V184 H160 V196Z" fill="#7d3b1d" opacity="0.35" />
      {/* Leaves at the sill, and one red hibiscus. */}
      <g>
        {[
          [118, 190, -40],
          [128, 184, -10],
          [140, 188, 20],
          [150, 180, 50],
          [134, 194, -70],
          [154, 192, 80],
        ].map(([x, y, r], i) => (
          <path key={i} transform={`translate(${x} ${y}) rotate(${r})`} d="M0 0 C4 -6 6 -14 0 -20 C-6 -14 -4 -6 0 0Z" fill={i % 2 ? "#3f6b33" : "#557f42"} />
        ))}
        <g transform="translate(140 178)">
          {[0, 72, 144, 216, 288].map((r) => (
            <path key={r} transform={`rotate(${r})`} d="M0 0 C3 -2 6 -6 4 -9 C2 -10.5 0.6 -9.6 0 -8.6 C-0.6 -9.6 -2 -10.5 -4 -9 C-6 -6 -3 -2 0 0Z" fill="#d22a2c" />
          ))}
          <path d="M0 0 L5 -6" stroke="#f3d488" strokeWidth="0.9" />
        </g>
      </g>
      <rect width={O.w} height={O.h} fill="url(#mwin-sun)" />
      <rect width={O.w} height={O.h} fill="url(#mwin-haze)" />
    </svg>
  );
}

/** Morning light through the bars: a shaft through every gap, falling down into the room and to the right. */
const SHIFT = { dx: 88, dy: 64, s: 1.3, cx: 200, cy: 138 };
const tf = (x: number, y: number) => [n1(SHIFT.cx + (x - SHIFT.cx) * SHIFT.s + SHIFT.dx), n1(SHIFT.cy + (y - SHIFT.cy) * SHIFT.s + SHIFT.dy)] as const;
const EDGES = [0, ...BARS, O.w];
const SHAFTS = EDGES.slice(0, -1).map((e, k) => {
  const x0 = O.x + e + (k ? 2.3 : 8);
  const x1 = O.x + EDGES[k + 1] - (k === EDGES.length - 2 ? 8 : 2.3);
  const y0 = O.y + 8;
  const y1 = O.y + O.h - 8;
  const [ax, ay] = tf(x1, y0);
  const [bx, by] = tf(x1, y1);
  const [cx, cy] = tf(x0, y1);
  return `${x0},${y0} ${x1},${y0} ${ax},${ay} ${bx},${by} ${cx},${cy} ${x0},${y1}`;
});
const MOTES = Array.from({ length: 12 }, (_, i) => ({ x: n1(206 + rw() * 150), y: n1(104 + rw() * 170), r: n2(0.6 + rw() * 0.9), i }));

function Beams() {
  return (
    <svg className="wnd-beams" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="mwin-beam" gradientUnits="userSpaceOnUse" x1="200" y1="128" x2="330" y2="270">
          <stop offset="0" stopColor="#fff0c8" stopOpacity="0.7" />
          <stop offset="0.5" stopColor="#ffdfa6" stopOpacity="0.24" />
          <stop offset="1" stopColor="#ffd796" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="wnd-shafts">
        {SHAFTS.map((pts, i) => (
          <polygon key={i} points={pts} fill="url(#mwin-beam)" />
        ))}
      </g>
      <path d="M150 234 H306 L310 241 H156Z" fill="#fff3cf" opacity="0.55" />
      {MOTES.map((m) => (
        <circle key={m.i} className="wnd-mote" style={{ "--i": m.i } as CSSProperties} cx={m.x} cy={m.y} r={m.r} fill="#fff7e0" />
      ))}
    </svg>
  );
}

export function MorningWindow({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const open = !!a.opened["morning-window"];
  const toggle = () => {
    a.open("morning-window", !open);
    a.explore("morning-window");
    if (a.audio) chime("door");
  };
  return (
    <figure className="home-card window-morning" data-open={open || undefined}>
      <div className="wnd" aria-hidden onClick={toggle}>
        <div className="wnd-box wnd-opening">
          <MorningView />
          <Bars p="mwin" night={false} />
        </div>
        <WallFrame p="mwin" night={false} />
        <div className="wnd-box wnd-shutters">
          <Shutter p="mwin" side="l" night={false} />
          <Shutter p="mwin" side="r" night={false} />
          <span className="wnd-crack" />
        </div>
        <span className="wnd-dimmer" />
        <Beams />
      </div>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" aria-pressed={open} onClick={toggle}>
            {open ? "Close the shutters" : "Open the shutters"}
          </button>
        </span>
        <span className="bath-note">{note}</span>
        <span className="sr-only" aria-live="polite">
          {open ? "The shutters are open, and morning light falls into the room." : ""}
        </span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ monsoon */

const rn = seeded(71);
/** The garden at night: a mango tree's canopy, built leaf by leaf; the leaves facing the streetlight glisten. */
const CANOPY: [number, number, number][] = [
  [24, 30, 30],
  [62, 18, 26],
  [12, 76, 26],
  [56, 60, 28],
  [92, 40, 18],
];
const TONE = ["#0b2015", "#10281a", "#153322", "#0a1b11", "#1a3c27"];
const LEAVES = CANOPY.flatMap(([cx, cy, R]) =>
  Array.from({ length: 24 }, () => {
    const t = rn() * Math.PI * 2;
    const r = Math.sqrt(rn()) * R;
    const x = cx + Math.cos(t) * r;
    const y = cy + Math.sin(t) * r * 0.82;
    const len = n1(7 + rn() * 5);
    return { x: n1(x), y: n1(y), a: Math.round((t * 180) / Math.PI + (rn() - 0.5) * 70), len, c: TONE[Math.floor(rn() * TONE.length)], sheen: x > 44 && rn() > 0.3 };
  }),
);
const leafPath = (L: number) => `M0 0 C${n1(L * 0.3)} ${n1(-L * 0.28)} ${n1(L * 0.75)} ${n1(-L * 0.22)} ${L} 0 C${n1(L * 0.75)} ${n1(L * 0.22)} ${n1(L * 0.3)} ${n1(L * 0.28)} 0 0Z`;
const sheenPath = (L: number) => `M${n1(L * 0.16)} ${n1(-L * 0.13)} Q${n1(L * 0.5)} ${n1(-L * 0.25)} ${n1(L * 0.9)} ${n1(-L * 0.03)}`;
/** A banana plant by the wall: broad leaves, torn at the edges, a midrib down each. */
const BANANA = [
  { d: "M118 152 C104 128 84 118 62 118 C78 126 98 138 116 156Z", rib: "M118 152 C102 132 84 122 64 119", s: "M112 146 C100 132 86 124 70 121" },
  { d: "M120 150 C122 120 136 98 158 88 C150 108 138 130 124 154Z", rib: "M120 150 C126 122 140 102 156 90", s: "M124 140 C130 118 142 104 154 94" },
  { d: "M117 156 C98 150 82 156 70 168 C88 164 104 162 118 162Z", rib: "M117 157 C100 155 84 160 72 167", s: "M110 158 C98 158 88 161 78 165" },
  { d: "M121 154 C136 140 152 138 162 142 C150 148 138 154 124 162Z", rib: "M121 155 C134 146 148 142 160 142", s: "M128 150 C138 145 148 143 156 143" },
];

type Drop = { x: number; y: number; z: number };
type Bead = { x: number; y: number; r: number; vy: number; run: boolean; next: number };
type Ripple = { x: number; y: number; t: number; s: number };
type Level = 0 | 1 | 2;
const LEVELS = ["Clear", "Light drizzle", "Rain"] as const;
const SAY = ["The rain has stopped; the garden is still wet.", "A light drizzle outside.", "Rain, steady on the leaves."];

function NightView() {
  return (
    <>
      <svg className="rwin-back" viewBox={`0 0 ${O.w} ${O.h}`} preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="rwin-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a101b" />
            <stop offset="0.55" stopColor="#131c2a" />
            <stop offset="1" stopColor="#0b1018" />
          </linearGradient>
          <radialGradient id="rwin-halo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.85" />
            <stop offset="0.22" stopColor="#ffb766" stopOpacity="0.34" />
            <stop offset="1" stopColor="#ff9a40" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rwin-puddle" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffc883" stopOpacity="0" />
            <stop offset="0.62" stopColor="#ffc883" stopOpacity="0.38" />
            <stop offset="1" stopColor="#ffc883" stopOpacity="0" />
          </linearGradient>
          <filter id="rwin-cloud" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <rect width={O.w} height={O.h} fill="url(#rwin-sky)" />
        <g filter="url(#rwin-cloud)" fill="#1f2a3b" opacity="0.8">
          <ellipse cx="40" cy="16" rx="60" ry="12" />
          <ellipse cx="128" cy="30" rx="54" ry="10" />
        </g>
        {/* A streetlight beyond the wall, its glow spreading in the wet air. */}
        <circle className="rwin-halo" cx="128" cy="66" r="72" fill="url(#rwin-halo)" />
        <path d="M128 66 V172" stroke="#0a0d12" strokeWidth="2.4" />
        <path d="M122 63 H134 L131 67 H125Z" fill="#141820" />
        <circle cx="128" cy="68" r="2.2" fill="#fff4d8" />
        {/* The compound wall, the ground, a puddle holding the light. */}
        <rect x="0" y="160" width={O.w} height="16" fill="#111721" />
        <path d="M0 160 H160" stroke="#3a3428" strokeOpacity="0.8" />
        <path d="M86 160 H160" stroke="#6a5638" strokeOpacity="0.55" />
        <rect x="0" y="176" width={O.w} height="20" fill="#0a0e14" />
        <ellipse cx="104" cy="188" rx="44" ry="6" fill="url(#rwin-puddle)" />
        <rect x="125" y="178" width="6" height="18" fill="#ffc883" opacity="0.22" />
      </svg>
      <svg className="rwin-tree" viewBox={`0 0 ${O.w} ${O.h}`} preserveAspectRatio="none" aria-hidden>
        <path d="M38 196 C40 160 36 120 44 86 M42 120 C30 100 22 92 12 84 M44 96 C56 82 66 70 70 52" stroke="#070c09" strokeWidth="6" fill="none" strokeLinecap="round" />
        {LEAVES.map((l, i) => (
          <path key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.a})`} d={leafPath(l.len)} fill={l.c} />
        ))}
        <g className="rwin-sheen" stroke="#86b894" strokeWidth="0.55" fill="none" strokeLinecap="round">
          {LEAVES.filter((l) => l.sheen).map((l, i) => (
            <path key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.a})`} d={sheenPath(l.len)} />
          ))}
        </g>
      </svg>
      <svg className="rwin-banana" viewBox={`0 0 ${O.w} ${O.h}`} preserveAspectRatio="none" aria-hidden>
        <path d="M119 196 C118 182 118 168 119 152" stroke="#0e2316" strokeWidth="5" />
        {BANANA.map((b, i) => (
          <g key={i}>
            <path d={b.d} fill={i % 2 ? "#123321" : "#173d27"} />
            <path d={b.rib} stroke="#2f5b3b" strokeWidth="0.8" fill="none" />
            <path className="rwin-sheen" d={b.s} stroke="#9cc9a6" strokeWidth="0.6" fill="none" />
          </g>
        ))}
      </svg>
      <span className="rwin-dark" />
    </>
  );
}

/**
 * The tea at the monsoon window: a steel tumbler on the sill, steaming in front of the rain — the cup made in
 * Paati's kitchen, in the colour it was made (with or without milk, sugar or jaggery), or a milky ginger tea if
 * none was made this visit. Lift it and the scene warms: a lamp's glow gathers round it, the steam rises fuller.
 */
const CUP = { x: 246, base: 239, rx: 11, h: 33 };
function WindowTea({ colour, made, lifted, onLift }: { colour: string; made: boolean; lifted: boolean; onLift: (e: MouseEvent<SVGGElement>) => void }) {
  const { x, base, rx, h } = CUP;
  const top = base - h;
  const brx = n1(rx * 0.85);
  return (
    <svg className="rwin-tea" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden data-made={made || undefined} data-lifted={lifted || undefined}>
      <defs>
        <linearGradient id="rwin-tsteel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6b4a32" />
          <stop offset="0.14" stopColor="#f1c48a" />
          <stop offset="0.3" stopColor="#a7978a" />
          <stop offset="0.55" stopColor="#5c5a5e" />
          <stop offset="0.8" stopColor="#8f9cab" />
          <stop offset="1" stopColor="#2c2f36" />
        </linearGradient>
        <radialGradient id="rwin-tglow" cx="0.5" cy="0.6" r="0.5">
          <stop offset="0" stopColor="#ffbf73" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#ff9f52" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ff9f52" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rwin-tsteam" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6ea" stopOpacity="0.62" />
          <stop offset="1" stopColor="#fff6ea" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="rwin-tea-glow" cx={x} cy={base - 16} rx="86" ry="64" fill="url(#rwin-tglow)" />
      <g className="rwin-tea-cup" onClick={onLift}>
        <rect x={x - 26} y={top - 44} width="52" height={h + 50} fill="transparent" />
        <ellipse className="rwin-tea-shadow" cx={x + 3} cy={base + 0.6} rx={rx + 5} ry="2.6" fill="#000" opacity="0.5" />
        <g className="rwin-tea-lift">
          <path d={`M${x - rx} ${top} L${x - brx} ${base} A${brx} 2.6 0 0 0 ${x + brx} ${base} L${x + rx} ${top} A${rx} 3.4 0 0 1 ${x - rx} ${top}Z`} fill="url(#rwin-tsteel)" />
          <ellipse cx={x} cy={top} rx={rx - 0.6} ry="3" fill="#1d1a1a" />
          <ellipse cx={x} cy={n1(top + 1)} rx={rx - 1.4} ry="2.5" fill={colour} />
          <ellipse cx={x - 3.4} cy={n1(top + 0.4)} rx="3.6" ry="0.9" fill="#ffe7c4" opacity="0.5" />
          <ellipse cx={x} cy={top} rx={rx} ry="3.4" fill="none" stroke="#e8d2b4" strokeOpacity="0.85" strokeWidth="1" />
          <path d={`M${x - rx + 2.4} ${top + 3} L${x - brx + 1.6} ${base - 2}`} stroke="#ffdcab" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
          <path d={`M${x + rx - 1.8} ${top + 3} L${x + brx - 1.2} ${base - 2}`} stroke="#b9d0ea" strokeOpacity="0.45" strokeWidth="0.9" strokeLinecap="round" />
        </g>
        <g className="rwin-tea-steam">
          {[-4, 1, 5].map((dx, i) => (
            <ellipse key={i} className="rwin-wisp" style={{ "--i": i } as CSSProperties} cx={x + dx} cy={top - 6} rx="6" ry="10" fill="url(#rwin-tsteam)" opacity="0.9" />
          ))}
        </g>
      </g>
    </svg>
  );
}

export function MonsoonWindow({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const enhanced = useEnhancedMotion();
  const open = !!a.opened["monsoon-open"];
  const [level, setLevel] = useState<Level>(1);
  const [seen, setSeen] = useState(false);
  const uid = useId();
  const root = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const rainCv = useRef<HTMLCanvasElement>(null);
  const glassCv = useRef<HTMLCanvasElement>(null);
  const live = useRef({ open, level, enhanced, seen });
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    live.current = { open, level, enhanced, seen };
    kick.current();
  }, [open, level, enhanced, seen]);

  // Only on screen: the weather pauses (and its sound fades) when the window is scrolled away.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: "120px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The sound of it — only if sound is on, the shutters are open and the window is in view.
  useEffect(() => {
    rain(a.audio && open && seen ? level : 0);
  }, [a.audio, open, seen, level]);
  useEffect(() => () => rain(0), []);

  // The weather: rain slanting past at every depth outside; on the glass, drops that gather, merge, and run.
  useEffect(() => {
    const el = root.current;
    const host = box.current;
    const ca = rainCv.current;
    const cb = glassCv.current;
    const ga = ca?.getContext("2d");
    const gb = cb?.getContext("2d");
    if (!el || !host || !ca || !cb || !ga || !gb) return;
    let W = 0;
    let H = 0;
    let S = 1;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let wet = live.current.level / 2;
    let painted = -1;
    let primed = false;
    const drops: Drop[] = [];
    const beads: Bead[] = [];
    const ripples: Ripple[] = [];
    const R = Math.random;
    // A drop of water on glass, drawn once and reused: nearly clear, a dark rim where it bends the light, the
    // garden's light pooled low in it, the room's lamp caught at its top. A warm twin for drops by the streetlight.
    const sprite = (warm: boolean) => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d");
      if (!g) return c;
      const body = g.createRadialGradient(26, 24, 2, 32, 32, 30);
      body.addColorStop(0, "rgba(170,190,214,0.04)");
      body.addColorStop(0.72, "rgba(120,140,170,0.1)");
      body.addColorStop(1, "rgba(0,0,0,0.46)");
      g.fillStyle = body;
      g.beginPath();
      g.arc(32, 32, 30, 0, Math.PI * 2);
      g.fill();
      const low = g.createRadialGradient(32, 46, 2, 32, 42, 24);
      low.addColorStop(0, warm ? "rgba(255,198,128,0.6)" : "rgba(196,216,238,0.34)");
      low.addColorStop(1, "rgba(196,216,238,0)");
      g.fillStyle = low;
      g.beginPath();
      g.arc(32, 32, 27, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(255,244,228,0.9)";
      g.beginPath();
      g.ellipse(23, 21, 5, 3.6, -0.5, 0, Math.PI * 2);
      g.fill();
      return c;
    };
    const cool = sprite(false);
    const warmDrop = sprite(true);

    const size = () => {
      const r = host.getBoundingClientRect();
      W = r.width;
      H = r.height;
      S = H / O.h;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [ca, cb]) {
        c.width = Math.max(1, Math.round(W * dpr));
        c.height = Math.max(1, Math.round(H * dpr));
      }
      drops.length = 0;
      beads.length = 0;
      ripples.length = 0;
      primed = false;
    };
    const count = (k: number) => Math.round(190 * Math.pow(k, 1.5) * Math.min(1.4, W / 260));
    const lamp = () => [W * (128 / O.w), H * (66 / O.h)] as const;
    const drop = (anywhere: boolean): Drop => ({ x: R() * (W + H * 0.4) - H * 0.3, y: anywhere ? R() * H : -R() * H * 0.25 - 10, z: R() });
    const bead = (k: number) => {
      const x = R() * W;
      const y = R() * H * 0.97;
      const r = (0.7 + R() * (0.9 + k * 1.6)) * S * 1.1;
      for (const b of beads) {
        if (!b.run && Math.hypot(b.x - x, b.y - y) < b.r + r) {
          b.r = Math.min(4.2 * S, Math.sqrt(b.r * b.r + r * r));
          return;
        }
      }
      if (beads.length < 170) beads.push({ x, y, r, vy: 0, run: false, next: y });
    };
    // Rain-soaked from the start: the glass already beaded, a few old trails down it.
    const prime = () => {
      primed = true;
      const k = live.current.level / 2;
      for (let i = 0; i < 46 + 80 * k; i++) bead(Math.max(0.4, k));
      for (let t = 0; t < 4; t++) {
        const x = R() * W;
        const y0 = R() * H * 0.45;
        for (let y = y0; y < y0 + H * (0.25 + R() * 0.3) && beads.length < 190; y += (4 + R() * 6) * S) beads.push({ x: x + (R() - 0.5) * S, y, r: (0.3 + R() * 0.3) * S, vy: 0, run: false, next: 0 });
      }
    };

    const step = (dt: number, k: number) => {
      const want = count(k);
      while (drops.length < want) drops.push(drop(false));
      if (drops.length > want) drops.length = want;
      const wind = 0.16 + 0.12 * k;
      const gy = H * (176 / O.h);
      for (const d of drops) {
        const v = (380 + 840 * d.z) * (0.72 + 0.28 * k) * S * 0.5;
        d.y += v * dt;
        d.x += v * wind * dt;
        // Near drops land near the bottom of the view, far ones by the wall: depth, without a 3D scene.
        const land = gy + d.z * (H - gy) * 0.9;
        if (d.y > land) {
          if (d.z > 0.45 && ripples.length < 26) ripples.push({ x: d.x, y: land, t: 0, s: 0.5 + d.z });
          Object.assign(d, drop(false));
        }
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].t += dt / 0.6;
        if (ripples[i].t >= 1) ripples.splice(i, 1);
      }

      let spawn = 16 * k * dt * Math.min(1.5, W / 240);
      while (spawn > 0) {
        if (R() < spawn) bead(k);
        spawn -= 1;
      }
      const big = 2.9 * S;
      let running = beads.reduce((n, b) => n + (b.run ? 1 : 0), 0);
      for (let i = 0; i < beads.length; i++) {
        const b = beads[i];
        if (!b.run && b.r > big && running < 5) {
          b.run = true;
          b.next = b.y;
          running++;
        }
        if (!b.run) continue;
        b.vy += ((26 + 46 * (b.r / big)) * S - b.vy) * Math.min(1, dt * 2.5);
        b.y += b.vy * dt;
        b.x += Math.sin(b.y * 0.07 + b.r * 3) * 0.12 * S;
        if (b.y > b.next) {
          b.next = b.y + (4 + R() * 7) * S;
          if (R() < 0.55 && beads.length < 190) {
            beads.push({ x: b.x + (R() - 0.5) * S, y: b.y - b.r * 1.3, r: b.r * (0.22 + R() * 0.14), vy: 0, run: false, next: 0 });
            b.r *= 0.988;
          }
        }
        // It gathers whatever it runs into.
        for (let j = beads.length - 1; j >= 0; j--) {
          if (j === i) continue;
          const o = beads[j];
          if (o.run || o.y < b.y - b.r * 3) continue;
          if (Math.abs(o.x - b.x) < b.r + o.r * 0.6 && Math.abs(o.y - b.y) < b.r + o.r) {
            b.r = Math.min(4.6 * S, Math.sqrt(b.r * b.r + o.r * o.r));
            beads.splice(j, 1);
            if (j < i) i--;
          }
        }
        if (b.r < big * 0.45) b.run = false;
      }
      for (let i = beads.length - 1; i >= 0; i--) if (beads[i].y - beads[i].r > H) beads.splice(i, 1);
    };

    const paint = (k: number) => {
      const [lx, ly] = lamp();
      const wind = 0.16 + 0.12 * k;
      ga.setTransform(dpr, 0, 0, dpr, 0, 0);
      ga.clearRect(0, 0, W, H);
      ga.lineCap = "round";
      for (const d of drops) {
        const len = (5 + 20 * d.z) * S * (0.6 + 0.4 * k);
        const warm = Math.max(0, 1 - Math.hypot(d.x - lx, d.y - ly) / (W * 0.6));
        const al = Math.min(0.85, (0.07 + 0.3 * d.z) * (0.55 + 0.45 * k) * (1 + warm * 1.4));
        ga.strokeStyle = `rgba(${Math.round(196 + 59 * warm)},${Math.round(210 + 6 * warm)},${Math.round(232 - 92 * warm)},${al.toFixed(3)})`;
        ga.lineWidth = (0.45 + 0.85 * d.z) * Math.max(1, S * 0.6);
        ga.beginPath();
        ga.moveTo(d.x, d.y);
        ga.lineTo(d.x - len * wind, d.y - len);
        ga.stroke();
      }
      ga.lineWidth = 0.7;
      for (const rp of ripples) {
        const rx = rp.s * rp.t * 7 * S;
        ga.strokeStyle = `rgba(214,226,240,${((1 - rp.t) * 0.32).toFixed(3)})`;
        ga.beginPath();
        ga.ellipse(rp.x, rp.y, rx, rx * 0.26, 0, 0, Math.PI * 2);
        ga.stroke();
      }

      gb.setTransform(dpr, 0, 0, dpr, 0, 0);
      gb.clearRect(0, 0, W, H);
      gb.lineCap = "round";
      for (const b of beads) {
        const { x, y, r } = b;
        const ry = b.run ? r * 1.25 : r;
        const warm = Math.max(0, 1 - Math.hypot(x - lx, y - ly) / (W * 0.6));
        // A running drop wipes a thin clear track behind it.
        if (b.run) {
          gb.strokeStyle = "rgba(176,196,220,0.12)";
          gb.lineWidth = Math.max(0.6, r * 0.42);
          gb.beginPath();
          gb.moveTo(x, y - ry * 0.5);
          gb.lineTo(x - Math.sin(y * 0.07) * S, y - ry - 10 * S);
          gb.stroke();
        }
        gb.globalAlpha = 1;
        gb.drawImage(cool, x - r, y - ry, r * 2, ry * 2);
        if (warm > 0.05) {
          gb.globalAlpha = Math.min(1, warm * 1.2);
          gb.drawImage(warmDrop, x - r, y - ry, r * 2, ry * 2);
        }
      }
      gb.globalAlpha = 1;
    };

    const tone = (k: number) => {
      if (k === painted) return;
      el.style.setProperty("--wet", k.toFixed(3));
      painted = k;
    };
    const frame = (now: number) => {
      raf = 0;
      const L = live.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const goal = L.level / 2;
      wet += (goal - wet) * (1 - Math.exp(-dt / 0.9));
      if (Math.abs(goal - wet) < 0.003) wet = goal;
      if (Math.abs(wet - painted) > 0.004 || wet === goal) tone(wet);
      step(dt, wet);
      paint(wet);
      const busy = wet > 0.003 || wet !== goal || ripples.length > 0 || beads.some((b) => b.run);
      if (busy && L.open && L.seen && L.enhanced) raf = requestAnimationFrame(frame);
    };
    // Calm modes: one still, rain-streaked frame for the weather chosen.
    const still = () => {
      const k = live.current.level / 2;
      wet = k;
      tone(k);
      if (!primed) prime();
      drops.length = 0;
      ripples.length = 0;
      for (let i = 0; i < count(k); i++) drops.push(drop(true));
      paint(k);
    };

    kick.current = () => {
      const L = live.current;
      if (!W) return;
      if (L.open && !primed) prime();
      if (!L.enhanced) {
        if (L.open) still();
        else tone(L.level / 2);
        return;
      }
      if (L.open && L.seen && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!L.open) tone(L.level / 2);
    };
    const ro = new ResizeObserver(() => {
      size();
      if (live.current.open) {
        prime();
        if (live.current.enhanced) paint(wet);
      }
      kick.current();
    });
    ro.observe(host);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      kick.current = () => {};
    };
  }, []);

  const toggle = () => {
    a.open("monsoon-open", !open);
    a.explore("monsoon");
    if (a.audio) chime("door");
  };
  // The tea from the kitchen (or a milky ginger tea, if none was made): its colour as it was made.
  const made = !!a.opened["tea-poured"];
  const milk = a.opened["tea-milk"] !== false;
  const jaggery = !!a.opened["tea-jaggery"];
  const sip = !!a.opened["monsoon-tea"];
  const colour = milk ? (jaggery ? "#a4663a" : "#b97b45") : jaggery ? "#5e230d" : "#6a2911";
  const liftTea = (e?: MouseEvent) => {
    e?.stopPropagation();
    a.open("monsoon-tea", !sip);
    a.explore("monsoon-tea");
    if (a.audio && !sip) chime("clink");
  };
  const weather = (v: Level) => {
    setLevel(v);
    a.explore("monsoon");
    if (!open) {
      a.open("monsoon-open");
      if (a.audio) chime("door");
    }
  };

  return (
    <figure ref={root} className="home-card window-monsoon" data-open={open || undefined} data-level={level} data-tea={sip || undefined} style={{ "--wet": level / 2 } as CSSProperties}>
      <div className="wnd" aria-hidden onClick={toggle}>
        <div ref={box} className="wnd-box wnd-opening">
          <NightView />
          <canvas ref={rainCv} className="rwin-rain" />
          <Bars p="rwin" night />
          <svg className="rwin-reflect" viewBox={`0 0 ${O.w} ${O.h}`} preserveAspectRatio="none">
            <defs>
              <radialGradient id="rwin-room" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#ffb466" stopOpacity="0.22" />
                <stop offset="1" stopColor="#ffb466" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="rwin-pane" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.06" />
                <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.55" stopColor="#fff" stopOpacity="0.05" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* The glass holds a faint reflection of the lamp behind you, and a sheen across the pane. */}
            <ellipse cx="34" cy="170" rx="46" ry="34" fill="url(#rwin-room)" />
            <rect width={O.w} height={O.h} fill="url(#rwin-pane)" />
            <path d={`M0 ${O.h / 2} H${O.w} M${O.w / 2} 0 V${O.h}`} stroke="#2a1c12" strokeWidth="2.2" />
          </svg>
          <canvas ref={glassCv} className="rwin-glass" />
        </div>
        <WallFrame p="rwin" night />
        <div className="wnd-box wnd-shutters">
          <Shutter p="rwin" side="l" night />
          <Shutter p="rwin" side="r" night />
        </div>
        <WindowTea colour={colour} made={made} lifted={sip} onLift={liftTea} />
      </div>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" aria-pressed={open} onClick={toggle}>
            {open ? "Close the shutters" : "Open the shutters"}
          </button>
          <button type="button" className="bath-btn rwin-tea-btn" aria-pressed={sip} onClick={() => liftTea()}>
            {sip ? "Set the tea down" : "Lift the tea"}
          </button>
        </span>
        <span className="rwin-weather">
          <label className="rwin-weather-label" htmlFor={`${uid}-weather`}>
            Weather
          </label>
          <input
            id={`${uid}-weather`}
            className="rwin-range"
            type="range"
            min={0}
            max={2}
            step={1}
            value={level}
            aria-valuetext={LEVELS[level]}
            onChange={(e) => weather(Number(e.currentTarget.value) as Level)}
            style={{ "--v": level / 2 } as CSSProperties}
          />
          <span className="rwin-ticks" aria-hidden>
            {LEVELS.map((l, i) => (
              <span key={l} data-on={level === i || undefined} onClick={() => weather(i as Level)}>
                {l}
              </span>
            ))}
          </span>
        </span>
        <span className="bath-note">{note}</span>
        <span className="rwin-tea-note">
          {made ? (
            "Your ginger tea from the kitchen waits on the sill, still steaming."
          ) : (
            <>
              A cup of ginger tea on the sill — <a href="#ginger-tea">make your own in Paati’s kitchen</a>.
            </>
          )}
        </span>
        <span className="sr-only" aria-live="polite">
          {open ? SAY[level] : ""}
          {sip ? " The tea is warm in your hands." : ""}
        </span>
      </figcaption>
    </figure>
  );
}
