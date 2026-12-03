"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";

/**
 * Small things the kitchen's larger dishes (the biryani, the rasmalai) draw the same way: a repeatable random
 * sequence (so the server and the browser place every grain alike), rounding (so no trig leaks unrounded into
 * the markup), the calm-mode test, timeouts that clear on unmount, metal gradients and soft steam.
 */

export const css = (v: Record<string, string | number>) => v as CSSProperties;
export const r1 = (v: number) => Math.round(v * 10) / 10;
export const r2 = (v: number) => Math.round(v * 100) / 100;

/** A repeatable random sequence (an integer LCG). */
export function seq(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export type Dot = { x: number; y: number; a: number; k: number };
/** Points inside an ellipse, by rejection — plain arithmetic, the same on every engine. */
export function scatter(seed: number, n: number, cx: number, cy: number, rx: number, ry: number): Dot[] {
  const r = seq(seed);
  const out: Dot[] = [];
  while (out.length < n) {
    const u = r() * 2 - 1;
    const v = r() * 2 - 1;
    if (u * u + v * v > 1) continue;
    out.push({ x: r1(cx + u * rx), y: r1(cy + v * ry), a: Math.round(r() * 360), k: r2(r()) });
  }
  return out;
}

/** Reduced motion, or the site's Focus mode: sequences go straight to their end. */
export const calm = () =>
  typeof window !== "undefined" && (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.mode === "focus");

/** Timeouts for a sequence, cleared if the piece unmounts part-way through. */
export function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => {
    const list = ids.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  }, []);
}

/** Polished steel and hammered copper, as gradients — put once inside an SVG's <defs>, under a prefix. */
export function MetalDefs({ p }: { p: string }) {
  return (
    <>
      <linearGradient id={`${p}-steel`} x1="0" x2="1">
        <stop offset="0" stopColor="#4f545b" />
        <stop offset="0.18" stopColor="#bfc4cb" />
        <stop offset="0.38" stopColor="#fbf8f1" />
        <stop offset="0.6" stopColor="#a4aab2" />
        <stop offset="0.82" stopColor="#d9dde2" />
        <stop offset="1" stopColor="#474b51" />
      </linearGradient>
      <radialGradient id={`${p}-steel-in`} cx="0.42" cy="0.36" r="0.75">
        <stop offset="0" stopColor="#eef0f2" />
        <stop offset="0.55" stopColor="#b7bcc3" />
        <stop offset="1" stopColor="#6a7078" />
      </radialGradient>
      <linearGradient id={`${p}-copper`} x1="0" x2="1">
        <stop offset="0" stopColor="#4a1d0c" />
        <stop offset="0.16" stopColor="#8f4320" />
        <stop offset="0.34" stopColor="#d98a52" />
        <stop offset="0.42" stopColor="#f6c08c" />
        <stop offset="0.52" stopColor="#c46d36" />
        <stop offset="0.8" stopColor="#8a3c1b" />
        <stop offset="1" stopColor="#3f170a" />
      </linearGradient>
      <linearGradient id={`${p}-brass`} x1="0" x2="1">
        <stop offset="0" stopColor="#5c3d0e" />
        <stop offset="0.22" stopColor="#b5862c" />
        <stop offset="0.4" stopColor="#f6dc8a" />
        <stop offset="0.58" stopColor="#c99a3a" />
        <stop offset="1" stopColor="#5a3a0c" />
      </linearGradient>
      <filter id={`${p}-soft`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3.2" />
      </filter>
      <filter id={`${p}-softer`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
      <radialGradient id={`${p}-shadow`}>
        <stop offset="0" stopColor="#120804" stopOpacity="0.5" />
        <stop offset="1" stopColor="#120804" stopOpacity="0" />
      </radialGradient>
    </>
  );
}

/**
 * Steam, as an HTML layer over a stage (positioned in the stage's 640 × 460 units, as percentages): soft blobs
 * that rise, widen and fade, each on its own clock. It is its own layer, so it moves without repainting the food
 * under it. `burst` makes the first rise a rush (a lid coming off); `edge` puts the wisps at the two ends of the
 * spread (steam at a sealed rim). Still, and faint, when motion is reduced.
 */
export function Steam({ at, spread, n = 5, size = 10, o = 0.35, burst = false, edge = false }: { at: readonly [number, number]; spread: number; n?: number; size?: number; o?: number; burst?: boolean; edge?: boolean }) {
  return (
    <div className={`fsteam${burst ? " fsteam-burst" : ""}`} aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const r = seq(i * 13 + 7);
        const x = edge ? at[0] + (i % 2 ? 0.5 : -0.5) * spread : at[0] + (n > 1 ? i / (n - 1) - 0.5 : 0) * spread + (r() - 0.5) * (spread / n) * 0.6;
        return (
          <i
            key={i}
            style={css({
              "--x": `${r2((x / 640) * 100)}%`,
              "--y": `${r2((at[1] / 460) * 100)}%`,
              "--w": `${r2(size * (0.75 + r() * 0.5))}%`,
              "--d": `${r2(-r() * 5)}s`,
              "--t": `${r2(4.6 + r() * 2.6)}s`,
              "--o": r2(o * (0.75 + r() * 0.4)),
              "--sway": `${r2((r() - 0.5) * 60)}%`,
              "--i": i,
            })}
          />
        );
      })}
    </div>
  );
}
