"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties, type RefObject } from "react";
import { hash01 } from "@/lib/stable";
import { motifForSlug, type Motif } from "@/components/ui/Cover";
import { useEnhancedMotion, useLowPower } from "@/lib/useEnhancedMotion";

/**
 * A project cover, alive: the same drawing (`Cover`) with a live layer over it, in the same
 * 800 × 500 frame. The three featured ones answer the pointer — AAPred's protein graph passes
 * messages node to node and lights the edges near it; the LLM evaluation's arcs follow it with a
 * reading needle; the OCR line's scan beam follows it and boxes each character it reads. The other
 * four move on their own in the work index's preview. Only with full motion (not Focus, reduced
 * motion or low power); the drawing beneath never changes.
 */
type Ptr = { x: number; y: number; on: boolean };
type LifeProps = { c: string; ptrRef: RefObject<Ptr>; tickRef: RefObject<((t: number, dt: number) => void) | null> };

const seeded = hash01;
const W = 800;
const H = 500;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/* ------------------------------------------------------------------ AAPred: message passing */
const GN = Array.from({ length: 14 }, (_, i) => ({ x: 90 + seeded(i) * 620, y: 70 + seeded(i + 50) * 360, r: 4 + seeded(i + 9) * 7 }));
const GE: [number, number][] = [
  [0, 3], [3, 5], [5, 8], [8, 11], [1, 4], [4, 6], [6, 9], [2, 5],
  [7, 10], [10, 12], [9, 13], [3, 6], [8, 9], [11, 13], [4, 7],
];
const INC = GN.map((_, n) => GE.flatMap(([a, b], e) => (a === n || b === n ? [e] : [])));
const segDist = (px: number, py: number, a: { x: number; y: number }, b: { x: number; y: number }) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = clamp(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(px - (a.x + dx * t), py - (a.y + dy * t));
};

function GraphLife({ c, ptrRef, tickRef }: LifeProps) {
  const edges = useRef<(SVGLineElement | null)[]>([]);
  const halos = useRef<(SVGCircleElement | null)[]>([]);
  const pulses = useRef<(SVGGElement | null)[]>([]);
  useLayoutEffect(() => {
    let seq = 0;
    const next = (from: number, avoid: number) => {
      const opts = INC[from].filter((e) => e !== avoid);
      const list = opts.length ? opts : INC[from];
      return list[Math.floor(seeded(seq++ * 7 + from) * list.length) % list.length];
    };
    const ps = Array.from({ length: 9 }, (_, i) => {
      const e = (i * 5) % GE.length;
      return { e, from: GE[e][0], t: seeded(i + 30), v: 0.55 + seeded(i + 3) * 0.45 };
    });
    let send = 0;
    tickRef.current = (time, dt) => {
      const p = ptrRef.current;
      GE.forEach(([a, b], i) => {
        const k = p.on ? Math.max(0, 1 - segDist(p.x, p.y, GN[a], GN[b]) / 150) : 0;
        edges.current[i]?.setAttribute("stroke-opacity", (0.06 + k * 0.8).toFixed(3));
      });
      let near = -1;
      let nearD = 1e9;
      GN.forEach((n, i) => {
        const d = Math.hypot(p.x - n.x, p.y - n.y);
        if (d < nearD) [near, nearD] = [i, d];
        const k = p.on ? Math.max(0, 1 - d / 130) : 0;
        const h = halos.current[i];
        h?.setAttribute("r", (n.r + 5 + k * 10 + Math.sin(time * 1.7 + i) * 1.6).toFixed(2));
        h?.setAttribute("fill-opacity", (0.05 + k * 0.3).toFixed(3));
      });
      // Pointing at a node sends messages from it.
      send += dt;
      if (p.on && nearD < 80 && send > 0.22) {
        send = 0;
        const q = ps.reduce((m, x) => (x.t > m.t ? x : m), ps[0]);
        q.e = next(near, -1);
        q.from = near;
        q.t = 0;
      }
      ps.forEach((q, i) => {
        q.t += dt * q.v * (p.on ? 1.45 : 1);
        if (q.t >= 1) {
          const [a, b] = GE[q.e];
          const at = q.from === a ? b : a;
          q.e = next(at, q.e);
          q.from = at;
          q.t = 0;
        }
        const [a, b] = GE[q.e];
        const s = GN[q.from];
        const t = GN[q.from === a ? b : a];
        const e = 1 - Math.pow(1 - q.t, 2);
        pulses.current[i]?.setAttribute("transform", `translate(${(s.x + (t.x - s.x) * e).toFixed(1)} ${(s.y + (t.y - s.y) * e).toFixed(1)})`);
      });
    };
    return () => {
      tickRef.current = null;
    };
  }, [ptrRef, tickRef]);
  return (
    <g>
      {GE.map(([a, b], i) => (
        <line key={i} ref={(el) => void (edges.current[i] = el)} x1={GN[a].x} y1={GN[a].y} x2={GN[b].x} y2={GN[b].y} stroke={c} strokeWidth={2.6} strokeOpacity={0.06} strokeLinecap="round" />
      ))}
      {GN.map((n, i) => (
        <circle key={i} ref={(el) => void (halos.current[i] = el)} cx={n.x} cy={n.y} r={n.r + 5} fill={c} fillOpacity={0.05} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} ref={(el) => void (pulses.current[i] = el)}>
          <circle r={9} fill={c} fillOpacity={0.22} />
          <circle r={3.4} fill="#fff" fillOpacity={0.95} />
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------- LLM evaluation: the reading needle */
const AX = 400;
const AY = 250;
const ARC_R = [60, 110, 160, 210];
const TICKS = Array.from({ length: 36 }, (_, i) => (i / 36) * Math.PI * 2);

function ArcsLife({ c, ptrRef, tickRef }: LifeProps) {
  const needle = useRef<SVGLineElement>(null);
  const wedge = useRef<SVGPathElement>(null);
  const ticks = useRef<(SVGLineElement | null)[]>([]);
  const heads = useRef<(SVGCircleElement | null)[]>([]);
  const ring = useRef<SVGCircleElement>(null);
  useLayoutEffect(() => {
    let th = -Math.PI / 2;
    tickRef.current = (time, dt) => {
      const p = ptrRef.current;
      const target = p.on ? Math.atan2(p.y - AY, p.x - AX) : th + dt * 0.38;
      th += wrap(target - th) * Math.min(1, dt * (p.on ? 7 : 3));
      const at = (r: number, a: number) => `${(AX + Math.cos(a) * r).toFixed(1)} ${(AY + Math.sin(a) * r).toFixed(1)}`;
      needle.current?.setAttribute("x1", (AX + Math.cos(th) * 22).toFixed(1));
      needle.current?.setAttribute("y1", (AY + Math.sin(th) * 22).toFixed(1));
      needle.current?.setAttribute("x2", (AX + Math.cos(th) * 250).toFixed(1));
      needle.current?.setAttribute("y2", (AY + Math.sin(th) * 250).toFixed(1));
      wedge.current?.setAttribute("d", `M ${AX} ${AY} L ${at(250, th - 0.48)} A 250 250 0 0 1 ${at(250, th)} Z`);
      TICKS.forEach((a, i) => {
        const k = Math.max(0, 1 - Math.abs(wrap(a - th)) / 0.55);
        const t = ticks.current[i];
        if (!t) return;
        const r2 = (i % 3 === 0 ? 244 : 237) + k * 10;
        t.setAttribute("x2", (AX + Math.cos(a) * r2).toFixed(1));
        t.setAttribute("y2", (AY + Math.sin(a) * r2).toFixed(1));
        t.setAttribute("stroke-opacity", (0.1 + k * 0.9).toFixed(3));
      });
      ARC_R.forEach((r, i) => {
        const len = 30;
        heads.current[i]?.setAttribute("transform", `rotate(${(((th - len / (2 * r)) * 180) / Math.PI).toFixed(2)} ${AX} ${AY})`);
      });
      const ph = (time % 2.4) / 2.4;
      ring.current?.setAttribute("r", (14 + ph * 46).toFixed(1));
      ring.current?.setAttribute("stroke-opacity", ((1 - ph) * 0.6).toFixed(3));
    };
    return () => {
      tickRef.current = null;
    };
  }, [ptrRef, tickRef]);
  return (
    <g>
      <path ref={wedge} fill={c} fillOpacity={0.1} />
      {TICKS.map((a, i) => (
        <line
          key={i}
          ref={(el) => void (ticks.current[i] = el)}
          x1={AX + Math.cos(a) * 228}
          y1={AY + Math.sin(a) * 228}
          x2={AX + Math.cos(a) * 237}
          y2={AY + Math.sin(a) * 237}
          stroke={c}
          strokeWidth={1.6}
          strokeOpacity={0.1}
          strokeLinecap="round"
        />
      ))}
      {ARC_R.map((r, i) => (
        <circle
          key={r}
          ref={(el) => void (heads.current[i] = el)}
          cx={AX}
          cy={AY}
          r={r}
          fill="none"
          stroke={c}
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeDasharray={`30 ${Math.round(Math.PI * 2 * r)}`}
          style={{ filter: `drop-shadow(0 0 6px ${c})` }}
        />
      ))}
      <line ref={needle} stroke={c} strokeWidth={1.6} strokeOpacity={0.9} strokeLinecap="round" />
      <circle ref={ring} cx={AX} cy={AY} r={14} fill="none" stroke={c} strokeWidth={1.4} />
    </g>
  );
}

/* --------------------------------------------------------------- Production OCR: the scan beam */
const SROW = { y: 214, n: 12 };
const SCW = 44;
const SW = SROW.n * SCW + 36;
const SX0 = 400 - SW / 2;
const SCHARS = Array.from({ length: SROW.n }, (_, k) => ({ x: SX0 + 18 + k * SCW, hit: seeded(17 + k) > 0.28 }));

function ScanLife({ c, ptrRef, tickRef }: LifeProps) {
  const beam = useRef<SVGGElement>(null);
  const boxes = useRef<(SVGRectElement | null)[]>([]);
  const cells = useRef<(SVGRectElement | null)[]>([]);
  useLayoutEffect(() => {
    let bx = 548;
    const lit = SCHARS.map(() => 0);
    tickRef.current = (time, dt) => {
      const p = ptrRef.current;
      const target = p.on ? clamp(p.x, SX0 + 8, SX0 + SW - 8) : 400 + Math.sin(time * 0.62) * (SW / 2 - 26);
      bx += (target - bx) * Math.min(1, dt * (p.on ? 10 : 4));
      beam.current?.setAttribute("transform", `translate(${(bx - 548).toFixed(1)} 0)`);
      SCHARS.forEach((ch, k) => {
        if (!ch.hit) return;
        const mid = ch.x + SCW / 2;
        lit[k] = Math.abs(bx - mid) < SCW / 2 ? 1 : Math.max(0, lit[k] - dt * 0.55);
        const b = boxes.current[k];
        b?.setAttribute("stroke-opacity", (0.18 + lit[k] * 0.82).toFixed(3));
        b?.setAttribute("stroke-width", (1.2 + lit[k] * 1.4).toFixed(2));
        cells.current[k]?.setAttribute("fill-opacity", (lit[k] * 0.42).toFixed(3));
      });
    };
    return () => {
      tickRef.current = null;
    };
  }, [ptrRef, tickRef]);
  return (
    <g>
      {SCHARS.map((ch, k) =>
        ch.hit ? (
          <g key={k}>
            <rect ref={(el) => void (cells.current[k] = el)} x={ch.x + 6} y={SROW.y + 14} width={SCW - 12} height={44} rx={5} fill="#fff" fillOpacity={0} />
            <rect ref={(el) => void (boxes.current[k] = el)} x={ch.x + 2} y={SROW.y + 9} width={SCW - 4} height={54} rx={7} fill="none" stroke={c} strokeOpacity={0.18} strokeWidth={1.2} />
          </g>
        ) : null,
      )}
      <g ref={beam} className="life-beam">
        {[46, 26, 10].map((w, i) => (
          <rect key={i} x={548 - w / 2} y={52} width={w} height={396} rx={w / 2} fill={c} fillOpacity={0.05 + i * 0.07} />
        ))}
        <line x1={548} y1={52} x2={548} y2={448} stroke={c} strokeWidth={2} strokeOpacity={0.9} />
        <line x1={548} y1={52} x2={548} y2={448} stroke="#fff" strokeWidth={0.8} strokeOpacity={0.7} />
      </g>
    </g>
  );
}

/* --------------------------------------------------- The index's four: moving on their own (CSS) */
const vars = (v: Record<string, string | number>) => v as CSSProperties;

function ContourLife({ c }: { c: string }) {
  const lines = Array.from({ length: 9 }, (_, row) => {
    const pts = Array.from({ length: 33 }, (_, i) => {
      const x = (i / 32) * 800;
      const y = 70 + row * 42 + Math.sin(i * 0.4 + row * 0.8) * 20 + Math.sin(i * 0.17 + row) * 14;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return `M ${pts.join(" L ")}`;
  });
  return (
    <g fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round">
      {lines.map((d, i) => (
        <path key={i} d={d} className="life-dash" style={vars({ "--d": `${-i * 0.9}s`, "--s": `${7 + (i % 3)}s` })} />
      ))}
    </g>
  );
}

function MatrixLife({ c }: { c: string }) {
  const cols = 16;
  const rows = 10;
  const pad = 60;
  const cw = (800 - pad * 2) / cols;
  const ch = (500 - pad * 2) / rows;
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (seeded(x * 31 + y * 7) <= 0.62) continue;
      cells.push(<rect key={`${x}-${y}`} className="life-pass" x={pad + x * cw + 2} y={pad + y * ch + 2} width={cw - 4} height={ch - 4} rx={2} fill="#fff" style={vars({ "--d": `${x * 0.14}s` })} />);
    }
  }
  return (
    <g>
      <rect className="life-sweep" x={pad - cw} y={pad - 6} width={cw} height={500 - pad * 2 + 12} rx={6} fill={c} fillOpacity={0.18} />
      {cells}
    </g>
  );
}

function FlowLife({ c }: { c: string }) {
  const st = [120, 290, 460, 630];
  const y = 250;
  const paths = [
    ...st.slice(0, -1).map((x, i) => `M ${x + 26} ${y} C ${x + 90} ${y - 44}, ${st[i + 1] - 90} ${y + 44}, ${st[i + 1] - 26} ${y}`),
    ...[y - 70, y + 70].map((yy) => `M ${st[1] + 20} ${y} C ${st[1] + 80} ${yy}, ${st[2] - 80} ${yy}, ${st[2] - 20} ${y}`),
  ];
  return (
    <g>
      {paths.map((d, i) => (
        <circle key={i} r={i < 3 ? 5 : 3.5} fill="#fff" fillOpacity={0.9}>
          <animateMotion dur={`${1.6 + (i % 3) * 0.35}s`} begin={`${i * 0.45}s`} repeatCount="indefinite" path={d} />
        </circle>
      ))}
      {st.map((x, i) => (
        <circle key={`s${i}`} cx={x} cy={y} r={26} fill="none" stroke={c} strokeWidth={2} className="life-beat" style={vars({ "--d": `${i * 0.4}s` })} />
      ))}
    </g>
  );
}

function ScatterLife({ c }: { c: string }) {
  const pts = Array.from({ length: 46 }, (_, i) => {
    const x = 90 + seeded(i) * 620;
    const base = 420 - ((x - 90) / 620) * 300;
    return { x, y: base + (seeded(i + 99) - 0.5) * 120, r: 3 + seeded(i + 7) * 4 };
  });
  return (
    <g>
      <line x1={90} y1={420} x2={710} y2={120} stroke={c} strokeWidth={3} strokeLinecap="round" className="life-draw" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r + 1.5} fill="#fff" className="life-twinkle" style={vars({ "--d": `${(seeded(i + 41) * 3).toFixed(2)}s` })} />
      ))}
    </g>
  );
}

const LIVES: Partial<Record<Motif, (p: LifeProps) => React.ReactNode>> = {
  graph: GraphLife,
  arcs: ArcsLife,
  scan: ScanLife,
  contour: ContourLife,
  matrix: MatrixLife,
  flow: FlowLife,
  scatter: ScatterLife,
};

export function CoverLife({ slug, hue }: { slug: string; hue: number }) {
  const enhanced = useEnhancedMotion();
  const low = useLowPower();
  const svgRef = useRef<SVGSVGElement>(null);
  const ptrRef = useRef<Ptr>({ x: W / 2, y: H / 2, on: false });
  const tickRef = useRef<((t: number, dt: number) => void) | null>(null);
  const on = enhanced && !low;

  useEffect(() => {
    const svg = svgRef.current;
    const host = svg?.closest<HTMLElement>(".brand-cover");
    if (!on || !svg || !host) return;
    host.dataset.live = "";
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const s = Math.max(r.width / W, r.height / H);
      ptrRef.current = { x: (e.clientX - r.left - (r.width - W * s) / 2) / s, y: (e.clientY - r.top - (r.height - H * s) / 2) / s, on: true };
    };
    const leave = () => {
      ptrRef.current = { ...ptrRef.current, on: false };
    };
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    // Frames only while the cover is on screen and the tab is visible.
    let raf = 0;
    let last = 0;
    let visible = false;
    const t0 = performance.now();
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      tickRef.current?.((now - t0) / 1000, dt);
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(host);
    const vis = () => start();
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      delete host.dataset.live;
    };
  }, [on]);

  const motif = motifForSlug[slug];
  const Life = motif ? LIVES[motif] : undefined;
  if (!on || !Life) return null;
  const c = `hsl(${hue} 70% 52%)`;
  return (
    <svg ref={svgRef} className="cover-zoom cover-life" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <Life c={c} ptrRef={ptrRef} tickRef={tickRef} />
    </svg>
  );
}
