import type { CSSProperties } from "react";
import { hash01 } from "@/lib/stable";

/**
 * The picture inside each "In numbers" card — drawn from the number itself, never decorative maths:
 * a 35% cut is a bar that shrinks by 35%, 99.8% is 500 characters with one misread, N = 3,148 is a
 * field of dots at ten people each. All of it rests on its true final state (Focus mode, reduced
 * motion, no JS); `data-run` on the parent plays it in.
 */
export type Viz =
  | { kind: "reduce"; by: number }
  | { kind: "misreads"; of: number }
  | { kind: "range"; from: number; to: number; max: number }
  | { kind: "folds"; n: number; k: number }
  | { kind: "tickets"; of: number; fewer: number }
  | { kind: "people"; n: number; per: number };

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Before → after: the after bar shrinks by the figure, the cut named at its end. */
function Reduce({ by }: { by: number }) {
  const after = 1 - by;
  return (
    <span className="v-reduce">
      <span className="v-row">
        <span className="v-bar v-bar-0">
          <span className="v-tag">Before</span>
        </span>
      </span>
      <span className="v-row">
        <span className="v-bar v-bar-1" style={vars({ "--to": `${after * 100}%` })}>
          <span className="v-tag">After</span>
        </span>
        <span className="v-delta" style={vars({ "--to": `${after * 100}%` })}>
          −{Math.round(by * 100)}%
        </span>
      </span>
    </span>
  );
}

/** A scan across `of` characters; every one read but one (99.8% → 1 in 500). */
function Misreads({ of }: { of: number }) {
  const cols = 50;
  const rows = Math.ceil(of / cols);
  const miss = cols * 6 + 37; // one misread, somewhere in the run
  return (
    <svg viewBox={`0 0 300 ${rows * 6}`} aria-hidden>
      {Array.from({ length: of }, (_, i) => {
        const x = (i % cols) * 6;
        const y = Math.floor(i / cols) * 6;
        return i === miss ? (
          <g key={i}>
            <rect className="v-miss" x={x} y={y} width={5} height={5} rx={1} />
            <circle className="v-miss-ring" cx={x + 2.5} cy={y + 2.5} r={5.5} />
          </g>
        ) : (
          <rect key={i} className="v-cell" x={x} y={y} width={5} height={5} rx={1} style={{ animationDelay: `${(i % cols) * 14}ms` }} />
        );
      })}
      <rect className="v-scan" x={0} y={0} width={2} height={rows * 6} rx={1} />
    </svg>
  );
}

/** The span evaluated, on a linear axis of tokens from 0 to the largest. */
function Range({ from, to, max }: { from: number; to: number; max: number }) {
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const k = (n: number) => (n === 0 ? "0" : `${Math.round(n / 1000)}K`);
  return (
    <span className="v-range" style={vars({ "--a": `${(from / max) * 100}%`, "--b": `${(to / max) * 100}%` })}>
      <span className="v-axis" />
      <span className="v-span" />
      <span className="v-head" />
      <span className="v-ticks">
        {ticks.map((t) => (
          <span key={t} className="v-tick" data-in={t >= from && t <= to ? "" : undefined} style={vars({ "--x": `${(t / max) * 100}%` })}>
            {k(t)}
          </span>
        ))}
      </span>
    </span>
  );
}

/** `n` items in `k` folds, kept together by group; each fold takes its turn held out. */
function Folds({ n, k }: { n: number; k: number }) {
  const per = Math.ceil(n / k);
  const cols = 6;
  const step = 4.6;
  const gw = cols * step;
  const gap = (300 - k * gw) / (k - 1);
  const big = n % k; // the first `n % k` folds hold one more
  return (
    <svg viewBox={`0 0 300 ${Math.ceil(per / cols) * step}`} aria-hidden>
      {Array.from({ length: k }, (_, f) => {
        const size = f < big ? per : per - 1;
        return (
          <g key={f} className="v-fold" data-held={f === 3 ? "" : undefined} style={vars({ "--i": f })}>
            {Array.from({ length: size }, (_, j) => (
              <circle key={j} cx={f * (gw + gap) + (j % cols) * step + step / 2} cy={Math.floor(j / cols) * step + step / 2} r={1.55} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** Ten tickets; the share the work removed fades out. */
function Tickets({ of, fewer }: { of: number; fewer: number }) {
  const gone = new Set(Array.from({ length: fewer }, (_, i) => Math.round(((i + 0.6) * of) / fewer) - 1));
  return (
    <span className="v-tickets">
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className="v-ticket" data-gone={gone.has(i) ? "" : undefined} style={vars({ "--d": `${i * 45}ms` })}>
          <span />
        </span>
      ))}
    </span>
  );
}

/** One dot per `per` people. */
function People({ n, per }: { n: number; per: number }) {
  const dots = Math.round(n / per);
  const cols = 35;
  const sx = 300 / cols;
  const sy = 7.2;
  return (
    <svg viewBox={`0 0 300 ${Math.ceil(dots / cols) * sy}`} aria-hidden>
      {Array.from({ length: dots }, (_, i) => (
        <circle
          key={i}
          className="v-dot"
          cx={(i % cols) * sx + sx / 2}
          cy={Math.floor(i / cols) * sy + sy / 2}
          r={2.25}
          style={{ animationDelay: `${Math.round(hash01(i + 7) * 900)}ms` }}
        />
      ))}
    </svg>
  );
}

export function VizArt({ viz }: { viz: Viz }) {
  switch (viz.kind) {
    case "reduce":
      return <Reduce by={viz.by} />;
    case "misreads":
      return <Misreads of={viz.of} />;
    case "range":
      return <Range from={viz.from} to={viz.to} max={viz.max} />;
    case "folds":
      return <Folds n={viz.n} k={viz.k} />;
    case "tickets":
      return <Tickets of={viz.of} fewer={viz.fewer} />;
    case "people":
      return <People n={viz.n} per={viz.per} />;
  }
}

/** The one line that says how to read the picture (where it isn't self-evident). */
export function vizCaption(viz: Viz): string | null {
  switch (viz.kind) {
    case "misreads":
      return `1 in ${viz.of} characters misread`;
    case "folds":
      return `${viz.k} folds, kept apart by structure — each held out once`;
    case "tickets":
      return `${viz.fewer} in every ${viz.of} gone`;
    case "people":
      return `each dot ≈ ${viz.per} respondents`;
    default:
      return null;
  }
}
