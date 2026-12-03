"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { scrollSpring } from "@/lib/motion";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/**
 * Grows its content from `from` to full size as it travels from the bottom of
 * the viewport to the centre — spring-smoothed, transform-only. Renders as a
 * plain wrapper on the server and under reduced motion.
 */
export function ScrollScale({
  children,
  className,
  from = 0.9,
}: {
  children: ReactNode;
  className?: string;
  from?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const enhanced = useEnhancedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, scrollSpring);
  const scale = useTransform(p, [0, 1], [from, 1]);
  return (
    <motion.div ref={ref} className={className} style={enhanced ? { scale } : undefined}>
      {children}
    </motion.div>
  );
}
