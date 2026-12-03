"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { rootsPhotos } from "@/content/media";
import { useEnhancedMotion, useFinePointer } from "@/lib/useEnhancedMotion";

/**
 * The opening of /roots: the Kamalavalli Nachiyar tank at dusk, full-bleed. As the page scrolls the
 * photograph drifts more slowly than the words (gentle parallax) and dims into the night of the next
 * section; with a fine pointer, lamp-light warms the scene wherever it rests. Still in calm modes.
 */
export function RootsHero({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const enhanced = useEnhancedMotion();
  const fine = useFinePointer();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12]);
  const night = useTransform(scrollYProgress, [0, 0.85], [0, 0.65]);
  const photo = rootsPhotos["kamalavalli-tank"];

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || !enhanced || !fine) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--lx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    el.style.setProperty("--ly", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    el.setAttribute("data-lit", "");
  };

  return (
    <section ref={ref} className="r-hero" onPointerMove={onMove} onPointerLeave={() => ref.current?.removeAttribute("data-lit")} aria-labelledby="r-title">
      <motion.div className="r-hero-img" style={enhanced ? { y, scale } : undefined}>
        <Image src={photo.src} alt={photo.alt} fill priority placeholder="blur" quality={80} sizes="100vw" style={{ objectFit: "cover", objectPosition: "50% 58%" }} />
      </motion.div>
      <div className="r-hero-veil" aria-hidden />
      <motion.div className="r-hero-night" aria-hidden style={enhanced ? { opacity: night } : undefined} />
      <div className="r-hero-lamp" aria-hidden />
      {children}
    </section>
  );
}
