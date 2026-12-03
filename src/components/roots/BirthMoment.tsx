"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { scalePath as scale } from "@/components/roots/Thread";
import { useEnhancedMotion, useMediaQuery } from "@/lib/useEnhancedMotion";

/**
 * The beginning. The two strands that came down from the lamp — through Woraiyur and Bangalore — draw
 * together as you scroll and gather into one point of light; then the words arrive, and a single thread
 * goes on from there. Every step is tied to the scroll, so it plays back as you scroll up. No confetti,
 * no sound: a held breath and a light. Server, Focus mode and reduced motion: the moment, still.
 */

const W = {
  a: "M47 0 C47 12 44.5 21 46 29 C47.2 34.5 49.3 37.4 50 39",
  b: "M53 0 C53 12 55.5 21 54 29 C52.8 34.5 50.7 37.4 50 39",
  out: "M50 91 V100",
};
const N = {
  a: "M4 0 C4 10 8 16 20 22 C34 28 45 30 50 32",
  b: "M6 0 C6 12 12 18 24 24 C37 29 46 31 50 32",
  out: "M50 93 V100",
};
const POINT = { wide: [50, 39], narrow: [50, 32] } as const;

function Rise({ at, p, live, children, className }: { at: number; p: MotionValue<number>; live: boolean; children: ReactNode; className?: string }) {
  const o = useTransform(p, [at, at + 0.1], [0, 1], { clamp: true });
  const y = useTransform(p, [at, at + 0.12], [14, 0], { clamp: true });
  if (!live) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} style={{ opacity: o, y }}>
      {children}
    </motion.div>
  );
}

export function BirthMoment({ children, kicker }: { children: ReactNode; kicker: ReactNode }) {
  const core = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const enhanced = useEnhancedMotion();
  const narrow = useMediaQuery("(max-width: 760px)");
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // From the moment the stage starts to rise into view (so the strands are already drawing as it arrives)
  // to the end of its hold: the strands meet as it settles, then the light, then the words.
  const { scrollYProgress } = useScroll({ target: core, offset: ["start end", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.5 });
  const strands = useTransform(p, [0.02, 0.5], [0, 1], { clamp: true });
  const light = useTransform(p, [0.44, 0.54], [0, 1], { clamp: true });
  const lightScale = useTransform(p, [0.44, 0.54], [0.15, 1], { clamp: true });
  const ring = useTransform(p, [0.48, 0.66], [0.5, 2.6], { clamp: true });
  const ringO = useTransform(p, [0.48, 0.54, 0.66], [0, 0.6, 0], { clamp: true });
  const out = useTransform(p, [0.7, 0.95], [0, 1], { clamp: true });

  const live = enhanced && size;
  const paths = narrow ? N : W;
  const [px, py] = narrow ? POINT.narrow : POINT.wide;

  return (
    <div ref={core} className="r-birth-core" data-tone="night">
      <div ref={stage} className="r-birth-stage">
        {size && (
          <svg className="r-birth-svg" viewBox={`0 0 ${size.w.toFixed(1)} ${size.h.toFixed(1)}`} aria-hidden>
            {[paths.a, paths.b].map((d, i) => (
              <g key={`${narrow}${i}`}>
                {live ? (
                  <>
                    <motion.path className="r-thread-glow" d={scale(d, size.w, size.h)} style={{ pathLength: strands }} />
                    <motion.path className="r-thread-line" d={scale(d, size.w, size.h)} style={{ pathLength: strands }} />
                  </>
                ) : (
                  <>
                    <path className="r-thread-glow" d={scale(d, size.w, size.h)} />
                    <path className="r-thread-line" d={scale(d, size.w, size.h)} />
                  </>
                )}
              </g>
            ))}
            {live ? (
              <motion.path className="r-thread-line" d={scale(paths.out, size.w, size.h)} style={{ pathLength: out }} />
            ) : (
              <path className="r-thread-line" d={scale(paths.out, size.w, size.h)} />
            )}
          </svg>
        )}
        <div className="r-birth-point" style={{ left: `${px}%`, top: `${py}%` }} aria-hidden>
          {live ? (
            <>
              <motion.span className="r-birth-ring" style={{ scale: ring, opacity: ringO }} />
              <motion.span className="r-birth-glow" style={{ opacity: light, scale: lightScale }} />
              <motion.span className="r-birth-core-dot" style={{ opacity: light, scale: lightScale }} />
            </>
          ) : (
            <>
              <span className="r-birth-glow" />
              <span className="r-birth-core-dot" />
            </>
          )}
        </div>
        <div className="r-birth-text" style={{ top: `calc(${py}% + clamp(44px, 7vh, 72px))` }}>
          <Rise at={0.5} p={p} live={!!live} className="r-birth-kicker">
            {kicker}
          </Rise>
          <Rise at={0.53} p={p} live={!!live}>
            {children}
          </Rise>
        </div>
      </div>
    </div>
  );
}
