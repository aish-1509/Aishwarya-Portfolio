"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, LayoutGroup, motion, type PanInfo } from "motion/react";
import { Droplets, Eraser, RotateCcw, Sun, Zap } from "lucide-react";
import { hash01 } from "@/lib/stable";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/*
 * Defect lab — production OCR & defect detection, investigated.
 *
 * Verified (projects.ts → production-ocr): one YOLOv8 detector, 43 character
 * classes, so each character is located and read in a single pass; per-class
 * error analysis traced false negatives to specific characters; GAN-based
 * augmentation broadened the training data; deployed on a live line at 99.8%
 * character accuracy on printed labels. Everything on this bench — the label,
 * the defects, the confidences, the confusions — is an illustration.
 */

const LABEL = "LOT 24A-0917 · EXP 11/27";
type Defect = "smudge" | "faded" | "scratch" | "glare";
const DEFECTS: { id: Defect; name: string; hit: number; Icon: typeof Droplets }[] = [
  { id: "smudge", name: "Smudge", hit: 0.52, Icon: Droplets },
  { id: "faded", name: "Faded ink", hit: 0.34, Icon: Eraser },
  { id: "scratch", name: "Scratch", hit: 0.3, Icon: Zap },
  { id: "glare", name: "Glare", hit: 0.44, Icon: Sun },
];
/** Look-alike pairs a damaged character can be read as. */
const CONFUSE: Record<string, string> = { O: "0", "0": "O", "1": "I", "2": "Z", "7": "T", E: "F", T: "7", A: "4", "4": "A", P: "F", L: "I", "9": "g", X: "K" };
const SYMBOL = (ch: string) => ch === "·" || ch === "-" || ch === "/";

type Cell = { i: number; ch: string };
const CELLS: Cell[] = [...LABEL].map((ch, i) => ({ i, ch })).filter((c) => c.ch !== " ");
const base = (i: number) => 0.955 + hash01(i * 11 + 3) * 0.04;

type Read = { conf: number; out: string | null; status: "ok" | "misread" | "missed" };
function read(c: Cell, defect: Defect | undefined, threshold: number): Read {
  const d = DEFECTS.find((x) => x.id === defect);
  const conf = Math.max(0.05, base(c.i) - (d ? d.hit * (0.85 + hash01(c.i * 7 + 1) * 0.3) : 0));
  if (conf < threshold) return { conf, out: null, status: "missed" };
  if (d && conf < 0.72 && CONFUSE[c.ch]) return { conf, out: CONFUSE[c.ch], status: "misread" };
  return { conf, out: c.ch, status: "ok" };
}

const why = (c: Cell, r: Read, defect: Defect | undefined) => {
  if (r.status === "ok")
    return defect
      ? `Still read as “${c.ch}” — the ${DEFECTS.find((d) => d.id === defect)!.name.toLowerCase()} cost confidence but not the answer.`
      : `Read as “${c.ch}” with high confidence — its own class among the 43.`;
  if (r.status === "misread") return `Read as “${r.out}”, not “${c.ch}” — the damage made it look like its neighbour class. A per-class view is what surfaces this.`;
  return `Missed — confidence fell below the threshold, so no box at all. A false negative: exactly what per-class error analysis traced back to specific characters.`;
};

function Label({ defects, threshold, scan, focus, onPick, highlight, clean, live }: {
  defects: Record<number, Defect>;
  threshold: number;
  scan: number;
  focus: number | null;
  onPick: (i: number) => void;
  highlight: string | null;
  clean?: boolean;
  live: boolean;
}) {
  return (
    <div className="dl-label" key={scan}>
      {[...LABEL].map((ch, i) => {
        if (ch === " ") return <span key={i} className="dl-gap" />;
        const cell = { i, ch };
        const defect = clean ? undefined : defects[i];
        const r = read(cell, defect, threshold);
        return (
          <button
            key={i}
            type="button"
            className="dl-char"
            data-defect={defect}
            data-status={SYMBOL(ch) ? "sym" : r.status}
            data-focus={focus === i || undefined}
            data-hl={highlight === ch || undefined}
            data-drop-index={i}
            style={{ animationDelay: live ? `${0.15 + (i / LABEL.length) * 1.1}s` : "0s" } as CSSProperties}
            data-live={live || undefined}
            onClick={() => onPick(i)}
            aria-label={`Character ${ch}${defect ? `, ${defect}` : ""}: ${SYMBOL(ch) ? "symbol" : r.status === "ok" ? `read as ${r.out}` : r.status === "misread" ? `misread as ${r.out}` : "missed"}`}
            tabIndex={clean ? -1 : 0}
          >
            <span className="dl-glyph">{ch}</span>
            {!SYMBOL(ch) && (
              <span className="dl-box" aria-hidden>
                <span className="dl-tag">{r.status === "missed" ? "missed" : r.status === "misread" ? `${ch}→${r.out}` : ch}</span>
                <span className="dl-conf" style={{ transform: `scaleX(${Math.round(r.conf * 100) / 100})` }} />
              </span>
            )}
          </button>
        );
      })}
      {live && <span className="dl-scan" aria-hidden />}
    </div>
  );
}

export function DefectLab() {
  const enhanced = useEnhancedMotion();
  const [defects, setDefects] = useState<Record<number, Defect>>({});
  const [threshold, setThreshold] = useState(0.5);
  const [focus, setFocus] = useState<number | null>(null);
  const [armed, setArmed] = useState<Defect | null>(null);
  const [scan, setScan] = useState(0);
  const [split, setSplit] = useState<number | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const bench = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const reads = CELLS.filter((c) => !SYMBOL(c.ch)).map((c) => ({ c, r: read(c, defects[c.i], threshold) }));
  const correct = reads.filter((x) => x.r.status === "ok").length;
  const missed = reads.filter((x) => x.r.status === "missed").length;
  const misread = reads.filter((x) => x.r.status === "misread").length;
  const classes = [...new Set(reads.map((x) => x.c.ch))].sort();
  const perClass = classes.map((k) => {
    const mine = reads.filter((x) => x.c.ch === k);
    return { k, acc: mine.filter((x) => x.r.status === "ok").length / mine.length, n: mine.length };
  });
  const worst = perClass.reduce((a, b) => (b.acc < a.acc ? b : a), perClass[0]);

  const apply = (i: number, d: Defect) => {
    if (SYMBOL(LABEL[i])) return;
    setDefects((x) => ({ ...x, [i]: d }));
    setFocus(i);
    setScan((s) => s + 1);
  };
  const pick = (i: number) => {
    if (armed) {
      apply(i, armed);
      setArmed(null);
    } else setFocus(i === focus ? null : i);
  };
  /** Drop by pointer position — works for touch and mouse (the dragged chip is under the pointer, so look through it). */
  const dropAt = (p: { x: number; y: number }, d: Defect) => {
    const hit = document
      .elementsFromPoint(p.x - window.scrollX, p.y - window.scrollY)
      .map((el) => el.closest<HTMLElement>("[data-drop-index]"))
      .find((el): el is HTMLElement => !!el && !!bench.current?.contains(el));
    if (hit) apply(Number(hit.dataset.dropIndex), d);
  };
  const focusRead = focus !== null ? read({ i: focus, ch: LABEL[focus] }, defects[focus], threshold) : null;

  const onSplitKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const v = split ?? 50;
    if (e.key === "ArrowLeft") setSplit(Math.max(0, v - 5));
    else if (e.key === "ArrowRight") setSplit(Math.min(100, v + 5));
    else return;
    e.preventDefault();
  };
  const splitFrom = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setSplit(Math.round(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))));
  };
  const live = enhanced;

  return (
    <div className="demo dl" ref={bench}>
      <LayoutGroup>
        <div className="dl-tray" role="group" aria-label="Defects — drag one onto a character, or select one then a character">
          {DEFECTS.map((d) => (
            <motion.button
              key={d.id}
              type="button"
              className="dl-defect"
              aria-pressed={armed === d.id}
              drag
              dragSnapToOrigin
              dragElastic={0.8}
              whileDrag={{ scale: 1.08, zIndex: 40 }}
              onDragStart={() => (moved.current = true)}
              onDragEnd={(_, info: PanInfo) => {
                dropAt(info.point, d.id);
                setTimeout(() => (moved.current = false), 0);
              }}
              onClick={() => !moved.current && setArmed(armed === d.id ? null : d.id)}
              data-cursor="Drag"
            >
              <d.Icon size={15} aria-hidden /> {d.name}
            </motion.button>
          ))}
          <button
            type="button"
            className="dl-reset"
            onClick={() => {
              setDefects({});
              setFocus(null);
              setScan((s) => s + 1);
            }}
          >
            <RotateCcw size={14} aria-hidden /> Clean label
          </button>
        </div>
        <p className="dl-hint">{armed ? `Now select a character to apply ${DEFECTS.find((d) => d.id === armed)!.name.toLowerCase()}.` : "Drag a defect onto any character — or select a defect, then a character."}</p>

        <div className="dl-bench">
          <div className="dl-labels">
            <Label defects={defects} threshold={threshold} scan={scan} focus={focus} onPick={pick} highlight={highlight} live={live} />
            {split !== null && (
              <div className="dl-clean" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} aria-hidden>
                <Label defects={defects} threshold={threshold} scan={scan} focus={null} onPick={() => {}} highlight={null} clean live={false} />
              </div>
            )}
            {split !== null && (
              <div
                className="dl-split"
                role="slider"
                tabIndex={0}
                aria-label="Compare clean and damaged"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={split}
                aria-valuetext={`${split}% clean`}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  splitFrom(e);
                }}
                onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && splitFrom(e)}
                onKeyDown={onSplitKey}
              >
                <span className="dl-split-line" style={{ left: `${split}%` }} aria-hidden>
                  <span className="dl-split-knob">clean ⟷ damaged</span>
                </span>
              </div>
            )}
          </div>

          <div className="dl-side">
            <div className="dl-stats" aria-live="polite">
              <p>
                <b>
                  {correct}/{reads.length}
                </b>{" "}
                read correctly
              </p>
              <p data-bad={misread > 0 || undefined}>
                <b>{misread}</b> misread
              </p>
              <p data-bad={missed > 0 || undefined}>
                <b>{missed}</b> missed
              </p>
            </div>
            <label className="dl-threshold">
              <span>
                Confidence threshold <b className="tabular-nums">{threshold.toFixed(2)}</b>
              </span>
              <input type="range" min={0.2} max={0.85} step={0.01} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
              <small>Raise it: fewer misreads, more misses. Lower it: the reverse.</small>
            </label>
            <button type="button" className="dl-compare" aria-pressed={split !== null} onClick={() => setSplit(split === null ? 50 : null)}>
              {split === null ? "Compare clean vs damaged" : "Hide the comparison"}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {focus !== null && focusRead && !SYMBOL(LABEL[focus]) && (
            <motion.p key={`${focus}:${defects[focus] ?? ""}:${focusRead.status}`} className="dl-why" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <span className="dl-why-k" data-status={focusRead.status}>
                {focusRead.status === "ok" ? "Read" : focusRead.status === "misread" ? "Misread" : "Missed"}
              </span>
              {why({ i: focus, ch: LABEL[focus] }, focusRead, defects[focus])}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="dl-classes" role="group" aria-label="Per-class view — select a class to find it on the label">
          {perClass.map((p) => (
            <button
              key={p.k}
              type="button"
              className="dl-class"
              data-weak={p.acc < 1 || undefined}
              aria-pressed={highlight === p.k}
              onClick={() => setHighlight(highlight === p.k ? null : p.k)}
              aria-label={`Class ${p.k}: ${Math.round(p.acc * 100)}% of ${p.n} read correctly`}
            >
              <span className="dl-class-bar" aria-hidden>
                <motion.span initial={false} animate={{ scaleY: Math.max(0.04, p.acc) }} transition={{ type: "spring", stiffness: 200, damping: 20 }} />
              </span>
              <span className="dl-class-k">{p.k}</span>
            </button>
          ))}
        </div>
        <p className="demo-verdict">
          {missed + misread === 0
            ? "Every class reads cleanly. Now damage a character — one defect is enough to show why an overall score isn't the whole story."
            : `Overall, ${Math.round((correct / reads.length) * 100)}% of characters are right — but class “${worst.k}” is at ${Math.round(worst.acc * 100)}%. The average looks fine; one class doesn't. That's what reading results per class is for.`}
        </p>
      </LayoutGroup>
      <p className="demo-note">
        Illustration: an invented label, invented defects and confidences. Real: one YOLOv8 detector over 43 character classes, per-class error
        analysis that traced false negatives, and 99.8% character accuracy on printed labels on the live line.
      </p>
    </div>
  );
}
