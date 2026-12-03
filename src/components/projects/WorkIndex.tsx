"use client";

import { useRef, useState, ViewTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";
import { logos } from "@/content/logos";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { BrandCover } from "@/components/ui/BrandCover";
import { useEnhancedMotion, useFinePointer } from "@/lib/useEnhancedMotion";

const follow = { stiffness: 260, damping: 28, mass: 0.6 };

/**
 * An editorial index of projects. With a mouse, hovering a row brings up a
 * live preview of its cover that follows the pointer (spring-smoothed, swinging
 * with horizontal velocity) while the other rows recede. Titles morph into the
 * case-study heading on navigation. Touch shows an inline thumbnail instead.
 */
export function WorkIndex({ items, start = 1 }: { items: Project[]; start?: number }) {
  const enhanced = useEnhancedMotion();
  const fine = useFinePointer();
  const [active, setActive] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const lastX = useRef(0);
  const x = useSpring(0, follow);
  const y = useSpring(0, follow);
  const rotate = useSpring(0, { stiffness: 180, damping: 18 });
  const preview = enhanced && fine;
  const activeProject = items.find((p) => p.slug === active);

  return (
    <div
      ref={wrapRef}
      className="windex"
      data-active={(preview && active) || undefined}
      onPointerMove={(e) => {
        if (!preview || !wrapRef.current) return;
        const r = wrapRef.current.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
        rotate.set(Math.max(-14, Math.min(14, (e.clientX - lastX.current) * 0.7)));
        lastX.current = e.clientX;
      }}
      onPointerLeave={() => setActive(null)}
    >
      <ul>
        {items.map((p, i) => (
          <li key={p.slug} id={`project-${p.slug}`} className="windex-item">
            <Link
              href={`/work/${p.slug}`}
              className="windex-row"
              data-on={active === p.slug || undefined}
              onPointerEnter={() => setActive(p.slug)}
              onFocus={() => setActive(p.slug)}
              onBlur={() => setActive(null)}
              data-cursor="Open"
            >
              <span className="windex-num">{String(i + start).padStart(2, "0")}</span>
              <span className="windex-main">
                <ViewTransition name={`title-${p.slug}`} share="morph" default="none">
                  <span className="windex-title">{p.shortTitle}</span>
                </ViewTransition>
                <span className="windex-tagline">{p.tagline}</span>
              </span>
              <span className="windex-meta">
                <span className="chip">{p.kind}</span>
                <span className="windex-org">
                  <CompanyLogo spec={logos[p.logoKey]} size={26} />
                  {p.period}
                </span>
              </span>
              <ArrowUpRight className="windex-arrow" size={28} aria-hidden />
              <span className="windex-thumb" aria-hidden>
                <BrandCover slug={p.slug} hue={Number(p.accentHue ?? 210)} plate="44px" className="aspect-[16/9] w-full" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {preview && (
        <motion.div className="windex-preview" style={{ x, y, rotate }} aria-hidden>
          <AnimatePresence>
            {activeProject && (
              <motion.div
                key={activeProject.slug}
                className="windex-preview-card"
                initial={{ opacity: 0, scale: 0.82, clipPath: "inset(45% 0% 45% 0% round 26px)" }}
                animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 26px)" }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
                transition={{ type: "spring", bounce: 0.16, duration: 0.55 }}
              >
                <BrandCover
                  slug={activeProject.slug}
                  hue={Number(activeProject.accentHue ?? 210)}
                  plate="64px"
                  live
                  className="aspect-[16/10] w-full"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
