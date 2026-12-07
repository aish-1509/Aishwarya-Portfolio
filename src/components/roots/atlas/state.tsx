"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import { useLenis } from "lenis/react";
import { PLACES, STEPS, type CameraId, type LinkKind, type PlaceId, type StepId } from "@/content/atlas";

/**
 * One state for the whole of /roots: where the story is (the step the reader has scrolled to), where the
 * map is looking, which place is active, which kinds of connection are shown — and, for the visit, what has
 * been explored in the house: doors opened, the lamp lit, flowers picked for the pooja, leaves gathered for
 * the hair wash. The story and the map read and write the same state, so they can never disagree: scroll
 * the story and the map follows; choose a place on the map and the story goes there.
 *
 * Exploration persists for the visit (sessionStorage) and never gates anything — every part of the page is
 * reachable without doing any of it. Nothing personal is stored.
 */

export type AtlasMode = "off" | "globe" | "split" | "dock";
export type Lens = "all" | "family" | "culture";

type Persisted = {
  explored: string[];
  opened: Record<string, boolean>;
  flowers: string[];
  leaves: number;
  audio: boolean;
};

type State = Persisted & {
  mode: AtlasMode;
  step: StepId;
  place: PlaceId;
  camera: CameraId;
  links: LinkKind[];
  lens: Lens;
  lit: number;
};

type Action =
  | { t: "step"; id: StepId }
  | { t: "mode"; mode: AtlasMode }
  | { t: "place"; id: PlaceId }
  | { t: "lens"; lens: Lens }
  | { t: "lit"; v: number }
  | { t: "explore"; id: string }
  | { t: "open"; id: string; v: boolean }
  | { t: "flower"; id: string }
  | { t: "leaf"; n?: number }
  | { t: "audio"; v: boolean }
  | { t: "hydrate"; p: Partial<Persisted> }
  | { t: "reset" };

const STORE = "roots-atlas";
const FAMILY: LinkKind[] = ["ancestral", "maternal", "family", "journey"];
const CULTURE: LinkKind[] = ["sacred", "cultural"];
const stepOf = (id: StepId) => STEPS.find((s) => s.id === id) ?? STEPS[0];

const initial: State = {
  mode: "off",
  step: "woraiyur",
  place: "woraiyur",
  camera: "woraiyur",
  links: [],
  lens: "all",
  lit: 0,
  explored: [],
  opened: {},
  flowers: [],
  leaves: 0,
  audio: false,
};

function reduce(s: State, a: Action): State {
  switch (a.t) {
    case "step": {
      if (s.step === a.id) return s;
      const st = stepOf(a.id);
      return { ...s, step: a.id, place: st.place, camera: st.camera, links: st.links };
    }
    case "mode":
      return s.mode === a.mode ? s : { ...s, mode: a.mode };
    case "place":
      return { ...s, place: a.id };
    case "lens":
      return { ...s, lens: a.lens };
    case "lit":
      return { ...s, lit: Math.max(s.lit, Math.min(1, a.v)) };
    case "explore":
      return s.explored.includes(a.id) ? s : { ...s, explored: [...s.explored, a.id] };
    case "open":
      return s.opened[a.id] === a.v ? s : { ...s, opened: { ...s.opened, [a.id]: a.v } };
    case "flower":
      return { ...s, flowers: s.flowers.includes(a.id) ? s.flowers.filter((f) => f !== a.id) : [...s.flowers, a.id] };
    case "leaf":
      return { ...s, leaves: Math.min(9, s.leaves + (a.n ?? 1)) };
    case "audio":
      return { ...s, audio: a.v };
    case "hydrate":
      return { ...s, ...a.p };
    case "reset":
      return { ...s, explored: [], opened: {}, flowers: [], leaves: 0, lit: 0 };
  }
}

type Ctx = State & {
  /** Links shown now: the step's own, filtered by the lens. */
  shown: LinkKind[];
  setStep: (id: StepId) => void;
  setMode: (m: AtlasMode) => void;
  setLens: (l: Lens) => void;
  setLit: (v: number) => void;
  /** Choose a place on the map: the story scrolls to where that place is told. */
  goTo: (id: PlaceId) => void;
  explore: (id: string) => void;
  open: (id: string, v?: boolean) => void;
  pickFlower: (id: string) => void;
  gatherLeaf: (n?: number) => void;
  setAudio: (v: boolean) => void;
  reset: () => void;
  /** True while a map choice is scrolling the story — the steps it passes don't move the map. */
  navigating: { current: boolean };
  /** Register a stretch of the story (see useStepWatch); returns its unregister. */
  watch: (el: HTMLElement, id: StepId | null, mode?: AtlasMode) => () => void;
};

const AtlasCtx = createContext<Ctx | null>(null);

export function AtlasProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reduce, initial);
  const lenis = useLenis();
  const navigating = useRef(false);
  const navTimer = useRef(0);

  // The visit's explorations come back if the reader returns within the session.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORE);
      if (raw) dispatch({ t: "hydrate", p: JSON.parse(raw) as Partial<Persisted> });
      const audio = localStorage.getItem(`${STORE}-audio`);
      if (audio === "on") dispatch({ t: "audio", v: true });
    } catch {}
  }, []);
  useEffect(() => {
    try {
      const p: Persisted = { explored: s.explored, opened: s.opened, flowers: s.flowers, leaves: s.leaves, audio: s.audio };
      sessionStorage.setItem(STORE, JSON.stringify(p));
      localStorage.setItem(`${STORE}-audio`, s.audio ? "on" : "off");
    } catch {}
  }, [s.explored, s.opened, s.flowers, s.leaves, s.audio]);

  const setStep = useCallback((id: StepId) => {
    if (navigating.current) return;
    dispatch({ t: "step", id });
  }, []);
  // Stable, so the story's watchers subscribe once and never churn as the state changes.
  const setMode = useCallback((mode: AtlasMode) => dispatch({ t: "mode", mode }), []);

  // Which stretch of the story is being read: whichever contains the reading line (the middle of the screen; on
  // a narrow screen, two-thirds down, below the map's band) — worked out from where they are on every scroll
  // frame. (Per-stretch IntersectionObservers missed a step now and then after a long jump, and the map stayed
  // where it was — beside the temple, over its lotus.) The innermost stretch wins where two overlap.
  const watched = useRef(new Map<HTMLElement, { id: StepId | null; mode?: AtlasMode }>());
  const schedule = useRef<() => void>(() => {});
  useEffect(() => {
    let raf = 0;
    let last: HTMLElement | null = null;
    const pick = () => {
      raf = 0;
      const line = window.innerHeight * (window.matchMedia("(max-width: 1023px)").matches ? 0.665 : 0.495);
      let best: HTMLElement | null = null;
      let bestH = Infinity;
      watched.current.forEach((_, el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line && r.height < bestH) {
          best = el;
          bestH = r.height;
        }
      });
      if (!best || best === last) return;
      last = best;
      const w = watched.current.get(best);
      if (!w) return;
      if (w.id) setStep(w.id);
      if (w.mode) setMode(w.mode);
    };
    const run = () => {
      if (!raf) raf = requestAnimationFrame(pick);
    };
    schedule.current = () => {
      last = null;
      run();
    };
    window.addEventListener("scroll", run, { passive: true });
    window.addEventListener("resize", schedule.current);
    run();
    return () => {
      window.removeEventListener("scroll", run);
      window.removeEventListener("resize", schedule.current);
      cancelAnimationFrame(raf);
    };
  }, [setStep, setMode]);
  const watch = useCallback((el: HTMLElement, id: StepId | null, mode?: AtlasMode) => {
    watched.current.set(el, { id, mode });
    schedule.current();
    return () => {
      watched.current.delete(el);
    };
  }, []);

  const goTo = useCallback(
    (id: PlaceId) => {
      const step = PLACES[id].step;
      const el = document.querySelector<HTMLElement>(`[data-atlas-step="${step}"]`);
      dispatch({ t: "step", id: step });
      dispatch({ t: "place", id });
      if (!el) return;
      // Hold the map on the chosen place while the story travels to it; any input of the reader's own ends that.
      navigating.current = true;
      window.clearTimeout(navTimer.current);
      const release = () => {
        navigating.current = false;
        window.removeEventListener("wheel", release);
        window.removeEventListener("touchstart", release);
        window.removeEventListener("keydown", release);
      };
      window.addEventListener("wheel", release, { passive: true, once: true });
      window.addEventListener("touchstart", release, { passive: true, once: true });
      window.addEventListener("keydown", release, { once: true });
      navTimer.current = window.setTimeout(release, 1600);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 64;
      // On a phone the map is a band across the top: land the story just below it.
      const band = window.matchMedia("(max-width: 1023px)").matches ? (document.querySelector(".atlas")?.getBoundingClientRect().height ?? 0) : 0;
      const offset = -nav - 12 - (band > 120 ? band : window.matchMedia("(max-width: 1023px)").matches ? window.innerHeight * 0.36 : 0);
      // Use a document coordinate in both modes. An element target also applies CSS scroll padding in Lenis.
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      if (lenis && !reduced) lenis.scrollTo(top, { duration: 1.1, onComplete: release });
      else window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    },
    [lenis],
  );

  const value = useMemo<Ctx>(() => {
    const allowed = s.lens === "family" ? FAMILY : s.lens === "culture" ? CULTURE : null;
    const shown = allowed ? s.links.filter((k) => allowed.includes(k)) : s.links;
    return {
      ...s,
      shown,
      setStep,
      setMode,
      setLens: (lens) => dispatch({ t: "lens", lens }),
      setLit: (v) => dispatch({ t: "lit", v }),
      goTo,
      explore: (id) => dispatch({ t: "explore", id }),
      open: (id, v = true) => dispatch({ t: "open", id, v }),
      pickFlower: (id) => dispatch({ t: "flower", id }),
      gatherLeaf: (n) => dispatch({ t: "leaf", n }),
      setAudio: (v) => dispatch({ t: "audio", v }),
      reset: () => dispatch({ t: "reset" }),
      navigating,
      watch,
    };
  }, [s, setStep, setMode, goTo, watch]);

  return <AtlasCtx.Provider value={value}>{children}</AtlasCtx.Provider>;
}

export function useAtlas() {
  const c = useContext(AtlasCtx);
  if (!c) throw new Error("useAtlas outside AtlasProvider");
  return c;
}

/**
 * Marks a stretch of the story. While it holds the reading line, it is the active step — and the map turns to it.
 * `mode` (optional) says how the map should sit while this stretch is read.
 */
export function useStepWatch(ref: { current: HTMLElement | null }, id: StepId | null, mode?: AtlasMode) {
  const { watch } = useAtlas();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return watch(el, id, mode);
  }, [ref, id, mode, watch]);
}
