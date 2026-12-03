import type { CSSProperties } from "react";
import { Lotus } from "@/components/roots/Ornaments";

/**
 * Emblems for the temples, drawn rather than photographed: what each one is known for, not its deity.
 * Lines carry pathLength="1" so the `Draw` wrapper can ink them in on arrival.
 */

const FIVE = ["#f7efdf", "#e3a21a", "#c63b1f", "#2a8f86", "#4762c4"] as const;

/** Panchavarneswarar — the Lord of five colours: a thiruvachi arch in five bands round a single flame. */
export function FiveColours({ className }: { className?: string }) {
  const R = [30, 43, 56, 69, 82];
  const outer = R[R.length - 1] + 7;
  const tongues = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI + ((i + 1) / 10) * Math.PI;
    const x = 100 + Math.cos(a) * outer;
    const y = 160 + Math.sin(a) * outer;
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    const tip = [x + nx * 9, y + ny * 9];
    const l = [x - ny * 3.2, y + nx * 3.2];
    const r = [x + ny * 3.2, y - nx * 3.2];
    return `M${l[0].toFixed(1)} ${l[1].toFixed(1)} Q${(x + nx * 4).toFixed(1)} ${(y + ny * 4).toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)} Q${(x + nx * 4).toFixed(1)} ${(y + ny * 4).toFixed(1)} ${r[0].toFixed(1)} ${r[1].toFixed(1)}`;
  });
  return (
    <svg className={className} viewBox="0 0 200 200" role="img" aria-label="Five arches of colour around a single flame">
      {R.map((r, i) => (
        <path
          key={r}
          className="r-five-arch"
          d={`M${100 - r} 160 A${r} ${r} 0 0 1 ${100 + r} 160`}
          stroke={FIVE[i]}
          pathLength={1}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
      {tongues.map((d, i) => (
        <path key={i} className="r-tongue" d={d} pathLength={1} />
      ))}
      <path className="r-emblem-line" d="M10 160 H190 M22 168 H178 M34 176 H166" pathLength={1} />
      <circle className="r-emblem-glow" cx="100" cy="140" r="22" />
      <path className="r-emblem-flame" d="M100 120 C106 130 106 140 100 146 C94 140 94 130 100 120Z" />
    </svg>
  );
}

/** Vekkali Amman — a shrine open to the sky: plinth and pillars, no roof, stars above, her lamp lit. */
export function OpenSky({ className }: { className?: string }) {
  const stars: [number, number, number][] = [
    [28, 34, 1.6], [52, 18, 1.1], [76, 40, 1.8], [104, 14, 1.3], [128, 32, 1.1], [150, 20, 1.7], [176, 44, 1.2],
    [40, 62, 1], [90, 66, 1.2], [118, 58, 0.9], [164, 70, 1.1], [18, 84, 0.9], [184, 92, 1],
  ];
  return (
    <svg className={className} viewBox="0 0 200 200" role="img" aria-label="An open shrine under the stars, a lamp lit inside">
      {stars.map(([x, y, r], i) => (
        <circle key={i} className="r-star" cx={x} cy={y} r={r} style={{ "--i": i } as CSSProperties} />
      ))}
      <path className="r-moon" d="M150 52 A16 16 0 1 0 166 76 A12 12 0 1 1 150 52Z" />
      {/* Two pillars with their brackets — and above them, nothing but sky. */}
      <path
        className="r-emblem-line"
        d="M58 104 H78 M62 104 V160 M74 104 V160 M56 98 Q68 92 80 98 M122 104 H142 M126 104 V160 M138 104 V160 M120 98 Q132 92 144 98"
        pathLength={1}
      />
      <path className="r-emblem-line" d="M30 160 H170 M24 168 H176 M18 176 H182 M12 184 H188" pathLength={1} />
      <circle className="r-emblem-glow" cx="100" cy="146" r="24" />
      <path className="r-emblem-flame" d="M100 126 C106 136 106 146 100 152 C94 146 94 136 100 126Z" />
      <path className="r-emblem-line" d="M88 158 Q100 152 112 158" pathLength={1} />
    </svg>
  );
}

/** Kamalavalli Nachiyar — the lady of the lotus. */
export function LotusEmblem({ className }: { className?: string }) {
  return <Lotus className={className} />;
}

export const EMBLEMS = { five: FiveColours, sky: OpenSky, lotus: LotusEmblem } as const;
