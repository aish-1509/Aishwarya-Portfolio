"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { useEnhancedMotion, useMediaQuery } from "@/lib/useEnhancedMotion";

/**
 * The golden thread: one line that runs through the whole of /roots — ornamental in Woraiyur, flowing in
 * Bangalore, gathering into a point of light at the birth, straightening in Singapore into the time axis
 * that hands on to the career river. Each section draws its own stretch, entering where the last one left
 * off, so the line reads as one.
 *
 * Paths are written in a 0–100 square and scaled to the box's real size, so the stroke keeps its width and
 * the drawn length is exact. The line draws with the scroll — forward and back alike — and a small light
 * travels at its tip. Server, Focus mode and reduced motion: drawn in full, still.
 */

type Paths = string | readonly string[];

/** Scale an absolute path (M L H V C S Q T Z) from the 0–100 square to w × h. */
export function scalePath(d: string, w: number, h: number) {
  const sx = w / 100;
  const sy = h / 100;
  const out: string[] = [];
  const re = /([MLHVCSQTZ])([^MLHVCSQTZ]*)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(d))) {
    const cmd = m[1].toUpperCase();
    const nums = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
    const scaled = nums.map((n, i) => (cmd === "H" ? n * sx : cmd === "V" ? n * sy : i % 2 === 0 ? n * sx : n * sy));
    out.push(cmd + scaled.map((n) => +n.toFixed(1)).join(" "));
  }
  return out.join("");
}

const list = (p?: Paths) => (p === undefined ? [] : typeof p === "string" ? [p] : [...p]);

export function Thread({
  d,
  dNarrow,
  className,
  offset = ["start 0.8", "end 0.45"],
  head = true,
  spring = true,
}: {
  /** One path, or several strands drawn together. */
  d: Paths;
  /** The path(s) on narrow screens (≤ 760 px), where the thread keeps to the left edge. */
  dNarrow?: Paths;
  className?: string;
  /** Scroll offsets over which the line draws (Motion `useScroll`). */
  offset?: [string, string];
  head?: boolean;
  spring?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const tip = useRef<SVGCircleElement>(null);
  const enhanced = useEnhancedMotion();
  const narrow = useMediaQuery("(max-width: 760px)");
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize((s) => (s && Math.abs(s.w - width) < 0.5 && Math.abs(s.h - height) < 0.5 ? s : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: box, offset: offset as never });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const progress = spring ? smooth : scrollYProgress;
  const drawn = useTransform(progress, (v) => Math.min(1, Math.max(0, v)));

  // The light at the tip of the line: where the first strand currently ends.
  const place = (v: number) => {
    const t = tip.current;
    const path = svg.current?.querySelector<SVGPathElement>("path.r-thread-line");
    if (!t || !path) return;
    const len = path.getTotalLength();
    const pt = path.getPointAtLength(Math.min(1, Math.max(0, v)) * len);
    t.setAttribute("cx", pt.x.toFixed(1));
    t.setAttribute("cy", pt.y.toFixed(1));
    t.style.opacity = v > 0.002 && v < 0.998 ? "1" : "0";
  };
  useMotionValueEvent(drawn, "change", place);
  useEffect(() => {
    if (enhanced && size) place(drawn.get());
  });

  const strands = list(narrow && dNarrow ? dNarrow : d);
  const live = enhanced && size;

  return (
    <div ref={box} className={`r-thread${className ? ` ${className}` : ""}`} aria-hidden>
      {size ? (
        <svg ref={svg} viewBox={`0 0 ${size.w.toFixed(1)} ${size.h.toFixed(1)}`} width={size.w} height={size.h}>
          {strands.map((p, i) => {
            const dd = scalePath(p, size.w, size.h);
            return (
              <g key={`${narrow}-${i}`}>
                {live ? (
                  <>
                    <motion.path className="r-thread-glow" d={dd} style={{ pathLength: drawn }} />
                    <motion.path className="r-thread-line" d={dd} style={{ pathLength: drawn }} />
                  </>
                ) : (
                  <>
                    <path className="r-thread-glow" d={dd} />
                    <path className="r-thread-line" d={dd} />
                  </>
                )}
              </g>
            );
          })}
          {live && head && <circle ref={tip} className="r-thread-tip" r={3.2} cx={-10} cy={-10} />}
        </svg>
      ) : (
        // Before the box is measured (and on the server): the same lines, stretched to fit, fully drawn.
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {list(d).map((p, i) => (
            <path key={`w${i}`} className="r-thread-line r-thread-wide" d={p} vectorEffect="non-scaling-stroke" />
          ))}
          {list(dNarrow ?? d).map((p, i) => (
            <path key={`n${i}`} className="r-thread-line r-thread-narrow" d={p} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      )}
    </div>
  );
}
