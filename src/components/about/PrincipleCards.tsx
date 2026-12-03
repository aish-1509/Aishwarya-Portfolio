"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

export type Principle = { k: string; t: string; d: string; example: string; source: string };

/**
 * Principles as cards that turn over to show where each one was actually
 * applied. A real toggle button per card (keyboard + touch); in Focus mode /
 * reduced motion both faces simply stack, no 3D.
 */
export function PrincipleCards({ items }: { items: Principle[] }) {
  const enhanced = useEnhancedMotion();
  const [flipped, setFlipped] = useState<Set<string>>(new Set());
  const toggle = (k: string) =>
    setFlipped((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  if (!enhanced) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((p) => (
          <article key={p.k} className="bento-card p-8">
            <span className="text-[1.1rem] font-semibold tabular-nums" style={{ color: "var(--accent)" }}>{p.k}</span>
            <h3 className="bento-title mt-3">{p.t}</h3>
            <p className="case-text mt-3">{p.d}</p>
            <p className="mt-5 text-[0.98rem]" style={{ color: "var(--fg)" }}>
              <span className="annot-label">In practice · {p.source}</span>
              {p.example}
            </p>
          </article>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {items.map((p, i) => {
        const on = flipped.has(p.k);
        return (
          <div key={p.k} className="flip" style={{ perspective: 1400 }}>
            <motion.div
              className="flip-inner"
              animate={{ rotateY: on ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 16, mass: 0.9 }}
            >
              <div className="flip-face bento-card spotlight" aria-hidden={on} inert={on}>
                <span className="text-[1.1rem] font-semibold tabular-nums" style={{ color: "var(--accent)" }}>{p.k}</span>
                <h3 className="bento-title mt-3">{p.t}</h3>
                <p className="case-text mt-3">{p.d}</p>
                <button type="button" className="hint-chip mt-auto self-start" onClick={(event) => {
                    const card = event.currentTarget.closest(".flip");
                    toggle(p.k);
                    requestAnimationFrame(() => card?.querySelector<HTMLButtonElement>(".flip-face:not([inert]) button")?.focus({ preventScroll: true }));
                  }} aria-expanded={on} data-cursor="Turn">
                  See it in practice
                </button>
              </div>
              <div className="flip-face flip-back inverse" aria-hidden={!on} inert={!on} style={{ background: `hsl(${210 + i * 28} 60% 14%)` }}>
                <span className="annot-label">In practice · {p.source}</span>
                <p className="mt-3 text-[clamp(1.15rem,1.6vw,1.45rem)] leading-[1.45] pretty">{p.example}</p>
                <button type="button" className="hint-chip mt-auto self-start" onClick={(event) => {
                    const card = event.currentTarget.closest(".flip");
                    toggle(p.k);
                    requestAnimationFrame(() => card?.querySelector<HTMLButtonElement>(".flip-face:not([inert]) button")?.focus({ preventScroll: true }));
                  }} aria-label={`Back to: ${p.t}`} style={{ color: "#f5f5f7" }}>
                  <RotateCcw size={14} aria-hidden /> Back
                </button>
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
