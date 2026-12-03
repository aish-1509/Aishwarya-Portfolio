"use client";

import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { activeAt, chapters, KIND, month, monthLabel } from "@/content/career";
import { useCareer } from "@/components/career/store";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
/** January of the first chapter's year — kindergarten. */
const MIN = Math.floor(Math.min(...chapters.map((c) => month(c.start))) / 12) * 12;
/** The school years are compressed so the dense recent years get the room. */
const BREAK = month("2022-06");
const U_BREAK = 0.2;
/** Labelled school years: the years schools began, kept only where they're far enough apart to read. */
const SCHOOL_YEARS = [...new Set(chapters.filter((c) => month(c.start) < BREAK).map((c) => Number(c.start.slice(0, 4))))]
  .sort((a, b) => a - b)
  .reduce<number[]>((kept, y) => (kept.length && y - kept[kept.length - 1] < 4 ? kept : [...kept, y]), []);

/**
 * Drag through time. The handle is a real slider (arrow keys: a month;
 * Page Up/Down: a year; Home/End; Escape resets). Chapters running in the
 * chosen month light up everywhere; in the orbit, a comet marks the moment.
 */
export function TimeScrubber() {
  const { s, d, present } = useCareer();
  const MAX = present;
  const track = useRef<HTMLDivElement>(null);
  const toU = (m: number) => (m <= BREAK ? ((m - MIN) / (BREAK - MIN)) * U_BREAK : U_BREAK + ((m - BREAK) / (MAX - BREAK)) * (1 - U_BREAK));
  const toM = (u: number) =>
    Math.round(u <= U_BREAK ? MIN + (u / U_BREAK) * (BREAK - MIN) : BREAK + ((u - U_BREAK) / (1 - U_BREAK)) * (MAX - BREAK));
  const value = s.time ?? MAX;
  const engaged = s.time !== null;
  const active = activeAt(value, present);
  const set = (m: number) => d({ type: "time", month: Math.min(MAX, Math.max(MIN, m)) });

  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = track.current!.getBoundingClientRect();
    set(toM(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 12, PageDown: -12 };
    if (e.key in step) set(value + step[e.key]);
    else if (e.key === "Home") set(MIN);
    else if (e.key === "End") set(MAX);
    else if (e.key === "Escape") d({ type: "time", month: null });
    else return;
    e.preventDefault();
  };

  const years = [...SCHOOL_YEARS, 2022, 2023, 2024, 2025, 2026].filter((y) => y * 12 <= MAX);

  return (
    <div className="scrub" data-engaged={engaged || undefined}>
      <div className="scrub-head">
        <span className="scrub-k">Time</span>
        <output className="scrub-out tabular-nums" aria-live="polite">
          {engaged ? (
            <>
              <b>{monthLabel(value)}</b> · {active.length} chapter{active.length === 1 ? "" : "s"} running at once
            </>
          ) : (
            <>All of it · drag the light through time</>
          )}
        </output>
        {engaged && (
          <button type="button" className="scrub-reset" onClick={() => d({ type: "time", month: null })}>
            <RotateCcw size={14} aria-hidden /> All time
          </button>
        )}
      </div>
      <div
        ref={track}
        className="scrub-track"
        role="slider"
        tabIndex={0}
        aria-label="Move through time"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={value}
        aria-valuetext={`${monthLabel(value)}: ${active.map((c) => c.short.replace("\n", " ")).join(", ") || "no chapters"}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e)}
        onKeyDown={onKey}
        data-cursor="Drag"
      >
        <span className="scrub-rail" aria-hidden />
        <span className="scrub-break" style={{ left: `${U_BREAK * 100}%` }} aria-hidden />
        {years.map((y) => (
          <span key={y} className="scrub-year" style={{ left: `${toU(y * 12) * 100}%` }} aria-hidden>
            {y}
          </span>
        ))}
        {chapters.map((c) => (
          <span
            key={c.id}
            className="scrub-dot"
            data-on={active.includes(c) || undefined}
            style={vars({ left: `${toU(month(c.start)) * 100}%`, "--kind": KIND[c.kind].color })}
            aria-hidden
          />
        ))}
        <motion.span
          className="scrub-handle"
          aria-hidden
          initial={false}
          animate={{ left: `${toU(value) * 100}%` }}
          transition={{ type: "spring", stiffness: 380, damping: 34 }}
        />
      </div>
    </div>
  );
}
