"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  motionValue,
  useInView,
  useMotionValueEvent,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { chapters, KIND, links, type Chapter } from "@/content/career";
import { domains } from "@/content/skills";
import { logos } from "@/content/logos";
import { brandArt } from "@/content/media";
import { artAllowed, CompanyLogo } from "@/components/ui/CompanyLogo";
import { LogoTile } from "@/components/ui/LogoTile";
import {
  ANCHORS,
  cleanRotation,
  CLUSTER_BOXES,
  layoutFor,
  ORBIT,
  orbitPoint,
  RINGS,
  STORY_ORDER,
  storyPath,
  VH,
  VW,
  yearsOf,
} from "@/components/career/layouts";
import { BEATS, litTest, useCareer, type Arrangement } from "@/components/career/store";

type MV = { x: MotionValue<number>; y: MotionValue<number> };
const vars = (v: Record<string, string | number>) => v as CSSProperties;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const spring = { type: "spring" as const, stiffness: 120, damping: 20, mass: 0.9 };

/* ------------------------------------------------------------ orb */

/** A chapter's mark on a capsule. `fluid` sizes it with the stage (container units). */
export function Orb({ c, layoutId, size = 34, fluid = false }: { c: Chapter; layoutId?: string; size?: number; fluid?: boolean }) {
  const spec = logos[c.logoKey];
  const art = artAllowed(spec.art) ? brandArt[spec.art] : null;
  const h = fluid ? "clamp(24px, 3.8cqw, 34px)" : size;
  return (
    <motion.span
      layoutId={layoutId}
      className={fluid ? "u-orb u-orb-fluid" : "u-orb"}
      style={vars({ "--kind": KIND[c.kind].color, background: art?.bg ?? "#1d1d1f" })}
      transition={spring}
    >
      {art ? (
        <LogoTile art={art} height={h} pxHint={34} maxAspect={2.4} radiusRatio={0} style={{ background: "transparent" }} />
      ) : (
        <CompanyLogo spec={spec} size={fluid ? 30 : size} />
      )}
    </motion.span>
  );
}

/* ----------------------------------------------------------- node */

function Node({ c, mv, arrangement, lit, dimmed }: { c: Chapter; mv: MV; arrangement: Arrangement; lit: boolean; dimmed: boolean }) {
  const { s, d } = useCareer();
  const left = useTransform(mv.x, (v) => pct(v, VW));
  const top = useTransform(mv.y, (v) => pct(v, VH));
  // Depth on the tilted orbit: the far side is smaller and sits behind.
  const scale = useTransform(mv.y, (v) => (arrangement === "orbit" && !c.now ? 0.84 + ((v - 26) / 600) * 0.26 : 1));
  const zIndex = useTransform(mv.y, (v) => Math.round(v));
  const pick = s.picks.indexOf(c.id);
  const previewed = s.preview === c.id;
  return (
    <motion.button
      type="button"
      className="u-node"
      data-chapter={c.id}
      data-now={c.now || undefined}
      data-lit={lit || undefined}
      data-dim={dimmed || undefined}
      data-preview={previewed || undefined}
      data-pick={pick >= 0 ? "AB"[pick] : undefined}
      style={{ left, top, scale, zIndex, x: "-50%", y: "-50%" }}
      onPointerEnter={() => d({ type: "preview", id: c.id })}
      onPointerLeave={() => d({ type: "preview", id: null })}
      onFocus={() => d({ type: "preview", id: c.id })}
      onBlur={() => d({ type: "preview", id: null })}
      onClick={() => d(s.comparing ? { type: "pick", id: c.id } : { type: "open", id: c.id })}
      aria-label={`${c.org} — ${c.title}, ${c.period}. ${s.comparing ? (pick >= 0 ? "Remove from comparison" : "Add to comparison") : "Open chapter"}`}
      aria-pressed={s.comparing ? pick >= 0 : undefined}
      data-cursor={s.comparing ? "Compare" : "Open"}
    >
      <span className="u-halo" aria-hidden />
      <Orb c={c} layoutId={`orb-${c.id}`} fluid />
      {pick >= 0 && (
        <span className="u-pick" aria-hidden>
          {"AB"[pick]}
        </span>
      )}
      <span className="u-label" aria-hidden>
        <b>{c.short.replace("\n", " ")}</b>
        <small>{yearsOf(c)}</small>
      </span>
    </motion.button>
  );
}

/* ---------------------------------------------------------- edges */

function Edge({ a, b, mvA, mvB, strength, show, hot }: { a: string; b: string; mvA: MV; mvB: MV; strength: number; show: boolean; hot: boolean }) {
  const d = useTransform([mvA.x, mvA.y, mvB.x, mvB.y], ([x1, y1, x2, y2]: number[]) => {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const bend = 0.18;
    return `M${x1},${y1} Q${mx - dy * bend},${my + dx * bend} ${x2},${y2}`;
  });
  return (
    <motion.path
      d={d}
      data-edge={`${a}|${b}`}
      className={hot ? "u-edge u-edge-hot" : "u-edge"}
      initial={false}
      animate={{ opacity: show ? (hot ? 1 : 0.18 + Math.min(0.5, strength * 0.12)) : 0, pathLength: show ? 1 : 0 }}
      transition={{ duration: hot ? 0.55 : 0.8, ease: [0.23, 1, 0.32, 1] }}
      vectorEffect="non-scaling-stroke"
    />
  );
}

/* ---------------------------------------------------------- stage */

export function Stage() {
  const { s, d, present, motion: persisted } = useCareer();
  const { mvs, rot } = persisted;
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.25 });
  const formed = s.formed;
  const inView = seen || formed;
  const anims = useRef<AnimationPlaybackControls[]>([]);
  const settling = useRef(false);
  const generation = useRef(0);
  const [dragging, setDragging] = useState(false);
  const arrangement = s.arrangement;

  const drag = useRef<{ x: number; r: number; t: number; v: number } | null>(null);
  const spinner = useRef<AnimationPlaybackControls | null>(null);

  // The orbit rests where nothing overlaps, for this stage size — on load and on resize.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!formed) rot.set(cleanRotation(0, el.clientWidth, el.clientHeight));
    let t = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        if (drag.current) return;
        spinner.current?.stop();
        spinner.current = animate(rot, cleanRotation(rot.get(), el.clientWidth, el.clientHeight), { type: "spring", stiffness: 46, damping: 16 });
      }, 160);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
    // Mount-time only: `formed` is read once to decide whether to pick the resting angle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rot]);

  // Arrange: every node springs to its new place (a staggered "big bang" on first view).
  useEffect(() => {
    if (!inView) return;
    anims.current.forEach((a) => a.stop());
    const target = layoutFor(arrangement, rot.get());
    const first = !formed;
    if (first) d({ type: "formed" });
    settling.current = true;
    anims.current = chapters.flatMap((c, i) => {
      const t = target[c.id];
      const opts = { ...spring, delay: first ? i * 0.03 : i * 0.018 };
      return [animate(mvs[c.id].x, t.x, opts), animate(mvs[c.id].y, t.y, opts)];
    });
    const gen = ++generation.current;
    Promise.all(anims.current.map((a) => a.finished)).then(() => {
      if (generation.current === gen) settling.current = false;
    });
    // `formed` only shapes the first entrance; re-running when it flips would replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrangement, inView, mvs, rot]);

  // Dragging the orbit turns it (rings at slightly different speeds).
  useMotionValueEvent(rot, "change", (r) => {
    if (arrangement !== "orbit") return;
    if (settling.current) {
      anims.current.forEach((a) => a.stop());
      settling.current = false;
    }
    const L = layoutFor("orbit", r);
    chapters.forEach((c) => {
      mvs[c.id].x.set(L[c.id].x);
      mvs[c.id].y.set(L[c.id].y);
    });
  });

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (arrangement !== "orbit" || (e.target as HTMLElement).closest("button, a")) return;
    spinner.current?.stop();
    drag.current = { x: e.clientX, r: rot.get(), t: performance.now(), v: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g || !ref.current) return;
    const w = ref.current.clientWidth;
    const next = g.r + ((e.clientX - g.x) / w) * Math.PI * 1.4;
    const now = performance.now();
    g.v = ((next - rot.get()) / Math.max(1, now - g.t)) * 1000;
    g.t = now;
    rot.set(next);
  };
  const onUp = () => {
    const g = drag.current;
    if (!g) return;
    drag.current = null;
    setDragging(false);
    // Carry the momentum, then come to rest at the nearest clear angle.
    const el = ref.current;
    if (!el) return;
    spinner.current?.stop();
    spinner.current = animate(rot, cleanRotation(rot.get() + g.v * 0.35, el.clientWidth, el.clientHeight), {
      type: "spring",
      velocity: g.v,
      stiffness: 46,
      damping: 16,
    });
  };

  const lit = litTest(s, present);
  const testing = s.filter !== null || s.time !== null || arrangement === "story";
  const focusId = s.preview;
  const hotLinks = new Set(focusId ? links.filter((l) => l.a === focusId || l.b === focusId).map((l) => `${l.a}|${l.b}`) : []);

  return (
    <div
      ref={ref}
      className="u-stage"
      data-arrangement={arrangement}
      data-dragging={dragging || undefined}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      data-cursor={arrangement === "orbit" ? "Drag" : undefined}
    >
      <svg className="u-svg" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="u-path-grad" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#ffb340" />
            <stop offset="0.35" stopColor="#d77cff" />
            <stop offset="0.7" stopColor="#5b9bff" />
            <stop offset="1" stopColor="#f5f5f7" />
          </linearGradient>
        </defs>
        {/* Orbit rings, one per year. */}
        <motion.g initial={false} animate={{ opacity: arrangement === "orbit" ? 1 : 0 }} transition={{ duration: 0.6 }}>
          {RINGS.map((r) => (
            <ellipse
              key={r.year}
              cx={ORBIT.cx}
              cy={ORBIT.cy}
              rx={r.ry * ORBIT.stretch}
              ry={r.ry}
              className="u-ring"
              data-hot={(s.time !== null && Math.floor(s.time / 12) >= r.from && Math.floor(s.time / 12) <= r.year) || undefined}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </motion.g>
        {/* The story path. */}
        <motion.path
          d={storyPath}
          className="u-story-path"
          initial={false}
          animate={{
            opacity: arrangement === "story" ? 1 : 0,
            pathLength: arrangement === "story" ? Math.max(0.04, storyProgress(s.beat)) : 0,
          }}
          transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1] }}
          vectorEffect="non-scaling-stroke"
        />
        <motion.path
          d={storyPath}
          className="u-story-base"
          initial={false}
          animate={{ opacity: arrangement === "story" ? 1 : 0 }}
          vectorEffect="non-scaling-stroke"
        />
        {/* Verified connections: all in the constellation, the previewed chapter's everywhere. */}
        {links.map((l) => {
          const key = `${l.a}|${l.b}`;
          const hot = hotLinks.has(key);
          return (
            <Edge
              key={key}
              a={l.a}
              b={l.b}
              mvA={mvs[l.a]}
              mvB={mvs[l.b]}
              strength={l.skills.length + (l.project ? 1 : 0)}
              show={hot || (arrangement === "constellation" && !testing)}
              hot={hot}
            />
          );
        })}
      </svg>

      {/* Labels for the current arrangement. */}
      <AnimatePresence>
        {arrangement === "orbit" &&
          RINGS.map((r) => (
            <motion.span
              key={`ring-${r.year}`}
              className="u-ring-label"
              style={{ left: pct(ORBIT.cx, VW), top: pct(ORBIT.cy - r.ry, VH), x: "-50%", y: "-50%" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {r.label}
            </motion.span>
          ))}
        {arrangement === "constellation" &&
          domains.map((dm) => (
            <motion.button
              type="button"
              key={`dom-${dm.id}`}
              className="u-anchor"
              style={{ ...vars({ left: pct(ANCHORS[dm.id].x, VW), top: pct(ANCHORS[dm.id].y, VH), "--dom": dm.color }), x: "-50%", y: "-50%" }}
              data-on={(s.filter?.type === "domain" && s.filter.id === dm.id) || undefined}
              onClick={() => d({ type: "filter", filter: s.filter?.type === "domain" && s.filter.id === dm.id ? null : { type: "domain", id: dm.id } })}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              aria-pressed={s.filter?.type === "domain" && s.filter.id === dm.id}
            >
              {dm.label}
            </motion.button>
          ))}
        {arrangement === "clusters" &&
          (Object.keys(CLUSTER_BOXES) as (keyof typeof CLUSTER_BOXES)[]).map((k) => (
            <motion.span
              key={`cl-${k}`}
              className="u-cluster"
              style={vars({
                left: pct(CLUSTER_BOXES[k].x, VW),
                top: pct(CLUSTER_BOXES[k].y, VH),
                width: pct(CLUSTER_BOXES[k].w, VW),
                height: pct(CLUSTER_BOXES[k].h, VH),
                "--kind": KIND[k].color,
              })}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <span>
                {KIND[k].label} · {chapters.filter((c) => c.kind === k).length}
              </span>
            </motion.span>
          ))}
      </AnimatePresence>

      {chapters.map((c) => (
        <Node key={c.id} c={c} mv={mvs[c.id]} arrangement={arrangement} lit={testing && lit(c)} dimmed={testing && !lit(c)} />
      ))}

      <Comet rot={rot} />
      {arrangement === "story" && <StoryPanel />}
      {arrangement === "orbit" && (
        <p className="u-hint" aria-hidden>
          Drag to turn time · newest at the centre
        </p>
      )}
    </div>
  );
}

const storyProgress = (beat: number) => {
  const last = Math.max(...BEATS[beat].ids.map((id) => STORY_ORDER.indexOf(id)));
  return (last + 0.5) / (STORY_ORDER.length - 0.5);
};

/* ---------------------------------------------------------- comet */

function Comet({ rot }: { rot: MotionValue<number> }) {
  const { s } = useCareer();
  const [x] = useState(() => motionValue(ORBIT.cx));
  const [y] = useState(() => motionValue(ORBIT.cy));
  const left = useTransform(x, (v) => pct(v, VW));
  const top = useTransform(y, (v) => pct(v, VH));
  const show = s.arrangement === "orbit" && s.time !== null;
  useEffect(() => {
    if (s.time === null) return;
    const p = orbitPoint(s.time, rot.get());
    const a = animate(x, p.x, { type: "spring", stiffness: 160, damping: 22 });
    const b = animate(y, p.y, { type: "spring", stiffness: 160, damping: 22 });
    return () => {
      a.stop();
      b.stop();
    };
  }, [s.time, rot, x, y]);
  useMotionValueEvent(rot, "change", (r) => {
    if (s.time === null) return;
    const p = orbitPoint(s.time, r);
    x.set(p.x);
    y.set(p.y);
  });
  return <motion.span className="u-comet" style={{ left, top, x: "-50%", y: "-50%" }} initial={false} animate={{ opacity: show ? 1 : 0, scale: show ? 1 : 0.4 }} aria-hidden />;
}

/* ----------------------------------------------------- story panel */

function StoryPanel() {
  const { s, d } = useCareer();
  const beat = BEATS[s.beat];
  const go = (i: number) => {
    const next = (i + BEATS.length) % BEATS.length;
    d({ type: "beat", index: next });
    d({ type: "preview", id: null });
  };
  return (
    <div className="u-storypanel" role="group" aria-label="The story, chapter by chapter">
      <AnimatePresence mode="wait">
        <motion.div
          key={s.beat}
          initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
          transition={{ duration: 0.35 }}
          aria-live="polite"
        >
          <p className="u-story-kicker">{beat.kicker}</p>
          <p className="u-story-title">{beat.title}</p>
          <p className="u-story-body">{beat.body}</p>
        </motion.div>
      </AnimatePresence>
      <div className="u-story-nav">
        <button type="button" onClick={() => go(s.beat - 1)} aria-label="Previous part of the story">
          <ArrowLeft size={16} aria-hidden />
        </button>
        <span className="tabular-nums" aria-hidden>
          {s.beat + 1} / {BEATS.length}
        </span>
        <button type="button" onClick={() => go(s.beat + 1)} aria-label="Next part of the story">
          <ArrowRight size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}

