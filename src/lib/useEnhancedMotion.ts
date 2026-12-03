"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { useMode } from "@/lib/mode";

const subscribe = () => () => {};

/** True once hydrated (false on the server and during hydration — no mismatch). */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/**
 * True once hydrated, in Explore mode, and without a reduced-motion request.
 *
 * Every interactive scene renders a static, fully readable version on the
 * server, during hydration, in Focus mode and under reduced motion, then
 * upgrades on the client. `useSyncExternalStore` is the sanctioned way to read
 * a client-only value without a setState-in-effect.
 */
export function useEnhancedMotion() {
  const hydrated = useHydrated();
  const reduce = useReducedMotion();
  const mode = useMode();
  return hydrated && !reduce && mode === "explore";
}

/** Fine pointer (mouse/trackpad) — gates hover-only effects. */
export function useFinePointer() {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}

/** A media query, read hydration-safely (false on the server and during hydration). */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * A modest device — ≤ 4 cores, ≤ 4 GB (where the browser says) or Save-Data on:
 * keep every interaction, drop the ornaments (animated motifs, pointer tilt).
 */
export function useLowPower() {
  return useSyncExternalStore(
    subscribe,
    () => {
      const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
      return (n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 4 || !!n.connection?.saveData;
    },
    () => false,
  );
}
