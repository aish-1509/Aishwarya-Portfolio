"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/content/profile";
import { logos } from "@/content/logos";
import { projectBySlug } from "@/content/projects";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";
import { VizArt, vizCaption, type Viz } from "@/components/sections/ImpactViz";

type Metric = (typeof profile.impact)[number];

/** Each figure's picture — presentation, so it lives here and not in the content. */
const VIZ: Record<string, Viz> = {
  "lower peak GPU memory": { kind: "reduce", by: 0.35 },
  "character accuracy, live line": { kind: "misreads", of: 500 },
  "less QA preparation time": { kind: "reduce", by: 0.6 },
  "context lengths evaluated": { kind: "range", from: 32_000, to: 128_000, max: 128_000 },
  "complexes · 10-fold GroupKFold": { kind: "folds", n: 577, k: 10 },
  "less manual inspection time": { kind: "reduce", by: 0.5 },
  "fewer support tickets": { kind: "tickets", of: 10, fewer: 3 },
  "national survey respondents": { kind: "people", n: 3148, per: 10 },
};

const vars = (v: Record<string, string | number>) => v as CSSProperties;

function NumberCard({
  m,
  beat,
  hot,
  onHot,
}: {
  m: Metric;
  /** Bumps when this card's project is pointed at — every card of it plays again. */
  beat: number;
  hot: string | null;
  onHot: (project: string | null, el?: HTMLElement) => void;
}) {
  const enhanced = useEnhancedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const vizRef = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const [inView, setInView] = useState(false);
  const p = projectBySlug(m.project);
  const c = `hsl(${Number(p?.accentHue ?? 210)} 74% 60%)`;
  const viz = VIZ[m.label];
  const caption = viz ? vizCaption(viz) : null;

  // Play in once it's properly on screen; the ongoing ones (the folds) run only while it is.
  useEffect(() => {
    const el = ref.current;
    if (!el || !enhanced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enhanced]);

  // Pointing at this project plays the picture again — in place: restarting its animations rather than
  // remounting it, so a press that lands mid-replay still becomes a click.
  useEffect(() => {
    if (!beat) return;
    for (const a of vizRef.current?.getAnimations({ subtree: true }) ?? []) {
      a.currentTime = 0;
      a.play();
    }
  }, [beat]);

  // still: the final picture (Focus, reduced motion, no JS) · wait: not yet seen · play: played in (and again
  // on every hover) · live: the ongoing part runs — only while on screen or pointed at.
  const state = !enhanced
    ? { "data-still": "" }
    : !seen
      ? { "data-wait": "" }
      : { "data-play": "", ...(inView || hot === m.project ? { "data-live": "" } : {}) };
  return (
    <Link
      ref={ref}
      href={`/work/${m.project}`}
      className="num-card spotlight"
      style={vars({ "--c": c, "--accent": c })}
      data-cursor="Open"
      data-kin={hot === m.project || undefined}
      data-dim={(hot && hot !== m.project) || undefined}
      aria-label={`${m.value} ${m.label} — ${m.context}. Open ${p?.shortTitle ?? "the project"}.`}
      onPointerEnter={(e) => onHot(m.project, e.currentTarget)}
      onPointerLeave={() => onHot(null)}
      onFocus={(e) => onHot(m.project, e.currentTarget)}
      onBlur={() => onHot(null)}
    >
      <span className="num-top">
        {/* The longest figure (32K–128K) takes a size its card can hold on one line. */}
        <span className="metric-value" data-long={m.value.replace(/\s/g, "").length >= 8 || undefined}>
          {m.value}
        </span>
        <ArrowUpRight className="num-arrow" size={20} aria-hidden />
      </span>
      <span className="num-label">{m.label}</span>
      {viz && (
        <span ref={vizRef} className="num-viz" data-kind={viz.kind} {...state} aria-hidden>
          <VizArt viz={viz} />
        </span>
      )}
      {caption && <span className="num-cap">{caption}</span>}
      <span className="num-src">
        <CompanyLogo spec={logos[m.logoKey]} size={28} maxAspect={2.6} />
        <span className="pretty">{m.context}</span>
      </span>
    </Link>
  );
}

/**
 * In numbers — each figure pinned to the work that produced it, and drawn: a picture made from the
 * number itself plays in as it arrives and again on hover. Pointing at one lights every figure from
 * the same project (the rest recede) and moves a soft light in its colour behind the grid; each opens
 * its case study. Values are shown as they are — nothing counts up.
 */
export function Impact() {
  const grid = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [beats, setBeats] = useState<Record<string, number>>({});
  const onHot = (project: string | null, el?: HTMLElement) => {
    setHot(project);
    if (!project) return;
    setBeats((b) => ({ ...b, [project]: (b[project] ?? 0) + 1 }));
    const g = grid.current;
    if (g && el) {
      const gr = g.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      g.style.setProperty("--gx", `${r.left + r.width / 2 - gr.left}px`);
      g.style.setProperty("--gy", `${r.top + r.height / 2 - gr.top}px`);
      g.style.setProperty("--gc", getComputedStyle(el).getPropertyValue("--c"));
    }
  };
  return (
    <section id="evidence" data-section="The work" className="section" style={{ scrollMarginTop: "var(--nav-h)" }}>
      <div className="container-wide">
        <SectionHeader
          eyebrow="In numbers"
          title="Numbers that mean something — each tied to the work that produced it."
          lead="No vanity metrics. Every figure below belongs to a specific project, not to a team or a company."
        />

        <div ref={grid} className="num-grid mt-16 md:mt-20" data-hot={hot || undefined}>
          {profile.impact.map((m, i) => (
            <Reveal key={m.label} delay={(i % 4) * 80} className="h-full">
              <NumberCard m={m} beat={beats[m.project] ?? 0} hot={hot} onHot={onHot} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
