"use client";

import type { CSSProperties } from "react";
import { useAtlas } from "@/components/roots/atlas/state";

/**
 * Two flowers that open when touched — the lotus of Kamalavalli Nachiyar (Kamala: lotus) and the hibiscus of
 * Thatha's garden. Every petal is its own shape, hinged at the base: from the bud, the outer ring parts first,
 * then the middle, then the inner, light passing over them as they open; the hibiscus unrolls its five
 * petals and puts out its stamen last. Touch again and they close. Still and open in calm modes.
 */

type Petal = { closed: number; open: number; s: number; ring: number };

/** Trig rounded to 2 places: the server and the browser can differ in the last digits, and hydration must match. */
const r2 = (v: number) => Math.round(v * 100) / 100;

const LOTUS: Petal[] = [
  ...[-80, -58, -36, -13, 13, 36, 58, 80].map((o) => ({ open: o, closed: o * 0.1, s: 1, ring: 0 })),
  ...[-50, -30, -10, 10, 30, 50].map((o) => ({ open: o, closed: o * 0.08, s: 0.86, ring: 1 })),
  ...[-24, -8, 8, 24].map((o) => ({ open: o, closed: o * 0.06, s: 0.7, ring: 2 })),
];

export function LotusBloom({ caption, id = "lotus" }: { caption: string; id?: string }) {
  const a = useAtlas();
  const open = !!a.opened[id];
  return (
    <figure className="bloom bloom-lotus" data-open={open || undefined}>
      <button
        type="button"
        className="bloom-btn"
        aria-pressed={open}
        aria-label={open ? "Close the lotus" : "Bloom the lotus"}
        onClick={() => {
          a.open(id, !open);
          a.explore("lotus");
        }}
      >
        <svg viewBox="20 34 200 160" aria-hidden>
          <defs>
            <linearGradient id="lotus-outer" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#f9dbe6" />
              <stop offset="0.55" stopColor="#f19cbc" />
              <stop offset="1" stopColor="#d9467e" />
            </linearGradient>
            <linearGradient id="lotus-inner" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#fff4f7" />
              <stop offset="0.6" stopColor="#f6bdd1" />
              <stop offset="1" stopColor="#e66b97" />
            </linearGradient>
            <linearGradient id="lotus-sheen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="lotus-pod" cx="0.5" cy="0.4" r="0.6">
              <stop offset="0" stopColor="#fff2a8" />
              <stop offset="1" stopColor="#d9a62a" />
            </radialGradient>
          </defs>
          {/* Still water, and the flower's reflection in it. */}
          <ellipse className="bloom-water" cx="120" cy="168" rx="96" ry="12" />
          <path className="bloom-ripple" d="M40 172 Q80 166 120 172 T200 172" />
          <path className="bloom-ripple bloom-ripple-2" d="M60 182 Q90 177 120 182 T180 182" />
          <g className="lotus-petals">
            {LOTUS.map((p, i) => (
              <path
                key={i}
                className="petal"
                data-ring={p.ring}
                d="M0 0 C15 -18 21 -52 0 -88 C-21 -52 -15 -18 0 0Z"
                fill={`url(#${p.ring === 0 ? "lotus-outer" : "lotus-inner"})`}
                style={{ "--open": `${p.open}deg`, "--closed": `${p.closed}deg`, "--s": p.s, "--d": `${(2 - p.ring) * 90 + Math.abs(p.open) * 2}ms` } as CSSProperties}
              />
            ))}
          </g>
          <g className="lotus-heart">
            <ellipse cx="120" cy="136" rx="17" ry="9" fill="url(#lotus-pod)" />
            {Array.from({ length: 9 }, (_, k) => (
              <circle key={k} cx={108 + k * 3} cy={r2(134 + Math.sin(k) * 1.5)} r="1.2" fill="#b07818" />
            ))}
          </g>
          <rect className="bloom-sheen" x="20" y="40" width="70" height="120" fill="url(#lotus-sheen)" />
        </svg>
      </button>
      <figcaption className="bloom-cap">{caption}</figcaption>
    </figure>
  );
}

export function HibiscusBloom({ caption, id = "hibiscus" }: { caption: string; id?: string }) {
  const a = useAtlas();
  const open = !!a.opened[id];
  // Open, the five petals make a star; furled, they twist together into one bud. Angles kept within ±180°,
  // so each petal takes the short way round.
  const petals = [0, 72, 144, 216, 288].map((deg, i) => ({ open: deg + 18 > 180 ? deg + 18 - 360 : deg + 18, closed: -8 + i * 4, i }));
  const stigmas = [-34, -12, 10, 32, 54].map((d) => [r2(96 + Math.cos((d * Math.PI) / 180) * 7), r2(38 + Math.sin((d * Math.PI) / 180) * 7 - 3)]);
  return (
    <figure className="bloom bloom-hibiscus" data-open={open || undefined}>
      <button
        type="button"
        className="bloom-btn"
        aria-pressed={open}
        aria-label={open ? "Close the hibiscus" : "Bloom the hibiscus"}
        onClick={() => {
          a.open(id, !open);
          a.explore("hibiscus");
        }}
      >
        <svg viewBox="0 0 200 200" aria-hidden>
          <defs>
            <radialGradient id="hib-petal" cx="0.5" cy="1" r="1">
              <stop offset="0" stopColor="#6d0915" />
              <stop offset="0.28" stopColor="#a8101f" />
              <stop offset="0.7" stopColor="#de2a2f" />
              <stop offset="1" stopColor="#f2523f" />
            </radialGradient>
            <linearGradient id="hib-leaf" x1="0" x2="1">
              <stop offset="0" stopColor="#2f6b2a" />
              <stop offset="1" stopColor="#5c9a3c" />
            </linearGradient>
          </defs>
          {/* The branch and two leaves. */}
          <path className="hib-stem" d="M100 196 C96 170 104 150 100 118" />
          <path className="hib-leaf" d="M100 170 C120 160 146 166 158 150 C140 140 116 146 100 170Z" fill="url(#hib-leaf)" />
          <path className="hib-leaf" d="M99 182 C80 176 58 184 44 170 C62 160 86 164 99 182Z" fill="url(#hib-leaf)" />
          <g className="hib-petals">
            {petals.map((p) => (
              <g key={p.i} className="hpetal" style={{ "--open": `${p.open}deg`, "--closed": `${p.closed}deg`, "--d": `${p.i * 110}ms` } as CSSProperties}>
                <path d="M0 0 C18 -10 46 -40 38 -74 C30 -88 12 -92 0 -84 C-12 -92 -30 -88 -38 -74 C-46 -40 -18 -10 0 0Z" fill="url(#hib-petal)" />
                <path className="hpetal-veins" d="M0 -6 L0 -78 M0 -10 L-20 -66 M0 -10 L20 -66 M0 -14 L-32 -52 M0 -14 L32 -52" />
              </g>
            ))}
          </g>
          <g className="hib-stamen">
            <path d="M100 100 Q98 70 96 40" />
            {Array.from({ length: 10 }, (_, k) => (
              <circle key={k} cx={97 + (k % 2 ? 3 : -3)} cy={74 - k * 3} r="1.6" className="hib-pollen" />
            ))}
            {stigmas.map(([x, y], k) => (
              <circle key={k} cx={x} cy={y} r="2.6" className="hib-stigma" />
            ))}
          </g>
        </svg>
      </button>
      <figcaption className="bloom-cap">{caption}</figcaption>
    </figure>
  );
}
