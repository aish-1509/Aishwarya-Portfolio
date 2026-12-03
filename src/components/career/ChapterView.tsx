"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { chapterById, chapters, chaptersWithSkill, KIND, linksOf, projectsOf, skillsOf, type Chapter } from "@/content/career";
import { domainById, skillById } from "@/content/skills";
import { Orb } from "@/components/career/Stage";
import { useCareer } from "@/components/career/store";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/**
 * A chapter, opened in place of the universe. Its mark flies in from its node
 * (shared element) and flies back on close; focus returns to that node.
 * Arrow keys step through chapters, Escape closes.
 */
export function ChapterView({ chapter: c }: { chapter: Chapter }) {
  const { d } = useCareer();
  const head = useRef<HTMLHeadingElement>(null);
  const index = chapters.findIndex((x) => x.id === c.id);

  useEffect(() => {
    head.current?.focus({ preventScroll: true });
  }, [c.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, [role=slider], [role=radiogroup]")) return;
      if (e.key === "Escape") d({ type: "close" });
      else if (e.key === "ArrowRight") d({ type: "step", dir: 1 });
      else if (e.key === "ArrowLeft") d({ type: "step", dir: -1 });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [d]);

  // On close, hand focus back to the chapter's node in the universe.
  useEffect(() => {
    const id = c.id;
    return () => {
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`.u-node[data-chapter="${id}"]`)?.focus({ preventScroll: true }));
    };
  }, [c.id]);

  const skillList = skillsOf(c);
  const related = linksOf(c.id).map((l) => ({ other: chapterById(l.a === c.id ? l.b : l.a)!, link: l }));

  return (
    <motion.article
      key={c.id}
      className="chapter"
      style={vars({ "--c0": c.palette[0], "--c1": c.palette[1], "--kind": KIND[c.kind].color })}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      aria-labelledby="chapter-title"
      data-lenis-prevent
    >
      <header className="chapter-head">
        <Orb c={c} layoutId={`orb-${c.id}`} size={44} />
        <div className="min-w-0">
          <p className="chapter-kicker tabular-nums">
            {c.now ? "Now" : KIND[c.kind].label} · {c.period} · {c.location}
          </p>
          <h3 id="chapter-title" ref={head} tabIndex={-1} className="chapter-title balance">
            {c.title}
          </h3>
          <p className="chapter-org">{c.org}</p>
          {c.engagement && <p className="chapter-engagement">{c.engagement}</p>}
          {!!c.tags?.length && (
            <ul className="chapter-tags" aria-label="Focus">
              {c.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="chapter-nav">
          <button type="button" onClick={() => d({ type: "step", dir: -1 })} aria-label="Newer chapter">
            <ArrowLeft size={17} aria-hidden />
          </button>
          <span className="tabular-nums" aria-hidden>
            {index + 1}/{chapters.length}
          </span>
          <button type="button" onClick={() => d({ type: "step", dir: 1 })} aria-label="Older chapter">
            <ArrowRight size={17} aria-hidden />
          </button>
          <button type="button" onClick={() => d({ type: "close" })} aria-label="Close chapter" className="chapter-close">
            <X size={17} aria-hidden />
          </button>
        </div>
      </header>

      <div className="chapter-body">
        <section className="chapter-sec chapter-what">
          <h4 className="chapter-h">{c.kind === "education" ? "Highlights" : "What I did"}</h4>
          {c.highlights.length ? (
            <ul className="chapter-list">
              {c.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          ) : (
            <p className="chapter-text">{c.summary}</p>
          )}
        </section>

        {c.facts.length > 0 && (
          <section className="chapter-sec">
            <h4 className="chapter-h">Verified results</h4>
            <dl className="chapter-facts">
              {c.facts.map((f) => (
                <div key={f.label}>
                  <dd>{f.value}</dd>
                  <dt>{f.label}</dt>
                </div>
              ))}
            </dl>
          </section>
        )}

        {skillList.length > 0 && (
          <section className="chapter-sec">
            <h4 className="chapter-h">Skills &amp; methods</h4>
            <div className="chapter-skills">
              {skillList.map((k) => {
                const n = chaptersWithSkill(k.id).length;
                return (
                  <button
                    key={k.id}
                    type="button"
                    className="skill-chip"
                    style={vars({ "--dom": domainById(k.domain).color })}
                    onClick={() => d({ type: "filter", filter: { type: "skill", id: k.id } })}
                    title={`Light up every chapter that used ${k.label}`}
                  >
                    {k.label}
                    {n > 1 && <span className="skill-chip-n">{n}</span>}
                  </button>
                );
              })}
            </div>
            <p className="chapter-note">Select a skill to light up every chapter that used it.</p>
          </section>
        )}

        {projectsOf(c).map((p) => (
          <section key={p.slug} className="chapter-sec">
            <h4 className="chapter-h">{c.kind === "education" ? "Final-year project" : "Case study"}</h4>
            <Link href={`/work/${p.slug}`} className="chapter-project" data-cursor="Read">
              <span className="chapter-project-title">{p.title}</span>
              <span className="chapter-project-tag">{p.tagline}</span>
              <ArrowUpRight size={18} aria-hidden className="chapter-project-arrow" />
            </Link>
          </section>
        ))}

        {related.length > 0 && (
          <section className="chapter-sec">
            <h4 className="chapter-h">Connected chapters</h4>
            <ul className="chapter-related">
              {related.map(({ other, link }) => (
                <li key={other.id}>
                  <button type="button" onClick={() => d({ type: "open", id: other.id })}>
                    <Orb c={other} size={22} />
                    <span>
                      <b>{other.short.replace("\n", " ")}</b>
                      <small>
                        {link.skills.length
                          ? link.skills.map((k) => skillById(k)?.label).join(" · ")
                          : "the same final-year project"}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </motion.article>
  );
}
