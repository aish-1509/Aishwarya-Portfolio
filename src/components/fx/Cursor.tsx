"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useEnhancedMotion, useFinePointer } from "@/lib/useEnhancedMotion";

const INTERACTIVE = "a, button, [role='tab'], [role='option'], input, select, textarea, label, summary, [data-cursor]";

type State = { hover: boolean; label: string | null; down: boolean; hidden: boolean };

function CursorInner() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const rx = useSpring(x, { stiffness: 420, damping: 36, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 420, damping: 36, mass: 0.5 });
  const [s, setS] = useState<State>({ hover: false, label: null, down: false, hidden: true });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setS((p) => (p.hidden ? { ...p, hidden: false } : p));
    };
    const over = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(INTERACTIVE) as HTMLElement | null;
      const label = el?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? null;
      setS((p) => (p.hover === !!el && p.label === label ? p : { ...p, hover: !!el, label }));
    };
    const down = () => setS((p) => ({ ...p, down: true }));
    const up = () => setS((p) => ({ ...p, down: false }));
    const leave = () => setS((p) => ({ ...p, hidden: true }));
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [x, y]);

  const state = s.label ? "label" : s.hover ? "hover" : "idle";
  return (
    <div aria-hidden className="cursor-layer" data-hidden={s.hidden || undefined}>
      <motion.div className="cursor-dot" style={{ x, y }} data-down={s.down || undefined} />
      <motion.div className="cursor-ring" style={{ x: rx, y: ry }} data-state={state} data-down={s.down || undefined}>
        {s.label && <span className="cursor-label">{s.label}</span>}
      </motion.div>
    </div>
  );
}

/**
 * A soft dot and a trailing ring that grow over anything interactive and can
 * carry a short label (`data-cursor="View"`). The native cursor stays — this
 * only adds feedback. Mouse only; off in Focus mode and under reduced motion.
 */
export function Cursor() {
  const enhanced = useEnhancedMotion();
  const fine = useFinePointer();
  return enhanced && fine ? <CursorInner /> : null;
}
