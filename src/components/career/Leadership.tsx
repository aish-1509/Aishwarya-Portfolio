"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { chapterById } from "@/content/career";
import { profile } from "@/content/profile";
import { projectBySlug } from "@/content/projects";
import { disc, ring, segment, sunflower, textPoints, type Pt } from "@/lib/particles";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";
import { ParticleCanvas } from "@/components/fx/ParticleCanvas";
import type { ParticleField } from "@/lib/particles";


type Story = {
  id: string;
  role: string;
  where: string;
  when?: string;
  body: string;
  figure: string;
  caption: string;
  compose: (W: number, H: number) => Pt[];
};

const orientation = chapterById("ccds-orientation")!;
const scds = chapterById("scds")!;
const lcc = chapterById("lcc")!;
const misumi = chapterById("misumi")!;
const lisa = projectBySlug("lisa-sales-ai");

/* Compositions — each drawn from the verified numbers it represents. */

/** 30 group leaders (rings), each with 5 participants (dots) — "30+ leaders · 150+ participants". */
const crowd = (W: number, H: number) => {
  const pts: Pt[] = [];
  const cols = 6;
  const rows = 5;
  const gx = Math.min(W / (cols + 0.6), H / (rows + 0.4));
  const x0 = W / 2 - ((cols - 1) * gx) / 2;
  const y0 = H / 2 - ((rows - 1) * gx * 0.92) / 2;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const cx = x0 + c * gx + (r % 2 ? gx * 0.12 : -gx * 0.12);
      const cy = y0 + r * gx * 0.92;
      pts.push(...disc(cx, cy, gx * 0.09, 2.6));
      for (let m = 0; m < 5; m++) {
        const a = (m / 5) * Math.PI * 2 + r + c;
        pts.push(...disc(cx + Math.cos(a) * gx * 0.3, cy + Math.sin(a) * gx * 0.3, gx * 0.045, 2.4));
      }
    }
  return pts;
};

/** Three years of content — a column of post tiles per academic year. */
const tiles = (W: number, H: number) => {
  const pts: Pt[] = [];
  const cols = 3;
  const rows = 4;
  const tw = Math.min(W * 0.2, 150);
  const th = Math.min(H * 0.16, 70);
  const gap = 18;
  const x0 = W / 2 - (cols * tw + (cols - 1) * gap * 2) / 2;
  const y0 = H / 2 - (rows * th + (rows - 1) * gap) / 2;
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++) {
      const x = x0 + c * (tw + gap * 2);
      const y = y0 + r * (th + gap);
      pts.push(...segment(x, y, x + tw, y, 4), ...segment(x, y + th, x + tw, y + th, 4));
      pts.push(...segment(x, y, x, y + th, 4), ...segment(x + tw, y, x + tw, y + th, 4));
      if ((r + c) % 2) pts.push(...disc(x + tw / 2, y + th / 2, th * 0.18, 3));
      else pts.push(...segment(x + 12, y + th / 2 - 5, x + tw - 12, y + th / 2 - 5, 4), ...segment(x + 12, y + th / 2 + 6, x + tw * 0.6, y + th / 2 + 6, 4));
    }
  return pts;
};

/** Two voices — a coach and a student, in conversation. */
const voices = (W: number, H: number) => {
  const pts: Pt[] = [];
  const bubble = (x: number, y: number, w: number, h: number, tailLeft: boolean) => {
    const r = h * 0.35;
    pts.push(...segment(x + r, y, x + w - r, y, 4), ...segment(x + r, y + h, x + w - r, y + h, 4));
    pts.push(...segment(x, y + r, x, y + h - r, 4), ...segment(x + w, y + r, x + w, y + h - r, 4));
    [
      [x + r, y + r, Math.PI, Math.PI * 1.5],
      [x + w - r, y + r, Math.PI * 1.5, Math.PI * 2],
      [x + w - r, y + h - r, 0, Math.PI * 0.5],
      [x + r, y + h - r, Math.PI * 0.5, Math.PI],
    ].forEach(([cx, cy, a0, a1]) => {
      for (let a = a0; a <= a1; a += 4 / r) pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    });
    const tx = tailLeft ? x + w * 0.2 : x + w * 0.8;
    pts.push(...segment(tx, y + h, tx + (tailLeft ? -14 : 14), y + h + 18, 4), ...segment(tx + (tailLeft ? -14 : 14), y + h + 18, tx + (tailLeft ? 18 : -18), y + h, 4));
    for (let k = 0; k < 3; k++) pts.push(...segment(x + 18, y + 18 + k * ((h - 36) / 2), x + w - 18 - (k === 2 ? w * 0.3 : 0), y + 18 + k * ((h - 36) / 2), 4.5));
  };
  const w = Math.min(W * 0.46, 300);
  const h = Math.min(H * 0.3, 120);
  bubble(W * 0.08, H * 0.12, w, h, true);
  bubble(W * 0.92 - w, H * 0.52, w, h, false);
  return pts;
};

/** 50+ students around a ring of 300+ hours. */
const tutoring = (W: number, H: number) => {
  const R = Math.min(W, H) * 0.38;
  const pts: Pt[] = [];
  for (let i = 0; i < 300; i++) {
    const a = (i / 300) * Math.PI * 2 - Math.PI / 2;
    pts.push({ x: W / 2 + Math.cos(a) * R, y: H / 2 + Math.sin(a) * R });
  }
  sunflower(50, W / 2, H / 2, R * 0.72).forEach((p) => pts.push(...disc(p.x, p.y, 3.4, 2.4)));
  return pts;
};

/** 200+ members around the founder. */
const club = (W: number, H: number) => {
  const R = Math.min(W, H) * 0.42;
  const pts: Pt[] = [...disc(W / 2, H / 2, 9, 2.5)];
  sunflower(200, W / 2, H / 2, R).forEach((p, i) => i > 6 && pts.push(...disc(p.x, p.y, 2.2, 2.2)));
  return pts;
};

/** Campus tours — a winding route with stops. */
const route = (W: number, H: number) => {
  const pts: Pt[] = [];
  const stops: Pt[] = [];
  for (let i = 0; i <= 6; i++) stops.push({ x: W * (0.1 + (i / 6) * 0.8), y: H * (0.5 + Math.sin(i * 1.3) * 0.28) });
  stops.forEach((s, i) => {
    pts.push(...ring(s.x, s.y, 12, 4), ...disc(s.x, s.y, 4, 2.5));
    if (i) {
      const p = stops[i - 1];
      for (let t = 0.12; t < 0.88; t += 0.04) {
        const x = p.x + (s.x - p.x) * t;
        const y = p.y + (s.y - p.y) * t + Math.sin(t * Math.PI) * 24 * (i % 2 ? 1 : -1);
        pts.push({ x, y });
      }
    }
  });
  return pts;
};

const STORIES: Story[] = [
  {
    id: "orientation",
    role: orientation.title,
    where: orientation.org,
    when: orientation.period,
    body: orientation.summary!,
    figure: "30 × 5",
    caption: "30+ group leaders and facilitators · 150+ participants — each cluster of light is one person.",
    compose: crowd,
  },
  {
    id: "scds",
    role: scds.title,
    where: scds.org,
    when: scds.period,
    body: scds.summary!,
    figure: "3 years",
    caption: "Three academic years of posts, video highlights and event design — then Head of Safety for TOP 2025.",
    compose: tiles,
  },
  {
    id: "lcc",
    role: lcc.title,
    where: lcc.org,
    when: lcc.period,
    body: lcc.summary!,
    figure: "Coach",
    caption: "Coaching fellow students to communicate technical ideas clearly and confidently.",
    compose: voices,
  },
  {
    id: "lisa",
    role: "Co-Lead, Student Project Team",
    where: misumi.org,
    when: misumi.period,
    body: lisa ? `${lisa.contribution[0]} ${lisa.contribution[2]}` : misumi.summary!,
    figure: "LISA 1.0",
    caption: "Co-leading the student venture team behind a sales-AI MVP.",
    compose: (W, H) => textPoints("LISA 1.0", W, H, { count: 1300, maxSize: H * 0.5, weight: 800 }),
  },
  {
    id: "erudite",
    role: profile.tutoring.title,
    where: "A self-run e-tutoring service",
    body: profile.tutoring.body,
    figure: "300+ h",
    caption: "300+ hours of personalised instruction to 50+ IGCSE students across six subjects.",
    compose: tutoring,
  },
  {
    id: "club",
    role: "Founder & President, Economics and Business Club",
    where: profile.school.name,
    body: "Founder and President of the school's Economics and Business Club — 200+ members.",
    figure: "200+",
    caption: "200+ members — and the founder at the centre.",
    compose: club,
  },
  {
    id: "ambassador",
    role: "Head Student Ambassador",
    where: "Campus tours & delegations",
    body: "Head Student Ambassador for campus tours and delegations.",
    figure: "Tours",
    caption: "Campus tours and delegations — a route with many stops.",
    compose: route,
  },
];

const PALETTE = ["#ffc23d", "#ff8a4c", "#d77cff", "#8f5cff"];

/**
 * Leadership, as a particle data story: choose a role and the same light
 * rearranges into what it was about — counted from the verified numbers (30
 * leaders × 5 participants, 3 years of posts, 50 students around 300 hours,
 * 200 club members). Push the light with the pointer; hold to gather it.
 */
export function Leadership() {
  const enhanced = useEnhancedMotion();
  const [i, setI] = useState(0);
  const story = STORIES[i];
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<ParticleField | null>(null);

  const select = (k: number) => setI((k + STORIES.length) % STORIES.length);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const k = (i + dir + STORIES.length) % STORIES.length;
    select(k);
    requestAnimationFrame(() => document.getElementById(`lead-tab-${STORIES[k].id}`)?.focus());
  };

  return (
    <section className="lead section" aria-labelledby="lead-title" data-section="Leadership">
      <div className="container-wide">
        <p className="eyebrow">Leadership &amp; community</p>
        <h2 id="lead-title" className="t-headline balance mt-3 max-w-[22ch]">
          Leadership, counted honestly.
        </h2>
        <div className="lead-grid mt-12">
          <div className="lead-tabs" role="tablist" aria-label="Leadership roles" aria-orientation="vertical" onKeyDown={onKey}>
            {STORIES.map((s, k) => (
              <button
                key={s.id}
                id={`lead-tab-${s.id}`}
                type="button"
                role="tab"
                aria-selected={k === i}
                aria-controls="lead-panel"
                tabIndex={k === i ? 0 : -1}
                className="lead-tab"
                onClick={() => select(k)}
              >
                {k === i && <motion.span layoutId="lead-pill" className="lead-pill" transition={{ type: "spring", bounce: 0.15, duration: 0.5 }} />}
                <span className="relative block">
                  <span className="lead-tab-role">{s.role}</span>
                  <span className="lead-tab-where">
                    {s.where}
                    {s.when ? ` · ${s.when}` : ""}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div id="lead-panel" role="tabpanel" aria-labelledby={`lead-tab-${story.id}`} className="lead-panel">
            <div ref={host} className="lead-stage" data-cursor="Push">
              {enhanced ? (
                <ParticleCanvas
                  palette={PALETTE}
                  capacity={1700}
                  compose={story.compose}
                  composeKey={story.id}
                  morph={{ sweep: 600 }}
                  input={host}
                  fieldRef={field}
                  onTap={(x, y) => field.current?.burst(x, y, 7)}
                  className="lead-canvas"
                  options={{ size: 2, repelRadius: 80, attractRadius: 180, colorBy: "y" }}
                />
              ) : (
                <p className="lead-figure-static" aria-hidden>
                  {story.figure}
                </p>
              )}
              <AnimatePresence mode="wait">
                <motion.p
                  key={story.id}
                  className="lead-figure"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  aria-hidden
                >
                  {story.figure}
                </motion.p>
              </AnimatePresence>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={story.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28 }}
              >
                <p className="lead-caption">{story.caption}</p>
                <p className="lead-body pretty">{story.body}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
