"use client";

import { Children, Fragment, useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { scrollSpring } from "@/lib/motion";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

function StackCard({ p, i, n, live, children }: { p: MotionValue<number>; i: number; n: number; live: boolean; children: ReactNode }) {
  // 0 → 1 while the next card slides over this one.
  const cover = useTransform(p, (v) => Math.min(1, Math.max(0, v * (n - 1) - i)));
  const scale = useTransform(cover, [0, 1], [1, 0.86]);
  const rotateX = useTransform(cover, [0, 1], [0, 7]);
  const dim = useTransform(cover, [0, 1], [0, 0.62]);
  const last = i === n - 1;
  return (
    <div className="stack-item" style={{ "--i": i } as CSSProperties}>
      <motion.div className="stack-card" style={live && !last ? { scale, rotateX, transformPerspective: 1600 } : undefined}>
        {children}
        {live && !last && <motion.div className="stack-dim" style={{ opacity: dim }} aria-hidden />}
      </motion.div>
    </div>
  );
}

/**
 * The featured projects as a pinned deck: each card holds the screen, then
 * tilts back, shrinks and dims as the next one slides over it. Driven by the
 * (non-sticky) container's spring-smoothed scroll progress. Pins only where
 * the cards fit the viewport (CSS); otherwise — and in Focus mode / reduced
 * motion — it's a plain list.
 */
export function WorkStack({ children, anchors = [] }: { children: ReactNode; anchors?: string[] }) {
  const enhanced = useEnhancedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, scrollSpring);
  return (
    <div ref={ref} className={`stack${enhanced ? " is-live" : ""}`}>
      {items.map((child, i) => (
        <Fragment key={i}>
          {/* A card is sticky in the deck, so links aim at this mark — its own place in the flow. */}
          {anchors[i] && <span id={anchors[i]} className="stack-anchor" aria-hidden />}
          <StackCard p={p} i={i} n={items.length} live={enhanced}>
            {child}
          </StackCard>
        </Fragment>
      ))}
    </div>
  );
}
