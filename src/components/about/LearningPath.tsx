"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { logos } from "@/content/logos";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { scrollSpring } from "@/lib/motion";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

export type Step = { logoKey: string; period: string; title: string; detail: string; fact: string };

/**
 * The learning path as a connected journey: a line draws between the stops as
 * the section scrolls through, and each stop lights up when the line reaches
 * it. Static (fully drawn) in Focus mode / reduced motion.
 */
export function LearningPath({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const enhanced = useEnhancedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "center 0.45"] });
  const p = useSpring(scrollYProgress, scrollSpring);
  const draw = useTransform(p, [0, 1], [0, 1]);

  return (
    <div ref={ref} className="lpath">
      <div className="lpath-line" aria-hidden>
        <motion.span style={{ "--draw": enhanced ? draw : 1 } as unknown as React.CSSProperties} />
      </div>
      <ol className="lpath-steps">
        {steps.map((s, i) => (
          <Stop key={s.title} step={s} i={i} n={steps.length} p={p} enhanced={enhanced} />
        ))}
      </ol>
    </div>
  );
}

function Stop({ step, i, n, p, enhanced }: { step: Step; i: number; n: number; p: ReturnType<typeof useSpring>; enhanced: boolean }) {
  const at = n === 1 ? 0 : i / (n - 1);
  const lit = useTransform(p, [Math.max(0, at - 0.12), at], [0.35, 1]);
  const y = useTransform(p, [Math.max(0, at - 0.12), at], [24, 0]);
  return (
    <motion.li className="lpath-step" style={enhanced ? { opacity: lit, y } : undefined}>
      <span className="lpath-node" aria-hidden />
      <div className="spotlight bento-card h-full p-7">
        <CompanyLogo spec={logos[step.logoKey]} size={46} maxAspect={2.4} />
        <p className="t-caption mt-5 tabular-nums">{step.period}</p>
        <h3 className="bento-title mt-2">{step.title}</h3>
        <p className="case-text mt-2">{step.detail}</p>
        <p className="mt-4 text-[0.98rem] font-semibold" style={{ color: "var(--accent)" }}>
          {step.fact}
        </p>
      </div>
    </motion.li>
  );
}
