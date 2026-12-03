"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, GitCompareArrows, Undo2 } from "lucide-react";
import { chapterById, KIND } from "@/content/career";
import { textPoints } from "@/lib/particles";
import { ParticleCanvas } from "@/components/fx/ParticleCanvas";
import { Motif } from "@/components/career/Motif";
import { lensId, useCareer } from "@/components/career/store";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** A value that follows `v` after `ms` of quiet — so sweeping the pointer across nodes doesn't thrash the particles. */
function useSettled<T>(v: T, ms: number) {
  const [out, setOut] = useState(v);
  useEffect(() => {
    const t = setTimeout(() => setOut(v), ms);
    return () => clearTimeout(t);
  }, [v, ms]);
  return out;
}

/**
 * The lens — the chapter in focus. Its motif plays above; its name is made of
 * particles that push away from the cursor, swirl when pressed, and (on click)
 * re-form into the chapter's headline figure as the chapter opens. Closing
 * rebuilds the name. The real text is always present beneath.
 */
export function Lens() {
  const { s, d, present } = useCareer();
  const id = useSettled(lensId(s, present), 70);
  const c = chapterById(id)!;
  const opened = s.open === id;
  const picked = s.picks.includes(id);
  const nameRef = useRef<HTMLDivElement>(null);
  const word = opened ? c.figure.text : c.short;
  const compose = (W: number, H: number) =>
    textPoints(word, W, H, { count: Math.min(2300, Math.round((W * H) / 24)), maxSize: H * 0.8, weight: 700 });

  return (
    <aside className="lens" style={vars({ "--c0": c.palette[0], "--c1": c.palette[1], "--c2": c.palette[2] })} aria-label="Chapter in focus">
      <div className="lens-window">
        <Motif kind={c.motif} palette={c.palette} className="lens-motif" />
        <span className="lens-tag">
          <span className="lens-dot" style={{ background: KIND[c.kind].color }} />
          {c.now ? "Now" : KIND[c.kind].label}
        </span>
      </div>

      <div
        ref={nameRef}
        className="lens-name"
        data-cursor={opened ? "Close" : "Open"}
        title={opened ? "Click to close the chapter" : "Click to open the chapter — or hold to gather the particles"}
      >
        <ParticleCanvas
          palette={[...c.palette]}
          capacity={2400}
          compose={compose}
          composeKey={`${id}:${opened ? "figure" : "name"}`}
          morph={{ sweep: 420 }}
          blend="light"
          input={nameRef}
          onTap={() => d(opened ? { type: "close" } : { type: "open", id })}
          className="lens-canvas"
          options={{ size: 1.75, repelRadius: 74, repelForce: 3.6, attractRadius: 170 }}
        />
        <p className="sr-only">{opened ? `${c.figure.text} — ${c.figure.caption}` : c.org}</p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${id}:${opened}`}
          className="lens-text"
          initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
          transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
        >
          {opened ? (
            <p className="lens-figure">{c.figure.caption}</p>
          ) : (
            <>
              <p className="lens-meta tabular-nums">{c.period}</p>
              <h3 className="lens-title balance">{c.title}</h3>
              <p className="lens-org">{c.org}</p>
              {c.engagement && <p className="lens-engagement">{c.engagement}</p>}
              {c.summary && <p className="lens-summary">{c.summary}</p>}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="lens-actions">
        {opened ? (
          <button type="button" className="lens-btn" onClick={() => d({ type: "close" })}>
            <Undo2 size={16} aria-hidden /> Back to the universe
          </button>
        ) : (
          <button type="button" className="lens-btn lens-btn-primary" onClick={() => d({ type: "open", id })}>
            Open chapter <ArrowUpRight size={16} aria-hidden />
          </button>
        )}
        <button type="button" className="lens-btn" aria-pressed={picked} onClick={() => d({ type: "pick", id })}>
          <GitCompareArrows size={16} aria-hidden /> {picked ? "Picked" : "Compare"}
        </button>
      </div>
    </aside>
  );
}
