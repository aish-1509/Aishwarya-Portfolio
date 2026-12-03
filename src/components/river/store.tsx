"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { animate, frame, motionValue, type MotionValue } from "motion/react";
import { dataPresent, indexOf, lensWindow, LO, NEWEST, ORDER, presentAt } from "@/components/river/time";

/**
 * The river's single source of truth.
 *
 * One continuous value — `pos`, the fractional chapter index (0 = oldest) —
 * drives everything that moves: card depth, the tether, the playhead, the
 * light on the timeline, the ambient colour. The committed chapter (`sel`) is
 * simply `round(pos)`, so the cards, timeline, counter and live region can
 * never disagree. Drag, wheel, keys, buttons and the timeline all write to
 * `pos` through the same few functions; a new input retargets the spring from
 * wherever it is, with the velocity it has — nothing queues.
 *
 * Per-frame work never goes through React: components register painters that
 * run once per animation frame, after Motion has updated its values.
 */

const PARAM = "chapter";
const SESSION_KEY = "river-at";
const OPEN_EVENT = "river-open-chapter";
const clampK = (k: number) => Math.max(0, Math.min(NEWEST, k));

/** The URL that opens a chapter's canvas — shareable, and what Back/Forward move through. */
export const chapterHref = (id: string) => `/story?${PARAM}=${encodeURIComponent(id)}`;

/** Open a chapter from anywhere: in place when the river is on this page, otherwise via its URL. */
export function requestChapter(id: string, navigate: (href: string) => void) {
  if (window.location.pathname === "/story" && document.getElementById("career")) {
    window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
  } else navigate(chapterHref(id));
}

type GoOpts = { velocity?: number; soft?: boolean; instant?: boolean };
type OpenOpts = { origin?: HTMLElement | null; instant?: boolean };

export type RiverCtx = {
  calm: boolean;
  sel: number;
  open: string | null;
  /** How the current chapter canvas should arrive: from a card, or by fading in (deep link, history). */
  arrival: "card" | "fade";
  preview: number | null;
  lens: boolean;
  immersive: boolean;
  scrubbing: boolean;
  present: number;
  hi: number;
  pos: MotionValue<number>;
  lensAmt: MotionValue<number>;
  lensA: MotionValue<number>;
  lensB: MotionValue<number>;
  recede: MotionValue<number>;
  origin: { current: HTMLElement | null };
  go: (k: number, o?: GoOpts) => void;
  /** One chapter older (−1) or newer (+1) — rapid presses accumulate instead of repeating. */
  step: (dir: number) => void;
  stop: () => void;
  setPreview: (k: number | null) => void;
  setScrubbing: (on: boolean) => void;
  setLens: (on: boolean) => void;
  setImmersive: (on: boolean) => void;
  openChapter: (id: string, o?: OpenOpts) => void;
  closeChapter: () => void;
  /** Called by the chapter canvas when its exit has finished. */
  painters: Set<() => void>;
  schedule: () => void;
};

const Ctx = createContext<RiverCtx | null>(null);

const noSubscribe = () => () => {};
let presentCache: { day: string; v: number } | null = null;
const clientPresent = () => {
  const d = new Date();
  const day = d.toDateString();
  if (presentCache?.day !== day) presentCache = { day, v: presentAt(d) };
  return presentCache.v;
};

const readParam = () => {
  try {
    return new URLSearchParams(window.location.search).get(PARAM);
  } catch {
    return null;
  }
};
const urlWith = (id: string | null) => {
  const u = new URL(window.location.href);
  if (id) u.searchParams.set(PARAM, id);
  else u.searchParams.delete(PARAM);
  return u.pathname + u.search + u.hash;
};

export function RiverProvider({ calm, children }: { calm: boolean; children: ReactNode }) {
  const present = useSyncExternalStore(noSubscribe, clientPresent, dataPresent);
  const hi = present + 1.5;

  const [mv] = useState(() => ({
    pos: motionValue(NEWEST),
    lensAmt: motionValue(0),
    lensA: motionValue(LO),
    lensB: motionValue(LO + 18),
    recede: motionValue(0),
  }));
  const { pos, lensAmt, lensA, lensB, recede } = mv;

  const [sel, setSel] = useState(NEWEST);
  const [open, setOpen] = useState<string | null>(null);
  const [arrival, setArrival] = useState<"card" | "fade">("card");
  const [preview, setPreviewState] = useState<number | null>(null);
  const [lens, setLensState] = useState(false);
  const [immersive, setImmersiveState] = useState(false);
  const [scrubbing, setScrubbingState] = useState(false);

  const anim = useRef<ReturnType<typeof animate> | null>(null);
  const target = useRef<number | null>(null);
  const origin = useRef<HTMLElement | null>(null);
  const pushed = useRef(false);
  const openRef = useRef<string | null>(null);
  const scrubRef = useRef(false);
  const lensRef = useRef(false);
  const calmRef = useRef(calm);
  useLayoutEffect(() => {
    openRef.current = open;
    scrubRef.current = scrubbing;
    lensRef.current = lens;
    calmRef.current = calm;
  });

  /* ---- painters: one paint per frame, after Motion's updates ---- */
  const [painters] = useState(() => new Set<() => void>());
  const paintAll = useCallback(() => painters.forEach((p) => p()), [painters]);
  const schedule = useCallback(() => {
    frame.render(paintAll);
  }, [paintAll]);
  useEffect(() => {
    const offs = [pos, lensAmt, lensA, lensB, recede].map((v) => v.on("change", schedule));
    return () => offs.forEach((off) => off());
  }, [pos, lensAmt, lensA, lensB, recede, schedule]);

  /* ---- the committed chapter is round(pos) ---- */
  useEffect(
    () =>
      pos.on("change", (v) => {
        const r = clampK(Math.round(v));
        setSel((s) => (s === r ? s : r));
      }),
    [pos],
  );

  const stop = useCallback(() => {
    anim.current?.stop();
    anim.current = null;
    target.current = null;
  }, []);

  const go = useCallback(
    (k: number, o: GoOpts = {}) => {
      const to = clampK(Math.round(k));
      stop();
      target.current = to;
      if (o.instant || calmRef.current) {
        pos.set(to);
        return;
      }
      anim.current = animate(pos, to, {
        type: "spring",
        // Critically damped for a direct choice; a softer, slightly springy settle when momentum carried it.
        stiffness: o.soft ? 130 : 210,
        damping: o.soft ? 23 : 29,
        mass: 1,
        restDelta: 0.0005,
        restSpeed: 0.003,
        ...(o.velocity !== undefined ? { velocity: o.velocity } : {}),
      });
    },
    [pos, stop],
  );

  // Remember the chapter in focus for this session (however it got there), once it has rested a moment.
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, ORDER[sel].id);
      } catch {}
    }, 250);
    return () => clearTimeout(t);
  }, [sel]);

  const step = useCallback((dir: number) => go((target.current ?? Math.round(pos.get())) + dir), [go, pos]);

  const setPreview = useCallback((k: number | null) => setPreviewState((p) => (p === k ? p : k)), []);
  const setScrubbing = useCallback((on: boolean) => setScrubbingState(on), []);

  /* ---- the Time Lens: magnifies the selected chapter's stretch of time ---- */
  const lensAnim = useRef<ReturnType<typeof animate>[]>([]);
  const aimLens = useCallback(
    (k: number, instant = false) => {
      const [a, b] = lensWindow(ORDER[k], present, LO, hi);
      lensAnim.current.forEach((x) => x.stop());
      if (instant || calmRef.current) {
        lensA.set(a);
        lensB.set(b);
        return;
      }
      const spring = { type: "spring" as const, stiffness: 120, damping: 24 };
      lensAnim.current = [animate(lensA, a, spring), animate(lensB, b, spring)];
    },
    [present, hi, lensA, lensB],
  );
  const setLens = useCallback(
    (on: boolean) => {
      setLensState(on);
      if (on) aimLens(clampK(Math.round(pos.get())), lensAmt.get() < 0.02);
      if (calmRef.current) lensAmt.set(on ? 1 : 0);
      else animate(lensAmt, on ? 1 : 0, { type: "spring", stiffness: 150, damping: 26 });
    },
    [aimLens, lensAmt, pos],
  );
  // While the lens is on, it follows the committed chapter (not every pixel of a scrub).
  useEffect(() => {
    if (lens && !scrubbing) aimLens(sel);
  }, [lens, sel, scrubbing, aimLens]);

  const setImmersive = useCallback((on: boolean) => setImmersiveState(on), []);

  /* ---- chapters: URL, history, deep links ---- */
  const openChapter = useCallback(
    (id: string, o: OpenOpts = {}) => {
      const k = indexOf(id);
      if (k < 0) return;
      if (openRef.current) {
        // Moving between chapters inside the canvas: replace, so Back still closes it.
        window.history.replaceState(null, "", urlWith(id));
        setOpen(id);
        go(k, { instant: true });
        return;
      }
      origin.current = o.instant ? null : (o.origin ?? null);
      setArrival(o.instant || !o.origin ? "fade" : "card");
      if (clampK(Math.round(pos.get())) !== k) go(k, { instant: true });
      if (readParam() !== id) {
        window.history.pushState(null, "", urlWith(id));
        pushed.current = true;
      }
      setOpen(id);
    },
    [go, pos],
  );

  const closeChapter = useCallback(() => {
    if (!openRef.current) return;
    if (pushed.current) {
      pushed.current = false;
      window.history.back(); // popstate closes it
      return;
    }
    window.history.replaceState(null, "", urlWith(null));
    setOpen(null);
  }, []);

  useEffect(() => {
    const onPop = () => {
      const id = readParam();
      const k = id ? indexOf(id) : -1;
      if (k < 0) {
        pushed.current = false;
        setOpen(null);
      } else if (openRef.current !== id) {
        origin.current = null;
        setArrival("fade");
        go(k, { instant: true });
        setOpen(id);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [go]);

  // Arriving at a chapter link from another page without a reload (the pre-paint script only runs on a
  // full load): raise the same night veil before the first paint, so the hero never flashes first.
  useLayoutEffect(() => {
    const id = readParam();
    if (id && indexOf(id) >= 0) document.documentElement.setAttribute("data-deeplink", "chapter");
  }, []);

  // First mount (after hydration): a deep link opens its chapter; otherwise the river returns to
  // where it was this session. Same-page requests (the command palette) arrive as an event.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const id = readParam();
      const k = id ? indexOf(id) : -1;
      if (k >= 0) {
        pos.set(k);
        origin.current = null;
        setArrival("fade");
        setOpen(id);
        // Behind the canvas, the river waits at this chapter — closing returns there.
        document.getElementById("career")?.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
      } else {
        try {
          const at = sessionStorage.getItem(SESSION_KEY);
          const j = at ? indexOf(at) : -1;
          if (j >= 0) pos.set(j);
        } catch {}
        document.documentElement.removeAttribute("data-deeplink");
      }
    });
    const onRequest = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (indexOf(id) < 0) return;
      document.getElementById("career")?.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
      openChapter(id, { instant: true });
    };
    window.addEventListener(OPEN_EVENT, onRequest);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener(OPEN_EVENT, onRequest);
    };
  }, [pos, openChapter]);

  const value = useMemo<RiverCtx>(
    () => ({
      calm,
      sel,
      open,
      arrival,
      preview,
      lens,
      immersive,
      scrubbing,
      present,
      hi,
      pos,
      lensAmt,
      lensA,
      lensB,
      recede,
      origin,
      go,
      step,
      stop,
      setPreview,
      setScrubbing,
      setLens,
      setImmersive,
      openChapter,
      closeChapter,
      painters,
      schedule,
    }),
    [calm, sel, open, arrival, preview, lens, immersive, scrubbing, present, hi, pos, lensAmt, lensA, lensB, recede, go, step, stop, setPreview, setScrubbing, setLens, setImmersive, openChapter, closeChapter, painters, schedule],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useRiver() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useRiver outside RiverProvider");
  return v;
}

/** Run `paint` once per animation frame whenever any of the river's motion values change (and once on mount). */
export function usePainter(paint: () => void) {
  const { painters, schedule } = useRiver();
  const latest = useRef(paint);
  useLayoutEffect(() => {
    latest.current = paint;
  });
  useLayoutEffect(() => {
    const p = () => latest.current();
    painters.add(p);
    schedule();
    return () => {
      painters.delete(p);
    };
  }, [painters, schedule]);
}
