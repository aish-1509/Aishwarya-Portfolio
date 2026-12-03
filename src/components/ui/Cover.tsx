/**
 * Cover — original, generative SVG illustrations. One abstract motif per
 * project theme. Deterministic (SSR-safe), theme-adaptive, decorative only
 * (aria-hidden). No stock imagery, no fabricated screenshots.
 */

import { hash01, stable } from "@/lib/stable";

export type Motif = "graph" | "arcs" | "contour" | "matrix" | "flow" | "scatter" | "scan";

/** Pseudo-random from integer maths only — identical on the server and in Safari (no hydration drift). */
const seeded = hash01;

function Graph({ c }: { c: string }) {
  // Molecular / protein-graph motif.
  const nodes = Array.from({ length: 14 }, (_, i) => ({
    x: stable(90 + seeded(i) * 620),
    y: stable(70 + seeded(i + 50) * 360),
    r: stable(4 + seeded(i + 9) * 7),
  }));
  const edges: [number, number][] = [
    [0, 3], [3, 5], [5, 8], [8, 11], [1, 4], [4, 6], [6, 9], [2, 5],
    [7, 10], [10, 12], [9, 13], [3, 6], [8, 9], [11, 13], [4, 7],
  ];
  return (
    <g>
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y}
          stroke={c} strokeWidth={1.2} strokeOpacity={0.5}
        />
      ))}
      {nodes.map((n, i) => (
        <circle
          key={i} cx={n.x} cy={n.y} r={n.r}
          fill={i % 3 === 0 ? c : "var(--bg)"}
          stroke={c} strokeWidth={1.5} fillOpacity={i % 3 === 0 ? 0.9 : 1}
        />
      ))}
    </g>
  );
}

function Arcs({ c }: { c: string }) {
  // Concentric measurement arcs + percentile ticks.
  const cx = 400, cy = 250;
  return (
    <g>
      {[60, 110, 160, 210].map((r, i) => (
        <circle
          key={i} cx={cx} cy={cy} r={r}
          fill="none" stroke={c} strokeWidth={1.4}
          strokeOpacity={0.22 + i * 0.12}
          strokeDasharray={`${stable(Math.PI * 2 * r * (0.45 + i * 0.13))} ${stable(Math.PI * 2 * r)}`}
          transform={`rotate(${-90 + i * 18} ${cx} ${cy})`}
        />
      ))}
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2;
        const r1 = 228, r2 = i % 3 === 0 ? 244 : 237;
        return (
          <line
            key={i}
            x1={stable(cx + Math.cos(a) * r1)} y1={stable(cy + Math.sin(a) * r1)}
            x2={stable(cx + Math.cos(a) * r2)} y2={stable(cy + Math.sin(a) * r2)}
            stroke={c} strokeWidth={1} strokeOpacity={0.4}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={14} fill={c} fillOpacity={0.85} />
    </g>
  );
}

function Contour({ c }: { c: string }) {
  const lines = Array.from({ length: 9 }, (_, row) => {
    const pts = Array.from({ length: 33 }, (_, i) => {
      const x = (i / 32) * 800;
      const y =
        70 + row * 42 +
        Math.sin(i * 0.4 + row * 0.8) * 20 +
        Math.sin(i * 0.17 + row) * 14;
      return `${stable(x, 1)},${stable(y, 1)}`;
    });
    return { d: `M ${pts.join(" L ")}`, o: 0.18 + row * 0.07 };
  });
  return (
    <g fill="none" stroke={c} strokeWidth={1.4}>
      {lines.map((l, i) => (
        <path key={i} d={l.d} strokeOpacity={Math.min(l.o, 0.72)} />
      ))}
    </g>
  );
}

function Matrix({ c }: { c: string }) {
  const cols = 16, rows = 10, pad = 60;
  const cw = (800 - pad * 2) / cols, ch = (500 - pad * 2) / rows;
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const filled = seeded(x * 31 + y * 7) > 0.62;
      cells.push(
        <rect
          key={`${x}-${y}`}
          x={stable(pad + x * cw + 2)} y={stable(pad + y * ch + 2)}
          width={stable(cw - 4)} height={stable(ch - 4)} rx={2}
          fill={filled ? c : "none"} fillOpacity={filled ? 0.75 : 0}
          stroke={c} strokeOpacity={filled ? 0 : 0.2} strokeWidth={1}
        />,
      );
    }
  }
  return <g>{cells}</g>;
}

function Flow({ c }: { c: string }) {
  const stages = [120, 290, 460, 630];
  const y = 250;
  return (
    <g>
      {stages.slice(0, -1).map((x, i) => (
        <path
          key={i}
          d={`M ${x + 26} ${y} C ${x + 90} ${y - 44}, ${stages[i + 1] - 90} ${y + 44}, ${stages[i + 1] - 26} ${y}`}
          fill="none" stroke={c} strokeWidth={1.6} strokeOpacity={0.5}
        />
      ))}
      {[y - 70, y + 70].map((yy, i) => (
        <path
          key={`b${i}`}
          d={`M ${stages[1] + 20} ${y} C ${stages[1] + 80} ${yy}, ${stages[2] - 80} ${yy}, ${stages[2] - 20} ${y}`}
          fill="none" stroke={c} strokeWidth={1.2} strokeOpacity={0.28}
        />
      ))}
      {stages.map((x, i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={24} fill="var(--bg)" stroke={c} strokeWidth={1.8} />
          <circle cx={x} cy={y} r={9} fill={c} fillOpacity={0.85} />
        </g>
      ))}
    </g>
  );
}

function Scatter({ c }: { c: string }) {
  const pts = Array.from({ length: 46 }, (_, i) => {
    const x = 90 + seeded(i) * 620;
    const base = 420 - ((x - 90) / 620) * 300;
    const y = base + (seeded(i + 99) - 0.5) * 120;
    return { x: stable(x), y: stable(y), r: stable(3 + seeded(i + 7) * 4) };
  });
  return (
    <g>
      <line x1={90} y1={80} x2={90} y2={430} stroke={c} strokeOpacity={0.3} strokeWidth={1.2} />
      <line x1={90} y1={430} x2={720} y2={430} stroke={c} strokeOpacity={0.3} strokeWidth={1.2} />
      <line x1={90} y1={420} x2={710} y2={120} stroke={c} strokeWidth={2} strokeOpacity={0.55} strokeDasharray="6 6" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={c} fillOpacity={0.5} />
      ))}
    </g>
  );
}

function Scan({ c }: { c: string }) {
  // Printed labels moving down a line, characters boxed by a detector, one scan line.
  const rows = [
    { y: 96, n: 9, o: 0.32 },
    { y: 214, n: 12, o: 1 },
    { y: 332, n: 9, o: 0.32 },
  ];
  const cw = 44;
  return (
    <g>
      {rows.map((row, r) => {
        const w = row.n * cw + 36;
        const x0 = 400 - w / 2;
        return (
          <g key={r} opacity={row.o}>
            <rect x={x0} y={row.y} width={w} height={72} rx={14} fill="var(--bg)" fillOpacity={0.7} stroke={c} strokeOpacity={0.35} strokeWidth={1.2} />
            {Array.from({ length: row.n }, (_, k) => {
              const x = x0 + 18 + k * cw;
              const hit = seeded(r * 17 + k) > 0.28;
              return (
                <g key={k}>
                  <rect x={x + 6} y={row.y + 14} width={cw - 12} height={44} rx={5} fill={c} fillOpacity={hit ? 0.62 : 0.14} />
                  {r === 1 && hit && (
                    <rect x={x + 2} y={row.y + 9} width={cw - 4} height={54} rx={7} fill="none" stroke={c} strokeOpacity={0.55} strokeWidth={1.2} />
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
      {/* The beam — a live cover (CoverLife) draws its own, that moves. */}
      <g className="cover-beam">
        {[46, 26, 10].map((w, i) => (
          <rect key={i} x={548 - w / 2} y={52} width={w} height={396} rx={w / 2} fill={c} fillOpacity={0.05 + i * 0.07} />
        ))}
        <line x1={548} y1={52} x2={548} y2={448} stroke={c} strokeWidth={2} strokeOpacity={0.9} />
      </g>
    </g>
  );
}

const MOTIFS: Record<Motif, (p: { c: string }) => React.ReactNode> = {
  graph: Graph,
  arcs: Arcs,
  contour: Contour,
  matrix: Matrix,
  flow: Flow,
  scatter: Scatter,
  scan: Scan,
};

export function Cover({
  motif,
  hue = 210,
  className,
  rounded = true,
}: {
  motif: Motif;
  hue?: number;
  className?: string;
  rounded?: boolean;
}) {
  const c = `hsl(${hue} 70% 52%)`;
  const Motif = MOTIFS[motif];
  // Positioning comes from `className` (BrandCover lays it absolutely over its frame).
  return (
    <div
      aria-hidden
      className={className}
      style={{
        overflow: "hidden",
        borderRadius: rounded ? 18 : 0,
        background: `linear-gradient(145deg, color-mix(in srgb, ${c} 13%, var(--bg-2)), var(--bg-2))`,
      }}
    >
      <svg
        viewBox="0 0 800 500"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={{ display: "block" }}
      >
        <Motif c={c} />
      </svg>
    </div>
  );
}

/** Motif assignment by slug — keeps data files free of presentation concerns. */
export const motifForSlug: Record<string, Motif> = {
  aapred: "graph",
  "llm-evaluation-panasonic": "arcs",
  "production-ocr": "scan",
  "climate-risk-dashboard": "contour",
  "dxc-qa-automation": "matrix",
  "lisa-sales-ai": "flow",
  "human-centred-food-research": "scatter",
};
