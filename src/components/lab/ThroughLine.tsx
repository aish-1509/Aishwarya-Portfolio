"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { PRINCIPLES, THROUGH_LINE, type PrincipleId } from "@/content/principles";
import { useDiscovery } from "@/components/lab/discovery";

const VW = 1000;
const VH = 300;
const ROW = (i: number) => 54 + i * 48;

/** A thread from the Panasonic lab (left) to AAPred (right), through its principle's row. */
const thread = (i: number, woven: boolean) => {
  const y = woven ? 150 : ROW(i);
  const lift = woven ? (i - 2) * 8 : 0;
  return `M110 150 C 300 150, 330 ${y + lift}, 500 ${y} S 700 150, 890 150`;
};

/**
 * The through-line — discovered, not read. Five threads join the two labs;
 * each lights when the visitor uncovers its principle by using the labs
 * (or chooses to reveal them). Selecting a lit thread shows the evidence on
 * both sides. With all five, the threads weave into one line and the
 * synthesis — in Aishwarya's words — appears.
 */
export function ThroughLine() {
  const { found, revealAll } = useDiscovery();
  const [sel, setSel] = useState<PrincipleId | null>(null);
  const all = found.size === PRINCIPLES.length;
  const current = PRINCIPLES.find((p) => p.id === sel && found.has(p.id));

  return (
    <div className="tl" id="through-line" aria-labelledby="tl-title">
      <header className="lab-room-head">
        <p className="lab-kicker">What joins them</p>
        <h3 id="tl-title" className="lab-room-title">
          The through-line
        </h3>
        <p className="lab-room-lead">
          {all
            ? "All five found. Select any thread to see it in both projects."
            : `Each thread lights when you uncover its principle in the labs above — ${found.size} of ${PRINCIPLES.length} so far.`}
        </p>
      </header>

      <div className="tl-stage">
        <svg viewBox={`0 0 ${VW} ${VH}`} className="tl-svg" aria-hidden>
          <defs>
            <linearGradient id="tl-grad" x1="0" x2="1">
              <stop offset="0" stopColor="#46d9ec" />
              <stop offset="1" stopColor="#ad92ff" />
            </linearGradient>
          </defs>
          {PRINCIPLES.map((p, i) => {
            const lit = found.has(p.id);
            return (
              <motion.path
                key={p.id}
                className={lit ? "tl-thread tl-thread-lit" : "tl-thread"}
                data-sel={sel === p.id || undefined}
                initial={false}
                animate={{ d: thread(i, all) }}
                transition={{ type: "spring", stiffness: 60, damping: 14, delay: all ? i * 0.06 : 0 }}
              />
            );
          })}
          <circle cx={110} cy={150} r={20} className="tl-pole" />
          <circle cx={890} cy={150} r={20} className="tl-pole" />
          <AnimatePresence>
            {all && (
              <motion.path
                d="M110 150 L890 150"
                className="tl-woven"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, delay: 0.5, ease: [0.65, 0, 0.35, 1] }}
              />
            )}
          </AnimatePresence>
        </svg>
        <p className="tl-pole-label tl-pole-left">Panasonic R&amp;D</p>
        <p className="tl-pole-label tl-pole-right">AAPred</p>

        <ul className="tl-labels" data-all={all || undefined}>
          {PRINCIPLES.map((p, i) => {
            const lit = found.has(p.id);
            return (
              <li key={p.id} style={{ top: `${(ROW(i) / VH) * 100}%` }}>
                <button
                  type="button"
                  className="tl-label"
                  data-lit={lit || undefined}
                  aria-pressed={sel === p.id}
                  disabled={!lit}
                  onClick={() => setSel(sel === p.id ? null : p.id)}
                >
                  {lit ? p.title : "Not yet uncovered"}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <AnimatePresence mode="wait">
        {current ? (
          <motion.div
            key={current.id}
            className="tl-evidence"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28 }}
            aria-live="polite"
          >
            <div>
              <p className="tl-side">At Panasonic R&amp;D</p>
              <p className="tl-text">{current.panasonic ?? "Not claimed for this work — AAPred is where this principle was carried."}</p>
            </div>
            <p className="tl-principle">{current.title}</p>
            <div>
              <p className="tl-side">In AAPred</p>
              <p className="tl-text">{current.aapred}</p>
            </div>
          </motion.div>
        ) : all ? (
          <motion.blockquote key="synthesis" className="tl-synthesis" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.6 }}>
            “{THROUGH_LINE.replace(/^The through-line across both: /, "").replace(/^./, (c) => c.toUpperCase())}”
          </motion.blockquote>
        ) : (
          <motion.p key="hint" className="tl-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            Turn the dial, split the failures, descend to the evaluation — or{" "}
            <button type="button" className="tl-reveal" onClick={revealAll}>
              <Sparkles size={14} aria-hidden /> reveal all five
            </button>
            .
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
