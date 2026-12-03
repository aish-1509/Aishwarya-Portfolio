"use client";

import { useId, useMemo, useState } from "react";
import { stable } from "@/lib/stable";

const MEDIAN = 400; // ms — illustrative
const Z95 = 1.6449;
const Z99 = 2.3263;

/**
 * Why tail latency, not the average (LLM evaluation). An illustrative
 * log-normal latency curve with a fixed median: drag "tail heaviness" and the
 * mean barely moves while P95/P99 run away — the requests users actually feel.
 * Analytic quantiles, so it's exact and deterministic.
 */
export function PercentileDemo() {
  const [sigma, setSigma] = useState(0.45);
  const id = useId();
  const mu = Math.log(MEDIAN);
  const stats = useMemo(() => {
    const q = (z: number) => Math.exp(mu + sigma * z);
    return { p50: MEDIAN, mean: Math.exp(mu + (sigma * sigma) / 2), p95: q(Z95), p99: q(Z99), max: q(2.9) };
  }, [mu, sigma]);

  const W = 640, H = 220, pad = 18;
  const xMax = Math.max(stats.max, 2400);
  const sx = (v: number) => pad + (v / xMax) * (W - pad * 2);
  // 160 points of the density, normalised to the plot height (cheap — computed per render).
  const f = (x: number) => Math.exp(-((Math.log(x) - mu) ** 2) / (2 * sigma * sigma)) / (x * sigma * Math.sqrt(2 * Math.PI));
  const xs = Array.from({ length: 160 }, (_, i) => 1 + (i / 159) * xMax);
  const ys = xs.map(f);
  const peak = Math.max(...ys);
  const path = `${xs
    .map((x, i) => `${i ? "L" : "M"}${stable(sx(x), 1)},${stable(H - 26 - (ys[i] / peak) * (H - 60), 1)}`)
    .join(" ")} L${stable(sx(xs[xs.length - 1]), 1)},${H - 26} L${stable(sx(xs[0]), 1)},${H - 26} Z`;

  const markers = [
    { k: "P50", v: stats.p50, c: "#9aa4b2" },
    { k: "Mean", v: stats.mean, c: "#c9a7ff" },
    { k: "P95", v: stats.p95, c: "#ffb340" },
    { k: "P99", v: stats.p99, c: "#ff6b5e" },
  ];

  return (
    <div className="demo">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Illustrative latency curve. Median ${Math.round(stats.p50)} ms, mean ${Math.round(stats.mean)} ms, P95 ${Math.round(stats.p95)} ms, P99 ${Math.round(stats.p99)} ms.`}>
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" x2="1">
            <stop offset="0%" stopColor="#3b82ff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ff6b5e" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path d={path} fill={`url(#${id}-fill)`} stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" style={{ transition: "d 0.2s" }} />
        <line x1={pad} x2={W - pad} y1={H - 26} y2={H - 26} stroke="rgba(255,255,255,0.18)" />
        {markers.map((m, i) => (
          <g key={m.k} style={{ transform: `translateX(${stable(sx(Math.min(m.v, xMax)))}px)`, transition: "transform 0.25s cubic-bezier(0.16,1,0.3,1)" }}>
            <line x1={0} x2={0} y1={14 + i * 14} y2={H - 26} stroke={m.c} strokeWidth="1.6" strokeDasharray="3 3" />
            <text x={4} y={24 + i * 14} fill={m.c} fontSize="11" fontWeight="600">
              {m.k}
            </text>
          </g>
        ))}
        <text x={pad} y={H - 8} fill="rgba(255,255,255,0.45)" fontSize="11">0 ms</text>
        <text x={W - pad} y={H - 8} fill="rgba(255,255,255,0.45)" fontSize="11" textAnchor="end">{Math.round(xMax)} ms</text>
      </svg>

      <label htmlFor={`${id}-s`} className="demo-label mt-5 block">
        Tail heaviness
      </label>
      <input
        id={`${id}-s`}
        type="range"
        min={0.15}
        max={0.95}
        step={0.01}
        value={sigma}
        onChange={(e) => setSigma(Number(e.target.value))}
        className="demo-range"
      />

      <dl className="demo-metrics">
        {markers.map((m) => (
          <div key={m.k}>
            <dt>{m.k}</dt>
            <dd style={{ color: m.c }}>{Math.round(m.v)} ms</dd>
          </div>
        ))}
      </dl>
      <p className="demo-verdict">
        The median holds at {MEDIAN} ms and the mean drifts — but P99 is {stable(stats.p99 / stats.p50, 1).toFixed(1)}× the median. That
        tail is what users feel, which is why latency was reported as P50 / P95 / P99.
      </p>
      <p className="demo-note">Illustrative log-normal distribution — not measured Panasonic data.</p>
    </div>
  );
}
