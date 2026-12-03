"use client";

import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { chapters, chaptersInDomain, chaptersWithSkill } from "@/content/career";
import { domainById, domains, skillById, skills } from "@/content/skills";
import { litTest, useCareer } from "@/components/career/store";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/**
 * Explore by technology: pick a domain (then, optionally, one of its skills)
 * and every chapter that used it lights up — in every arrangement and in the
 * list. Counts are chapters, from verified role → skill links.
 */
export function FilterBar() {
  const { s, d, present } = useCareer();
  const f = s.filter;
  const activeDomain = f?.type === "domain" ? f.id : f?.type === "skill" ? skillById(f.id)?.domain : undefined;
  const domainSkills = activeDomain
    ? skills.filter((k) => k.domain === activeDomain && chaptersWithSkill(k.id).length > 0)
    : [];
  const shown = chapters.filter(litTest(s, present)).length;
  const toggle = (next: NonNullable<typeof f>) =>
    d({ type: "filter", filter: f && f.type === next.type && f.id === next.id ? null : next });

  return (
    <div className="filters">
      <div className="filters-row" role="group" aria-label="Light up chapters by domain">
        <span className="filters-k">Technology</span>
        {domains.map((dm) => {
          const n = chaptersInDomain(dm.id).length;
          const on = activeDomain === dm.id;
          return (
            <button
              key={dm.id}
              type="button"
              className="dom-chip"
              data-on={on || undefined}
              aria-pressed={f?.type === "domain" && f.id === dm.id}
              style={vars({ "--dom": dm.color })}
              onClick={() => toggle({ type: "domain", id: dm.id })}
            >
              <span className="dom-dot" aria-hidden />
              {dm.label}
              <span className="dom-n">{n}</span>
            </button>
          );
        })}
        <AnimatePresence>
          {f && (
            <motion.button
              type="button"
              className="filters-clear"
              onClick={() => d({ type: "filter", filter: null })}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <X size={14} aria-hidden /> Clear
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence initial={false}>
        {activeDomain && (
          <motion.div
            key={activeDomain}
            className="filters-row filters-skills"
            role="group"
            aria-label={`${domainById(activeDomain).label} skills`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          >
            {domainSkills.map((k) => (
              <button
                key={k.id}
                type="button"
                className="skill-chip"
                aria-pressed={f?.type === "skill" && f.id === k.id}
                style={vars({ "--dom": domainById(k.domain).color })}
                onClick={() => toggle({ type: "skill", id: k.id })}
              >
                {k.label}
                <span className="skill-chip-n">{chaptersWithSkill(k.id).length}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">
        {f ? `${shown} of ${chapters.length} chapters match.` : ""}
      </p>
    </div>
  );
}
