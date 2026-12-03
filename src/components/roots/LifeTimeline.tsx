"use client";

import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { ThreadLink } from "@/components/roots/ThreadLink";
import { KIND, month, monthLabel, type Chapter } from "@/content/career";
import { dataPresent, datesOf, LANES, ORDER, presentAt, spanOf } from "@/components/river/time";
import { chapterHref } from "@/components/river/store";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/**
 * A life, to scale — the golden thread laid straight as a time axis, from the year she was born to now.
 * Every school and role sits on it at its real dates (the career river's own records, src/content/career.ts),
 * in the river's colours, and each one opens its chapter there; beside them, the four moments this page
 * adds: born in Bangalore (to the year only), Singapore becoming home (about 2006 — approximate, and drawn
 * so), the return to Bangalore in March–April 2026, and now. The axis draws in with the scroll.
 *
 * On narrow screens the same record reads as a list, top to bottom.
 */

const noSubscribe = () => () => {};
let cache: { day: string; v: number } | null = null;
const clientPresent = () => {
  const d = new Date();
  const day = d.toDateString();
  if (cache?.day !== day) cache = { day, v: presentAt(d) };
  return cache.v;
};

const BORN = 2003 * 12;
const START = BORN - 4; // a little air before 2003
const SINGAPORE = 2006 * 12;
const RETURN = { a: month("2026-03"), b: month("2026-04") + 1 };

const school = ORDER.filter((c) => c.kind === "education");
const work = ORDER.filter((c) => c.kind !== "education");
const workLanes = [...new Set(work.map((c) => LANES.laneOf[ORDER.indexOf(c)]))].sort((a, b) => a - b);
const laneRow = (c: Chapter) => workLanes.indexOf(LANES.laneOf[ORDER.indexOf(c)]);
const shortOf = (c: Chapter) => c.short.replace("\n", " ");
const firstWork = Math.min(...work.map((c) => month(c.start)));

type Tip = { c: Chapter; x: number; y: number } | null;

/** `born`: the birth label from the server — the year, or the full date where she has approved it. */
export function LifeTimeline({ born }: { born: string }) {
  const present = useSyncExternalStore(noSubscribe, clientPresent, dataPresent);
  const end = present + 3;
  const x = (m: number) => ((m - START) / (end - START)) * 100;
  const w = (a: number, b: number) => Math.max(0.35, x(b) - x(a));
  const enhanced = useEnhancedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip>(null);

  const { scrollYProgress } = useScroll({ target: box, offset: ["start 0.85", "center 0.45"] });
  const drawn = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.5 });
  // Fully drawn a little before the scroll range ends, so the last segments are never left clipped.
  const axis = useTransform(drawn, [0, 0.85], [0, 1], { clamp: true });
  const reveal = useTransform(axis, (v) => `${(v * 100).toFixed(2)}%`);

  // 2003 is named by the birth marker itself; the ticks carry on from there.
  const years = [2005, 2010, 2015, 2020, 2025].map((y) => ({ y, at: x(y * 12) }));
  const label = (c: Chapter) => `${c.org} — ${c.title}, ${datesOf(c)}. Open its chapter.`;

  const show = (c: Chapter, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const p = box.current?.getBoundingClientRect();
    if (!p) return;
    setTip({ c, x: ((r.left + r.width / 2 - p.left) / p.width) * 100, y: r.top - p.top });
  };

  const seg = (c: Chapter, cls: string, style: CSSProperties, text?: string) => {
    const s = spanOf(c, present);
    return (
      <Link
        key={c.id}
        href={chapterHref(c.id)}
        className={`r-tl-seg ${cls}`}
        style={{ left: `${x(s.a)}%`, width: `${w(s.a, s.b)}%`, "--kind": KIND[c.kind].color, ...style } as CSSProperties}
        aria-label={label(c)}
        transitionTypes={["chapter"]}
        onPointerEnter={(e) => show(c, e.currentTarget)}
        onPointerLeave={() => setTip(null)}
        onFocus={(e) => show(c, e.currentTarget)}
        onBlur={() => setTip(null)}
        data-chapter={c.id}
      >
        {text && <span className="r-tl-seg-name">{text}</span>}
      </Link>
    );
  };

  return (
    <div className="r-tl">
      {/* ---- Wide: the axis ---- */}
      <div ref={box} className="r-tl-wide" style={{ "--rows": workLanes.length } as CSSProperties}>
        <div className="r-tl-life" aria-label="Life">
          <span className="r-tl-moment r-tl-born" style={{ left: `${x(BORN)}%`, width: `${w(BORN, BORN + 12)}%` }}>
            <span className="r-tl-mark" aria-hidden />
            <span className="r-tl-text">
              <strong>{born}</strong> Born in Bangalore
            </span>
          </span>
          <span className="r-tl-moment r-tl-about" style={{ left: `${x(SINGAPORE - 8)}%`, width: `${w(SINGAPORE - 8, SINGAPORE + 8)}%` }}>
            <span className="r-tl-mark" aria-hidden />
            <span className="r-tl-text">
              <strong>About 2006</strong> Singapore becomes home
            </span>
          </span>
          <span className="r-tl-moment r-tl-return" style={{ left: `${x(RETURN.a)}%`, width: `${w(RETURN.a, RETURN.b)}%` }}>
            <span className="r-tl-mark" aria-hidden />
            <span className="r-tl-text">
              <strong>Mar–Apr 2026</strong> Back in Bangalore
            </span>
          </span>
          <span className="r-tl-moment r-tl-now" style={{ left: `${x(present)}%` }}>
            <span className="r-tl-mark" aria-hidden />
            <span className="r-tl-text">
              <strong>Now</strong>
            </span>
          </span>
        </div>

        <div className="r-tl-axis" aria-hidden>
          {enhanced ? <motion.span className="r-tl-axis-line" style={{ scaleX: axis }} /> : <span className="r-tl-axis-line" />}
          {years.map((t) => (
            <span key={t.y} className="r-tl-year" style={{ left: `${t.at}%` }}>
              {t.y}
            </span>
          ))}
        </div>

        <motion.div className="r-tl-rows" style={enhanced ? ({ "--reveal": reveal } as never) : undefined}>
          <div className="r-tl-row r-tl-school">
            <span className="r-tl-row-name">School &amp; university</span>
            {school.map((c) => seg(c, "r-tl-seg-school", {}, shortOf(c)))}
          </div>
          <div className="r-tl-row r-tl-work">
            <span className="r-tl-row-name">Research, industry &amp; leadership</span>
            {work.map((c) => seg(c, "r-tl-seg-work", { "--row": laneRow(c) } as CSSProperties))}
          </div>
        </motion.div>

        {tip && (
          <div className="r-tl-tip" style={{ left: `${Math.min(86, Math.max(14, tip.x))}%`, top: tip.y }} role="presentation">
            <span className="r-tl-tip-kind" style={{ color: KIND[tip.c.kind].color }}>
              {KIND[tip.c.kind].label} · {datesOf(tip.c)}
            </span>
            <span className="r-tl-tip-org">{tip.c.org}</span>
            <span className="r-tl-tip-title">{tip.c.title}</span>
          </div>
        )}

        <ul className="r-tl-legend" aria-label="Colours">
          {(["education", "research", "industry", "leadership"] as const).map((k) => (
            <li key={k}>
              <span className="r-tl-swatch" style={{ background: KIND[k].color }} aria-hidden />
              {KIND[k].label}
            </li>
          ))}
        </ul>
        <ThreadLink href="/story#career" className="r-tl-river">
          {work.length} roles since {Math.floor(firstWork / 12)} — the career river <ArrowUpRight size={14} aria-hidden />
        </ThreadLink>
      </div>

      {/* ---- Narrow: the same record as a list ---- */}
      <ol className="r-tl-list">
        <li className="r-tl-item r-tl-item-life">
          <span className="r-tl-when">{born}</span>
          <span className="r-tl-what">Born in Bangalore</span>
        </li>
        <li className="r-tl-item r-tl-item-life">
          <span className="r-tl-when">About 2006</span>
          <span className="r-tl-what">Singapore becomes home</span>
        </li>
        {school.map((c) => (
          <li key={c.id} className="r-tl-item" style={{ "--kind": KIND[c.kind].color } as CSSProperties}>
            <span className="r-tl-when">{datesOf(c)}</span>
            <Link href={chapterHref(c.id)} className="r-tl-what r-tl-link" transitionTypes={["chapter"]} aria-label={label(c)}>
              {c.org.replace(", Singapore", "")}
              <span className="r-tl-sub">{c.title}</span>
            </Link>
          </li>
        ))}
        <li className="r-tl-item" style={{ "--kind": KIND.industry.color } as CSSProperties}>
          <span className="r-tl-when">{Math.floor(firstWork / 12)} – now</span>
          <ThreadLink href="/story#career" className="r-tl-what r-tl-link">
            {work.length} roles in research, industry and leadership
            <span className="r-tl-sub">Every one, in the career river</span>
          </ThreadLink>
        </li>
        <li className="r-tl-item r-tl-item-life">
          <span className="r-tl-when">Mar–Apr 2026</span>
          <span className="r-tl-what">Back in Bangalore</span>
        </li>
        <li className="r-tl-item r-tl-item-life">
          <span className="r-tl-when">{monthLabel(Math.floor(present))}</span>
          <span className="r-tl-what">Now</span>
        </li>
      </ol>
    </div>
  );
}
