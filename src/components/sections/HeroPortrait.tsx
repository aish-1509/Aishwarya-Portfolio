"use client";

import { useRef, ViewTransition, type CSSProperties } from "react";
import Image from "next/image";
import { motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { brandArt, portrait } from "@/content/media";
import { site } from "@/lib/site";
import { scrollSpring } from "@/lib/motion";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";
import { LogoTile } from "@/components/ui/LogoTile";

const tiltSpring = { stiffness: 150, damping: 20, mass: 0.7 };

/**
 * The hero portrait — the real photograph, never altered; only light and motion
 * around it. CSS opens it through an aperture (a slit widening to the full
 * frame while the image settles from a slight zoom). With motion allowed it
 * drifts with scroll, tilts toward a mouse pointer, and carries a glass sheen,
 * a pointer light and a counter-moving halo for depth — springs throughout.
 */
export function HeroPortrait({ style }: { style?: CSSProperties }) {
  const enhanced = useEnhancedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const smooth = useSpring(scrollYProgress, scrollSpring);
  const y = useTransform(smooth, [0, 1], [0, 140]);
  const scale = useTransform(smooth, [0, 1], [1, 0.92]);

  const rx = useSpring(0, tiltSpring);
  const ry = useSpring(0, tiltSpring);
  const gx = useMotionValue(50);
  const gy = useMotionValue(30);
  const light = useMotionTemplate`radial-gradient(55% 45% at ${gx}% ${gy}%, rgba(255,255,255,0.32), transparent 62%)`;
  const sheenX = useTransform(ry, [-7, 7], ["-30%", "130%"]);
  const sheen = useMotionTemplate`linear-gradient(112deg, transparent 0%, transparent calc(${sheenX} - 18%), rgba(255,255,255,0.22) ${sheenX}, transparent calc(${sheenX} + 16%), transparent 100%)`;
  const haloX = useTransform(ry, (v) => v * -3.2);
  const haloY = useTransform(rx, (v) => v * 3.2);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enhanced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 14);
    rx.set(-(py - 0.5) * 14);
    gx.set(px * 100);
    gy.set(py * 100);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <div ref={ref} className="hero-portrait portrait-in mx-auto" style={style}>
      <motion.div className="relative" style={enhanced ? { y, scale } : undefined}>
        <motion.div className="absolute inset-0 -z-10" style={enhanced ? { x: haloX, y: haloY } : undefined} aria-hidden>
          <div className="hero-portrait-glow" />
        </motion.div>
        <ViewTransition name="hero-portrait" share="morph" default="none">
        <motion.div
          className="hero-portrait-frame portrait-aperture"
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          style={enhanced ? { rotateX: rx, rotateY: ry, transformPerspective: 1000 } : undefined}
        >
          <Image
            src={portrait.src}
            alt={portrait.alt}
            preload
            quality={90}
            placeholder="blur"
            sizes="(min-width: 1024px) 520px, (min-width: 640px) 380px, 66vw"
            className="portrait-settle h-full w-full object-cover"
          />
          {enhanced && (
            <>
              <motion.div className="portrait-light" style={{ background: light }} aria-hidden />
              <motion.div className="portrait-sheen" style={{ background: sheen }} aria-hidden />
            </>
          )}
        </motion.div>
        </ViewTransition>
        {site.features.appleArtwork && (
          <p className="hero-badge glass-chip">
            <LogoTile art={brandArt.apple} height={28} radiusRatio={0.3} />
            <span>
              <span className="font-semibold">Now</span>
              <span style={{ color: "var(--fg-muted)" }}> · Apple, Singapore · contract role</span>
            </span>
          </p>
        )}
      </motion.div>
    </div>
  );
}
