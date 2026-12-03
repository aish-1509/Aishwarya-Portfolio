"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { chapterById, endMonth, KIND, month, onlyIn, projectsOf, sharedSkills, type Chapter } from "@/content/career";
import { domainById, type Skill } from "@/content/skills";
import { Orb } from "@/components/career/Stage";
import { useCareer } from "@/components/career/store";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

function Chips({ list, empty }: { list: Skill[]; empty: string }) {
  return list.length ? (
    <ul className="venn-chips">
      {list.map((k, i) => (
        <motion.li
          key={k.id}
          className="venn-chip"
          style={vars({ "--dom": domainById(k.domain).color })}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 + i * 0.03 }}
        >
          {k.label}
        </motion.li>
      ))}
    </ul>
  ) : (
    <p className="venn-empty">{empty}</p>
  );
}

/** Both chapters on one shared time axis. */
function Spans({ a, b, present }: { a: Chapter; b: Chapter; present: number }) {
  const lo = Math.min(month(a.start), month(b.start));
  const hi = Math.max(endMonth(a, present), endMonth(b, present)) + 1;
  const bar = (c: Chapter) => {
    const s = month(c.start);
    const e = endMonth(c, present) + 1;
    return { left: `${((s - lo) / (hi - lo)) * 100}%`, width: `${Math.max(2, ((e - s) / (hi - lo)) * 100)}%` };
  };
  return (
    <div className="spans" aria-hidden>
      {[a, b].map((c, i) => (
        <div key={c.id} className="spans-row">
          <span className="spans-label">{"AB"[i]}</span>
          <div className="spans-track">
            <motion.span
              className="spans-bar"
              style={vars({ ...bar(c), "--c0": c.palette[0] })}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.2 + i * 0.1, duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
            />
          </div>
        </div>
      ))}
      <div className="spans-axis">
        <span>{Math.floor(lo / 12)}</span>
        <span>{Math.floor((hi - 1) / 12)}</span>
      </div>
    </div>
  );
}

/** Two chapters side by side: the skills they share and the ones only each has. */
export function CompareView() {
  const { s, d, present } = useCareer();
  const [a, b] = s.picks.map((id) => chapterById(id)!) as [Chapter, Chapter];
  const shared = sharedSkills(a, b);
  const onlyA = onlyIn(a, b);
  const onlyB = onlyIn(b, a);
  const name = (c: Chapter) => c.short.replace("\n", " ");

  return (
    <motion.section
      className="compare"
      aria-labelledby="compare-title"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      data-lenis-prevent
    >
      <header className="compare-head">
        <div>
          <p className="chapter-kicker">Comparison</p>
          <h3 id="compare-title" className="chapter-title">
            {name(a)} <span className="compare-and">and</span> {name(b)}
          </h3>
        </div>
        <button type="button" className="lens-btn" onClick={() => d({ type: "compare", on: false })}>
          <X size={16} aria-hidden /> Done
        </button>
      </header>

      <div className="venn" style={vars({ "--a": a.palette[0], "--b": b.palette[0] })}>
        <svg viewBox="0 0 600 220" className="venn-svg" aria-hidden>
          <motion.circle cx={235} cy={110} r={100} className="venn-a" initial={{ cx: 300, opacity: 0 }} animate={{ cx: 235, opacity: 1 }} transition={{ type: "spring", bounce: 0.25, duration: 0.9 }} />
          <motion.circle cx={365} cy={110} r={100} className="venn-b" initial={{ cx: 300, opacity: 0 }} animate={{ cx: 365, opacity: 1 }} transition={{ type: "spring", bounce: 0.25, duration: 0.9 }} />
          <motion.text x={300} y={112} textAnchor="middle" dominantBaseline="middle" className="venn-count" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35 }}>
            {shared.length}
          </motion.text>
          <text x={300} y={146} textAnchor="middle" className="venn-count-label">
            shared
          </text>
          <text x={170} y={112} textAnchor="middle" dominantBaseline="middle" className="venn-side">
            {onlyA.length}
          </text>
          <text x={430} y={112} textAnchor="middle" dominantBaseline="middle" className="venn-side">
            {onlyB.length}
          </text>
        </svg>
        <div className="venn-cols">
          <div>
            <p className="venn-h">
              <Orb c={a} size={20} /> Only {name(a)}
            </p>
            <Chips list={onlyA} empty="Nothing beyond what they share." />
          </div>
          <div className="venn-mid">
            <p className="venn-h">Shared</p>
            <Chips list={shared} empty="No skills in common — different worlds." />
          </div>
          <div>
            <p className="venn-h">
              <Orb c={b} size={20} /> Only {name(b)}
            </p>
            <Chips list={onlyB} empty="Nothing beyond what they share." />
          </div>
        </div>
      </div>

      <dl className="compare-rows">
        <div>
          <dt>Type</dt>
          <dd>{KIND[a.kind].label}</dd>
          <dd>{KIND[b.kind].label}</dd>
        </div>
        <div>
          <dt>When</dt>
          <dd className="tabular-nums">{a.period}</dd>
          <dd className="tabular-nums">{b.period}</dd>
        </div>
        <div className="compare-spans">
          <dt>On one axis</dt>
          <dd>
            <Spans a={a} b={b} present={present} />
          </dd>
        </div>
        <div>
          <dt>Case study</dt>
          {[a, b].map((c) => (
            <dd key={c.id}>
              {projectsOf(c).length
                ? projectsOf(c).map((p) => (
                    <Link key={p.slug} href={`/work/${p.slug}`} className="compare-link">
                      {p.shortTitle}
                    </Link>
                  ))
                : "—"}
            </dd>
          ))}
        </div>
        <div>
          <dt>Verified results</dt>
          <dd>{a.facts.length || "—"}</dd>
          <dd>{b.facts.length || "—"}</dd>
        </div>
      </dl>
    </motion.section>
  );
}
