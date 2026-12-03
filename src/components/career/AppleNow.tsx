"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import { motion, useInView, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { chapterById, skillsOf } from "@/content/career";
import { appleArt } from "@/content/media";
import { domainById } from "@/content/skills";
import { site } from "@/lib/site";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const apple = chapterById("apple")!;
/** "Sep 2026 – Present" → "September 2026 – Present" for the headline line. */
const longPeriod = apple.period.replace(/^Sep\b/, "September");

/**
 * The current chapter, first — Apple, in monochrome. The artwork opens like an
 * eclipse when the section enters; then the pointer is a light: it lights the
 * artwork where it rests, tilts the frame, and moves a silver sheen across the
 * name. Copy is limited to employer, engagement, title, location, dates and
 * Aishwarya's own one-sentence summary.
 */
export function AppleNow() {
  const ref = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const enhanced = useEnhancedMotion();
  const reduce = useReducedMotion();
  const inView = useInView(frame, { once: true, amount: 0.3 });
  const mx = useMotionValue(0.64);
  const my = useMotionValue(0.43);
  const sx = useSpring(mx, { stiffness: 140, damping: 22 });
  const sy = useSpring(my, { stiffness: 140, damping: 22 });
  const light = useMotionTemplate`radial-gradient(circle at ${useTransform(sx, (v) => v * 100)}% ${useTransform(sy, (v) => v * 100)}%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.08) 16%, rgba(0,0,0,0.74) 52%)`;
  const glare = useMotionTemplate`radial-gradient(40% 32% at ${useTransform(sx, (v) => v * 100)}% ${useTransform(sy, (v) => v * 100)}%, rgba(255,255,255,0.16), rgba(255,255,255,0) 70%)`;
  const rotateY = useTransform(sx, (v) => (enhanced ? (v - 0.5) * 12 : 0));
  const rotateX = useTransform(sy, (v) => (enhanced ? (0.5 - v) * 10 : 0));
  const sheenX = useTransform(sx, (v) => `${v * 100}%`);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(Math.min(1.1, Math.max(-0.1, (e.clientX - r.left) / r.width)));
    my.set(Math.min(1.1, Math.max(-0.1, (e.clientY - r.top) / r.height)));
  };
  const onLeave = () => {
    mx.set(0.64);
    my.set(0.43);
  };

  return (
    <section ref={ref} className="inverse now" aria-labelledby="now-title" onPointerMove={onMove} onPointerLeave={onLeave} data-section="Now">
      <div className="now-ambient" aria-hidden />
      <div className="container-wide now-grid">
        <div className="now-copy">
          <h1 className="now-h1 rise">Experience</h1>
          <p className="now-chip rise" style={vars({ "--rise-delay": "60ms" })}>
            <span className="now-dot" aria-hidden /> <b>Now</b> · the current chapter
          </p>
          <motion.h2 id="now-title" className="now-org rise" style={vars({ "--sx": sheenX as unknown as string, "--rise-delay": "120ms" })}>
            Apple
          </motion.h2>
          <p className="now-role rise balance" style={vars({ "--rise-delay": "200ms" })}>
            {apple.title}
          </p>
          <dl className="now-facts rise" style={vars({ "--rise-delay": "280ms" })}>
            <div>
              <dt>Engagement</dt>
              <dd>{apple.engagement}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{apple.location}</dd>
            </div>
            <div>
              <dt>Dates</dt>
              <dd className="tabular-nums">{longPeriod}</dd>
            </div>
          </dl>
          <p className="now-summary rise pretty" style={vars({ "--rise-delay": "360ms" })}>
            {apple.summary}
          </p>
          <div className="now-skills rise" style={vars({ "--rise-delay": "440ms" })}>
            {skillsOf(apple).map((k) => (
              <span key={k.id} className="now-skill" style={vars({ "--dom": domainById(k.domain).color })}>
                {k.label}
              </span>
            ))}
          </div>
          <a href="#universe" className="now-next rise" style={vars({ "--rise-delay": "520ms" })} data-cursor="Travel">
            Travel back through every chapter <ArrowDown size={17} aria-hidden />
          </a>
        </div>

        <div className="now-art">
          <motion.div
            ref={frame}
            className="now-frame"
            style={{ rotateX, rotateY, transformPerspective: 1200 }}
            initial={false}
            animate={
              reduce || !enhanced
                ? { clipPath: "circle(150% at 60% 44%)" }
                : { clipPath: inView ? "circle(150% at 60% 44%)" : "circle(0% at 60% 44%)" }
            }
            transition={{ duration: 1.8, ease: [0.65, 0, 0.35, 1] }}
          >
            {site.features.appleArtwork ? (
              <Image
                src={appleArt.eclipse.portrait}
                alt={appleArt.eclipse.alt}
                fill
                sizes="(min-width: 1024px) 38vw, 92vw"
                placeholder="blur"
                className="now-img"
              />
            ) : (
              <span className="now-plain" aria-hidden />
            )}
            <motion.div className="now-light" style={{ background: light }} aria-hidden />
            <motion.div className="now-glare" style={{ background: glare }} aria-hidden />
            <span className="now-rim" aria-hidden />
          </motion.div>
          <p className="now-caption" aria-hidden>
            Move the light
          </p>
        </div>
      </div>
    </section>
  );
}
