"use client";

import { useLatest } from "@/lib/useLatest";

import { memo, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { PhotoButton, PhotoSet, type ViewItem } from "@/components/roots/Viewer";
import { useEnhancedMotion, useHydrated, useLowPower } from "@/lib/useEnhancedMotion";
import { rootsPhotos } from "@/content/media";
import { Xp, XpButton, XpStatus, XpSteps } from "./Xp";
import { JhumkaThumb, jhumka, showJhumka } from "./Jhumkas";
import { CLOTH, SAREES, SILK_KINDS, chooseSaree, chosenSaree, paintSaree, saree as sareeById, sareeImage, type Saree, type SilkKind } from "./silk";
import { BUNDLE, COUNTER, POSE0, SareeGL, V_EDGE, VIEW, clothAt, pick, project, type Loupe, type Pose, type V3 } from "./saree-gl";

/**
 * Shubhamay Silks — the saree shop she remembers, in Malleshwaram, Bangalore — as an artistic interpretation:
 * not the shop itself, no sign, no logo; her photograph of its lit windows is the only picture of the real
 * place. Teak shelves of folded silk under warm lamps, a long counter with a white sheet, a mannequin in its
 * alcove. Open a shelf (Kanchipuram silks on one side, Mysore silks on the other) and choose a saree; on the
 * counter it unfolds — the pallu leads out of the bundle, floats as it travels and settles, the border falling
 * over the counter's edge in folds that answer a hand; the light follows the pointer, and the silk's sheen
 * with it. Look closer and the lens shows the weave; compare two sarees; see an illustrative drape on the
 * mannequin (not a fitting — no photograph of her is used); and pair it with jhumkas, which the jewellery box
 * then shows hanging against this saree's silk. Kanchipuram and Mysore silk are described only generally.
 */

const f1 = (v: number) => Math.round(v * 10) / 10;
const pts = (p: [number, number][]) => p.map(([x, y]) => `${f1(x)},${f1(y)}`).join(" ");
const P3 = (x: number, y: number, z: number) => project([x, y, z]);
/** A rectangle on the counter's front face (z = 0), x0…x1 along it, y0…y1 down it (metres, negative down). */
const face = (x0: number, x1: number, y0: number, y1: number, z = 0) => pts([P3(x0, y0, z), P3(x1, y0, z), P3(x1, y1, z), P3(x0, y1, z)]);
const top = (x0: number, x1: number, z0: number, z1: number, y = 0) => pts([P3(x0, y, z0), P3(x1, y, z0), P3(x1, y, z1), P3(x0, y, z1)]);

function seeded(n: number) {
  let s = n >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ the shelves */

type Bay = { kind: SilkKind; x0: number; x1: number; label: string };
export const BAYS: readonly Bay[] = [
  { kind: "kanchipuram", x0: 56, x1: 382, label: "Kanchipuram silk" },
  { kind: "mysore", x0: 414, x1: 740, label: "Mysore silk" },
];
const BAY_TOP = 70;
const DOOR_TOP = 152;
const BAY_BOT = 452;
const SHELVES = [236, 322, 408];
const SILKS = ["#8f0e1e", "#0f5c35", "#c88f17", "#9e104c", "#0b6075", "#b4145f", "#14653d", "#cf4c79", "#22389b", "#6a1b6e", "#d4682a", "#2d7a74", "#7a1230", "#e0a32a", "#4a2a7e", "#a3123c"];

/** Where each saree you can choose sits on its shelf (the middle shelf, at the front of a stack). */
export const SLOTS: Record<string, { x: number; y: number; w: number; h: number }> = (() => {
  const out: Record<string, { x: number; y: number; w: number; h: number }> = {};
  for (const b of BAYS) {
    const list = SAREES.filter((s) => s.kind === b.kind);
    const span = b.x1 - b.x0 - 40;
    list.forEach((s, i) => {
      const w = 82;
      const x = b.x0 + 20 + (span / list.length) * (i + 0.5) - w / 2;
      out[s.id] = { x, y: SHELVES[1] - 46, w, h: 15 };
    });
  }
  return out;
})();

/** A folded saree, seen at its folded edge: its colour, its border, a line of zari. */
function Folded({ x, y, w, h, body, border, zari, mysore, k }: { x: number; y: number; w: number; h: number; body: string; border: string; zari?: boolean; mysore?: boolean; k: string }) {
  const bh = mysore ? h * 0.3 : h * 0.38;
  return (
    <g key={k}>
      <rect x={f1(x)} y={f1(y)} width={f1(w)} height={f1(h)} rx="2.4" fill={body} />
      <rect x={f1(x)} y={f1(y + h - bh)} width={f1(w)} height={f1(bh)} rx="1.6" fill={mysore ? "url(#ss-zari)" : border} />
      {!mysore && <rect x={f1(x)} y={f1(y + h - bh - 1.1)} width={f1(w)} height="1.3" fill="url(#ss-zari)" opacity={zari === false ? 0.5 : 1} />}
      <rect x={f1(x)} y={f1(y)} width={f1(w)} height={f1(h)} rx="2.4" fill="url(#ss-fold)" />
    </g>
  );
}

function stacks(b: Bay, seed: number) {
  const r = seeded(seed);
  const out: ReactNode[] = [];
  SHELVES.forEach((sy, si) => {
    const mid = si === 1;
    const n = mid ? 3 : 4;
    const span = mid ? b.x1 - b.x0 - 40 : b.x1 - b.x0 - 34;
    for (let k = 0; k < n; k++) {
      const cx = mid ? b.x0 + 20 + (span / n) * (k + 0.5) : b.x0 + 17 + (span / n) * (k + 0.5);
      const count = mid ? 2 : 4 + Math.floor(r() * 3);
      let y = sy - 5;
      for (let j = 0; j < count; j++) {
        const h = mid ? 12.4 : 11 + r() * 3;
        y -= h + 0.6;
        const w = 64 + r() * 10;
        const body = SILKS[Math.floor(r() * SILKS.length)];
        let border = SILKS[Math.floor(r() * SILKS.length)];
        if (border === body) border = "#c99636";
        out.push(<Folded key={`${si}-${k}-${j}`} k={`${si}-${k}-${j}`} x={cx - w / 2 + (r() - 0.5) * 3} y={y} w={w} h={h} body={body} border={border} mysore={b.kind === "mysore"} />);
      }
    }
  });
  return out;
}

/* ------------------------------------------------------------------ the shop, drawn (static) */

const ShopScene = memo(function ShopScene() {
  return (
    <svg className="ss-scene" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden>
      <defs>
        <linearGradient id="ss-wall" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2a130a" />
          <stop offset="0.32" stopColor="#6a3517" />
          <stop offset="0.62" stopColor="#7d421c" />
          <stop offset="1" stopColor="#3a1b0c" />
        </linearGradient>
        <radialGradient id="ss-glow" cx="50%" cy="30%" r="60%">
          <stop offset="0" stopColor="#ffd68a" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#ffb25a" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffb25a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ss-teak" x1="0" x2="1">
          <stop offset="0" stopColor="#3b1a09" />
          <stop offset="0.3" stopColor="#7a3f19" />
          <stop offset="0.55" stopColor="#5c2c10" />
          <stop offset="1" stopColor="#2e1406" />
        </linearGradient>
        <linearGradient id="ss-teak-v" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8a4a1e" />
          <stop offset="0.5" stopColor="#5e2d11" />
          <stop offset="1" stopColor="#2c1205" />
        </linearGradient>
        <linearGradient id="ss-inside" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2a1206" />
          <stop offset="1" stopColor="#140802" />
        </linearGradient>
        <linearGradient id="ss-brass" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff0b8" />
          <stop offset="0.35" stopColor="#e2b452" />
          <stop offset="0.7" stopColor="#9a6a1e" />
          <stop offset="1" stopColor="#f2cf7a" />
        </linearGradient>
        <linearGradient id="ss-zari" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fbe7a6" />
          <stop offset="0.5" stopColor="#c99636" />
          <stop offset="1" stopColor="#f0d07e" />
        </linearGradient>
        <linearGradient id="ss-fold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.22" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.38" />
        </linearGradient>
        <linearGradient id="ss-sheet" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#d9cdb6" />
          <stop offset="0.6" stopColor="#f3ecdd" />
          <stop offset="1" stopColor="#fbf7ee" />
        </linearGradient>
        <linearGradient id="ss-front" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#6e3816" />
          <stop offset="0.5" stopColor="#4c230c" />
          <stop offset="1" stopColor="#2a1105" />
        </linearGradient>
        <linearGradient id="ss-floor" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3a1d0e" />
          <stop offset="1" stopColor="#170a04" />
        </linearGradient>
        <radialGradient id="ss-lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset="0.25" stopColor="#ffd480" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff9a3a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ss-bay-light" cx="50%" cy="10%" r="90%">
          <stop offset="0" stopColor="#ffe2a2" stopOpacity="0.5" />
          <stop offset="0.6" stopColor="#ffb860" stopOpacity="0.12" />
          <stop offset="1" stopColor="#ffb860" stopOpacity="0" />
        </radialGradient>
        <pattern id="ss-jaali" width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#2a1206" />
          <path d="M9 1 L17 9 L9 17 L1 9 Z" fill="none" stroke="#c99636" strokeWidth="1.3" />
          <circle cx="9" cy="9" r="2" fill="#e8c46a" />
        </pattern>
      </defs>

      {/* The wall, warm in the lamps' light. */}
      <rect width={VIEW.w} height={VIEW.h} fill="url(#ss-wall)" />
      <rect width={VIEW.w} height="520" fill="url(#ss-glow)" />
      <rect x="0" y="0" width={VIEW.w} height="26" fill="#1c0c05" />
      <rect x="0" y="24" width={VIEW.w} height="4" fill="url(#ss-brass)" opacity="0.7" />

      {/* Two arched bays of shelves. */}
      {BAYS.map((b, bi) => {
        const cx = (b.x0 + b.x1) / 2;
        const w = b.x1 - b.x0;
        const arch = `M${b.x0} ${BAY_BOT} V${BAY_TOP + w * 0.32} C${b.x0} ${BAY_TOP + 8} ${cx - w * 0.22} ${BAY_TOP - 14} ${cx} ${BAY_TOP - 22} C${cx + w * 0.22} ${BAY_TOP - 14} ${b.x1} ${BAY_TOP + 8} ${b.x1} ${BAY_TOP + w * 0.32} V${BAY_BOT} Z`;
        const inner = `M${b.x0 + 14} ${BAY_BOT} V${BAY_TOP + w * 0.33} C${b.x0 + 14} ${BAY_TOP + 20} ${cx - w * 0.2} ${BAY_TOP - 2} ${cx} ${BAY_TOP - 8} C${cx + w * 0.2} ${BAY_TOP - 2} ${b.x1 - 14} ${BAY_TOP + 20} ${b.x1 - 14} ${BAY_TOP + w * 0.33} V${BAY_BOT} Z`;
        return (
          <g key={b.kind} className="ss-bay" data-bay={b.kind}>
            <path d={arch} fill="url(#ss-teak)" />
            <path d={inner} fill="url(#ss-inside)" />
            {/* the jaali in the arch, above the doors */}
            <clipPath id={`ss-arch-${bi}`}>
              <path d={inner} />
            </clipPath>
            <rect x={b.x0 + 14} y={BAY_TOP - 10} width={w - 28} height={DOOR_TOP - BAY_TOP + 2} fill="url(#ss-jaali)" clipPath={`url(#ss-arch-${bi})`} opacity="0.85" />
            <rect x={b.x0 + 10} y={DOOR_TOP - 6} width={w - 20} height="8" fill="url(#ss-brass)" />
            {/* the lit inside, with its shelves and stacks */}
            <g className="ss-bay-in">
              <rect x={b.x0 + 14} y={DOOR_TOP + 2} width={w - 28} height={BAY_BOT - DOOR_TOP} fill="url(#ss-bay-light)" />
              {SHELVES.map((sy) => (
                <g key={sy}>
                  <rect x={b.x0 + 14} y={sy - 4} width={w - 28} height="9" fill="url(#ss-teak-v)" />
                  <rect x={b.x0 + 14} y={sy + 5} width={w - 28} height="5" fill="#000" opacity="0.35" />
                </g>
              ))}
              {stacks(b, bi * 97 + 13)}
            </g>
            {/* its name, on a brass plaque */}
            <rect x={cx - 72} y={BAY_TOP + 34} width="144" height="24" rx="4" fill="url(#ss-brass)" />
            <text x={cx} y={BAY_TOP + 51} textAnchor="middle" className="ss-plaque">
              {b.label}
            </text>
          </g>
        );
      })}

      {/* The mannequin's alcove. */}
      <path d="M776 760 V250 C776 168 826 132 884 126 C942 132 992 168 992 250 V760 Z" fill="#2a1306" opacity="0.6" />
      <path d="M788 760 V256 C788 182 832 146 884 140 C936 146 980 182 980 256 V760 Z" fill="url(#ss-glow)" opacity="0.9" />

      {/* Lamps on chains. */}
      {[214, 578, 884].map((x, i) => (
        <g key={x} className="ss-lamp">
          <path d={`M${x} 26 V${i === 2 ? 70 : 52}`} stroke="#8a6a2a" strokeWidth="1.4" />
          <circle cx={x} cy={i === 2 ? 98 : 80} r={i === 2 ? 70 : 96} fill="url(#ss-lamp)" opacity="0.5" />
          <path d={`M${x - 18} ${i === 2 ? 84 : 66} C${x - 18} ${i === 2 ? 70 : 52} ${x + 18} ${i === 2 ? 70 : 52} ${x + 18} ${i === 2 ? 84 : 66} Z`} fill="url(#ss-brass)" />
          <ellipse cx={x} cy={i === 2 ? 86 : 68} rx="10" ry="4" fill="#fff4cf" />
        </g>
      ))}

    </svg>
  );
});

/** The floor and the counter — in front of the shelves' doors. */
const ShopFront = memo(function ShopFront() {
  const counterTop = top(COUNTER.x0, COUNTER.x1, 0, -COUNTER.d);
  const front = face(COUNTER.x0, COUNTER.x1, 0, -COUNTER.h);
  const [flx, fly] = P3(COUNTER.x0, -COUNTER.h, 0);
  const [frx] = P3(COUNTER.x1, -COUNTER.h, 0);
  const panels: string[] = [];
  const n = 7;
  const pw = (COUNTER.x1 - COUNTER.x0 - 0.16) / n;
  for (let i = 0; i < n; i++) {
    const x0 = COUNTER.x0 + 0.08 + i * pw + 0.035;
    panels.push(face(x0, x0 + pw - 0.07, -0.16, -COUNTER.h + 0.14));
  }
  return (
    <svg className="ss-front" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden>
      <rect x="0" y={f1(fly - 6)} width={VIEW.w} height={f1(VIEW.h - fly + 6)} fill="url(#ss-floor)" />
      {/* The floor, and the counter: teak, carved panels, a brass edge, a white sheet. */}
      <ellipse cx={f1((flx + frx) / 2)} cy={f1(fly + 6)} rx={f1((frx - flx) / 2 + 30)} ry="16" fill="#000" opacity="0.45" />
      <polygon points={front} fill="url(#ss-front)" />
      {panels.map((p, i) => (
        <g key={i}>
          <polygon points={p} fill="#3a1a08" stroke="#8a5424" strokeWidth="1.2" />
          <polygon points={p} fill="url(#ss-fold)" opacity="0.25" />
        </g>
      ))}
      <polygon points={face(COUNTER.x0, COUNTER.x1, -0.075, -0.1)} fill="url(#ss-brass)" opacity="0.85" />
      <polygon points={face(COUNTER.x0, COUNTER.x1, -COUNTER.h + 0.06, -COUNTER.h)} fill="#1a0a03" />
      <polygon points={counterTop} fill="#5a2b10" />
      <polygon points={top(COUNTER.x0 + 0.03, COUNTER.x1 - 0.03, -0.02, -COUNTER.d + 0.03, 0.004)} fill="url(#ss-sheet)" />
      <polygon points={face(COUNTER.x0 + 0.03, COUNTER.x1 - 0.03, 0.004, -0.07, 0.006)} fill="#efe7d6" />
      <polygon points={face(COUNTER.x0 + 0.03, COUNTER.x1 - 0.03, -0.055, -0.07, 0.006)} fill="#000" opacity="0.12" />
    </svg>
  );
});

/* ------------------------------------------------------------------ what changes with the saree */

/** The folded saree on the counter, in its own colours: its top, and the folded edges showing its layers. */
function Bundle({ s }: { s: Saree }) {
  const { x0, x1, z0, z1, h } = BUNDLE;
  const layers = 7;
  const bands: ReactNode[] = [];
  for (let i = 0; i < layers; i++) {
    const ya = h - (h / layers) * i;
    const yb = h - (h / layers) * (i + 1) + 0.002;
    const c = i % 2 ? s.body[0] : s.kind === "mysore" ? "#c99636" : s.border[0];
    bands.push(<polygon key={`f${i}`} points={face(x0, x1, ya, yb, z1)} fill={c} />);
    bands.push(<polygon key={`r${i}`} points={pts([P3(x1, ya, z1), P3(x1, ya, z0), P3(x1, yb, z0), P3(x1, yb, z1)])} fill={c} />);
    if (i % 2 === 0) bands.push(<polygon key={`z${i}`} points={face(x0, x1, yb + 0.003, yb + 0.001, z1)} fill="url(#ss-zari)" />);
  }
  return (
    <g className="ss-bundle">
      <polygon points={top(x0 - 0.02, x1 + 0.03, z0 - 0.03, z1 + 0.03, 0.001)} fill="#000" opacity="0.28" />
      {bands}
      <polygon points={face(x0, x1, h, 0, z1)} fill="url(#ss-fold)" opacity="0.5" />
      <polygon points={top(x0, x1, z0, z1, h)} fill={s.body[0]} />
      <polygon points={top(x0, x1, z1 - 0.05, z1, h + 0.0005)} fill={s.kind === "mysore" ? "url(#ss-zari)" : s.border[0]} />
      <polygon points={top(x0, x1, z0, z1, h + 0.001)} fill="url(#ss-sheen)" />
    </g>
  );
}

/** The mannequin in its alcove: faceless, ivory; dressed, it wears the chosen saree in a nivi drape (an illustration, not a fitting). */
const MQ = { cx: 884 } as const;
function Mannequin({ s, url, dressed }: { s: Saree | null; url: string | null; dressed: boolean }) {
  const skin = "url(#ss-mq)";
  const show = dressed && s;
  const k = 0.773;
  return (
    <g className="ss-mq" data-dressed={show ? "" : undefined}>
      <defs>
        <linearGradient id="ss-mq" x1="0" x2="1">
          <stop offset="0" stopColor="#b9a27f" />
          <stop offset="0.35" stopColor="#f4ead8" />
          <stop offset="0.6" stopColor="#e6d6bb" />
          <stop offset="1" stopColor="#9c8462" />
        </linearGradient>
        <linearGradient id="ss-round" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.5" />
          <stop offset="0.3" stopColor="#000" stopOpacity="0" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.75" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="ss-pleat" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0.12" />
          <stop offset="1" stopColor="#000" stopOpacity="0.58" />
        </linearGradient>
        {url && (
          <>
            <pattern id="ss-drape-body" patternUnits="userSpaceOnUse" width="989" height="445" x="416" y="327">
              <image href={url} width="989" height="445" preserveAspectRatio="none" />
            </pattern>
            <pattern id="ss-drape-band" patternUnits="userSpaceOnUse" width="1280" height="576" patternTransform="translate(940 412) rotate(-134) scale(0.36 -0.36)">
              <image href={url} width="1280" height="576" preserveAspectRatio="none" />
            </pattern>
            <pattern id="ss-drape-pallu" patternUnits="userSpaceOnUse" width="1280" height="576" patternTransform={`translate(${830 - 0.5 * 576 * 0.62} 660) rotate(-90) scale(${k * 1.2} 0.62)`}>
              <image href={url} width="1280" height="576" preserveAspectRatio="none" />
            </pattern>
          </>
        )}
      </defs>
      <ellipse cx={MQ.cx} cy="770" rx="88" ry="12" fill="#000" opacity="0.45" />
      {/* the pallu falling behind, at her left shoulder */}
      {show && <path className="ss-mq-pallu" d="M818 252 C806 330 798 460 794 652 L846 660 C846 520 846 380 846 270 Z" fill={url ? "url(#ss-drape-pallu)" : s.pallu[0]} />}
      {show && <path d="M818 252 C806 330 798 460 794 652 L846 660 C846 520 846 380 846 270 Z" fill="url(#ss-round)" opacity="0.7" />}
      {/* arms */}
      <path d="M829 256 C812 300 806 380 803 468 C803 478 815 480 817 470 C822 392 832 318 846 276 Z" fill={skin} />
      <path d="M939 256 C956 300 962 380 965 468 C965 478 953 480 951 470 C946 392 936 318 922 276 Z" fill={skin} />
      {/* head and neck */}
      <path d="M871 206 C874 220 873 232 867 244 L901 244 C895 232 894 220 897 206 Z" fill={skin} />
      <ellipse cx={MQ.cx} cy="178" rx="31" ry="39" fill={skin} />
      <ellipse cx={MQ.cx - 9} cy="166" rx="9" ry="16" fill="#fff" opacity="0.22" />
      {/* the blouse: the border's colour when dressed */}
      <path d="M826 252 C842 242 862 238 884 238 C906 238 926 242 942 252 L950 292 L934 296 C930 316 922 330 916 338 L852 338 C846 330 838 316 834 296 L818 292 Z" fill={show ? s.border[0] : "#efe4cf"} />
      {show && <path d="M818 292 L834 296 M950 292 L934 296" stroke="url(#ss-zari)" strokeWidth="4" />}
      <path d="M826 252 C842 242 862 238 884 238 C906 238 926 242 942 252 L950 292 L934 296 C930 316 922 330 916 338 L852 338 C846 330 838 316 834 296 L818 292 Z" fill="url(#ss-round)" opacity="0.6" />
      {/* the waist, and the skirt (a plain petticoat until the saree is draped) */}
      <path d="M852 338 L916 338 L920 364 L848 364 Z" fill={skin} />
      <path className="ss-mq-skirt" d="M848 362 C846 380 842 400 838 430 C828 540 818 660 810 772 L958 772 C950 660 940 540 930 430 C926 400 922 380 920 362 Z" fill={show ? (url ? "url(#ss-drape-body)" : s.body[0]) : "#ece2cd"} />
      {show && (
        <g className="ss-mq-pleats">
          {Array.from({ length: 7 }, (_, i) => {
            const t0 = i / 7;
            const t1 = (i + 1) / 7;
            const top0 = 858 + t0 * 30;
            const top1 = 858 + t1 * 30;
            const b0 = 820 + t0 * 92;
            const b1 = 820 + t1 * 92;
            const d = `M${f1(top0)} 366 L${f1(top1)} 366 L${f1(b1)} 772 L${f1(b0)} 772 Z`;
            return (
              <g key={i} transform={`translate(0 ${i % 2 ? 3 : -1})`}>
                <path d={d} fill={url ? "url(#ss-drape-body)" : s.body[0]} />
                <path d={d} fill="url(#ss-pleat)" />
                <path d={`M${f1(top0)} 366 L${f1(b0)} 772`} stroke="#000" strokeOpacity="0.3" strokeWidth="0.9" />
              </g>
            );
          })}
        </g>
      )}
      <path d="M848 362 C846 380 842 400 838 430 C828 540 818 660 810 772 L958 772 C950 660 940 540 930 430 C926 400 922 380 920 362 Z" fill="url(#ss-round)" opacity="0.75" />
      {/* the pallu across her, over the left shoulder */}
      {show && (
        <g className="ss-mq-band">
          <path d="M818 266 C832 248 846 240 860 238 C890 286 914 324 936 352 C944 372 946 392 942 408 C900 362 856 312 818 266 Z" fill={url ? "url(#ss-drape-band)" : s.pallu[0]} />
          <path d="M818 266 C832 248 846 240 860 238 C890 286 914 324 936 352 C944 372 946 392 942 408 C900 362 856 312 818 266 Z" fill="url(#ss-pleat)" opacity="0.8" />
        </g>
      )}
      <rect className="ss-mq-sheen" x="790" y="230" width="60" height="560" fill="url(#ss-streak)" />
    </g>
  );
}

/* ------------------------------------------------------------------ the experience */

const STEPS = [
  { id: "shelf", label: "Open a shelf" },
  { id: "unfold", label: "Unfold it" },
  { id: "weave", label: "Look closer" },
  { id: "compare", label: "Compare" },
  { id: "drape", label: "Drape" },
  { id: "pair", label: "Pair jhumkas" },
] as const;

type Region = "body" | "border" | "korvai" | "pallu";
const REGION_LABEL: Record<Region, string> = { body: "The body", border: "The border", korvai: "Where they join", pallu: "The pallu's zari" };
const regionUV = (s: Saree, r: Region): [number, number] =>
  r === "body" ? [0.67, 0.42] : r === "border" ? [0.67, 1 - s.bw / CLOTH.W / 2] : r === "korvai" ? [0.67, 1 - s.bw / CLOTH.W] : [(CLOTH.P - 0.09) / CLOTH.L, 0.5];
function regionNote(s: Saree, r: Region) {
  if (r === "body")
    return s.bodyMotif === "plain"
      ? "The body: a plain weave, each warp thread over one weft and under the next, fine and smooth."
      : "The body: a plain weave, each warp thread over one weft and under the next — and where a motif is, zari floats over the silk.";
  if (r === "border")
    return s.kind === "mysore"
      ? "The zari border: fine metal thread — gold over silver, wound round a silk core — floating over the warp, so the gold shows."
      : "The border, in its own colour, with its bands of zari — fine metal thread, gold over silver, wound round a silk core.";
  if (r === "korvai") return "Korvai: the border is woven in a different colour from the body, and at the join the two colours' threads turn round each other — interlocked, so the border's colour stays in the border.";
  return "Zari in the pallu: gilt thread floating over the silk in bands, so the gold shows.";
}

const SHOP_PHOTOS: ViewItem[] = (["blr-saree-shop", "blr-silks-shopfront", "blr-pavadai", "blr-ethnic-shop", "blr-fabric-shop"] as const).map((id) => ({ id, caption: rootsPhotos[id].caption, place: "Bangalore · Silk and gold" }));

/** Loupe placement, in the drawing's units. */
const LENS = { cx: 742, cy: 286, r: 196 } as const;
const LENS_SPAN = 0.0048;

type Sim = {
  p: number;
  v: number;
  pT: number;
  drag: boolean;
  lift: number;
  liftV: number;
  ripple: number;
  gather: number;
  gatherV: number;
  gatherT: number;
  gx: number;
  wave: number;
  wx: number;
  wt: number;
  time: number;
  lx: number;
  ly: number;
  lxT: number;
  lyT: number;
  lu: number;
  lv: number;
};

export function SareeShop() {
  const a = useAtlas();
  const enhanced = useEnhancedMotion();
  const hydrated = useHydrated();
  const low = useLowPower();
  const chosen = chosenSaree(a.opened);
  const unfolded = !!a.opened.silk && !!chosen;
  const draped = !!a.opened["saree-draped"] && !!chosen;
  const looked = a.explored.includes("saree-weave");
  const [at, setAt] = useState(() => (unfolded ? 1 : 0));
  const [region, setRegion] = useState<Region>("body");
  const [cmpId, setCmpId] = useState<string | null>(null);
  const [compared, setCompared] = useState(false);
  const [paired, setPaired] = useState(false);
  const [lamp, setLamp] = useState(30);
  const [glFailed, setGlFailed] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [cmpUrl, setCmpUrl] = useState<string | null>(null);
  const [openPct, setOpenPct] = useState(unfolded ? 100 : 0);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const marker = useRef<SVGGElement>(null);
  const leader = useRef<SVGLineElement>(null);
  const gl = useRef<SareeGL | null>(null);
  const raf = useRef(0);
  const last = useRef(0);
  const visible = useRef(true);
  const sim = useRef<Sim>({ p: unfolded ? 1 : 0, v: 0, pT: unfolded ? 1 : 0, drag: false, lift: 0, liftV: 0, ripple: 0, gather: 0, gatherV: 0, gatherT: 0, gx: 0, wave: 0, wx: 0, wt: 0, time: 0, lx: 0.3, ly: 0.24, lxT: 0.3, lyT: 0.24, lu: 0.67, lv: 0.42 });
  const shelfOpen = (k: SilkKind) => !!a.opened[`shelf-${k}`];
  const s = chosen;
  const cmp = sareeById(cmpId) ?? (s ? (SAREES.find((x) => x.kind !== s.kind) ?? null) : null);
  const weave = at === 2 && !!s;

  // Completed steps, in order: a saree chosen, unfolded, looked at closely, compared, draped, paired.
  const completed = [!!s, unfolded, looked, compared, draped, paired];
  const done = completed.findIndex((c) => !c) < 0 ? STEPS.length : completed.findIndex((c) => !c);

  /* --------------------------------------------------------------- drawing a frame */
  const pose = useCallback((): Pose => {
    const S = sim.current;
    return { ...POSE0, p: S.p, lift: S.lift, ripple: S.ripple, time: S.time, gather: S.gather, gx: S.gx, wave: S.wave, wx: S.wx, wt: S.wt, weight: s?.weight ?? 1 };
  }, [s]);
  const lensBox = useCallback(() => {
    const el = stage.current;
    if (!el) return null;
    const w = el.clientWidth;
    const k = w / VIEW.w;
    return { cx: LENS.cx * k, cy: LENS.cy * k, r: LENS.r * k };
  }, []);
  const paint = useCallback(() => {
    const S = sim.current;
    const q = pose();
    stage.current?.style.setProperty("--lx", S.lx.toFixed(3));
    const L: V3 = [-2.4 + 4.8 * S.lx, 1.2 + 0.9 * (1 - S.ly), -1.0 + 2.6 * S.ly];
    let loupe: Loupe | null = null;
    if (weave) {
      const b = lensBox();
      if (b) loupe = { ...b, u: S.lu, v: S.lv, span: LENS_SPAN, lx: (S.lx - 0.5) * 2.2, ly: (S.ly - 0.4) * 2.2 };
      // the marker on the cloth, and the line to the lens
      const [mx, my] = clothAt(S.lu, S.lv, q);
      marker.current?.setAttribute("transform", `translate(${f1(mx)} ${f1(my)})`);
      if (leader.current) {
        const dx = mx - LENS.cx;
        const dy = my - LENS.cy;
        const l = Math.hypot(dx, dy) || 1;
        leader.current.setAttribute("x1", `${f1(mx - (dx / l) * 9)}`);
        leader.current.setAttribute("y1", `${f1(my - (dy / l) * 9)}`);
        leader.current.setAttribute("x2", `${f1(LENS.cx + (dx / l) * LENS.r)}`);
        leader.current.setAttribute("y2", `${f1(LENS.cy + (dy / l) * LENS.r)}`);
      }
    }
    const r = gl.current;
    if (r?.ok) r.draw(q, L, loupe, at === 4 ? 0.6 : at === 3 || at === 5 ? 0.25 : 0);
    else if (glFailed && canvas.current && s) drawFlat(canvas.current, s, q);
  }, [pose, weave, lensBox, at, glFailed, s]);
  const paintRef = useLatest(paint);

  const sar = useLatest(s);
  const tick = useCallback(
    function animate(now: number) {
      const S = sim.current;
      const dt = Math.min(1 / 30, Math.max(0, (now - (last.current || now)) / 1000)) || 1 / 60;
      last.current = now;
      const wt = sar.current?.weight ?? 1;
      const w0 = S.drag ? 13 : 2.9 + 1.1 * (1 - wt);
      S.v += (w0 * w0 * (S.pT - S.p) - 2 * w0 * S.v) * dt;
      S.p += S.v * dt;
      if (S.p < 0) {
        S.p = 0;
        S.v = Math.max(0, S.v);
      }
      if (S.p > 1) {
        S.p = 1;
        S.v = Math.min(0, S.v);
      }
      const speed = Math.abs(S.v) * CLOTH.L;
      const liftT = Math.min(0.085, speed * (0.042 + 0.04 * (1 - wt)));
      const wl = 6.4 - 1.6 * (1 - wt);
      const zl = 0.3 - 0.1 * (1 - wt);
      S.liftV += (wl * wl * (liftT - S.lift) - 2 * zl * wl * S.liftV) * dt;
      S.lift += S.liftV * dt;
      S.ripple += (Math.min(1, speed * 0.55) - S.ripple) * Math.min(1, dt * 3);
      const wg = 8.5 - 2.5 * (1 - wt);
      S.gatherV += (wg * wg * (S.gatherT - S.gather) - 2 * 0.26 * wg * S.gatherV) * dt;
      S.gather += S.gatherV * dt;
      if (S.wave > 0) {
        S.wt += dt;
        if (S.wt > 3.2) S.wave = 0;
      }
      S.lx += (S.lxT - S.lx) * Math.min(1, dt * 7);
      S.ly += (S.lyT - S.ly) * Math.min(1, dt * 7);
      S.time += dt;
      paintRef.current();
      const busy =
        S.drag ||
        Math.abs(S.pT - S.p) > 0.0004 ||
        Math.abs(S.v) > 0.0004 ||
        Math.abs(S.lift) > 0.0002 ||
        Math.abs(S.liftV) > 0.001 ||
        S.ripple > 0.002 ||
        Math.abs(S.gatherT - S.gather) > 0.001 ||
        Math.abs(S.gatherV) > 0.002 ||
        S.wave > 0 ||
        Math.abs(S.lxT - S.lx) > 0.001 ||
        Math.abs(S.lyT - S.ly) > 0.001;
      if (busy && visible.current) raf.current = requestAnimationFrame(animate);
      else {
        raf.current = 0;
        last.current = 0;
        if (!busy) S.ripple = 0;
      }
    },
    [paintRef, sar],
  );
  /** Set things moving (or, with reduced motion, straight to where they're going, and draw once). */
  const run = useCallback(() => {
    const S = sim.current;
    if (!enhanced) {
      S.p = S.pT;
      S.v = 0;
      S.lift = S.liftV = S.ripple = 0;
      S.gather = S.gatherT = 0;
      S.gatherV = 0;
      S.wave = 0;
      S.lx = S.lxT;
      S.ly = S.lyT;
      paintRef.current();
      return;
    }
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  }, [enhanced, paintRef, tick]);

  /* --------------------------------------------------------------- the renderer's life */
  useEffect(() => {
    if (!hydrated || !canvas.current) return;
    const r = new SareeGL(canvas.current, low);
    if (!r.ok) setGlFailed(true);
    gl.current = r;
    const el = stage.current!;
    const measure = () => {
      r.resize(el.clientWidth, el.clientHeight, Math.min(2, window.devicePixelRatio || 1));
      if (!r.ok && canvas.current) {
        canvas.current.width = Math.round(el.clientWidth * Math.min(2, window.devicePixelRatio || 1));
        canvas.current.height = Math.round(el.clientHeight * Math.min(2, window.devicePixelRatio || 1));
      }
      paintRef.current();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = !!e?.isIntersecting;
        if (visible.current) paintRef.current();
      },
      { rootMargin: "120px" },
    );
    io.observe(el);
    const lost = (e: Event) => e.preventDefault();
    canvas.current.addEventListener("webglcontextlost", lost);
    const cv = canvas.current;
    return () => {
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("webglcontextlost", lost);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      r.dispose();
      gl.current = null;
    };
  }, [hydrated, low, paintRef]);

  // The chosen saree's textures, and its picture for the drape.
  useEffect(() => {
    if (!hydrated || !s) return;
    gl.current?.setSaree(s);
    paintRef.current();
    let live = true;
    sareeImage(s).then((u) => live && setUrl(u));
    return () => {
      live = false;
    };
  }, [hydrated, paintRef, s]);
  useEffect(() => {
    if (!hydrated || !cmp) return;
    let live = true;
    sareeImage(cmp).then((u) => live && setCmpUrl(u));
    return () => {
      live = false;
    };
  }, [hydrated, cmp]);
  // Redraw when the step changes (the lens comes and goes, the shop dims for the drape).
  useEffect(() => {
    paintRef.current();
  }, [at, paintRef, region, s, url]);

  /* --------------------------------------------------------------- what you can do */
  const resetCloth = () => {
    const S = sim.current;
    Object.assign(S, { p: 0, v: 0, pT: 0, drag: false, lift: 0, liftV: 0, ripple: 0, gather: 0, gatherV: 0, gatherT: 0, wave: 0 });
    setOpenPct(0);
  };
  const toggleShelf = (k: SilkKind) => {
    const v = !shelfOpen(k);
    a.open(`shelf-${k}`, v);
    if (a.audio) chime("door");
  };
  const choose = (id: string) => {
    if (s?.id === id) {
      setAt(1);
      return;
    }
    chooseSaree(a, id);
    a.open("silk", false);
    a.open("saree-draped", false);
    resetCloth();
    setAt(1);
    setCompared(false);
    setPaired(false);
    setCmpId(null);
    if (a.audio) chime("rustle");
  };
  const unfold = () => {
    let cur = s;
    if (!cur) {
      cur = SAREES[0];
      chooseSaree(a, cur.id);
      a.open(`shelf-${cur.kind}`, true);
      resetCloth();
    }
    a.open("silk", true);
    a.explore("silk");
    sim.current.pT = 1;
    setOpenPct(100);
    if (at < 1) setAt(1);
    if (a.audio) chime("rustle");
    run();
  };
  const fold = () => {
    a.open("silk", false);
    sim.current.pT = 0;
    setOpenPct(0);
    run();
  };
  const setLens = (r: Region) => {
    if (!s) return;
    setRegion(r);
    const [u, v] = regionUV(s, r);
    sim.current.lu = u;
    sim.current.lv = v;
    paintRef.current();
  };
  const go = (i: number) => {
    setAt(i);
    if (i === 2 && s) {
      a.explore("saree-weave");
      const [u, v] = regionUV(s, region);
      sim.current.lu = u;
      sim.current.lv = v;
    }
    if (i === 3) setCompared(true);
    if (i === 5) setPaired(true);
    if (i >= 2 && !unfolded) unfold();
  };
  const drape = () => {
    const v = !draped;
    a.open("saree-draped", v);
    if (v) a.explore("saree-drape");
    if (a.audio) chime("rustle");
  };
  const pairWith = (id: string) => {
    showJhumka(id);
    document.getElementById("jhumkas")?.scrollIntoView({ behavior: enhanced ? "smooth" : "auto", block: "start" });
  };

  /* --------------------------------------------------------------- the hand on the counter */
  const hand = useRef<{ x: number; y: number; mode: "unfold" | "gather"; moved: number } | null>(null);
  const at2 = (e: { clientX: number; clientY: number }) => {
    const r = stage.current!.getBoundingClientRect();
    const k = VIEW.w / (r.width || 1);
    return { sx: (e.clientX - r.left) * k, sy: (e.clientY - r.top) * k, fx: (e.clientX - r.left) / (r.width || 1), fy: (e.clientY - r.top) / (r.height || 1) };
  };
  const hover = (e: RPointerEvent<HTMLDivElement>) => {
    if (hand.current || lensHand.current) return;
    const p = at2(e);
    sim.current.lxT = p.fx;
    sim.current.lyT = p.fy;
    run();
  };
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { sx, sy, fx, fy } = at2(e);
    const S = sim.current;
    S.lxT = fx;
    S.lyT = fy;
    if (!s) return;
    const wx = pick(sx, sy, "top")[0];
    const lead = BUNDLE.x1 + S.p * CLOTH.L;
    const mode = S.p < 0.97 || Math.abs(wx - lead) < 0.16 ? "unfold" : "gather";
    hand.current = { x: e.clientX, y: e.clientY, mode, moved: 0 };
    if (mode === "unfold") S.drag = true;
    else S.gx = wx;
    run();
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = hand.current;
    if (!d) return;
    const { sx, sy, fx, fy } = at2(e);
    const S = sim.current;
    S.lxT = fx;
    S.lyT = fy;
    d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.x, e.clientY - d.y));
    const wx = pick(sx, sy, "top")[0];
    if (d.mode === "unfold") S.pT = Math.max(0, Math.min(1, (wx - BUNDLE.x1) / CLOTH.L));
    else {
      S.gatherT = d.moved > 4 ? Math.min(1, 0.35 + d.moved / 90) : 0;
      S.gx = wx;
    }
    run();
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const d = hand.current;
    hand.current = null;
    const S = sim.current;
    if (!d || !s) return;
    const tap = d.moved < 6;
    if (d.mode === "unfold") {
      S.drag = false;
      if (tap && S.p < 0.05) {
        unfold();
        return;
      }
      if (S.p > 0.55) {
        S.pT = 1;
        if (!unfolded) {
          a.open("silk", true);
          a.explore("silk");
          if (a.audio) chime("rustle");
        }
        setOpenPct(100);
        if (at < 1) setAt(1);
      } else {
        if (unfolded) a.open("silk", false);
        setOpenPct(Math.round(S.pT * 100));
      }
    } else {
      S.gatherT = 0;
      if (tap && enhanced) {
        const { sx, sy } = at2(e);
        S.wave = 1;
        S.wx = pick(sx, sy, "top")[0];
        S.wt = 0;
      }
    }
    run();
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const S = sim.current;
    const set = (v: number) => {
      if (!s) {
        unfold();
        return;
      }
      S.pT = Math.max(0, Math.min(1, Math.round(v * 10) / 10));
      setOpenPct(Math.round(S.pT * 100));
      if (S.pT >= 0.55 && !unfolded) {
        a.open("silk", true);
        a.explore("silk");
      } else if (S.pT < 0.55 && unfolded) a.open("silk", false);
      run();
    };
    if (e.key === "ArrowRight" || e.key === "ArrowUp") set(S.pT + 0.1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") set(S.pT - 0.1);
    else if (e.key === "Home") set(0);
    else if (e.key === "End") set(1);
    else if (e.key === "Enter" || e.key === " ") {
      if (unfolded) fold();
      else unfold();
    } else return;
    e.preventDefault();
  };

  /* --------------------------------------------------------------- the lens */
  const lensHand = useRef<{ x: number; y: number } | null>(null);
  const panLens = (dx: number, dy: number) => {
    const S = sim.current;
    S.lu = Math.max(0.01, Math.min(0.99, S.lu + dx / CLOTH.L));
    S.lv = Math.max(0.01, Math.min(0.99, S.lv + dy / CLOTH.W));
    paintRef.current();
  };
  const onLensDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    lensHand.current = { x: e.clientX, y: e.clientY };
  };
  const onLensMove = (e: RPointerEvent<HTMLDivElement>) => {
    const p = at2(e);
    sim.current.lxT = p.fx;
    sim.current.lyT = p.fy;
    const d = lensHand.current;
    const b = lensBox();
    if (d && b) {
      panLens(-((e.clientX - d.x) / (2 * b.r)) * LENS_SPAN, -((e.clientY - d.y) / (2 * b.r)) * LENS_SPAN);
      lensHand.current = { x: e.clientX, y: e.clientY };
    }
    run();
  };
  const onLensUp = () => {
    lensHand.current = null;
  };
  const onLensKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = LENS_SPAN / 4;
    if (e.key === "ArrowLeft") panLens(-k, 0);
    else if (e.key === "ArrowRight") panLens(k, 0);
    else if (e.key === "ArrowUp") panLens(0, -k);
    else if (e.key === "ArrowDown") panLens(0, k);
    else return;
    e.preventDefault();
  };

  /* --------------------------------------------------------------- the stage */
  const stageNode = (
    <div
      ref={stage}
      className="ss-stage"
      data-step={STEPS[at].id}
      data-unfolded={unfolded || undefined}
      data-draped={draped || undefined}
      data-chosen={s ? s.id : undefined}
      data-shelves={BAYS.filter((b) => shelfOpen(b.kind)).map((b) => b.kind).join(" ") || undefined}
      onPointerMove={hover}
    >
      <ShopScene />
      {BAYS.map((b) => {
        const open = shelfOpen(b.kind);
        return (
          <button
            key={b.kind}
            type="button"
            className="ss-doors"
            data-open={open || undefined}
            style={box(b.x0 + 14, DOOR_TOP + 2, b.x1 - 14, BAY_BOT)}
            aria-pressed={open}
            aria-label={open ? `Close the ${b.label} shelf` : `Open the ${b.label} shelf`}
            tabIndex={open ? -1 : 0}
            onClick={() => toggleShelf(b.kind)}
          >
            <span className="ss-door" data-side="l">
              <span className="ss-door-face" />
              <span className="ss-door-back" />
            </span>
            <span className="ss-door" data-side="r">
              <span className="ss-door-face" />
              <span className="ss-door-back" />
            </span>
          </button>
        );
      })}
      <ShopFront />
      {SAREES.map((x) => {
        const sl = SLOTS[x.id];
        const open = shelfOpen(x.kind);
        return (
          <button
            key={x.id}
            type="button"
            className="ss-slot"
            data-shown={open || undefined}
            data-taken={s?.id === x.id || undefined}
            style={box(sl.x - 4, sl.y - 6, sl.x + sl.w + 4, sl.y + sl.h + 10)}
            aria-pressed={s?.id === x.id}
            aria-label={`${SILK_KINDS[x.kind].name}: ${x.name}`}
            tabIndex={open ? 0 : -1}
            aria-hidden={!open || undefined}
            onClick={() => choose(x.id)}
          >
            <svg viewBox={`${f1(sl.x - 4)} ${f1(sl.y - 6)} ${sl.w + 8} ${sl.h + 16}`} aria-hidden>
              <Folded k={x.id} x={sl.x} y={sl.y} w={sl.w} h={sl.h} body={x.body[0]} border={x.border[0]} mysore={x.kind === "mysore"} />
            </svg>
          </button>
        );
      })}
      <svg className="ss-props" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden>
        <defs>
          <linearGradient id="ss-sheen" x1="0" x2="1" y1="0" y2="0.4">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.2" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.05" />
            <stop offset="1" stopColor="#000" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="ss-streak" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {s && <Bundle key={s.id} s={s} />}
        <Mannequin s={s} url={url} dressed={draped} />
      </svg>
      <canvas ref={canvas} className="ss-cloth" aria-hidden />
      <svg className="ss-over" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden>
        {weave && (
          <g className="ss-lens">
            <line ref={leader} className="ss-lens-line" />
            <g ref={marker}>
              <circle r="9" className="ss-lens-mark" />
            </g>
            <circle cx={LENS.cx} cy={LENS.cy} r={LENS.r + 7} className="ss-lens-rim" />
            <circle cx={LENS.cx} cy={LENS.cy} r={LENS.r} className="ss-lens-glass" />
          </g>
        )}
      </svg>
      <div className="ss-dim" aria-hidden />
      <div
        className="ss-counter"
        style={box(COUNTER_BOX.x0, COUNTER_BOX.y0, COUNTER_BOX.x1, COUNTER_BOX.y1)}
        role="slider"
        tabIndex={0}
        aria-label="The saree on the counter: how far it is unfolded"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={openPct}
        aria-valuetext={s ? `${s.name}: ${openPct === 0 ? "folded" : openPct === 100 ? "unfolded" : `${openPct}% unfolded`}` : "Nothing on the counter yet"}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      />
      {weave && (
        <div
          className="ss-lens-hit"
          style={box(LENS.cx - LENS.r, LENS.cy - LENS.r, LENS.cx + LENS.r, LENS.cy + LENS.r)}
          role="group"
          tabIndex={0}
          aria-label={`The lens, on ${REGION_LABEL[region].toLowerCase()}: drag, or use the arrow keys, to move across the cloth`}
          onPointerDown={onLensDown}
          onPointerMove={onLensMove}
          onPointerUp={onLensUp}
          onPointerCancel={onLensUp}
          onKeyDown={onLensKey}
        />
      )}
      {at === 3 && s && cmp && (
        <div className="ss-compare" aria-hidden>
          <Swatch s={s} url={url} />
          <Swatch s={cmp} url={cmpUrl} />
        </div>
      )}
      {at === 5 && s && (
        <div className="ss-tray" aria-hidden>
          {s.jhumkas.map((j) => (
            <span key={j.id} className="ss-tray-pair">
              <JhumkaThumb id={j.id} size={96} className="ss-tray-art" />
              <span className="ss-tray-name">{jhumka(j.id).name}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );

  /* --------------------------------------------------------------- the panel */
  const kindName = s ? SILK_KINDS[s.kind].name : "";
  const status = !s
    ? "Open a shelf and choose a saree to take to the counter."
    : at <= 1
      ? !unfolded
        ? `${s.name} — on the counter, folded. Unfold it, or drag it across.`
        : "Move your pointer and the lamp moves with it — watch the sheen travel across the silk. Touch the silk to send a ripple along it; hold and move to gather it into pleats."
      : at === 2
        ? regionNote(s, region)
        : at === 3 && cmp
          ? `${s.name} (${kindName}), beside ${cmp.name.toLowerCase()} (${SILK_KINDS[cmp.kind].name}).`
          : at === 4
            ? draped
              ? "Draped on the mannequin — an illustration of how the pleats, border and pallu fall, not a fitting."
              : "Drape it on the mannequin to see how the border and pallu fall."
            : `Three pairs that go with ${s.name.toLowerCase()} — illustrative combinations, not rules.`;
  const next = at < STEPS.length - 1 && done >= at + 1 ? STEPS[at + 1] : null;

  return (
    <PhotoSet items={SHOP_PHOTOS} tone="night">
      <Xp
        id="saree-shop"
        kicker="Silk and gold · The saree shop"
        title="A saree shop I remember"
        lead={
          <>
            Shubhamay Silks, in Malleshwaram. What&rsquo;s drawn here is an artistic interpretation of a shop like it — not the shop itself; my photograph of its lit windows is below.
          </>
        }
        prov="illustration"
        provText="Illustration · an artistic interpretation"
        tone="silk"
        className="ss"
        stage={stageNode}
        links={[
          { href: "#jhumkas", label: "The jewellery box" },
          { href: "#home-pooja", label: "The pooja room, at dusk" },
        ]}
      >
        <XpSteps steps={STEPS} at={at} done={done} onPick={go} label="Choosing a saree, step by step" />
        <div className="ss-step" key={STEPS[at].id}>
          {at === 0 && (
            <>
              <div className="xp-btns">
                {BAYS.map((b) => (
                  <XpButton key={b.kind} pressed={shelfOpen(b.kind)} onClick={() => toggleShelf(b.kind)}>
                    {shelfOpen(b.kind) ? `Close the ${b.label} shelf` : `Open the ${b.label} shelf`}
                  </XpButton>
                ))}
              </div>
              {BAYS.some((b) => shelfOpen(b.kind)) && (
                <ul className="ss-list" aria-label="Sarees on the open shelves">
                  {SAREES.filter((x) => shelfOpen(x.kind)).map((x) => (
                    <li key={x.id}>
                      <button type="button" className="ss-pick" aria-pressed={s?.id === x.id} onClick={() => choose(x.id)}>
                        <span className="ss-chip" style={{ "--a": x.body[0], "--b": x.kind === "mysore" ? "#c99636" : x.border[0] } as CSSProperties} aria-hidden />
                        <span className="ss-pick-text">
                          <span className="ss-pick-kind">{SILK_KINDS[x.kind].name}</span>
                          {x.name}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
          {at === 1 && (
            <>
              {s && (
                <div className="ss-about">
                  <p className="ss-about-kind">{kindName}</p>
                  <p className="ss-about-name">{s.name}</p>
                  <p className="xp-note">{s.text}</p>
                </div>
              )}
              <div className="xp-btns">
                {unfolded ? (
                  <XpButton onClick={fold}>Fold it again</XpButton>
                ) : (
                  <XpButton primary onClick={unfold}>
                    Unfold the silk
                  </XpButton>
                )}
                {!s && (
                  <XpButton onClick={() => setAt(0)}>
                    Choose from a shelf
                  </XpButton>
                )}
              </div>
              <label className="ss-range">
                <span>Move the lamp</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={lamp}
                  onChange={(e) => {
                    const v = +e.target.value;
                    setLamp(v);
                    sim.current.lxT = v / 100;
                    run();
                  }}
                />
              </label>
            </>
          )}
          {at === 2 && s && (
            <div className="xp-btns" role="group" aria-label="Where to look">
              {(["body", "border", ...(s.korvai ? (["korvai"] as const) : []), "pallu"] as Region[]).map((r) => (
                <XpButton key={r} pressed={region === r} onClick={() => setLens(r)}>
                  {REGION_LABEL[r]}
                </XpButton>
              ))}
            </div>
          )}
          {at === 2 && <p className="xp-note">About five millimetres of the cloth under the lens — the weave drawn magnified. Drag inside the lens, or use the arrow keys, to move across it.</p>}
          {at === 3 && s && cmp && (
            <>
              <label className="ss-select">
                <span>Compare with</span>
                <select value={cmp.id} onChange={(e) => setCmpId(e.target.value)}>
                  {SAREES.filter((x) => x.id !== s.id).map((x) => (
                    <option key={x.id} value={x.id}>
                      {SILK_KINDS[x.kind].name} — {x.name}
                    </option>
                  ))}
                </select>
              </label>
              <Compare a={s} b={cmp} />
              <p className="xp-note">General points, true of many sarees of each kind — not a rule for every one.</p>
            </>
          )}
          {at === 4 && (
            <>
              <div className="xp-btns">
                <XpButton primary={!draped} pressed={draped} onClick={drape}>
                  {draped ? "Take it off the mannequin" : "Drape it on the mannequin"}
                </XpButton>
              </div>
              <p className="xp-note">An illustration of a nivi drape on a shop mannequin — pleats in front, the pallu over the left shoulder. It is not a fitting, and no photograph of me is used.</p>
            </>
          )}
          {at === 5 && s && (
            <ul className="ss-pairs" aria-label={`Jhumkas to go with ${s.name.toLowerCase()}`}>
              {s.jhumkas.map((j) => (
                <li key={j.id} className="ss-pair">
                  <JhumkaThumb id={j.id} size={54} className="ss-pair-art" />
                  <span className="ss-pair-text">
                    <span className="ss-pair-name">{jhumka(j.id).name}</span>
                    <span className="ss-pair-why">{j.why}</span>
                  </span>
                  <XpButton onClick={() => pairWith(j.id)} aria-label={`See the ${jhumka(j.id).name.toLowerCase()} in the jewellery box`}>
                    See them in the box
                  </XpButton>
                </li>
              ))}
            </ul>
          )}
          {next && (
            <div className="xp-btns">
              <XpButton onClick={() => go(at + 1)}>Next: {next.label.toLowerCase()} →</XpButton>
            </div>
          )}
        </div>
        <XpStatus>{status}</XpStatus>
        <div className="ss-photos">
          <span className="ss-photo ss-photo-main">
            <PhotoButton id="blr-saree-shop" caption={rootsPhotos["blr-saree-shop"].caption} sizes="(max-width: 1023px) 40vw, 260px" position="50% 64%" />
          </span>
          {SHOP_PHOTOS.slice(1).map((ph) => (
            <span key={ph.id} className="ss-photo">
              <PhotoButton id={ph.id} caption={ph.caption} sizes="(max-width: 1023px) 22vw, 140px" />
            </span>
          ))}
          <p className="ss-photos-cap">The shop I remember, lit for the evening — my photograph — and more from the shops of Bangalore.</p>
        </div>
      </Xp>
    </PhotoSet>
  );
}

/* ------------------------------------------------------------------ small parts */

/** A box on the stage, in the drawing's units, as percentages (so it scales with the stage). */
const box = (x0: number, y0: number, x1: number, y1: number): CSSProperties => ({
  left: `${f1((x0 / VIEW.w) * 100)}%`,
  top: `${f1((y0 / VIEW.h) * 100)}%`,
  width: `${f1(((x1 - x0) / VIEW.w) * 100)}%`,
  height: `${f1(((y1 - y0) / VIEW.h) * 100)}%`,
});
/** The counter, where a hand can work the cloth: its top (and a little above it, where the cloth floats) and its front. */
const COUNTER_BOX = (() => {
  const c = [P3(COUNTER.x0, 0, -COUNTER.d), P3(COUNTER.x1, 0, -COUNTER.d), P3(COUNTER.x0, 0, 0), P3(COUNTER.x1, 0, 0), P3(COUNTER.x0, -COUNTER.h, 0), P3(COUNTER.x1, -COUNTER.h, 0)];
  const xs = c.map((p) => p[0]);
  const ys = c.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys) - 28, y1: Math.max(...ys) };
})();

const DESIGN: Record<string, { body: string; border: string; pallu: string }> = {
  butta: { body: "Small zari buttas", border: "", pallu: "" },
  checks: { body: "Checks (kattam)", border: "", pallu: "" },
  annam: { body: "Annams (swans) in zari", border: "", pallu: "" },
  plain: { body: "Plain", border: "", pallu: "" },
  temple: { body: "", border: "A temple border, in a contrasting colour", pallu: "" },
  stripes: { body: "", border: "Bands of zari, in a contrasting colour", pallu: "" },
  peacock: { body: "", border: "A row of zari peacocks, in a contrasting colour", pallu: "Peacocks and annams in zari" },
  zari: { body: "", border: "Gold zari", pallu: "Bands of gold zari" },
  mango: { body: "", border: "", pallu: "Mangoes (paisleys) in zari" },
};
const design = (s: Saree) => ({
  body: DESIGN[s.bodyMotif].body,
  border: DESIGN[s.borderStyle].border,
  pallu: s.palluStyle === "stripes" ? "Bands of zari" : DESIGN[s.palluStyle].pallu,
});

/** Two sarees side by side: the two kinds in general, or — when both are one kind — their designs. */
function Compare({ a, b }: { a: Saree; b: Saree }) {
  const same = a.kind === b.kind;
  const A = SILK_KINDS[a.kind];
  const B = SILK_KINDS[b.kind];
  const da = design(a);
  const db = design(b);
  const rows = same
    ? [
        { k: "Kind", va: A.name, vb: B.name },
        { k: "The body", va: da.body, vb: db.body },
        { k: "The border", va: da.border, vb: db.border },
        { k: "The pallu", va: da.pallu, vb: db.pallu },
      ]
    : A.rows.map((r, i) => ({ k: r.k, va: r.v, vb: B.rows[i]?.v ?? "" }));
  return (
    <table className="ss-table">
      <thead>
        <tr>
          <td />
          <th scope="col">{same ? a.name : A.name}</th>
          <th scope="col">{same ? b.name : B.name}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.k}>
            <th scope="row">{r.k}</th>
            <td>{r.va}</td>
            <td>{r.vb}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A saree held up beside another: its pallu, border and some of its body, the light moving over it. */
function Swatch({ s, url }: { s: Saree; url: string | null }) {
  const id = `ss-sw-${s.id}`;
  return (
    <figure className="ss-swatch" data-kind={s.kind}>
      <svg className="ss-swatch-art" viewBox="0 0 300 330" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id={`${id}-f`} x1="0" x2="62" y1="0" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="reflect">
            <stop offset="0" stopColor="#000" stopOpacity="0.34" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.07" />
            <stop offset="0.8" stopColor="#000" stopOpacity="0.04" />
            <stop offset="1" stopColor="#000" stopOpacity="0.26" />
          </linearGradient>
          <linearGradient id={`${id}-s`} x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff5dc" stopOpacity="0.3" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="300" height="330" fill={s.body[0]} />
        {url && <image href={url} width="1280" height="576" preserveAspectRatio="none" transform="translate(0 330) rotate(-90) scale(0.5208)" />}
        <rect width="300" height="330" fill={`url(#${id}-f)`} />
        <rect className="ss-swatch-sheen" x="0" y="0" width="120" height="330" fill={`url(#${id}-s)`} />
      </svg>
      <figcaption>
        <span className="ss-swatch-kind">{SILK_KINDS[s.kind].name}</span>
        <span className="ss-swatch-name">{s.name}</span>
      </figcaption>
    </figure>
  );
}

/** Without WebGL: the saree drawn flat on the counter (unlit), as far as it is unfolded. */
const flat = new Map<string, HTMLCanvasElement>();
function drawFlat(cv: HTMLCanvasElement, s: Saree, q: Pose) {
  const g = cv.getContext("2d");
  if (!g) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  if (q.p < 0.02) return;
  let img = flat.get(s.id);
  if (!img) {
    img = paintSaree(s, "warp", 1024, 512);
    flat.set(s.id, img);
  }
  const k = cv.width / VIEW.w;
  const Lo = q.p * CLOTH.L;
  const xe = BUNDLE.x1;
  const quad = (v0: number, v1: number, o: [number, number], xa: [number, number], ya: [number, number]) => {
    const sw = q.p * img!.width;
    const sy0 = v0 * img!.height;
    const sh = (v1 - v0) * img!.height;
    const a1 = ((xa[0] - o[0]) * k) / sw;
    const b1 = ((xa[1] - o[1]) * k) / sw;
    const c1 = ((ya[0] - o[0]) * k) / sh;
    const d1 = ((ya[1] - o[1]) * k) / sh;
    g.setTransform(a1, b1, c1, d1, o[0] * k - c1 * sy0, o[1] * k - d1 * sy0);
    g.drawImage(img!, 0, sy0, sw, sh, 0, sy0, sw, sh);
  };
  quad(0, V_EDGE, P3(xe + Lo, 0.003, -0.8), P3(xe, 0.003, -0.8), P3(xe + Lo, 0.003, 0));
  quad(V_EDGE, 1, P3(xe + Lo, -0.03, 0.003), P3(xe, -0.03, 0.003), P3(xe + Lo, -0.36, 0.003));
  g.setTransform(1, 0, 0, 1, 0, 0);
}
