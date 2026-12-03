/**
 * The ornaments of /roots, drawn as SVG from a few rules rather than clip-art: kolam (dots and the
 * lines that weave round them), the lotus, a gopuram's tiers, and the temple border of a silk saree.
 * Lines carry pathLength="1" so a `Draw` wrapper can ink them in; without it they are simply drawn.
 */
import type { CSSProperties } from "react";

const f = (n: number) => +n.toFixed(2);

/* ------------------------------------------------------------- gopuram */

/**
 * A gopuram's silhouette, as polygon points in a 100 × 100 box: the stone gateway, six tiers that step
 * inward with a cornice at every level, the barrel-vaulted crown and its five kalasams.
 */
export function gopuramPoints(): [number, number][] {
  const left: [number, number][] = [
    [6, 100],
    [6, 72],
    [3, 72],
    [3, 68.5],
  ];
  let hwBottom = 44;
  let y = 68.5;
  for (let k = 0; k < 6; k++) {
    const top = y - 9;
    const hwTop = hwBottom - 2.6;
    left.push([50 - hwBottom, y], [50 - hwTop, top + 1.4], [50 - hwTop - 1.1, top + 1.4], [50 - hwTop - 1.1, top]);
    hwBottom = hwTop - 1.1;
    y = top;
  }
  // The crown: a barrel vault with rounded shoulders, five kalasams along its ridge.
  const hw = hwBottom;
  left.push([50 - hw, y], [50 - hw, y - 4.2], [50 - hw + 2.2, y - 7], [50 - hw + 5.5, y - 8.2]);
  const ridge = y - 8.2;
  // Kalasams along the ridge, clear of the shoulders (which end 5.5 in from the crown's edge).
  const spikes = [-14, -7, 0];
  spikes.forEach((dx) => left.push([50 + dx - 1.4, ridge], [50 + dx, ridge - 4.4], [50 + dx + 1.4, ridge]));
  // Mirror the left edge (without the centre spike's right half, which is already there) for the right.
  const right = left
    .slice(0, left.length - 3)
    .map(([x, yy]) => [100 - x, yy] as [number, number])
    .reverse();
  return [...left, ...right];
}

export const gopuramClip = () => `polygon(${gopuramPoints().map(([x, y]) => `${f(x)}% ${f(y)}%`).join(", ")})`;

/** The same silhouette as a gold line, laid over a clipped image as its frame. */
export function GopuramOutline({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <polygon points={gopuramPoints().map(([x, y]) => `${f(x)},${f(y)}`).join(" ")} fill="none" vectorEffect="non-scaling-stroke" pathLength={1} />
    </svg>
  );
}

/* --------------------------------------------------------------- lotus */

/** A lotus seen from the front: a fan of petals in two rows over still water. */
export function Lotus({ className, style, water = true }: { className?: string; style?: CSSProperties; water?: boolean }) {
  const petal = (deg: number, len: number, w: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    const tip = [50 + Math.cos(a) * len, 64 + Math.sin(a) * len];
    const n = [-Math.sin(a), Math.cos(a)];
    const mid = [50 + Math.cos(a) * len * 0.55, 64 + Math.sin(a) * len * 0.55];
    const c1 = [mid[0] + n[0] * w, mid[1] + n[1] * w];
    const c2 = [mid[0] - n[0] * w, mid[1] - n[1] * w];
    return `M50 64 Q${f(c1[0])} ${f(c1[1])} ${f(tip[0])} ${f(tip[1])} Q${f(c2[0])} ${f(c2[1])} 50 64Z`;
  };
  const back = [-62, -31, 0, 31, 62].map((d) => petal(d, 40, 11));
  const front = [-78, -46, -15, 15, 46, 78].map((d) => petal(d, 30, 9));
  return (
    <svg className={className} style={style} viewBox="0 0 100 80" aria-hidden>
      <g className="r-lotus-back">
        {back.map((d, i) => (
          <path key={i} d={d} pathLength={1} />
        ))}
      </g>
      <g className="r-lotus-front">
        {front.map((d, i) => (
          <path key={i} d={d} pathLength={1} />
        ))}
      </g>
      {water && (
        <g className="r-lotus-water">
          <path d="M18 70 Q34 66 50 70 T82 70" pathLength={1} />
          <path d="M26 76 Q38 73 50 76 T74 76" pathLength={1} />
        </g>
      )}
    </svg>
  );
}

/* --------------------------------------------------------------- kolam */

/**
 * A kolam border: a row of dots (pulli), two strands weaving round them in opposite phase so each dot
 * sits in its own loop, and a wider scalloped strand binding the row — drawn as one continuous gesture.
 */
export function KolamBand({ count = 9, className, style }: { count?: number; className?: string; style?: CSSProperties }) {
  const s = 24;
  const h = 7;
  const W = count * s;
  const H = 40;
  const cy = H / 2;
  const strand = (sign: 1 | -1) => {
    let d = `M0 ${cy}`;
    for (let k = 0; k < count; k++) {
      const x0 = k * s;
      const up = (k % 2 === 0 ? 1 : -1) * sign;
      d += ` C${f(x0 + s * 0.33)} ${f(cy - up * h * 1.33)} ${f(x0 + s * 0.67)} ${f(cy - up * h * 1.33)} ${f(x0 + s)} ${cy}`;
    }
    return d;
  };
  // The binding strand: one scallop over every two dots, above then below.
  let bind = `M0 ${cy}`;
  for (let k = 0; k < count; k += 2) {
    const x0 = k * s;
    const span = Math.min(2, count - k) * s;
    const up = (k / 2) % 2 === 0 ? 1 : -1;
    bind += ` C${f(x0 + span * 0.2)} ${f(cy - up * 17)} ${f(x0 + span * 0.8)} ${f(cy - up * 17)} ${f(x0 + span)} ${cy}`;
  }
  return (
    <svg className={className} style={style} viewBox={`-2 0 ${W + 4} ${H}`} aria-hidden>
      <path className="r-kolam-line" d={strand(1)} pathLength={1} />
      <path className="r-kolam-line" d={strand(-1)} pathLength={1} />
      <path className="r-kolam-line r-kolam-bind" d={bind} pathLength={1} />
      {Array.from({ length: count }, (_, k) => (
        <circle key={k} className="r-kolam-dot" cx={k * s + s / 2} cy={cy} r={1.5} style={{ "--i": k } as CSSProperties} />
      ))}
    </svg>
  );
}

/** A kolam medallion: eight looping petals round a centre, a dot between each — the threshold kolam. */
export function KolamMedallion({ className, style }: { className?: string; style?: CSSProperties }) {
  const loops = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const b = a + Math.PI / 8;
    const c = a - Math.PI / 8;
    const p = (ang: number, r: number) => `${f(50 + Math.cos(ang) * r)} ${f(50 + Math.sin(ang) * r)}`;
    return `M${p(c, 14)} C${p(c, 34)} ${p(a - 0.18, 46)} ${p(a, 44)} C${p(a + 0.18, 46)} ${p(b, 34)} ${p(b, 14)}`;
  });
  const dots = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2 + Math.PI / 8;
    return [f(50 + Math.cos(a) * 30), f(50 + Math.sin(a) * 30)];
  });
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" aria-hidden>
      <circle className="r-kolam-line" cx={50} cy={50} r={14} pathLength={1} />
      <circle className="r-kolam-line" cx={50} cy={50} r={6} pathLength={1} />
      {loops.map((d, i) => (
        <path key={i} className="r-kolam-line" d={d} pathLength={1} />
      ))}
      {dots.map(([x, y], i) => (
        <circle key={i} className="r-kolam-dot" cx={f(x)} cy={f(y)} r={1.8} style={{ "--i": i } as CSSProperties} />
      ))}
      <circle className="r-kolam-dot" cx={50} cy={50} r={1.8} />
    </svg>
  );
}

/* ---------------------------------------------------------------- zari */

/**
 * The temple border of a silk saree: a row of small towers (each with a smaller one inside and a dot
 * above), between two fine gold lines. One tile, repeated across the width.
 */
export function ZariBorder({ id, className }: { id: string; className?: string }) {
  return (
    <svg className={className} width="100%" height="22" aria-hidden>
      <defs>
        <pattern id={`zari-${id}`} width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M1 18 L11 6 L21 18 Z" className="r-zari-tower" />
          <path d="M6 18 L11 11.5 L16 18 Z" className="r-zari-inner" />
          <circle cx="11" cy="3" r="1.2" className="r-zari-dot" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="100%" height="1" className="r-zari-rule" />
      <rect x="0" y="0" width="100%" height="22" fill={`url(#zari-${id})`} />
      <rect x="0" y="20" width="100%" height="1" className="r-zari-rule" />
    </svg>
  );
}

/* ------------------------------------------------------------ hibiscus */

/**
 * A hibiscus, for Bangalore as the lotus is for Woraiyur: five broad petals, each with a ruffled rim,
 * round a long stamen column tipped with its five stigmas.
 */
export function Hibiscus({ className, style }: { className?: string; style?: CSSProperties }) {
  const c = [50, 54];
  const at = (deg: number, r: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${f(c[0] + Math.cos(a) * r)} ${f(c[1] + Math.sin(a) * r)}`;
  };
  const petal = (deg: number) =>
    `M${c[0]} ${c[1]} C${at(deg - 30, 16)} ${at(deg - 34, 34)} ${at(deg - 22, 42)} Q${at(deg - 11, 47)} ${at(deg, 44)} Q${at(deg + 11, 47)} ${at(deg + 22, 42)} C${at(deg + 34, 34)} ${at(deg + 30, 16)} ${c[0]} ${c[1]}Z`;
  const petals = [0, 72, 144, 216, 288].map((d) => petal(d + 18));
  const tip = [76, 22];
  const stigmas = [-34, -12, 10, 32, 54].map((d) => {
    const a = (d * Math.PI) / 180;
    return [f(tip[0] + Math.cos(a) * 4.5), f(tip[1] + Math.sin(a) * 4.5 - 2)];
  });
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" aria-hidden>
      <g className="r-hib-petals">
        {petals.map((d, i) => (
          <path key={i} d={d} pathLength={1} />
        ))}
      </g>
      <path className="r-hib-stamen" d={`M${c[0]} ${c[1]} Q62 40 ${tip[0]} ${tip[1]}`} pathLength={1} />
      {stigmas.map(([x, y], i) => (
        <circle key={i} className="r-kolam-dot r-hib-stigma" cx={f(x)} cy={f(y)} r={1.7} style={{ "--i": i } as CSSProperties} />
      ))}
    </svg>
  );
}

/* --------------------------------------------------------------- tiles */

/**
 * The eave of an old Bangalore house: two courses of Mangalore roof tiles, each tile a rounded scallop
 * overlapping the course below. One tile, repeated across the width.
 */
export function TileBand({ id, className }: { id: string; className?: string }) {
  return (
    <svg className={className} width="100%" height="26" aria-hidden>
      <defs>
        <pattern id={`tiles-${id}`} width="20" height="26" patternUnits="userSpaceOnUse">
          <path className="r-tile-back" d="M-10 13 a10 10 0 0 0 20 0 V0 H-10Z M10 13 a10 10 0 0 0 20 0 V0 H10Z" />
          <path className="r-tile-front" d="M0 25 a10 10 0 0 0 20 0 V12 H0Z" />
          <path className="r-tile-line" d="M0 25 a10 10 0 0 0 20 0 M-10 13 a10 10 0 0 0 20 0 M10 13 a10 10 0 0 0 20 0" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="100%" height="26" fill={`url(#tiles-${id})`} />
    </svg>
  );
}

/* -------------------------------------------------------- little things */

/** Small line drawings for the little things of Paati and Thatha's home (LittleThings.tsx). */
export function LittleIcon({ id, className }: { id: string; className?: string }) {
  const paths: Record<string, string[]> = {
    // Two hibiscus leaves, serrated, crossing at the stem.
    hibiscus: [
      "M24 42 C14 34 10 22 16 10 C26 14 32 26 24 42Z",
      "M24 42 C34 34 40 24 36 12 C26 16 20 28 24 42Z",
      "M24 42 L18 16 M24 42 L33 18",
      "M13 16 l-2 1 M12 22 l-2 1 M13 28 l-2 1 M37 18 l2 1 M37 24 l2 1 M35 30 l2 1",
    ],
    // A small bowl heaped with powder, a knob of turmeric beside it.
    kadalai: ["M6 26 H30 C30 34 24 38 18 38 C12 38 6 34 6 26Z", "M9 26 C11 20 25 20 27 26", "M33 34 C33 30 37 29 39 31 C41 28 45 30 43 34 C45 36 42 39 39 37 C37 39 33 38 33 34Z"],
    // A brass dhoopakkal, three curls of smoke rising.
    saambraani: [
      "M14 40 H34 M17 40 L20 32 H28 L31 40",
      "M15 32 H33 C33 26 29 24 24 24 C19 24 15 26 15 32Z",
      "M20 21 C17 17 23 15 20 11",
      "M24 21 C21 15 28 13 24 7",
      "M28 21 C25 17 31 15 28 11",
    ],
    // A round-bellied vessel, its lid, and steam.
    cooking: [
      "M8 26 H40 C40 36 32 41 24 41 C16 41 8 36 8 26Z",
      "M12 26 C12 20 36 20 36 26",
      "M22 20 C22 18 26 18 26 20",
      "M4 26 H8 M40 26 H44",
      "M18 15 C16 12 20 10 18 7 M30 15 C28 12 32 10 30 7",
    ],
    // Flowers on their stems, rising from a pot.
    garden: [
      "M14 30 H34 L31 42 H17Z",
      "M24 30 V14 M18 30 C18 22 14 20 12 18 M30 30 C30 22 34 20 36 18",
      "M24 14 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0",
      "M12 18 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0",
      "M36 18 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0",
    ],
    // A cob of corn in its peeled-back husk.
    butta: [
      "M24 6 C30 6 32 14 32 24 C32 32 28 38 24 38 C20 38 16 32 16 24 C16 14 18 6 24 6Z",
      "M18 16 H30 M17 22 H31 M17 28 H31 M19 34 H29 M24 8 V37",
      "M16 26 C10 32 10 40 14 44 M32 26 C38 32 38 40 34 44 M20 36 C20 41 22 44 24 46 M28 36 C28 41 26 44 24 46",
    ],
  };
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden>
      {(paths[id] ?? []).map((d, i) => (
        <path key={i} d={d} pathLength={1} />
      ))}
    </svg>
  );
}
