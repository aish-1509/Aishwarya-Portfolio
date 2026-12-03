"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GitCompareArrows, List, Orbit } from "lucide-react";
import { chapterById, chapters } from "@/content/career";
import { domains, skillById } from "@/content/skills";
import { useEnhancedMotion, useMediaQuery } from "@/lib/useEnhancedMotion";
import { CareerProvider, useCareer, type Arrangement } from "@/components/career/store";
import { Stage } from "@/components/career/Stage";
import { Lens } from "@/components/career/Lens";
import { ChapterView } from "@/components/career/ChapterView";
import { CompareView } from "@/components/career/CompareView";
import { FilterBar } from "@/components/career/FilterBar";
import { TimeScrubber } from "@/components/career/TimeScrubber";
import { CareerIndex } from "@/components/career/CareerIndex";
import { toast } from "@/components/fx/Toaster";

const ARRANGE: { id: Arrangement; label: string; hint: string }[] = [
  { id: "orbit", label: "Time", hint: "Newest at the centre, each earlier year on its own ring" },
  { id: "constellation", label: "Technology", hint: "Each chapter sits between the domains it used" },
  { id: "clusters", label: "Type", hint: "Industry, research, leadership and education" },
  { id: "story", label: "Story", hint: "The journey in six parts, oldest first" },
];

function Controls() {
  const { s, d } = useCareer();
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = ARRANGE.findIndex((a) => a.id === s.arrangement);
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = ARRANGE[(i + dir + ARRANGE.length) % ARRANGE.length];
    d({ type: "arrange", to: next.id });
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-arrange="${next.id}"]`)?.focus());
  };
  return (
    <div className="career-controls">
      <div className="u-seg" role="radiogroup" aria-label="Arrange the chapters by" onKeyDown={onKey}>
        {ARRANGE.map((a) => {
          const on = s.arrangement === a.id;
          return (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              data-arrange={a.id}
              title={a.hint}
              onClick={() => d({ type: "arrange", to: a.id })}
            >
              {on && <motion.span layoutId="u-seg-pill" className="u-seg-pill" transition={{ type: "spring", bounce: 0.18, duration: 0.5 }} />}
              <span className="relative">{a.label}</span>
            </button>
          );
        })}
      </div>
      <button type="button" className="u-toggle" aria-pressed={s.comparing} onClick={() => d({ type: "compare" })}>
        <GitCompareArrows size={16} aria-hidden /> Compare{s.comparing ? ` · ${s.picks.length}/2` : ""}
      </button>
    </div>
  );
}

function StageSwitch() {
  const { s } = useCareer();
  const chapter = s.open ? chapterById(s.open) : undefined;
  const [first, second] = s.picks.map(chapterById);
  const view = chapter ? "chapter" : first && second ? "compare" : "stage";
  return (
    <div className="career-stage">
      <AnimatePresence initial={false}>
        <motion.div
          key={view}
          className="career-layer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {chapter ? <ChapterView chapter={chapter} /> : first && second ? <CompareView a={first} b={second} /> : <Stage />}
        </motion.div>
      </AnimatePresence>
      {s.comparing && s.picks.length < 2 && (
        <p className="career-banner" role="status">
          {s.picks.length === 0
            ? "Compare: pick two chapters."
            : `Picked ${chapterById(s.picks[0])!.short.replace("\n", " ")} — pick one more.`}
        </p>
      )}
    </div>
  );
}

/**
 * Deep links from elsewhere on the site: #chapter-<id> opens that chapter,
 * #skill-<id> / #domain-<id> light up every chapter that used it.
 */
function DeepLinks({ universe }: { universe: boolean }) {
  const { d } = useCareer();
  useEffect(() => {
    const apply = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      const chapter = h.match(/^chapter-(.+)$/)?.[1];
      const skill = h.match(/^skill-(.+)$/)?.[1];
      const domain = h.match(/^domain-(.+)$/)?.[1];
      const toUniverse = () => document.getElementById("universe")?.scrollIntoView({ block: "start" });
      if (chapter && chapterById(chapter)) {
        if (universe) {
          d({ type: "open", id: chapter });
          toUniverse();
        } else {
          const el = document.getElementById(`chapter-${chapter}`) as HTMLDetailsElement | null;
          if (el) {
            el.open = true;
            el.scrollIntoView({ block: "center" });
          }
        }
      } else if (skill && skillById(skill)) {
        d({ type: "filter", filter: { type: "skill", id: skill } });
        toUniverse();
      } else if (domain && domains.some((x) => x.id === domain)) {
        d({ type: "filter", filter: { type: "domain", id: domain } });
        toUniverse();
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [universe, d]);
  return null;
}

/** Open every chapter and the site notices — once. */
function Completion() {
  const { s } = useCareer();
  const done = s.visited.length === chapters.length;
  useEffect(() => {
    if (done) toast(`All ${chapters.length} chapters read — thank you for reading closely.`);
  }, [done]);
  return null;
}

function Body() {
  const enhanced = useEnhancedMotion();
  const wide = useMediaQuery("(min-width: 1024px) and (min-height: 640px)");
  const [list, setList] = useState(false);
  const universe = enhanced && wide && !list;
  return (
    <>
      <DeepLinks universe={universe} />
      <Completion />
      <div className="container-wide career-head">
        <div className="career-intro">
          <p className="eyebrow" style={{ color: "rgba(245,245,247,0.6)" }}>
            The career universe
          </p>
          <h2 id="career-title" className="career-title balance">
            {chapters.length} chapters. Explore them your way.
          </h2>
          <p className="career-lead pretty">
            {universe
              ? "Hover a chapter to preview it, click to open it, drag the orbit to turn time. Switch how they’re arranged, light them up by technology, or compare any two."
              : "Every role, newest first. Open any chapter for the detail, light them up by technology, or compare any two."}
          </p>
        </div>
        <div className="career-tools">
          {universe && <Controls />}
          {enhanced && wide && (
            <button type="button" className="u-toggle" aria-pressed={list} onClick={() => setList((l) => !l)}>
              {list ? <Orbit size={16} aria-hidden /> : <List size={16} aria-hidden />} {list ? "Universe view" : "List view"}
            </button>
          )}
        </div>
      </div>

      {universe ? (
        <>
          <div className="container-wide career-body">
            <Lens />
            <StageSwitch />
          </div>
          <div className="container-wide career-foot">
            <FilterBar />
            <TimeScrubber />
          </div>
        </>
      ) : (
        <div className="container-wide career-listwrap">
          <FilterBar />
          {enhanced && <TimeScrubber />}
          <CareerIndex touch={enhanced && !wide} />
        </div>
      )}
    </>
  );
}

/**
 * Signature experience 4 — the career as an explorable universe. Every
 * chapter (every role, and every school from kindergarten), one state, four arrangements, a lens,
 * a chapter view, comparison, technology filters and time — with a full list
 * view that carries the same content and controls.
 */
export function Career() {
  return (
    <CareerProvider>
      <section id="universe" className="inverse career" aria-labelledby="career-title" data-section="Universe">
        <Body />
      </section>
    </CareerProvider>
  );
}
