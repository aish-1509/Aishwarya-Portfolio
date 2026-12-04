"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { BookOpen, Orbit } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { profile } from "@/content/profile";
import { logos } from "@/content/logos";
import { brandArt } from "@/content/media";
import { CompanyLogo, artAllowed } from "@/components/ui/CompanyLogo";
import { LogoTile } from "@/components/ui/LogoTile";
import { scrollSpring } from "@/lib/motion";
import { stable } from "@/lib/stable";
import { useMode } from "@/lib/mode";
import { useHydrated, useMediaQuery } from "@/lib/useEnhancedMotion";

const BEATS = profile.narrative;
const N = BEATS.length;
/** One colour per chapter — the scene morphs between them as you scroll; Now is white light. */
const HUES = ["#2997ff", "#2fd0c4", "#7bd85a", "#ffb340", "#d77cff", "#f5f5f7"];
/** Where the story arrives — Apple. Its white light splits into the six colours of the 1977 mark. */
const NOW = BEATS.findIndex((b) => b.id === "now");
const SIX = ["#61bb46", "#fdb827", "#f5821f", "#e03a3e", "#963d97", "#009ddc"] as const;
const label = (kicker: string) => kicker.split(" — ")[1] ?? kicker;
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Window of (smoothed) progress in which chapter `i` is on stage. */
const beatWindow = (i: number) => ({ c: (i + 0.5) / N, span: 0.5 / N });
/**
 * A chapter's fade: in, hold, out — except that the first is already there when the stage arrives and the
 * last stays until it leaves, so the pinned story never opens or closes on an empty screen.
 */
const fade = (i: number, inAt: number, outAt: number) => {
  const { c, span } = beatWindow(i);
  return {
    at: [i === 0 ? -1 : c - span, i === 0 ? -0.5 : c - span * inAt, i === N - 1 ? 1.5 : c + span * outAt, i === N - 1 ? 2 : c + span],
    k: [0, 1, 1, 0],
  };
};
/** Colour stops: each chapter's hue held across its window. */
const HUE_STOPS = BEATS.map((_, i) => beatWindow(i).c);

/* ---- Rings: faint guides always visible; bright arcs draw in per chapter ---- */
const RADII = [60, 92, 124, 156, 188];
/** Now's six rings, outermost first: green … blue (the mark's stripes, top to bottom). */
const SIX_R = [206, 180, 154, 128, 102, 76];

/** How far Now has arrived: 0 → 1 as Apple takes the stage, held to the end. */
function useNow(progress: MotionValue<number>) {
  const f = fade(NOW, 0.55, 0.55);
  return useTransform(progress, f.at, f.k);
}

/** One of the six colours, drawn in after the one outside it. */
function SixRing({ progress, i }: { progress: MotionValue<number>; i: number }) {
  const { c, span } = beatWindow(NOW);
  const pathLength = useTransform(progress, [c - span + i * span * 0.08, c - span * 0.25 + i * span * 0.08], [0, 1]);
  const ring = { cx: 200, cy: 200, r: SIX_R[i], fill: "none", stroke: SIX[i], strokeLinecap: "round" as const, transform: "rotate(-90 200 200)" };
  return (
    <>
      <motion.circle {...ring} strokeWidth={9} style={{ pathLength, opacity: 0.16 }} />
      <motion.circle {...ring} strokeWidth={2.4} style={{ pathLength }} />
    </>
  );
}

function Arc({ progress, i, color }: { progress: MotionValue<number>; i: number; color: MotionValue<string> }) {
  const start = i / N;
  const pathLength = useTransform(progress, [start, start + 0.7 / N], [0, 1]);
  return (
    <motion.circle
      cx={200}
      cy={200}
      r={RADII[i]}
      fill="none"
      strokeWidth={1.8}
      strokeLinecap="round"
      transform="rotate(-90 200 200)"
      style={{ pathLength, stroke: color, opacity: 0.95 }}
    />
  );
}

function Rings({ progress, color }: { progress: MotionValue<number>; color: MotionValue<string> }) {
  const rotate = useTransform(progress, [0, 1], [0, 50]);
  const coreScale = useTransform(progress, [0, 1], [0.75, 1.3]);
  // At Now, every chapter's arc (and the core) gives way to the six colours.
  const before = useTransform(useNow(progress), [0, 1], [1, 0]);
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" aria-hidden className="absolute inset-0 overflow-visible">
      {RADII.map((r) => (
        <circle key={r} cx={200} cy={200} r={r} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth={1} />
      ))}
      <motion.g style={{ rotate, transformOrigin: "200px 200px" }}>
        <motion.g style={{ opacity: before }}>
          {RADII.map((_, i) => (
            <Arc key={i} progress={progress} i={i} color={color} />
          ))}
        </motion.g>
        {NOW >= 0 && SIX.map((hex, i) => <SixRing key={hex} progress={progress} i={i} />)}
      </motion.g>
      {/* The core gives way too: at Now the mark stands alone, nothing behind it. */}
      <motion.circle cx={200} cy={200} r={30} style={{ fill: color, scale: coreScale, transformOrigin: "200px 200px", opacity: before }} />
    </svg>
  );
}

/* ---- Each chapter's organisations fly out from the core and orbit with scroll ---- */
function OrbitLogos({ progress, i }: { progress: MotionValue<number>; i: number }) {
  const { c, span } = beatWindow(i);
  const f = fade(i, 0.5, 0.5);
  const opacity = useTransform(progress, f.at, f.k);
  const spread = useTransform(progress, [c - span, c - span * 0.32, c + span * 0.6, c + span], [0.22, 1, 1, 1.16]);
  const keys = BEATS[i].logos;
  const start = keys.length === 1 ? -36 : -90 + i * 22;
  return (
    <motion.div className="absolute inset-0" style={{ opacity, "--s": spread } as unknown as CSSProperties}>
      {keys.map((key, k) => {
        const deg = start + (360 / keys.length) * k;
        const a = (deg * Math.PI) / 180;
        const spec = logos[key];
        return (
          <span
            key={key}
            className="orbit-tile"
            style={vars({ "--a": `${deg}deg`, "--dx": stable(Math.cos(a), 4), "--dy": stable(Math.sin(a), 4) })}
          >
            {artAllowed(spec.art) ? (
              <LogoTile art={brandArt[spec.art]} height="var(--tile)" pxHint={132} maxAspect={2.1} className="orbit-logo" />
            ) : (
              <CompanyLogo spec={spec} size={96} className="orbit-logo" />
            )}
            <span className="orbit-label">{spec.shortName}</span>
          </span>
        );
      })}
    </motion.div>
  );
}

/* ---- Now: Apple's mark takes the core, bare on the dark, in its own light ---- */
function NowMark({ progress }: { progress: MotionValue<number> }) {
  const now = useNow(progress);
  const scale = useTransform(now, [0, 1], [0.55, 1]);
  const glow = useTransform(now, [0, 1], [0, 0.5]);
  const spec = logos[BEATS[NOW].logos[0]];
  return (
    <>
      <motion.div className="orbit-six" style={{ opacity: glow }} />
      {/* Sized here, as a share of the orbit, so it sits inside the innermost ring with room around it. */}
      <motion.span className="orbit-now" style={{ opacity: now, scale, width: "18%" }}>
        {artAllowed(spec.art) ? (
          // The mark itself, on the dark — no tile behind it.
          <Image
            src={brandArt[spec.art].src}
            alt=""
            sizes="(min-width: 1024px) 150px, 90px"
            className="orbit-now-mark"
            style={{ width: "100%", height: "auto" }}
          />
        ) : (
          <CompanyLogo spec={spec} size={120} className="orbit-logo" />
        )}
      </motion.span>
    </>
  );
}

/* ---- The chapter number inside the core ---- */
function CoreNumber({ progress, i }: { progress: MotionValue<number>; i: number }) {
  const { c, span } = beatWindow(i);
  const f = fade(i, 0.4, 0.4);
  const opacity = useTransform(progress, f.at, f.k);
  const scale = useTransform(progress, [c - span, c, c + span], [0.6, 1, 1.4]);
  return (
    <motion.span className="absolute inset-0 grid place-items-center" style={{ opacity, scale }}>
      {String(i + 1).padStart(2, "0")}
    </motion.span>
  );
}

/* ---- Chapter rail: where you are in the story ---- */
function RailItem({ progress, i }: { progress: MotionValue<number>; i: number }) {
  const { c, span } = beatWindow(i);
  const opacity = useTransform(progress, [c - span, c - span * 0.6, c + span * 0.6, c + span], [0.88, 1, 1, 0.88]);
  return (
    <motion.li className={`path-rail-item${i === NOW ? " path-rail-now" : ""}`} style={{ opacity, color: HUES[i] }}>
      <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
      {i === NOW && <span className="path-now-dot" aria-hidden />}
      <span className="path-rail-label">{label(BEATS[i].kicker)}</span>
    </motion.li>
  );
}

/* ---- One crossfading chapter ---- */
function Beat({ progress, i }: { progress: MotionValue<number>; i: number }) {
  const { c, span } = beatWindow(i);
  const f = fade(i, 0.45, 0.45);
  const opacity = useTransform(progress, f.at, f.k);
  const y = useTransform(progress, [i === 0 ? -1 : c - span, c, i === N - 1 ? 2 : c + span], [i === 0 ? 0 : 48, 0, i === N - 1 ? 0 : -48]);
  const blur = useTransform(progress, f.at, [12, 0, 0, 12]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  const beat = BEATS[i];
  return (
    <motion.div className="absolute inset-0 flex flex-col justify-center" style={{ opacity, y, filter }}>
      {i === NOW ? (
        <p className="eyebrow path-kicker-now">
          <span className="path-now-dot" aria-hidden />
          <span className="path-six-text">{beat.kicker}</span>
        </p>
      ) : (
        <p className="eyebrow" style={{ color: HUES[i] }}>
          {beat.kicker}
        </p>
      )}
      <h3 className="path-title balance mt-5">{beat.title}</h3>
      <p className="path-body pretty mt-6">{beat.body}</p>
    </motion.div>
  );
}

/* ---- Static, always-readable version (server, no JS, reduced motion) ---- */
function BeatList({ srOnly = false }: { srOnly?: boolean }) {
  return (
    <ol className={srOnly ? "sr-only" : "container mt-16 flex flex-col gap-16 md:gap-24"}>
      {BEATS.map((beat, i) => (
        <li key={beat.id} className={srOnly ? undefined : "grid gap-4 md:grid-cols-12"}>
          {i === NOW ? (
            <p className="eyebrow path-kicker-now md:col-span-3">
              <span className="path-six-text">{beat.kicker}</span>
            </p>
          ) : (
            <p className="eyebrow md:col-span-3" style={{ color: HUES[i] }}>
              {beat.kicker}
            </p>
          )}
          <div className="md:col-span-9">
            <h3 className="t-title balance">{beat.title}</h3>
            <p className="t-lead pretty mt-4">{beat.body}</p>
            {!srOnly && (
              <div className="mt-7 flex flex-wrap items-center gap-4" aria-hidden>
                {beat.logos.map((key) => (
                  <CompanyLogo key={key} spec={logos[key]} size={64} maxAspect={2.4} />
                ))}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* The scroll-linked stage. Owns its own container ref + useScroll, and is only
   ever mounted on the client (when enhanced), so the target ref is always
   attached to a real, hydrated element — no SSR, no "ref not hydrated". */
function ScrollStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, scrollSpring);

  const color = useTransform(smooth, HUE_STOPS, HUES);
  const glow = useMotionTemplate`radial-gradient(circle at 50% 50%, ${color} 0%, transparent 62%)`;
  const rot = useTransform(smooth, [0, 1], ["-14deg", "46deg"]);
  const fill = useTransform(smooth, [0.02, 0.98], [0, 1]);
  const now = useNow(smooth);

  return (
    <div ref={containerRef} style={{ height: `${N * 70}vh` }} className="relative" aria-hidden>
      <div
        className="sticky flex flex-col overflow-hidden"
        style={{ top: "var(--nav-h)", height: "calc(100svh - var(--nav-h))" }}
      >
        <div className="path-rail-wrap container-wide w-full pt-5 md:pt-8">
          <ol className="path-rail">
            {BEATS.map((_, i) => (
              <RailItem key={i} progress={smooth} i={i} />
            ))}
          </ol>
          <div className="path-rail-track">
            <motion.div className="path-rail-fill" style={{ scaleX: fill, background: color }} />
            <motion.div className="path-rail-fill path-rail-six" style={{ scaleX: fill, opacity: now }} />
          </div>
        </div>

        <div className="path-layout container-wide grid w-full flex-1 items-center gap-6 lg:grid-cols-12 lg:gap-14">
          <div className="path-art order-2 lg:order-1 lg:col-span-6">
            <motion.div className="orbit relative mx-auto aspect-square" style={{ "--rot": rot } as unknown as CSSProperties}>
              <motion.div className="orbit-glow" style={{ background: glow }} />
              <Rings progress={smooth} color={color} />
              <div className="orbit-core">
                {BEATS.map((_, i) => (i === NOW ? null : <CoreNumber key={i} progress={smooth} i={i} />))}
              </div>
              {BEATS.map((_, i) => (i === NOW ? null : <OrbitLogos key={i} progress={smooth} i={i} />))}
              {NOW >= 0 && <NowMark progress={smooth} />}
            </motion.div>
          </div>
          <div className="path-copy relative order-1 lg:order-2 lg:col-span-6">
            {BEATS.map((_, i) => (
              <Beat key={i} progress={smooth} i={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChapterView({ defaultRings }: { defaultRings: boolean }) {
  const hydrated = useHydrated();
  const [choice, setChoice] = useState<boolean | null>(null);
  const rings = hydrated && (choice ?? defaultRings);

  return (
    <div id="chapter-rings" style={{ scrollMarginTop: "var(--nav-h)" }}>
      {hydrated && (
        <div className="container flex flex-wrap items-center gap-5 py-5">
          <button className="btn btn-outline" type="button" aria-controls="chapter-view" onClick={() => setChoice(!rings)}>
            {rings ? <BookOpen size={18} aria-hidden /> : <Orbit size={18} aria-hidden />}
            {rings ? "Read chapters as text" : "Show chapter rings"}
          </button>
          {rings && <span className="text-sm">Scroll through six chapters</span>}
        </div>
      )}
      <div id="chapter-view">
        {rings && <ScrollStage />}
        <BeatList srOnly={rings} />
      </div>
    </div>
  );
}

export function Narrative() {
  const mode = useMode();
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <section id="path" data-section="My story" className="inverse section-tight" aria-labelledby="path-title" style={{ scrollMarginTop: "var(--nav-h)" }}>
      <header className="container">
        <div className="max-w-4xl">
          <p className="eyebrow" style={{ color: HUES[0] }}>
            My story
          </p>
          <h2 id="path-title" className="t-display balance mt-5">
            From studying intelligence to measuring whether it can be trusted.
          </h2>
        </div>
      </header>
      <ChapterView key={`${mode}-${reduced}`} defaultRings={mode === "explore" && !reduced} />
    </section>
  );
}
