"use client";

import { AnimatePresence, motion } from "motion/react";
import { PRINCIPLES } from "@/content/principles";
import { DiscoveryProvider, useDiscovery } from "@/components/lab/discovery";
import { EvalLab } from "@/components/lab/EvalLab";
import { AAPredDive } from "@/components/lab/AAPredDive";
import { ThroughLine } from "@/components/lab/ThroughLine";

/** A small, sticky record of what's been uncovered — it pulses when something new is found. */
function Meter() {
  const { found, latest } = useDiscovery();
  const p = PRINCIPLES.find((x) => x.id === latest);
  return (
    <a href="#through-line" className="lab-meter" aria-label={`${found.size} of ${PRINCIPLES.length} principles uncovered — go to the through-line`}>
      <span className="lab-meter-dots" aria-hidden>
        {PRINCIPLES.map((x) => (
          <motion.i key={x.id} data-on={found.has(x.id) || undefined} initial={false} animate={{ scale: found.has(x.id) ? [1.8, 1] : 1 }} />
        ))}
      </span>
      <span className="lab-meter-text">
        {found.size}/{PRINCIPLES.length} principles
      </span>
      <AnimatePresence mode="wait">
        {p && (
          <motion.span
            key={p.id}
            className="lab-meter-new"
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            Uncovered: {p.title}
          </motion.span>
        )}
      </AnimatePresence>
    </a>
  );
}

/**
 * The Proof lab — "how do you know an AI system actually works?", answered
 * with two instruments rather than two paragraphs: the Panasonic evaluation
 * lab (turn the conditions, watch the conclusion move) and a descent inside
 * AAPred (from the molecule to the evidence). The through-line between them is
 * uncovered by using them.
 */
export function ProofLab() {
  return (
    <section id="proof" data-section="Proof lab" className="inverse lab" aria-labelledby="lab-title">
      <DiscoveryProvider>
        <div className="container-wide">
          <header className="lab-head">
            <div>
              <p className="eyebrow" style={{ color: "#46d9ec" }}>
                Proof lab
              </p>
              <h2 id="lab-title" className="lab-title balance">
                How do you know an AI system actually works?
              </h2>
              <p className="lab-lead pretty">Two of those projects — the LLM evaluation and AAPred — as instruments you can use, and the line that runs through both, which you uncover as you go.</p>
            </div>
          </header>
          <div className="lab-meter-dock">
            <Meter />
          </div>
          <EvalLab />
          <AAPredDive />
          <ThroughLine />
        </div>
      </DiscoveryProvider>
    </section>
  );
}
