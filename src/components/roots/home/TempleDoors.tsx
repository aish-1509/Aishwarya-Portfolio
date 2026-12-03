"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { rootsPhotos } from "@/content/media";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { Lamp } from "@/components/roots/Lamp";

/**
 * A pair of carved temple doors — teak, brass studs, lotus panels, ring handles — before Kamalavalli Nachiyar
 * Kovil's rajagopuram. Open them and the handles give, the leaves swing back on their hinges, warm light
 * comes through the gap and the gateway appears; close them again whenever. The photograph is the temple's
 * own gateway, from outside — no sanctum is shown or imagined.
 *
 * `grand`: the doors as an entrance — a rajagopuram drawn above them (its niches lighting tier by tier as the
 * doors open), stone pillars either side, a thoranam of mango leaves and marigolds across the lintel, a brass
 * kuthu vilakku at each side of the threshold and stone steps with a kolam. All drawn, and said to be: the
 * tower is the form of a South Indian gateway, not a drawing of this temple's own.
 */
export function TempleDoors({ label, closeLabel, id = "kamalavalli-doors", grand = false }: { label: string; closeLabel: string; id?: string; grand?: boolean }) {
  const a = useAtlas();
  const open = !!a.opened[id];
  const ph = rootsPhotos["kamalavalli-gopuram"];
  const toggle = () => {
    a.open(id, !open);
    a.explore("temple-doors");
    if (a.audio) chime("door");
  };
  const frame = (
    <div className="tdoor-frame">
      <div className="tdoor-scene">
        <Image src={ph.src} alt={ph.alt} fill sizes={grand ? "(min-width: 1024px) 34vw, 80vw" : "(min-width: 1024px) 40vw, 92vw"} placeholder="blur" style={{ objectFit: "cover", objectPosition: "50% 30%" }} />
        <span className="tdoor-light" aria-hidden />
      </div>
      <div className="tdoor-leaves" aria-hidden>
        <DoorLeaf side="left" />
        <DoorLeaf side="right" />
      </div>
      <span className="tdoor-lintel" aria-hidden />
    </div>
  );
  const button = (
    <button type="button" className="tdoor-btn" aria-pressed={open} onClick={toggle}>
      {open ? closeLabel : label}
    </button>
  );
  if (!grand) {
    return (
      <div className="tdoor" data-open={open || undefined}>
        {frame}
        {button}
      </div>
    );
  }
  return (
    <div className="tdoor tg" data-open={open || undefined}>
      <span className="tg-halo" aria-hidden />
      <Gopuram />
      <div className="tg-portal">
        <span className="tg-pillar tg-pillar-l" aria-hidden />
        <span className="tg-pillar tg-pillar-r" aria-hidden />
        {frame}
        <Thoranam />
      </div>
      <div className="tg-ground" aria-hidden>
        <Lamp className="tg-lamp tg-lamp-l" idPrefix={`${id}-lamp-l`} />
        <Threshold />
        <Lamp className="tg-lamp tg-lamp-r" idPrefix={`${id}-lamp-r`} />
      </div>
      {button}
    </div>
  );
}

/** A rajagopuram, drawn: six stepped tiers between pilasters — each with a carved cornice and its row of small
 * kudu arches, a larger niche on the central axis — under a barrel-vaulted crown with horseshoe end-arches and seven
 * kalasams. Light falls on it from the front (bright on the axis, dark at the edges); the niches are left empty, and
 * light up (by CSS, tier by tier) when the doors open. */
function Gopuram() {
  const W = 600;
  const tiers = Array.from({ length: 6 }, (_, i) => {
    const h = 54 - i * 3;
    const yb = 432 - [0, 54, 105, 153, 198, 240][i];
    const inset = 16 + i * 41;
    const top = inset + 10;
    const niches = Math.max(3, 9 - i) | 1;
    return { i, h, yb, inset, top, niches, span: W - inset * 2 };
  });
  const crownY = 432 - 282;
  return (
    <svg className="tg-tower" viewBox="0 0 600 440" aria-hidden>
      <defs>
        {/* Stucco and stone, lit from the front: light on the axis, shade toward the corners. */}
        <linearGradient id="tg-stone" x1="0" x2="1">
          <stop offset="0" stopColor="#1f0a08" />
          <stop offset="0.3" stopColor="#4a1d15" />
          <stop offset="0.5" stopColor="#6a2c1c" />
          <stop offset="0.7" stopColor="#4a1d15" />
          <stop offset="1" stopColor="#1f0a08" />
        </linearGradient>
        <linearGradient id="tg-cornice" x1="0" x2="1">
          <stop offset="0" stopColor="#3a1810" />
          <stop offset="0.5" stopColor="#9a5a32" />
          <stop offset="1" stopColor="#3a1810" />
        </linearGradient>
        <linearGradient id="tg-gold" x1="0" x2="1">
          <stop offset="0" stopColor="#7a5520" />
          <stop offset="0.5" stopColor="#f6dc96" />
          <stop offset="1" stopColor="#7a5520" />
        </linearGradient>
      </defs>
      {tiers.map((t) => {
        const y0 = t.yb - t.h;
        const step = t.span / t.niches;
        const mid = (t.niches - 1) / 2;
        return (
          <g key={t.i} className="tg-tier" style={{ "--t": t.i } as CSSProperties}>
            <path d={`M${t.inset} ${t.yb} L${t.top} ${y0 + 8} L${W - t.top} ${y0 + 8} L${W - t.inset} ${t.yb} Z`} fill="url(#tg-stone)" />
            {/* The cornice: a projecting band, its small kudu arches along it. */}
            <rect x={t.top - 7} y={y0} width={W - (t.top - 7) * 2} height="9" rx="2" fill="url(#tg-cornice)" />
            <path d={`M${t.top - 7} ${y0 + 0.6} H${W - t.top + 7}`} stroke="url(#tg-gold)" strokeWidth="1.4" />
            {Array.from({ length: Math.round((W - t.top * 2) / 22) }, (_, k) => {
              const x = t.top + 6 + k * 22;
              return x < W - t.top - 4 ? <path key={k} className="tg-kudu" d={`M${x} ${y0 + 9} a5 5 0 0 1 10 0`} /> : null;
            })}
            {Array.from({ length: t.niches }, (_, k) => {
              const cx = t.inset + step * (k + 0.5);
              const big = k === mid;
              const w = Math.min(big ? 30 : 20, step * (big ? 0.56 : 0.4));
              const nh = (t.h - 12) * (big ? 0.86 : 0.66);
              const ny = t.yb - 6;
              return (
                <g key={k}>
                  <path className={`tg-niche${big ? " tg-niche-axis" : ""}`} d={`M${r1(cx - w / 2)} ${ny} V${r1(ny - nh + w / 2)} A${r1(w / 2)} ${r1(w / 2)} 0 0 1 ${r1(cx + w / 2)} ${r1(ny - nh + w / 2)} V${ny} Z`} />
                  {k < t.niches - 1 && <path d={`M${r1(cx + step / 2)} ${ny} V${y0 + 12}`} stroke="#d9b25f" strokeOpacity="0.32" strokeWidth="1.6" />}
                </g>
              );
            })}
          </g>
        );
      })}
      {/* The crown: a barrel vault, ribbed, a horseshoe arch at each end, and its kalasams. */}
      <g className="tg-crown" style={{ "--t": 6 } as CSSProperties}>
        <path d={`M190 ${crownY} C190 ${crownY - 50} 410 ${crownY - 50} 410 ${crownY} Z`} fill="url(#tg-stone)" stroke="url(#tg-gold)" strokeWidth="1.6" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
          <path key={k} d={`M${214 + k * 21.5} ${crownY} V${crownY - 34 + Math.abs(k - 4) * 1.6}`} stroke="#d9b25f" strokeOpacity="0.3" strokeWidth="1.2" />
        ))}
        <path className="tg-niche" d={`M168 ${crownY} C168 ${crownY - 46} 220 ${crownY - 46} 220 ${crownY} Z`} />
        <path className="tg-niche" d={`M380 ${crownY} C380 ${crownY - 46} 432 ${crownY - 46} 432 ${crownY} Z`} />
        <rect x="160" y={crownY} width="280" height="8" rx="2" fill="url(#tg-cornice)" />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => {
          const x = 222 + k * 26;
          const y = crownY - 37;
          return <path key={k} className="tg-kalasam" d={`M${x} ${y} c-6 0 -8 -6 -5 -10 c-3 -2 -2 -6 1 -7 c0 -4 2 -7 4 -9 c2 2 4 5 4 9 c3 1 4 5 1 7 c3 4 1 10 -5 10 Z`} fill="url(#tg-gold)" />;
        })}
      </g>
    </svg>
  );
}

/** A thoranam: a string of mango leaves across the lintel, a marigold between each pair. */
function Thoranam() {
  const n = 15;
  return (
    <svg className="tg-thoranam" viewBox="0 0 600 70" preserveAspectRatio="none" aria-hidden>
      <path d="M0 8 Q300 30 600 8" fill="none" stroke="#c8a14a" strokeWidth="2" />
      {Array.from({ length: n }, (_, k) => {
        const x = 20 + k * (560 / (n - 1));
        const y = 8 + 22 * (1 - Math.pow((x - 300) / 300, 2));
        const rot = ((x - 300) / 300) * -8;
        return (
          <g key={k} transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)})`}>
            <path className="tg-leaf" d="M0 0 C9 10 9 30 0 44 C-9 30 -9 10 0 0Z" />
            <path d="M0 2 V40" stroke="#1f4a18" strokeWidth="0.9" />
            {k < n - 1 && <circle className="tg-marigold" cx={r1(560 / (n - 1) / 2)} cy="6" r="6.5" />}
          </g>
        );
      })}
    </svg>
  );
}

/** Three stone steps up to the doors, a kolam on the top one. */
function Threshold() {
  return (
    <svg className="tg-steps" viewBox="0 0 600 90" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="tg-step" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7a6a5c" />
          <stop offset="1" stopColor="#4a3e34" />
        </linearGradient>
      </defs>
      <rect x="60" y="0" width="480" height="26" rx="3" fill="url(#tg-step)" />
      <rect x="30" y="28" width="540" height="28" rx="3" fill="url(#tg-step)" opacity="0.92" />
      <rect x="0" y="58" width="600" height="30" rx="3" fill="url(#tg-step)" opacity="0.84" />
      <path d="M60 1 H540 M30 29 H570 M0 59 H600" stroke="rgba(255, 236, 200, 0.35)" strokeWidth="1.2" />
      <g className="tg-kolam" fill="none" stroke="#fbf3e2" strokeWidth="1.3" strokeOpacity="0.85">
        {Array.from({ length: 9 }, (_, k) => (
          <circle key={k} cx={220 + k * 20} cy="13" r="1.6" fill="#fbf3e2" stroke="none" />
        ))}
        <path d="M210 13 C220 3 230 3 240 13 C250 23 260 23 270 13 C280 3 290 3 300 13 C310 23 320 23 330 13 C340 3 350 3 360 13 C370 23 380 23 390 13" />
      </g>
    </svg>
  );
}

const r1 = (v: number) => Math.round(v * 10) / 10;

/** One leaf: a teak panel with a carved border, three panels (lotus, lattice, lotus), brass studs, a ring. */
function DoorLeaf({ side }: { side: "left" | "right" }) {
  const id = `tdoor-${side}`;
  const studs: [number, number][] = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 3; c++) studs.push([42 + c * 58, 30 + r * 46]);
  const ringX = side === "left" ? 176 : 24;
  return (
    <div className={`tdoor-leaf tdoor-${side}`} style={{ "--side": side === "left" ? -1 : 1 } as CSSProperties}>
      <svg viewBox="0 0 200 420" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`${id}-wood`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#6a3b18" />
            <stop offset="0.45" stopColor="#4f2b12" />
            <stop offset="1" stopColor="#331b0b" />
          </linearGradient>
          <linearGradient id={`${id}-brass`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#f6dc96" />
            <stop offset="0.5" stopColor="#b98a34" />
            <stop offset="1" stopColor="#6f511b" />
          </linearGradient>
          <pattern id={`${id}-grain`} width="200" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 4 C40 2 80 7 120 4 S180 3 200 5 M0 10 C50 12 90 8 140 11 S190 9 200 10" stroke="rgba(0,0,0,0.18)" strokeWidth="0.8" fill="none" />
          </pattern>
        </defs>
        <rect width="200" height="420" fill={`url(#${id}-wood)`} />
        <rect width="200" height="420" fill={`url(#${id}-grain)`} />
        {/* The carved frame and three panels, each with a bevel: light along one edge, shadow along the other. */}
        <rect x="10" y="10" width="180" height="400" rx="3" fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="5" />
        <rect x="12" y="12" width="176" height="396" rx="2" fill="none" stroke="rgba(255,214,150,0.18)" strokeWidth="1.2" />
        {[
          [26, 30, 148, 110],
          [26, 158, 148, 104],
          [26, 280, 148, 110],
        ].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} rx="2" fill="rgba(0,0,0,0.16)" stroke="rgba(0,0,0,0.5)" strokeWidth="2.5" />
            <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} rx="2" fill="none" stroke="rgba(255,214,150,0.16)" strokeWidth="1" />
            {i === 1 ? (
              // A lattice of diamonds.
              <path
                d={Array.from({ length: 7 }, (_, k) => `M${x + 6} ${y + 8 + k * 14} L${x + w / 2} ${y + 8 + k * 14 - 12} L${x + w - 6} ${y + 8 + k * 14}`).join(" ")}
                fill="none"
                stroke="rgba(0,0,0,0.42)"
                strokeWidth="2"
              />
            ) : (
              // A lotus, eight petals round a boss.
              <g transform={`translate(${x + w / 2} ${y + h / 2})`}>
                {Array.from({ length: 8 }, (_, k) => (
                  <path key={k} transform={`rotate(${k * 45})`} d="M0 -6 C10 -16 10 -32 0 -42 C-10 -32 -10 -16 0 -6Z" fill="rgba(0,0,0,0.22)" stroke="rgba(255,214,150,0.22)" strokeWidth="1" />
                ))}
                <circle r="9" fill={`url(#${id}-brass)`} />
                <circle r="9" fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth="1" />
              </g>
            )}
          </g>
        ))}
        {studs.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="4.4" fill="rgba(0,0,0,0.45)" />
            <circle cx={x - 0.6} cy={y - 0.8} r="3.6" fill={`url(#${id}-brass)`} />
          </g>
        ))}
        {/* The ring handle, on the meeting edge. */}
        <g className="tdoor-ring">
          <circle cx={ringX} cy="210" r="7" fill={`url(#${id}-brass)`} />
          <circle cx={ringX} cy="230" r="15" fill="none" stroke={`url(#${id}-brass)`} strokeWidth="4" />
        </g>
      </svg>
      <span className="tdoor-shade" />
    </div>
  );
}
