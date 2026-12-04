"use client";

import { useRef } from "react";
import { getImageProps } from "next/image";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { appleArt } from "@/content/media";
import { experience } from "@/content/experience";
import { scrollSpring } from "@/lib/motion";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

const apple = experience.find((r) => r.org === "Apple")!;

/**
 * Art-directed eclipse: the landscape frame for wide viewports, the portrait
 * frame for tall ones — one `<picture>`, both optimised by next/image.
 * Decorative (the heading names the chapter).
 */
function EclipsePicture() {
  const common = { alt: "", sizes: "100vw" };
  const {
    props: { srcSet: wide },
  } = getImageProps({ ...common, src: appleArt.eclipse.landscape });
  const {
    props: { srcSet: tall, ...rest },
  } = getImageProps({ ...common, src: appleArt.eclipse.portrait });
  return (
    <picture>
      <source media="(min-aspect-ratio: 1/1)" srcSet={wide} />
      <source srcSet={tall} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt="" comes from getImageProps */}
      <img {...rest} className="eclipse-img" />
    </picture>
  );
}

function CopyTop() {
  return (
    <>
      <p className="eyebrow" style={{ color: "#f5c07a" }}>
        Now
      </p>
      <h2 className="eclipse-title mt-4">Apple.</h2>
    </>
  );
}

function CopyBottom() {
  return (
    <>
      <p className="text-[clamp(1.2rem,2.3vw,2.1rem)] font-semibold tracking-[-0.02em]">{apple.title}</p>
      <p className="mt-3 text-[clamp(1rem,1.3vw,1.2rem)]" style={{ color: "rgba(245,245,247,0.74)" }}>
        {apple.location} · {apple.period.replace(/^Sep\b/, "September")}
      </p>
      <p className="mt-2 text-[clamp(0.95rem,1.15vw,1.08rem)]" style={{ color: "rgba(245,245,247,0.6)" }}>
        {apple.engagement}
      </p>
      <p className="mt-6 text-[0.82rem] font-semibold tracking-[0.12em] uppercase" style={{ color: "rgba(245,245,247,0.52)" }}>
        Began in the year Apple turned fifty
      </p>
    </>
  );
}

/** Scroll-bound (and spring-smoothed): the light rises as the image settles and the copy arrives. */
function EclipseStage() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, scrollSpring);
  // The light is already rising as the scene arrives — never a screen of black first.
  const scale = useTransform(p, [0, 0.8], [1.28, 1]);
  const veil = useTransform(p, [0, 0.42], [0.62, 0.06]);
  const rays = useTransform(p, [0.02, 0.5], [0.15, 1]);
  const raysRotate = useTransform(p, [0, 1], [-18, 26]);
  const corona = useTransform(p, [0, 0.5], [0.35, 1]);
  const coronaScale = useTransform(p, [0, 1], [0.75, 1.15]);
  const topOpacity = useTransform(p, [0.02, 0.22], [0, 1]);
  const topY = useTransform(p, [0.02, 0.22], [50, 0]);
  const bottomOpacity = useTransform(p, [0.18, 0.4], [0, 1]);
  const bottomY = useTransform(p, [0.18, 0.4], [36, 0]);

  return (
    <div ref={ref} className="relative" style={{ height: "200vh" }}>
      <div className="eclipse-frame sticky" style={{ top: "var(--nav-h)" }}>
        <motion.div className="absolute inset-0 will-change-transform" style={{ scale }}>
          <EclipsePicture />
        </motion.div>
        <motion.div className="eclipse-corona" style={{ opacity: corona, scale: coronaScale }} aria-hidden />
        <motion.div className="eclipse-rays" style={{ opacity: rays, rotate: raysRotate }} aria-hidden />
        <motion.div className="absolute inset-0 bg-black" style={{ opacity: veil }} aria-hidden />
        <div className="eclipse-vignette" aria-hidden />
        <motion.div className="eclipse-top" style={{ opacity: topOpacity, y: topY }}>
          <CopyTop />
        </motion.div>
        <motion.div className="eclipse-bottom" style={{ opacity: bottomOpacity, y: bottomY }}>
          <CopyBottom />
        </motion.div>
      </div>
    </div>
  );
}

/**
 * "Now": the eclipse moment. With motion, a pinned scene whose light
 * rises with scroll; otherwise (server, no JS, reduced motion) the same frame,
 * lit and static. Employer, title, location and dates only — by design.
 */
export function EclipseScene() {
  const enhanced = useEnhancedMotion();
  return (
    <section id="now" data-section="Now" className="inverse" aria-label="Now — Apple" style={{ scrollMarginTop: "var(--nav-h)" }}>
      {enhanced ? (
        <EclipseStage />
      ) : (
        <div className="eclipse-frame relative">
          <div className="absolute inset-0">
            <EclipsePicture />
          </div>
          <div className="eclipse-corona" aria-hidden />
          <div className="absolute inset-0 bg-black/15" aria-hidden />
          <div className="eclipse-vignette" aria-hidden />
          <div className="eclipse-top">
            <CopyTop />
          </div>
          <div className="eclipse-bottom">
            <CopyBottom />
          </div>
        </div>
      )}
    </section>
  );
}
