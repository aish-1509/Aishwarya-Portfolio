"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";

/**
 * A sticky chapter rail for long reads: the section in view is marked by a
 * gliding indicator. Plain anchor links underneath, so it works without JS and
 * smooth-scrolls via the site's scroll handling.
 */
export function CaseNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [items]);

  return (
    <nav aria-label="Case study sections" className="case-nav">
      <ol>
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} aria-current={active === it.id ? "true" : undefined} className="case-nav-link">
              {active === it.id && (
                <motion.span layoutId="case-nav-dot" className="case-nav-dot" transition={{ type: "spring", bounce: 0.25, duration: 0.5 }} />
              )}
              <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
