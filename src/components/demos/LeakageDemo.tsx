"use client";

import { useMemo, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { Shuffle } from "lucide-react";

const FAMILIES = 12;
const PER = 4;
const HUES = [210, 265, 330, 25, 145, 190, 290, 50, 0, 235, 170, 310];

/** Small deterministic PRNG — the same toy split on server and client. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

type Dot = { id: number; fam: number };
const DOTS: Dot[] = Array.from({ length: FAMILIES * PER }, (_, id) => ({ id, fam: Math.floor(id / PER) }));

/** Fisher–Yates with the seeded PRNG — identical in every JS engine (no hydration drift). */
function shuffle<T>(xs: T[], r: () => number) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function split(mode: "random" | "grouped", seed: number) {
  const r = rng(seed);
  if (mode === "grouped") {
    const fams = shuffle([...Array(FAMILIES).keys()], r).slice(0, 3);
    return new Set(DOTS.filter((d) => fams.includes(d.fam)).map((d) => d.id));
  }
  return new Set(shuffle(DOTS.map((d) => d.id), r).slice(0, FAMILIES));
}

/**
 * Why the split matters (AAPred). Toy data: 48 complexes in 12 structure
 * families. A random split leaves siblings of most test complexes in training —
 * the model can score well by recognising near-duplicates. Grouping by PDB
 * family keeps every test structure unseen. Dots move between the sets (shared
 * layout animation); leaked test complexes are ringed.
 */
export function LeakageDemo() {
  const [mode, setMode] = useState<"random" | "grouped">("random");
  const [seed, setSeed] = useState(7);
  const test = useMemo(() => split(mode, seed), [mode, seed]);
  const train = DOTS.filter((d) => !test.has(d.id));
  const testDots = DOTS.filter((d) => test.has(d.id));
  const trainFams = new Set(train.map((d) => d.fam));
  const leaked = testDots.filter((d) => trainFams.has(d.fam)).length;

  const dot = (d: Dot) => (
    <motion.span
      key={d.id}
      layout
      layoutId={`cx-${d.id}`}
      transition={{ type: "spring", bounce: 0.2, duration: 0.7 }}
      className={`leak-dot${test.has(d.id) && trainFams.has(d.fam) ? " is-leak" : ""}`}
      style={{ background: `hsl(${HUES[d.fam]} 75% 58%)` }}
    />
  );

  return (
    <div className="demo">
      <div className="seg" role="radiogroup" aria-label="How the test set is chosen">
        {(["random", "grouped"] as const).map((m) => (
          <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className="seg-btn">
            {m === "random" ? "Random split" : "Grouped by PDB family"}
          </button>
        ))}
        <button type="button" className="hint-chip ml-auto" onClick={() => setSeed((s) => s + 1)}>
          <Shuffle size={14} aria-hidden /> Reshuffle
        </button>
      </div>

      <LayoutGroup>
        <div className="leak-cols">
          <div className="leak-col">
            <p className="demo-label">Training · {train.length}</p>
            <div className="leak-grid">{train.map(dot)}</div>
          </div>
          <div className="leak-col">
            <p className="demo-label">Test · {testDots.length}</p>
            <div className="leak-grid">{testDots.map(dot)}</div>
          </div>
        </div>
      </LayoutGroup>

      <p className="demo-stat" aria-live="polite">
        <span className="demo-big" style={{ color: leaked ? "#ff6b5e" : "#35d07f" }}>
          {leaked}
        </span>
        of {testDots.length} test complexes have a structural sibling in training.
      </p>
      <p className="demo-verdict">
        {leaked
          ? "Shared groups can inflate an evaluation score. This diagram counts overlap; it does not train a model."
          : "The displayed groups no longer overlap. Other sources of similarity can still remain."}
      </p>
      <p className="demo-note">Toy illustration of the evaluation idea — colours are structure families. Not AAPred&apos;s data.</p>
    </div>
  );
}
