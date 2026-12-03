/**
 * Motion presets — see docs/MOTION_SPECIFICATION.md
 *
 * Grounded in Emil Kowalski's animation philosophy + Apple's "Designing Fluid
 * Interfaces": default UI is critically damped (bounce 0), bounce is reserved
 * for momentum-driven interactions, and everything animates `transform`/`opacity`.
 * Springs are interruptible and velocity-aware by nature.
 */
import type { Transition, Variants } from "motion/react";

/** Critically damped — the default for interface transitions (no overshoot). */
export const springDefault: Transition = {
  type: "spring",
  bounce: 0,
  duration: 0.5,
};

/** Softer, slightly slower settle — larger surfaces. */
export const springSoft: Transition = {
  type: "spring",
  bounce: 0,
  duration: 0.7,
};

/** A little bounce — ONLY where a gesture carried momentum (flick/drag release). */
export const springMomentum: Transition = {
  type: "spring",
  bounce: 0.22,
  duration: 0.5,
};

/** Strong ease-out tween, for non-gesture entrances. */
export const easeOut: Transition = {
  duration: 0.55,
  ease: [0.23, 1, 0.32, 1],
};

/**
 * Smoothing for scroll-linked progress (`useSpring(scrollYProgress, scrollSpring)`):
 * critically damped, so scenes glide to rest instead of stepping with each
 * wheel notch — and still track the scroll position exactly once it settles.
 */
export const scrollSpring = {
  stiffness: 180,
  damping: 30,
  mass: 0.3,
  restDelta: 0.0004,
};

/** Staggered container → children reveal. */
export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

export const fadeUpChild: Variants = {
  hidden: { opacity: 0, transform: "translateY(16px)" },
  show: { opacity: 1, transform: "translateY(0px)", transition: easeOut },
};
