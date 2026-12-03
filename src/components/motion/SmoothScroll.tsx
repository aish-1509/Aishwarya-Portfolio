"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/**
 * Inertial smooth scrolling for wheel/trackpad (touch keeps native momentum).
 * Lenis animates the real window scroll, so `position: sticky`, Motion's
 * `useScroll` and anchors all keep working. Mounted only after hydration and
 * never under reduced motion.
 */
export function SmoothScroll() {
  const enhanced = useEnhancedMotion();
  if (!enhanced) return null;
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        // Lenis honours each target's scroll-margin-top (globals.css gives every section the nav's height).
        anchors: true,
        stopInertiaOnNavigate: true,
      }}
    >
      <SettleTail />
    </ReactLenis>
  );
}

/**
 * Lenis calls an ease done when the rounded position meets the rounded target — which, approached from
 * below, never happens for a target exactly on a half pixel (routine at 2× density). It then stays
 * "scrolling" for seconds and puts back every native scroll meanwhile: arrow keys, Space, Tab, the
 * scrollbar, find-in-page. Once an ease is within a fraction of a pixel of its end, end it there.
 */
function SettleTail() {
  useLenis((lenis) => {
    if (lenis.isScrolling !== "smooth" || Math.abs(lenis.velocity) > 0.02) return;
    // Only an ease that has really arrived — within a pixel of its target. (Without this, a slow moment at the
    // start of an ease, or a target left over from an earlier one, made it jump: the page leapt 1,350 px mid-click.)
    if (Math.abs(lenis.targetScroll - lenis.animatedScroll) >= 1) return;
    // The wheel's target, or (for a programmatic ease, whose target Lenis keeps to itself) where it is now;
    // nudged so Lenis doesn't skip it as the target it already has.
    lenis.scrollTo(lenis.targetScroll + 0.001, { immediate: true });
  });
  return null;
}
