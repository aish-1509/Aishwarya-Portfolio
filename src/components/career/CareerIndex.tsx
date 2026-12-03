"use client";

import { useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, GitCompareArrows, Plus } from "lucide-react";
import { chapterById, chapters, KIND, projectsOf, skillsOf, type Chapter } from "@/content/career";
import { domainById } from "@/content/skills";
import { textPoints } from "@/lib/particles";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";
import { ParticleCanvas } from "@/components/fx/ParticleCanvas";
import { Orb } from "@/components/career/Stage";
import { CompareView } from "@/components/career/CompareView";
import { lensId, litTest, useCareer } from "@/components/career/store";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const year = (c: Chapter) => Number(c.start.slice(0, 4));

/** Phones: the chapter in focus, as touchable particles. Tap to reveal its headline figure. */
function TouchLens() {
  const { s, present } = useCareer();
  const c = chapterById(lensId(s, present))!;
  const [figure, setFigure] = useState(false);
  const [shownFor, setShownFor] = useState(c.id);
  if (shownFor !== c.id) {
    setShownFor(c.id);
    setFigure(false);
  }
  const host = useRef<HTMLDivElement>(null);
  const word = figure ? c.figure.text : c.short;
  const compose = (W: number, H: number) =>
    textPoints(word, W, H, { count: Math.min(1500, Math.round((W * H) / 22)), maxSize: H * 0.78 });
  return (
    <div className="tlens" style={vars({ "--c0": c.palette[0] })}>
      <div ref={host} className="tlens-name">
        <ParticleCanvas
          palette={[...c.palette]}
          capacity={1600}
          compose={compose}
          composeKey={`${c.id}:${figure}`}
          blend="light"
          input={host}
          onTap={() => setFigure((f) => !f)}
          className="tlens-canvas"
          options={{ size: 1.6, repelRadius: 56, attractRadius: 130 }}
        />
      </div>
      <p className="tlens-cap">
        {figure ? c.figure.caption : `${c.org} · ${c.period}`}
        <span className="tlens-hint" aria-hidden>
          {" "}
          · touch the light
        </span>
      </p>
    </div>
  );
}

function Card({ c, dim }: { c: Chapter; dim: boolean }) {
  const { s, d } = useCareer();
  const picked = s.picks.includes(c.id);
  return (
    <details
      className="ccard"
      id={`chapter-${c.id}`}
      data-dim={dim || undefined}
      data-now={c.now || undefined}
      style={vars({ "--c0": c.palette[0], "--kind": KIND[c.kind].color })}
      onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && d({ type: "visit", id: c.id })}
    >
      <summary className="ccard-sum">
        <Orb c={c} size={30} />
        <span className="ccard-head">
          <span className="ccard-meta tabular-nums">
            {c.now ? "Now" : KIND[c.kind].label} · {c.period}
          </span>
          <span className="ccard-title">{c.title}</span>
          <span className="ccard-org">{c.org}</span>
          {c.engagement && <span className="ccard-eng">{c.engagement}</span>}
        </span>
        <span className="ccard-plus" aria-hidden>
          <Plus size={18} />
        </span>
      </summary>
      <div className="ccard-body">
        {c.summary && <p className="ccard-summary">{c.summary}</p>}
        {c.highlights.length > 0 && (
          <ul className="chapter-list">
            {c.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        )}
        {c.facts.length > 0 && (
          <dl className="chapter-facts">
            {c.facts.map((f) => (
              <div key={f.label}>
                <dd>{f.value}</dd>
                <dt>{f.label}</dt>
              </div>
            ))}
          </dl>
        )}
        {skillsOf(c).length > 0 && (
          <div className="chapter-skills">
            {skillsOf(c).map((k) => (
              <button
                key={k.id}
                type="button"
                className="skill-chip"
                style={vars({ "--dom": domainById(k.domain).color })}
                onClick={() => d({ type: "filter", filter: { type: "skill", id: k.id } })}
              >
                {k.label}
              </button>
            ))}
          </div>
        )}
        <div className="ccard-actions">
          {projectsOf(c).map((p) => (
            <Link key={p.slug} href={`/work/${p.slug}`} className="lens-btn lens-btn-primary">
              {p.shortTitle} case study <ArrowUpRight size={15} aria-hidden />
            </Link>
          ))}
          <button type="button" className="lens-btn" aria-pressed={picked} onClick={() => d({ type: "pick", id: c.id })}>
            <GitCompareArrows size={15} aria-hidden /> {picked ? "Picked to compare" : "Compare"}
          </button>
        </div>
      </div>
    </details>
  );
}

/**
 * Every chapter as an expandable card, newest first, grouped by year — the
 * phone layout, the Focus-mode / reduced-motion layout, the no-JS render and
 * the universe's accessible list view. Same data, same filters, same compare.
 */
export function CareerIndex({ touch = false }: { touch?: boolean }) {
  const { s, present } = useCareer();
  const enhanced = useEnhancedMotion();
  const lit = litTest(s, present);
  const testing = s.filter !== null || s.time !== null;
  const years = [...new Set(chapters.map(year))];
  const [first, second] = s.picks.map(chapterById);
  return (
    <div className="cindex">
      {enhanced && touch && <TouchLens />}
      {first && second && (
        <div className="cindex-compare">
          <CompareView a={first} b={second} />
        </div>
      )}
      {years.map((y) => (
        <div key={y} className="cindex-year">
          <p className="cindex-y" aria-hidden>
            {y}
          </p>
          <ul className="cindex-list">
            {chapters
              .filter((c) => year(c) === y)
              .map((c) => (
                <li key={c.id}>
                  <Card c={c} dim={testing && !lit(c)} />
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
