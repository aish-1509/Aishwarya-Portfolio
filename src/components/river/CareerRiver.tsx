"use client";

import { startTransition, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { animate } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, List, Maximize2, Spline, X } from "lucide-react";
import { KIND } from "@/content/career";
import { projectBySlug } from "@/content/projects";
import { logos, type LogoSpec } from "@/content/logos";
import { brandArt } from "@/content/media";
import { CompanyLogo, artAllowed } from "@/components/ui/CompanyLogo";
import { LogoTile } from "@/components/ui/LogoTile";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";
import { N, NEWEST, ORDER, datesOf, yearsOf } from "@/components/river/time";
import { RiverProvider, usePainter, useRiver } from "@/components/river/store";
import { Gallery } from "@/components/river/Gallery";
import { LensControl, Timeline, type TimelineGeo } from "@/components/river/Timeline";
import { ChapterCanvas } from "@/components/river/ChapterCanvas";
import { Reveal } from "@/components/motion/Reveal";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* --------------------------------------------------------- counter */

/** Numerals that roll to their new value rather than swap. */
function Roll({ value }: { value: number }) {
  const tens = Math.floor(value / 10);
  const ones = value % 10;
  return (
    <span className="roll tabular-nums" aria-hidden>
      <span className="roll-col" style={vars({ "--d": tens })}>
        {[" ", "1"].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </span>
      <span className="roll-col" style={vars({ "--d": ones })}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i}>{i}</span>
        ))}
      </span>
    </span>
  );
}

/* ---------------------------------------------------------- world */

type StageGeo = { focalX: number; cardBottom: number; stageTop: number; cardW: number };

/**
 * The connected system: the gallery above, the timeline below, and between
 * them a tether of light from the card in focus to its moment in time. All
 * three are posed from `pos` in the same frame — drag either end and the
 * whole thing moves as one.
 */
function World() {
  const r = useRiver();
  const { pos, sel, step, immersive, setImmersive, lens, setLens } = r;
  const world = useRef<HTMLDivElement>(null);
  const stageBox = useRef<HTMLDivElement>(null);
  const tlBox = useRef<HTMLDivElement>(null);
  const tether = useRef<SVGPathElement>(null);
  const tetherFlow = useRef<SVGPathElement>(null);
  const tetherGlow = useRef<SVGPathElement>(null);
  const tetherGrad = useRef<SVGLinearGradientElement>(null);
  const ambA = useRef<HTMLSpanElement>(null);
  const ambB = useRef<HTMLSpanElement>(null);
  const gGeo = useRef<StageGeo>({ focalX: 0, cardBottom: 0, stageTop: 0, cardW: 0 });
  const tGeo = useRef<TimelineGeo>({ anchorX: 0, anchorY: 0, lanesTop: 0 });
  const off = useRef({ sx: 0, sy: 0, tx: 0, ty: 0, W: 0 });
  const amb = useRef<{ a: number; b: number }>({ a: -1, b: -1 });

  // Where the stage and the timeline sit inside the world.
  useLayoutEffect(() => {
    const w = world.current;
    if (!w) return;
    const measure = () => {
      const base = w.getBoundingClientRect();
      const s = stageBox.current?.getBoundingClientRect();
      const tl = tlBox.current?.querySelector(".rv-tl")?.getBoundingClientRect();
      if (!s || !tl) return;
      off.current = { sx: s.left - base.left, sy: s.top - base.top, tx: tl.left - base.left, ty: tl.top - base.top, W: base.width };
      r.schedule();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(w);
    if (stageBox.current) ro.observe(stageBox.current);
    if (tlBox.current) ro.observe(tlBox.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [r, immersive]);

  usePainter(() => {
    const o = off.current;
    const p = pos.get();
    // From the card's lower edge — as near its moment in time as the card reaches — down onto the timeline.
    const fx = o.sx + gGeo.current.focalX;
    const half = Math.max(0, gGeo.current.cardW / 2 - 40);
    const ex = o.tx + tGeo.current.anchorX;
    const sx = clamp(ex, fx - half, fx + half);
    const sy = o.sy + gGeo.current.cardBottom + 3;
    const ey = o.ty + tGeo.current.lanesTop - 7;
    if (ey - sy > 4) {
      const h = ey - sy;
      const d = `M${sx.toFixed(1)},${sy.toFixed(1)} C${sx.toFixed(1)},${(sy + h * 0.62).toFixed(1)} ${ex.toFixed(1)},${(ey - h * 0.62).toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
      tetherGrad.current?.setAttribute("y1", sy.toFixed(1));
      tetherGrad.current?.setAttribute("y2", ey.toFixed(1));
      tether.current?.setAttribute("d", d);
      tetherGlow.current?.setAttribute("d", d);
      tetherFlow.current?.setAttribute("d", d);
      // The light flows as you move — tied to the input, never on its own.
      tetherFlow.current?.setAttribute("stroke-dashoffset", (-p * 46).toFixed(1));
    }
    // Ambient light: two layers, one per neighbouring chapter, cross-faded by position.
    const k0 = Math.floor(clamp(p, 0, NEWEST));
    const k1 = Math.min(NEWEST, k0 + 1);
    const t = clamp(p - k0, 0, 1);
    if (amb.current.a !== k0 && ambA.current) {
      ambA.current.style.setProperty("--amb", ORDER[k0].palette[0]);
      amb.current.a = k0;
    }
    if (amb.current.b !== k1 && ambB.current) {
      ambB.current.style.setProperty("--amb", ORDER[k1].palette[0]);
      amb.current.b = k1;
    }
    const x = `translate3d(${(fx - o.W / 2).toFixed(1)}px,0,0)`;
    if (ambA.current) {
      ambA.current.style.opacity = (1 - t).toFixed(3);
      ambA.current.style.transform = x;
    }
    if (ambB.current) {
      ambB.current.style.opacity = t.toFixed(3);
      ambB.current.style.transform = x;
    }
  });

  /* ---- Explore the journey: the same river, the whole screen ---- */
  const lenis = useLenis();
  const placeholder = useRef<HTMLDivElement>(null);
  const lensBefore = useRef(false);
  const toggleImmersive = (on: boolean) => {
    const w = world.current;
    if (!w) return;
    if (on) {
      if (placeholder.current) placeholder.current.style.height = `${w.offsetHeight}px`;
      lensBefore.current = lens;
      setImmersive(true);
      if (!lens) setLens(true);
    } else {
      setImmersive(false);
      if (!lensBefore.current) setLens(false);
    }
    animate(w, { opacity: [0, 1], scale: [on ? 0.985 : 0.995, 1] }, { duration: on ? 0.32 : 0.24, ease: [0.23, 1, 0.32, 1] });
  };
  useEffect(() => {
    if (!immersive) {
      if (placeholder.current) placeholder.current.style.height = "";
      return;
    }
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    lenis?.stop();
    requestAnimationFrame(() => world.current?.querySelector<HTMLElement>(".rv-stage")?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (document.documentElement.hasAttribute("data-canvas-open")) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, [role=radiogroup]")) return;
      if (e.key === "Escape") toggleImmersive(false);
      else if (e.key === "ArrowLeft" && !t?.closest(".rv-stage")) step(-1);
      else if (e.key === "ArrowRight" && !t?.closest(".rv-stage")) step(1);
      else if (e.key.toLowerCase() === "l" && !e.metaKey && !e.ctrlKey) setLens(!lens);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
    // toggleImmersive/step/setLens are stable or read live.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immersive, lenis, lens]);

  const c = ORDER[sel];
  return (
    <>
      <div ref={placeholder} className="rv-placeholder" aria-hidden />
      <div
        ref={world}
        className="rv-world"
        data-immersive={immersive || undefined}
        role={immersive ? "dialog" : undefined}
        aria-modal={immersive || undefined}
        aria-label={immersive ? "Explore the journey" : undefined}
      >
        <span ref={ambA} className="rv-amb" aria-hidden />
        <span ref={ambB} className="rv-amb" aria-hidden />

        {immersive && (
          <div className="rv-hud">
            <div key={sel} className="rv-hud-era" aria-hidden>
              <span className="rv-hud-year tabular-nums">{yearsOf(c)}</span>
              <span className="rv-hud-kind" style={vars({ "--kind": KIND[c.kind].color })}>
                {c.now ? "Now" : KIND[c.kind].label}
              </span>
            </div>
            <p className="rv-hud-keys" aria-hidden>
              <kbd>←</kbd> <kbd>→</kbd> move · <kbd>L</kbd> lens · <kbd>↵</kbd> open · <kbd>esc</kbd> exit
            </p>
            <span className="rv-hud-count">
              <span className="sr-only">{`Chapter ${sel + 1} of ${N}`}</span>
              <Roll value={sel + 1} />
              <span className="rv-count-of tabular-nums" aria-hidden>
                / {N}
              </span>
            </span>
            <button type="button" className="rv-hud-exit" onClick={() => toggleImmersive(false)}>
              <X size={16} aria-hidden /> Exit
            </button>
          </div>
        )}

        <div ref={stageBox} className="rv-stage-box">
          <Gallery geoRef={gGeo} />
        </div>

        <svg className="rv-tether" aria-hidden>
          <defs>
            <linearGradient ref={tetherGrad} id="rv-tether-grad" x1="0" x2="0" y1="0" y2="1" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={c.palette[0]} stopOpacity="0" />
              <stop offset="0.45" stopColor={c.palette[0]} stopOpacity="0.55" />
              <stop offset="1" stopColor={c.palette[0]} stopOpacity="1" />
            </linearGradient>
          </defs>
          <path ref={tetherGlow} className="rv-tether-glow" stroke="url(#rv-tether-grad)" />
          <path ref={tether} className="rv-tether-line" stroke="url(#rv-tether-grad)" />
          <path ref={tetherFlow} className="rv-tether-flow" stroke={c.palette[0]} />
        </svg>

        <div ref={tlBox} className="rv-tl-box">
          <Timeline geoRef={tGeo} />
        </div>

        <div className="rv-nav">
          <button type="button" onClick={() => step(-1)} disabled={sel === 0} aria-label="Older chapter">
            <ChevronLeft size={17} aria-hidden /> Older
          </button>
          <span className="rv-count">
            <span className="sr-only">{`Chapter ${sel + 1} of ${N}`}</span>
            <Roll value={sel + 1} />
            <span className="rv-count-of tabular-nums" aria-hidden>
              / {N}
            </span>
          </span>
          <button type="button" onClick={() => step(1)} disabled={sel === NEWEST} aria-label="Newer chapter">
            Newer <ChevronRight size={17} aria-hidden />
          </button>
          <LensControl />
          {!immersive && (
            <button type="button" className="rv-nav-explore" onClick={() => toggleImmersive(true)} aria-label="Explore the journey — full screen">
              <Maximize2 size={15} aria-hidden /> Explore the journey
            </button>
          )}
          <Link href="/experience" className="rv-all">
            Every chapter, in depth <ArrowUpRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </>
  );
}

/* ---------------------------------------------------------- calm */

/** A row's logo at the list's own height (`--rv-logo`, smaller on phones); wordmarks widen to 1.8×, the column's width. */
function ListLogo({ spec }: { spec: LogoSpec }) {
  return artAllowed(spec.art) ? (
    <LogoTile art={brandArt[spec.art]} height="var(--rv-logo)" pxHint={38} maxAspect={1.8} />
  ) : (
    <CompanyLogo spec={spec} size={30} />
  );
}

/**
 * The list — what everyone sees first (and the only view in Focus mode,
 * under reduced motion and without JavaScript): every role and school, newest
 * first, like a CV — logo, where, what, when. A row opens
 * its full story (the same canvas the timeline opens); a role that produced a
 * project says so, and its link drops you on that project below.
 */
function Calm() {
  const { openChapter } = useRiver();
  const newestFirst = [...ORDER].reverse();
  return (
    <ol className="rv-calm">
      {newestFirst.map((c) => {
        const made = c.projects.map((slug) => projectBySlug(slug)).filter((p) => !!p);
        return (
          <li key={c.id} className="rv-calm-item" style={vars({ "--kind": KIND[c.kind].color })}>
            <a
              href={`/experience#chapter-${c.id}`}
              className="rv-calm-row"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                openChapter(c.id, { instant: true });
              }}
            >
              <span className="rv-calm-logo" aria-hidden>
                <ListLogo spec={logos[c.logoKey]} />
              </span>
              <span className="rv-calm-what">
                <span className="rv-calm-org">{c.org}</span>
                <span className="rv-calm-title">
                  {c.title}
                  {c.engagement ? ` · ${c.engagement}` : ""}
                </span>
              </span>
              <span className="rv-calm-years tabular-nums">{c.now ? "Now" : yearsOf(c)}</span>
              <span className="sr-only">{datesOf(c)}</span>
            </a>
            {made.length > 0 && (
              <span className="rv-calm-made">
                {made.map((p) => (
                  <a key={p!.slug} href={`#project-${p!.slug}`} className="rv-calm-proj">
                    <span className="rv-calm-proj-k">{c.kind === "education" ? "Final-year project" : "Project"}</span>
                    {p!.shortTitle}
                    <ArrowDown size={13} aria-hidden />
                  </a>
                ))}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* --------------------------------------------------------- section */

function Body() {
  const r = useRiver();
  return (
    <>
      {r.calm ? <Calm /> : <World />}
      <ChapterCanvas />
    </>
  );
}

/**
 * The Living Career River — every role and school, kindergarten to now, as one connected
 * instrument: a spatial gallery of chapters above, every chapter drawn to
 * scale in time below, a tether of light between the one in focus and its
 * moment. Inspect a chapter and its card becomes the chapter.
 */
const VIEW_KEY = "river-view";

export function CareerRiver() {
  const enhanced = useEnhancedMotion();
  // Explore opens on the river. A chosen view persists for the visit; Focus and reduced motion use the list.
  const [view, setView] = useState<"list" | "timeline">(() => {
    try {
      return typeof window !== "undefined" && sessionStorage.getItem(VIEW_KEY) === "list" ? "list" : "timeline";
    } catch {
      return "timeline";
    }
  });
  const timeline = enhanced && view === "timeline";
  const choose = (v: "list" | "timeline") => {
    // The whole river re-renders for the other view: as a transition, so the click paints at once and the
    // work yields to anything else the visitor does (it measured 232 ms to the next paint at 4× CPU, unwrapped).
    startTransition(() => setView(v));
    try {
      sessionStorage.setItem(VIEW_KEY, v);
    } catch {}
  };
  return (
    <section id="career" data-section="Experience" className="inverse rv" aria-labelledby="rv-title" data-view={timeline ? "timeline" : "list"}>
      <span className="cx-bridge" aria-hidden />
      <span className="rv-grain" aria-hidden />
      <div className="container-wide">
        <div className="rv-head">
          <Reveal>
            <p className="eyebrow" style={{ color: "rgba(245,245,247,0.6)" }}>
              Experience
            </p>
            <h2 id="rv-title" className="rv-h2 balance">
              Every role and school.
            </h2>
          </Reveal>
          <Reveal delay={90}>
            <p className="rv-lead pretty">
              {timeline
                ? `All ${N}, oldest to newest, each drawn to scale for as long as it ran. Drag through them or pick any line; open one for the full story.`
                : `All ${N}, newest first. Open any one for the full story — the ones marked Project led to the work that comes next.`}
            </p>
          </Reveal>
          {enhanced && (
            <button type="button" className="rv-view" aria-pressed={timeline} onClick={() => choose(timeline ? "list" : "timeline")}>
              {timeline ? <List size={15} aria-hidden /> : <Spline size={15} aria-hidden />}
              {timeline ? "List view" : "Timeline view"}
            </button>
          )}
        </div>
        <RiverProvider calm={!timeline}>
          <Body />
        </RiverProvider>
      </div>
    </section>
  );
}
