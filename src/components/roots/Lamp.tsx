import type { CSSProperties } from "react";

/**
 * A bronze kuthu vilakku — stepped base, knotted stem, the oil bowl with its wicks, a kalasam on top —
 * three flames lit, their glow breathing. Flames and glow flicker in CSS (still under reduced motion).
 */
export function Lamp({ className, style, idPrefix = "lamp" }: { className?: string; style?: CSSProperties; idPrefix?: string }) {
  const bronze = `${idPrefix}-bronze`;
  const flame = `${idPrefix}-flame`;
  const glow = `${idPrefix}-glow`;
  const flamePath = (x: number, y: number, s = 1) =>
    `M${x} ${y - 30 * s} C${x + 10 * s} ${y - 15 * s} ${x + 9 * s} ${y - 2 * s} ${x} ${y} C${x - 9 * s} ${y - 2 * s} ${x - 10 * s} ${y - 15 * s} ${x} ${y - 30 * s}Z`;
  return (
    <svg className={className} style={style} viewBox="0 0 200 420" role="img" aria-label="A lit bronze lamp — a kuthu vilakku">
      <defs>
        <linearGradient id={bronze} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#5a3518" />
          <stop offset="0.28" stopColor="#a8692f" />
          <stop offset="0.5" stopColor="#f0c77a" />
          <stop offset="0.7" stopColor="#c58b45" />
          <stop offset="1" stopColor="#5a3518" />
        </linearGradient>
        <radialGradient id={flame} cx="0.5" cy="0.78" r="0.62">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.35" stopColor="#ffe08a" />
          <stop offset="0.75" stopColor="#ff9a3c" />
          <stop offset="1" stopColor="#e2541c" />
        </radialGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#ffb35c" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#ff8a3c" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ff8a3c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="r-lamp-glow" cx="100" cy="128" r="96" fill={`url(#${glow})`} />
      {/* The kalasam on top, and its neck down to the bowl. */}
      <path d="M100 30 C108 40 110 52 100 62 C90 52 92 40 100 30Z" fill={`url(#${bronze})`} />
      <rect x="95" y="62" width="10" height="16" rx="3" fill={`url(#${bronze})`} />
      <ellipse cx="100" cy="82" rx="16" ry="5" fill={`url(#${bronze})`} />
      <rect x="96" y="84" width="8" height="58" fill={`url(#${bronze})`} />
      {/* The bowl, its rim drawn out into five wick-spouts (three face us). */}
      <path d="M34 146 Q100 158 166 146 L160 156 Q100 182 40 156 Z" fill={`url(#${bronze})`} />
      <path d="M30 146 L46 142 L50 150 Z M150 142 L170 146 L150 150 Z M92 154 L100 160 L108 154 Z" fill={`url(#${bronze})`} />
      {/* The stem with its knots, down to the stepped base. */}
      <rect x="94" y="170" width="12" height="190" fill={`url(#${bronze})`} />
      {[196, 238, 284, 326].map((y, i) => (
        <ellipse key={y} cx="100" cy={y} rx={i % 2 ? 13 : 17} ry="5" fill={`url(#${bronze})`} />
      ))}
      <path d="M70 360 Q100 352 130 360 L138 374 Q100 382 62 374 Z" fill={`url(#${bronze})`} />
      <path d="M50 378 Q100 368 150 378 L160 398 Q100 410 40 398 Z" fill={`url(#${bronze})`} />
      {/* Three flames. */}
      <g className="r-flames">
        {[
          [44, 142, 0.82],
          [100, 154, 1],
          [156, 142, 0.82],
        ].map(([x, y, s], i) => (
          <path key={i} className="r-flame" style={{ "--i": i } as CSSProperties} d={flamePath(x, y, s)} fill={`url(#${flame})`} />
        ))}
      </g>
    </svg>
  );
}
