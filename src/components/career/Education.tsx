"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import Link from "next/link";
import { animate, AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/content/profile";
import { projectBySlug } from "@/content/projects";
import { brandArt, type BrandArtKey } from "@/content/media";
import { countItems, schools } from "@/content/schools";
import { chapterHref } from "@/components/river/store";
import { LogoTile } from "@/components/ui/LogoTile";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const { education: uni, school, primarySchool: giis } = profile;
const aapred = projectBySlug("aapred");
const [ib, igcse] = schools.nps.programmes ?? [];
const hl = ib?.levels?.find((l) => l.level.startsWith("Higher"))?.subjects ?? [];
const grades = igcse?.grades ?? [];
const stars = grades.filter((g) => g === "A*").length;
const numberWord = (n: number) => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] ?? String(n);

type Layer = {
  id: string;
  face: string;
  sub: string;
  title: string;
  where: string;
  when?: string;
  color: string;
  /** The institution's logos, shown with the layer. */
  marks: BrandArtKey[];
  /** The chapter that tells the layer in full. */
  chapter?: string;
};

/** Top of the stack first — the most recent layer of learning; kindergarten at the foot. */
const LAYERS: Layer[] = [
  { id: "fyp", face: "AAPred", sub: "Final-year project · graded A", title: "Final-year project — AAPred", where: uni.school, color: "#e07bff", marks: ["ccds"] },
  { id: "degree", face: "BComp (Hons) · CS", sub: "Artificial Intelligence · MOE Tuition Grant", title: uni.degree, where: uni.school, when: uni.period, color: "#ef4a54", marks: ["ntu"], chapter: "ntu" },
  { id: "ib", face: "IB Diploma", sub: "Maths AA · Physics · Economics at HL", title: "International Baccalaureate Diploma Programme", where: school.name, when: school.period, color: "#ffb340", marks: ["npsWordmark"], chapter: "nps" },
  { id: "igcse", face: "IGCSE", sub: `${stars} A* · ${grades.length - stars} A`, title: "IGCSE", where: school.name, when: school.period, color: "#ff8a4c", marks: ["npsWordmark"], chapter: "nps" },
  { id: "primary", face: "Primary · GIIS", sub: "Grades 1–6 · A+ in all academic subjects", title: "Primary School, Grades 1–6", where: giis.name, when: giis.primary.period, color: "#2bb8f2", marks: ["giisLockup", "gsg", "gsf"], chapter: "giis-primary" },
  { id: "kindergarten", face: "Kindergarten · GIIS", sub: "K1 & K2 · from April 2007", title: "Kindergarten 1 & 2", where: giis.name, when: giis.kindergarten.period, color: "#a6ce39", marks: ["giisLockup", "gsg", "gsf"], chapter: "giis-kindergarten" },
];

function Slab({ layer, i, gap, lift, selected, onSelect }: { layer: Layer; i: number; gap: MotionValue<number>; lift: number; selected: boolean; onSelect: () => void }) {
  const depth = LAYERS.length - 1 - i;
  const liftMV = useMotionValue(lift);
  useEffect(() => {
    const a = animate(liftMV, lift, { type: "spring", stiffness: 220, damping: 20 });
    return () => a.stop();
  }, [lift, liftMV]);
  const transform = useTransform([gap, liftMV], ([g, l]: number[]) => `translateZ(${depth * g + l}px)`);
  return (
    <motion.button
      type="button"
      role="tab"
      id={`edu-tab-${layer.id}`}
      aria-selected={selected}
      aria-controls="edu-panel"
      tabIndex={selected ? 0 : -1}
      className="edu-slab"
      data-on={selected || undefined}
      style={{ transform, ...vars({ "--c": layer.color }) }}
      onClick={onSelect}
      aria-label={`${layer.title}, ${layer.where}${layer.when ? `, ${layer.when}` : ""}`}
      data-cursor="Lift"
    >
      <span className="edu-face">{layer.face}</span>
      <span className="edu-sub">{layer.sub}</span>
    </motion.button>
  );
}

function Detail({ layer }: { layer: Layer }) {
  return (
    <div className="edu-detail">
      <p className="edu-kicker" style={{ color: "var(--fg-muted)" }}>
        {layer.where}
        {layer.when ? ` · ${layer.when}` : ""}
      </p>
      <h3 className="edu-title balance">{layer.title}</h3>
      {layer.id === "igcse" && (
        <>
          <p className="edu-text">{school.results}</p>
          <ul className="edu-grades" aria-label={`${numberWord(stars)} A-star grades and ${numberWord(grades.length - stars)} A grades`}>
            {grades.map((g, k) => (
              <motion.li
                key={k}
                data-star={g === "A*" || undefined}
                initial={{ rotateX: -90, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ delay: 0.08 + k * 0.05, type: "spring", bounce: 0.35, duration: 0.6 }}
                aria-hidden
              >
                {g}
              </motion.li>
            ))}
          </ul>
        </>
      )}
      {layer.id === "ib" && ib?.levels && (
        <>
          <p className="edu-text">
            {numberWord(ib.levels.reduce((n, l) => n + l.subjects.length, 0)).replace(/^./, (c) => c.toUpperCase())} subjects,{" "}
            {numberWord(hl.length)} at Higher Level:
          </p>
          <ul className="edu-subjects">
            {ib.levels
              .flatMap((l) => l.subjects.map((s) => ({ s, high: l.level.startsWith("Higher") })))
              .map(({ s, high }, k) => (
                <motion.li key={s} data-hl={high || undefined} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + k * 0.05 }}>
                  {s}
                  <span className="edu-hl">{high ? "HL" : "SL"}</span>
                </motion.li>
              ))}
          </ul>
        </>
      )}
      {layer.id === "primary" && (
        <>
          <p className="edu-text pretty">
            {giis.results} — and {countItems(schools["giis-primary"])} studios, sports, arts and clubs on the record, from Carnatic vocal and
            Bharatanatyam to the Aryabhatta maths club and six language clubs.
          </p>
          <ul className="edu-subjects">
            {(schools["giis-primary"].groups ?? []).map((g, k) => (
              <motion.li key={g.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + k * 0.04 }}>
                {g.label}
                <span className="edu-hl">{g.items.length}</span>
              </motion.li>
            ))}
          </ul>
        </>
      )}
      {layer.id === "kindergarten" && (
        <p className="edu-text pretty">Kindergarten 1 and 2 (Nursery and LKG), from April 2007 — the first two of eight years at GIIS.</p>
      )}
      {layer.id === "degree" && (
        <ul className="edu-points">
          <li>{uni.specialisation}</li>
          <li>{uni.tuitionGrant}</li>
          <li>{uni.note}</li>
        </ul>
      )}
      {layer.id === "fyp" && aapred && (
        <>
          <p className="edu-text pretty">{aapred.summary}</p>
          {aapred.metrics && (
            <dl className="chapter-facts edu-facts">
              {aapred.metrics.map((m) => (
                <div key={m.label}>
                  <dd>{m.value}</dd>
                  <dt>{m.label}</dt>
                </div>
              ))}
            </dl>
          )}
          <Link href="/work/aapred" className="btn btn-primary mt-6" data-cursor="Read">
            Read the AAPred case study <ArrowUpRight size={17} aria-hidden />
          </Link>
        </>
      )}
      <div className="edu-marks" aria-hidden>
        {layer.marks.map((m) => (
          <LogoTile key={m} art={brandArt[m]} height={44} maxAspect={2.6} radiusRatio={0.22} />
        ))}
      </div>
      {layer.chapter && (
        <Link href={chapterHref(layer.chapter)} className="link link-arrow edu-chapter" data-cursor="Open">
          The whole chapter <ArrowUpRight size={16} aria-hidden />
        </Link>
      )}
    </div>
  );
}

/**
 * Education as an exploded diagram: six layers of learning stacked in 3D, kindergarten at the foot.
 * Scrolling in (or hovering) separates them; drag up and down on the stack to
 * pull it apart or press it together; select a layer to lift it and read it.
 * Under reduced motion / Focus mode it sits open and still.
 */
export function Education() {
  const enhanced = useEnhancedMotion();
  const ref = useRef<HTMLElement>(null);
  const [sel, setSel] = useState(1);
  const [hover, setHover] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "center 0.5"] });
  // Six layers: the spacing is scaled so the whole stack still fits its stage when pulled apart.
  const fromScroll = useTransform(scrollYProgress, [0, 1], [6, 36]);
  const manual = useMotionValue(0);
  const raw = useTransform([fromScroll, manual], ([s, m]: number[]) => (enhanced ? Math.max(4, Math.min(80, s + m + (hover ? 13 : 0))) : 40));
  const gap = useSpring(raw, { stiffness: 160, damping: 22 });

  const drag = useRef<{ y: number; m: number } | null>(null);
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!enhanced) return;
    drag.current = { y: e.clientY, m: manual.get() };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    manual.set(Math.max(-32, Math.min(50, drag.current.m + (drag.current.y - e.clientY) * 0.26)));
  };
  const onUp = () => (drag.current = null);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const k = (sel + dir + LAYERS.length) % LAYERS.length;
    setSel(k);
    requestAnimationFrame(() => document.getElementById(`edu-tab-${LAYERS[k].id}`)?.focus());
  };

  return (
    <section ref={ref} className="edu section" aria-labelledby="edu-title" data-section="Education">
      <div className="container-wide">
        <p className="eyebrow">Education</p>
        <h2 id="edu-title" className="t-headline balance mt-3 max-w-[20ch]">
          The layers underneath.
        </h2>
        <p className="t-lead pretty mt-4 max-w-[52ch]">
          From kindergarten to a final-year project graded A. Pull the stack apart, or select a layer to lift it out.
        </p>
        <div className="edu-grid mt-12">
          <div
            className="edu-stage"
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => {
              setHover(false);
              onUp();
            }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            data-cursor="Drag"
          >
            <div className="edu-stack" role="tablist" aria-label="Layers of education" aria-orientation="vertical" onKeyDown={onKey}>
              {LAYERS.map((l, i) => (
                // The chosen layer lifts, and everything above it opens up — so even the foot of the stack shows its face.
                <Slab key={l.id} layer={l} i={i} gap={gap} lift={i === sel ? 34 : i < sel ? 66 : 0} selected={i === sel} onSelect={() => setSel(i)} />
              ))}
            </div>
          </div>
          <div id="edu-panel" role="tabpanel" aria-labelledby={`edu-tab-${LAYERS[sel].id}`} className="edu-panel">
            <AnimatePresence mode="wait">
              <motion.div
                key={LAYERS[sel].id}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              >
                <Detail layer={LAYERS[sel]} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
