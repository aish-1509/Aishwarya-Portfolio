"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { useAtlas } from "@/components/roots/atlas/state";

/**
 * Trace a kolam. A sikku kolam is one unbroken line woven round a grid of dots (pulli), never touching them;
 * one family of them is the Lissajous figures — a line driven by two steady rhythms at once. Each pattern
 * here is exactly that: its curve computed, its pulli set in the cells the curve encloses. Draw along it
 * with a finger or the mouse (or let it draw itself), and the rice-flour line follows you until it closes.
 */

const SIZE = 240;
const PAD = 26;
type Pattern = { id: string; label: string; a: number; b: number; phase: number };
const PATTERNS: Pattern[] = [
  { id: "small", label: "Small", a: 2, b: 3, phase: Math.PI / 4 },
  { id: "woven", label: "Woven", a: 3, b: 4, phase: Math.PI / 4 },
  { id: "grand", label: "Grand", a: 4, b: 5, phase: Math.PI / 4 },
];

function build(p: Pattern) {
  const N = 900;
  const pts: [number, number][] = [];
  const r = (SIZE - PAD * 2) / 2;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2;
    pts.push([SIZE / 2 + r * Math.sin(p.a * t + p.phase), SIZE / 2 + r * Math.sin(p.b * t)]);
  }
  // The pulli: centres of the cells the line encloses — found by marking the line on a fine grid and
  // flooding the gaps between; the cells that don't reach the edge are the ones it weaves round.
  const G = 120;
  const cell = SIZE / G;
  const wall = new Uint8Array(G * G);
  for (const [x, y] of pts) {
    const gx = Math.floor(x / cell);
    const gy = Math.floor(y / cell);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = gx + dx;
      const Y = gy + dy;
      if (X >= 0 && Y >= 0 && X < G && Y < G) wall[Y * G + X] = 1;
    }
  }
  const seen = new Uint8Array(G * G);
  const dots: [number, number][] = [];
  for (let s = 0; s < G * G; s++) {
    if (wall[s] || seen[s]) continue;
    const stack = [s];
    seen[s] = 1;
    let sx = 0;
    let sy = 0;
    let n = 0;
    let edge = false;
    while (stack.length) {
      const c = stack.pop() as number;
      const x = c % G;
      const y = (c - x) / G;
      sx += x;
      sy += y;
      n++;
      if (x === 0 || y === 0 || x === G - 1 || y === G - 1) edge = true;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const X = x + dx;
        const Y = y + dy;
        if (X < 0 || Y < 0 || X >= G || Y >= G) continue;
        const k = Y * G + X;
        if (!wall[k] && !seen[k]) {
          seen[k] = 1;
          stack.push(k);
        }
      }
    }
    if (!edge && n > 14) dots.push([(sx / n + 0.5) * cell, (sy / n + 0.5) * cell]);
  }
  return { pts, dots };
}

export function KolamTrace({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const [pid, setPid] = useState("woven");
  const pattern = PATTERNS.find((p) => p.id === pid) ?? PATTERNS[1];
  const { pts, dots } = useMemo(() => build(pattern), [pattern]);
  const [k, setK] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const auto = useRef(0);
  const done = k === pts.length - 1;
  useEffect(() => () => cancelAnimationFrame(auto.current), []);

  const drawn = useMemo(() => "M" + pts.slice(0, Math.max(2, k + 1)).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L"), [pts, k]);
  const guide = useMemo(() => "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L"), [pts]);

  const follow = (e: RPointerEvent<SVGSVGElement>) => {
    if (e.buttons === 0 || done) return;
    const r = svg.current?.getBoundingClientRect();
    if (!r) return;
    const x = ((e.clientX - r.left) / r.width) * SIZE;
    const y = ((e.clientY - r.top) / r.height) * SIZE;
    // Advance along the line while the pointer stays close to what comes next.
    let next = k;
    for (let i = k; i < Math.min(pts.length, k + 40); i++) if (Math.hypot(pts[i][0] - x, pts[i][1] - y) < 16) next = i;
    if (next !== k) {
      if (next >= pts.length - 2) complete();
      else setK(next);
    }
  };
  const finish = () => {
    a.explore("kolam");
    a.open(`kolam-${pid}`);
  };
  const complete = () => {
    cancelAnimationFrame(auto.current);
    setK(pts.length - 1);
    finish();
  };
  const drawForMe = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      complete();
      return;
    }
    cancelAnimationFrame(auto.current);
    const t0 = performance.now();
    const from = k;
    const run = (now: number) => {
      // The first frame can begin before the click handler’s performance.now().
      const t = Math.max(0, Math.min(1, (now - t0) / 3200));
      setK(Math.round(from + (pts.length - 1 - from) * t));
      if (t < 1) auto.current = requestAnimationFrame(run);
      else finish();
    };
    auto.current = requestAnimationFrame(run);
  };

  return (
    <figure className="kolam" data-done={done || undefined}>
      <svg
        ref={svg}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="kolam-art"
        onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), follow(e))}
        onPointerMove={follow}
        aria-label={`${title}: a kolam to trace`}
        role="img"
      >
        <defs>
          <filter id="kolam-flour">
            <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="3" />
            <feDisplacementMap in="SourceGraphic" scale="1.6" />
          </filter>
        </defs>
        <path className="kolam-guide" d={guide} />
        {dots.map(([x, y], i) => (
          <circle key={i} className="kolam-dot" cx={x} cy={y} r="2.6" />
        ))}
        <path className="kolam-line" d={drawn} filter="url(#kolam-flour)" />
        {!done && <circle className="kolam-head" cx={pts[k][0]} cy={pts[k][1]} r="6" />}
      </svg>
      <figcaption className="kolam-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns" role="radiogroup" aria-label="Pattern">
          {PATTERNS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={p.id === pid}
              className="bath-btn"
              onClick={() => {
                cancelAnimationFrame(auto.current);
                setPid(p.id);
                setK(0);
              }}
            >
              {p.label}
            </button>
          ))}
        </span>
        <span className="bath-btns">
          <button type="button" className="bath-btn" onClick={drawForMe} disabled={done}>
            Draw it for me
          </button>
          <button type="button" className="bath-btn" onClick={complete} disabled={done}>
            Show finished pattern
          </button>
          <button
            type="button"
            className="bath-btn"
            onClick={() => {
              cancelAnimationFrame(auto.current);
              setK(0);
            }}
          >
            Start again
          </button>
        </span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}
