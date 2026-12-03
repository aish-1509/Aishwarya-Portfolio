"use client";

import { useRef, type ReactNode } from "react";
import { motion, useSpring } from "motion/react";
import { useEnhancedMotion, useFinePointer } from "@/lib/useEnhancedMotion";

const pull = { stiffness: 240, damping: 15, mass: 0.55 }; // a touch of overshoot — it was pulled

/**
 * Magnetic: the child leans toward a fine pointer while it's within the
 * (slightly enlarged) hit area, and springs home on leave. Transform-only;
 * inert on touch, in Focus mode and under reduced motion.
 */
export function Magnetic({
  children,
  strength = 0.32,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const enhanced = useEnhancedMotion();
  const fine = useFinePointer();
  const on = enhanced && fine;
  const x = useSpring(0, pull);
  const y = useSpring(0, pull);

  return (
    <motion.span
      ref={ref}
      className={`magnetic ${className ?? ""}`}
      style={on ? { x, y } : undefined}
      onPointerMove={(e) => {
        if (!on || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
