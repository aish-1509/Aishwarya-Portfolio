"use client";

import { createContext, useContext, useMemo, useReducer, useState, useSyncExternalStore, type Dispatch, type ReactNode } from "react";
import { motionValue, type MotionValue } from "motion/react";
import { activeAt, chapterById, chapters, dataPresentMonth, presentMonth, reachOf, type Chapter } from "@/content/career";
import { skills } from "@/content/skills";

/**
 * The career universe's interaction state — one reducer, so every view (lens,
 * arrangement, chapter, comparison, filters, time) reads the same truth and
 * rapid input can't leave them disagreeing.
 *
 * Node states derive from it: idle · previewed (hover/focus) · lit/dimmed (by
 * filter, time or story beat) · picked (compare A/B) · open (chapter view).
 */

export type Arrangement = "orbit" | "constellation" | "clusters" | "story";
export type Filter = { type: "skill" | "domain"; id: string } | null;

export type State = {
  arrangement: Arrangement;
  preview: string | null;
  open: string | null;
  comparing: boolean;
  picks: string[];
  filter: Filter;
  /** Month index while the time scrubber is engaged; null = all time. */
  time: number | null;
  beat: number;
  /** The universe has formed (its first-view entrance has played). */
  formed: boolean;
  /** Chapters opened so far — open all of them and the site notices. */
  visited: string[];
};

export type Action =
  | { type: "arrange"; to: Arrangement }
  | { type: "preview"; id: string | null }
  | { type: "open"; id: string }
  | { type: "close" }
  | { type: "step"; dir: 1 | -1 }
  | { type: "compare"; on?: boolean }
  | { type: "pick"; id: string }
  | { type: "filter"; filter: Filter }
  | { type: "time"; month: number | null }
  | { type: "beat"; index: number }
  | { type: "formed" }
  | { type: "visit"; id: string };

const initial: State = {
  arrangement: "orbit",
  preview: null,
  open: null,
  comparing: false,
  picks: [],
  filter: null,
  time: null,
  beat: 0,
  formed: false,
  visited: [],
};

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "arrange":
      return { ...s, arrangement: a.to, open: null, beat: a.to === "story" ? s.beat : 0 };
    case "preview":
      return s.preview === a.id ? s : { ...s, preview: a.id };
    case "open":
      return chapterById(a.id)
        ? { ...s, open: a.id, preview: a.id, comparing: false, picks: [], visited: s.visited.includes(a.id) ? s.visited : [...s.visited, a.id] }
        : s;
    case "close":
      return { ...s, open: null };
    case "step": {
      if (!s.open) return s;
      const i = chapters.findIndex((c) => c.id === s.open);
      const next = chapters[(i + a.dir + chapters.length) % chapters.length];
      return { ...s, open: next.id, preview: next.id, visited: s.visited.includes(next.id) ? s.visited : [...s.visited, next.id] };
    }
    case "compare": {
      const on = a.on ?? !s.comparing;
      return { ...s, comparing: on, picks: on ? s.picks : [], open: on ? null : s.open };
    }
    case "pick": {
      if (s.picks.includes(a.id)) return { ...s, picks: s.picks.filter((p) => p !== a.id) };
      const picks = [...s.picks, a.id].slice(-2);
      return { ...s, picks, comparing: true, open: null };
    }
    case "filter":
      return { ...s, filter: a.filter, open: null };
    case "time":
      return { ...s, time: a.month };
    case "beat":
      return { ...s, beat: a.index };
    case "formed":
      return s.formed ? s : { ...s, formed: true };
    case "visit":
      return s.visited.includes(a.id) ? { ...s, preview: a.id } : { ...s, preview: a.id, visited: [...s.visited, a.id] };
  }
}

/** The story: the homepage narrative's beats, each lighting its chapters — then "Now". */
export const BEATS: { kicker: string; title: string; body: string; ids: string[] }[] = [
  {
    kicker: "01 — Foundations",
    title: "The schools that shaped me — then a degree built around AI.",
    body: "Kindergarten and primary at GIIS, IGCSE and the IB Diploma at NPS International, then Honours in Computer Science at NTU, specialising in Artificial Intelligence & Data Science.",
    ids: ["giis-kindergarten", "giis-primary", "nps", "ntu"],
  },
  {
    kicker: "02 — Research",
    title: "Asking whether a model really generalises.",
    body: "Antibody–antigen binding affinity with leakage-aware evaluation — alongside climate-risk and national food research.",
    ids: ["ccds-research", "eos", "wkw"],
  },
  {
    kicker: "03 — Engineering",
    title: "Shipping systems that other people depend on.",
    body: "Production OCR on a live line, QA automation, a sales-AI MVP and robotics tooling — through real review and documentation.",
    ids: ["schaeffler", "inspiraz", "dxc", "misumi", "augmentus"],
  },
  {
    kicker: "04 — Evaluation",
    title: "Measuring large language models honestly.",
    body: "At Panasonic R&D: long-context and RAG evaluation, efficient-inference research, and a production inference API.",
    ids: ["panasonic"],
  },
  {
    kicker: "05 — Human-centred",
    title: "Keeping people in the frame.",
    body: "Communication coaching, a student club's content and safety, and leading orientation teams.",
    ids: ["lcc", "scds", "ccds-orientation"],
  },
  {
    kicker: "06 — Now",
    title: "AI/ML evaluation and data science at Apple.",
    body: "A contract role, since September 2026.",
    ids: ["apple"],
  },
];

/** Node positions + orbit rotation outlive the stage, so opening and closing a chapter never re-lays the universe. */
export type StageMotion = {
  mvs: Record<string, { x: MotionValue<number>; y: MotionValue<number> }>;
  rot: MotionValue<number>;
};

const Ctx = createContext<{ s: State; d: Dispatch<Action>; present: number; motion: StageMotion } | null>(null);

const noSubscribe = () => () => {};
const clientPresent = () => presentMonth(new Date());

export function CareerProvider({ children }: { children: ReactNode }) {
  const [s, d] = useReducer(reducer, initial);
  // Prerender uses the data's own latest month; the client upgrades to this month.
  const present = useSyncExternalStore(noSubscribe, clientPresent, dataPresentMonth);
  const [stage] = useState<StageMotion>(() => ({
    mvs: Object.fromEntries(chapters.map((c) => [c.id, { x: motionValue(500), y: motionValue(320) }])),
    rot: motionValue(0),
  }));
  const value = useMemo(() => ({ s, d, present, motion: stage }), [s, present, stage]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCareer() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCareer outside CareerProvider");
  return v;
}

/** Does the chapter pass the current filter / time / story beat? */
export function litTest(s: State, present: number) {
  const timeSet = s.time === null ? null : new Set(activeAt(s.time, present).map((c) => c.id));
  const beat = s.arrangement === "story" ? new Set(BEATS[s.beat].ids) : null;
  const domainSkills = s.filter?.type === "domain" ? new Set(skills.filter((k) => k.domain === s.filter!.id).map((k) => k.id)) : null;
  return (c: Chapter) => {
    if (timeSet && !timeSet.has(c.id)) return false;
    if (beat && !beat.has(c.id)) return false;
    if (s.filter) {
      const reach = reachOf(c);
      if (s.filter.type === "skill" && !reach.has(s.filter.id)) return false;
      if (domainSkills && ![...reach].some((k) => domainSkills.has(k))) return false;
    }
    return true;
  };
}

/** Which chapter the lens shows. */
export function lensId(s: State, present: number) {
  if (s.open) return s.open;
  if (s.preview) return s.preview;
  const lit = litTest(s, present);
  const candidates = chapters.filter(lit);
  if ((s.time !== null || s.filter || s.arrangement === "story") && candidates.length) return candidates[0].id;
  return chapters[0].id;
}
