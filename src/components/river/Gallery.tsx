"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent } from "react";
import { motion, useSpring } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { KIND, skillsOf, type Chapter } from "@/content/career";
import { domainById } from "@/content/skills";
import { logos } from "@/content/logos";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Magnetic } from "@/components/fx/Magnetic";
import { useFinePointer, useLowPower } from "@/lib/useEnhancedMotion";
import { N, NEWEST, ORDER, datesOf, kickerOf, yearsOf } from "@/components/river/time";
import { chapterHref, usePainter, useRiver } from "@/components/river/store";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Stage geometry, measured — everything else derives from it and from `pos`. */
export type GalleryLayout = { W: number; H: number; cardW: number; cardH: number; gap: number; depth: number; narrow: boolean };

/**
 * Where a card sits for a signed distance `d` from the focus (negative = older,
 * to the left). A shallow convex arc: neighbours recede in depth and turn
 * their outer edge away, the first neighbour a full step out, the rest
 * stacking closer like plates seen at an angle. One function for every input,
 * so the gallery always lands in exactly the same place.
 */
export function cardPose(d: number, L: GalleryLayout) {
  const ad = Math.abs(d);
  const s = Math.sign(d);
  const near = Math.min(ad, 1);
  const far = Math.max(0, ad - 1);
  const x = s * (near * L.gap + far * L.gap * (L.narrow ? 0.9 : 0.5));
  const z = -L.depth * Math.min(ad, 3);
  const ry = L.narrow ? 0 : clamp(d, -1.25, 1.25) * 7.5;
  return {
    x,
    z,
    ry,
    veil: Math.min(ad, 2.2) * 0.3,
    opacity: ad < 2.35 ? 1 : Math.max(0, 1 - (ad - 2.35) / 0.75),
    detail: clamp(1 - ad * 1.75, 0, 1),
    lead: clamp(1 - ad * 0.32, 0.5, 1),
    shadow: clamp(1 - ad, 0, 1),
    z_index: 100 - Math.round(ad * 10),
    visible: ad < 3.2,
  };
}

/** The focus slides toward the ends, so the newest (or oldest) chapter isn't left beside an empty stage. */
export const focalOffset = (pos: number, L: GalleryLayout) =>
  L.narrow ? 0 : Math.min(L.gap * 0.42, Math.max(0, (L.W - L.cardW) / 2 - 18)) * (clamp(pos - (NEWEST - 1), 0, 1) - clamp(1 - pos, 0, 1));

/* ------------------------------------------------------------ card */

function ChapterCard({ c, k, onRef }: { c: Chapter; k: number; onRef: (k: number, el: HTMLElement | null) => void }) {
  const { sel, preview, setPreview, openChapter, go, calm } = useRiver();
  const fine = useFinePointer();
  const lowPower = useLowPower();
  const active = k === sel;
  const ref = useRef<HTMLElement>(null);
  const skills = skillsOf(c).slice(0, 4);

  // Pointer tilt + a highlight that follows it — the focused card only, fine pointers only.
  const rx = useSpring(0, { stiffness: 170, damping: 20 });
  const ry = useSpring(0, { stiffness: 170, damping: 20 });
  const tilt = fine && active && !calm && !lowPower;
  const onMove = (e: RMouseEvent<HTMLElement>) => {
    if (!tilt || e.buttons) return;
    const r = e.currentTarget.getBoundingClientRect();
    const u = (e.clientX - r.left) / r.width;
    const v = (e.clientY - r.top) / r.height;
    rx.set((0.5 - v) * 5);
    ry.set((u - 0.5) * 7);
    e.currentTarget.style.setProperty("--mx", `${(u * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${(v * 100).toFixed(1)}%`);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    if (!active) setPreview(null);
  };
  useEffect(() => {
    if (!active) {
      rx.jump(0);
      ry.jump(0);
    }
  }, [active, rx, ry]);

  const inspect = (e: RMouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // a new tab keeps the deep link
    e.preventDefault();
    rx.jump(0);
    ry.jump(0);
    openChapter(c.id, { origin: ref.current });
  };

  return (
    <article
      ref={(n) => {
        ref.current = n;
        onRef(k, n);
      }}
      className="rv-card"
      data-k={k}
      data-chapter={c.id}
      data-active={active || undefined}
      data-preview={(preview === k && !active) || undefined}
      data-now={c.now || undefined}
      style={vars({ "--c0": c.palette[0], "--c1": c.palette[1], "--c2": c.palette[2], "--kind": KIND[c.kind].color })}
      aria-hidden={!active}
      onClick={() => !active && go(k)}
      onPointerEnter={() => !active && setPreview(k)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      data-cursor={active ? undefined : "View"}
    >
      <span className="rv-card-shadow" aria-hidden />
      <motion.div className="rv-card-tilt" style={tilt ? { rotateX: rx, rotateY: ry } : undefined}>
        <span className="rv-card-surface" aria-hidden>
          <span className="rv-card-sheen" />
        </span>
        <div className="rv-card-body">
          <header className="rv-card-head">
            <span className="rv-card-logo" data-shared="logo">
              <CompanyLogo spec={logos[c.logoKey]} size={46} maxAspect={2.2} />
            </span>
            <div className="min-w-0">
              <p className="rv-card-org">{c.short.replace("\n", " ")}</p>
              <p className="rv-card-years tabular-nums">{yearsOf(c)}</p>
            </div>
            <span className="rv-card-no tabular-nums" aria-hidden>
              {String(k + 1).padStart(2, "0")}
            </span>
          </header>
          <div className="rv-card-lead">
            <p className="rv-card-kicker tabular-nums" data-shared="kicker">
              <span className="rv-dot" aria-hidden />
              {kickerOf(c)}
            </p>
            <h3 className="rv-card-title" data-shared="title">
              {c.title}
            </h3>
          </div>
          <div className="rv-card-detail">
            <p className="rv-card-orgfull" data-shared="org">
              {c.org}
            </p>
            {c.engagement && <p className="rv-card-eng">{c.engagement}</p>}
            {c.summary && <p className="rv-card-sum">{c.summary}</p>}
            {!!skills.length && (
              <ul className="rv-card-skills" aria-label="Skills">
                {skills.map((s) => (
                  <li key={s.id} style={vars({ "--dom": domainById(s.domain).color })}>
                    {s.label}
                  </li>
                ))}
              </ul>
            )}
            <div className="rv-card-actions">
              <Magnetic strength={0.16}>
                <a href={chapterHref(c.id)} className="rv-inspect" tabIndex={active ? 0 : -1} onClick={inspect} data-cursor="Inspect">
                  Read more <ArrowUpRight size={15} aria-hidden />
                </a>
              </Magnetic>
              {c.kind !== "education" &&
                c.projects.map((slug) => (
                  <a key={slug} href={`#project-${slug}`} className="rv-ghost" tabIndex={active ? 0 : -1}>
                    Its project <ArrowDown size={15} aria-hidden />
                  </a>
                ))}
            </div>
          </div>
        </div>
        <span className="rv-card-veil" aria-hidden />
      </motion.div>
    </article>
  );
}

/* --------------------------------------------------------- gallery */

const WHEEL_IDLE = 110;

/**
 * The spatial gallery: every chapter as a card at its depth, all of them
 * posed each frame from `pos`. Drag (mouse, pen, touch) follows the pointer
 * 1:1 with rubber-banding past the ends and carries its velocity into the
 * settle; a trackpad's horizontal swipe moves it directly and settles when
 * the gesture's momentum dies; vertical wheel and vertical swipes are left
 * to the page.
 */
export function Gallery({ geoRef }: { geoRef: RefObject<{ focalX: number; cardBottom: number; stageTop: number; cardW: number }> }) {
  const r = useRiver();
  const { pos, recede, go, stop, step, sel, setPreview, openChapter, preview } = r;
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const [setCard] = useState(() => (k: number, el: HTMLElement | null) => {
    cards.current[k] = el;
  });
  const [L, setL] = useState<GalleryLayout>({ W: 1200, H: 520, cardW: 520, cardH: 440, gap: 490, depth: 240, narrow: false });
  const layout = useRef(L);
  const previewRef = useRef(preview);
  useLayoutEffect(() => {
    layout.current = L;
    previewRef.current = preview;
  });
  useLayoutEffect(() => r.schedule(), [L, preview, r]);

  // Measure the stage; cards and spacing follow its size.
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      const narrow = W < 720;
      const cardW = narrow ? Math.min(W - 44, 440) : clamp(W * 0.37, 400, 580);
      const cardH = Math.min(H - (narrow ? 20 : 48), 470);
      setL({ W, H, cardW, cardH, gap: narrow ? cardW + 16 : cardW * 1.05, depth: narrow ? 70 : 200, narrow });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  usePainter(() => {
    const Lc = layout.current;
    const p = pos.get();
    const rc = recede.get();
    const fx = Lc.W / 2 + focalOffset(p, Lc);
    const tr = track.current;
    if (tr) tr.style.perspectiveOrigin = `${fx.toFixed(1)}px 46%`;
    geoRef.current.focalX = fx;
    geoRef.current.cardBottom = (Lc.H + Lc.cardH) / 2;
    geoRef.current.cardW = Lc.cardW;
    const hovered = previewRef.current;
    cards.current.forEach((card, k) => {
      if (!card) return;
      const d = k - p;
      const q = cardPose(d, Lc);
      const isFocus = Math.abs(d) < 0.5;
      const lift = hovered === k && !isFocus ? 1 : 0;
      const z = q.z + lift * 36 - (isFocus ? 0 : rc * 260);
      const op = q.opacity * (isFocus ? 1 : 1 - rc * 0.65);
      if (!q.visible || op <= 0.001) {
        if (card.style.visibility !== "hidden") card.style.visibility = "hidden";
        return;
      }
      card.style.visibility = "";
      card.style.transform = `translate3d(${(fx - Lc.cardW / 2 + q.x).toFixed(2)}px, ${((Lc.H - Lc.cardH) / 2).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${q.ry.toFixed(2)}deg)`;
      card.style.opacity = op.toFixed(3);
      card.style.zIndex = String(q.z_index);
      card.style.setProperty("--veil", Math.max(0, q.veil - lift * 0.14).toFixed(3));
      card.style.setProperty("--detail", q.detail.toFixed(3));
      card.style.setProperty("--lead", q.lead.toFixed(3));
      card.style.setProperty("--shadow", q.shadow.toFixed(3));
      card.style.setProperty("--par", (d * -10).toFixed(2));
    });
  });

  /* ---- drag ---- */
  const drag = useRef<{
    id: number;
    x0: number;
    y0: number;
    p0: number;
    on: boolean;
    samples: { t: number; p: number }[];
  } | null>(null);
  const dragged = useRef(false);
  const rubber = (raw: number) => {
    const c = clamp(raw, 0, NEWEST);
    const o = raw - c;
    return c + Math.sign(o) * (1 - 1 / (Math.abs(o) * 0.9 + 1)) * 0.55;
  };
  const velocity = (s: { t: number; p: number }[]) => {
    if (s.length < 2) return 0;
    const last = s[s.length - 1];
    const first = s.find((x) => last.t - x.t <= 90) ?? s[0];
    const dt = (last.t - first.t) / 1000;
    return dt > 0.008 ? (last.p - first.p) / dt : 0;
  };
  const release = () => {
    const g = drag.current;
    drag.current = null;
    if (!g?.on) return;
    stage.current?.removeAttribute("data-dragging");
    const v = clamp(velocity(g.samples), -40, 40);
    const p = pos.get();
    const projected = p + v * 0.24; // where the gesture's momentum would carry it
    const base = Math.round(p);
    const to = clamp(Math.round(projected), base - 4, base + 4);
    go(to, { velocity: v, soft: Math.abs(v) > 3 });
  };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const down = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: pos.get(), on: false, samples: [] };
      dragged.current = false;
    };
    const move = (e: PointerEvent) => {
      const g = drag.current;
      if (!g || g.id !== e.pointerId) return;
      const dx = e.clientX - g.x0;
      const dy = e.clientY - g.y0;
      if (!g.on) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) {
          if (Math.abs(dy) > 10) drag.current = null; // a vertical intent: leave it to the page
          return;
        }
        g.on = true;
        dragged.current = true;
        stop();
        g.p0 = pos.get();
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
        el.setAttribute("data-dragging", "");
        setPreview(null);
      }
      const next = rubber(g.p0 - (e.clientX - g.x0) / layout.current.gap);
      const t = performance.now();
      g.samples.push({ t, p: next });
      if (g.samples.length > 8) g.samples.shift();
      pos.set(next);
    };
    const up = (e: PointerEvent) => {
      if (drag.current?.id === e.pointerId) release();
      // The click that follows this pointerup (if any) is cancelled below; nothing later is.
      setTimeout(() => (dragged.current = false), 0);
    };
    // Touch pointers start captured by whatever they first touched; when the stage takes the capture,
    // that element's `lostpointercapture` bubbles up here — only the stage's own loss ends a drag.
    const lost = (e: PointerEvent) => {
      if (e.target === el) up(e);
    };
    // A drag that ends over a card or a link must not also click it.
    const click = (e: MouseEvent) => {
      if (dragged.current) {
        e.preventDefault();
        e.stopPropagation();
        dragged.current = false;
      }
    };

    /* ---- trackpad / shift-wheel: horizontal only ---- */
    let idle = 0;
    let lastT = 0;
    let lastMag = 0;
    let fading = 0;
    let ignoring = false;
    const settle = () => {
      idle = 0;
      go(Math.round(pos.get()));
    };
    const wheel = (e: WheelEvent) => {
      const ax = Math.abs(e.deltaX);
      const ay = Math.abs(e.deltaY);
      if (ax < 0.5 || ax < ay * 1.15) return; // vertical: the page scrolls
      e.preventDefault();
      e.stopPropagation(); // keep it from the smooth-scroller (and from Back/Forward swipe)
      const now = performance.now();
      const gapT = now - lastT;
      lastT = now;
      // After we settle, the trackpad keeps sending the swipe's decaying momentum — ignore it until a new swipe begins.
      if (ignoring) {
        if (gapT > 160 || ax > lastMag * 1.6 + 2) ignoring = false;
        else {
          lastMag = ax;
          return;
        }
      }
      fading = ax < lastMag && ax < 1.6 ? fading + 1 : 0;
      lastMag = ax;
      if (fading >= 3) {
        clearTimeout(idle);
        fading = 0;
        ignoring = true;
        settle();
        return;
      }
      stop();
      const px = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      pos.set(rubber(pos.get() + px / layout.current.gap));
      clearTimeout(idle);
      idle = window.setTimeout(settle, WHEEL_IDLE);
    };

    // Links and logos are natively draggable; a drag that starts on one must move the gallery, not the image.
    const noNativeDrag = (e: DragEvent) => e.preventDefault();
    el.addEventListener("dragstart", noNativeDrag);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("lostpointercapture", lost);
    el.addEventListener("click", click, true);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("dragstart", noNativeDrag);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("lostpointercapture", lost);
      el.removeEventListener("click", click, true);
      el.removeEventListener("wheel", wheel);
      clearTimeout(idle);
    };
    // The handlers read live values through refs and motion values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return; // keys inside the card's own links behave normally
    if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(NEWEST);
    else if (e.key === "Enter") openChapter(ORDER[sel].id, { origin: cards.current[sel] });
    else return;
    e.preventDefault();
  };

  const c = ORDER[sel];
  return (
    <div
      ref={stage}
      className="rv-stage"
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label="Career chapters. Left and right arrows travel through time; Enter inspects the chapter."
      onKeyDown={onKey}
      data-cursor="Drag"
      style={vars({ "--card-w": `${L.cardW}px`, "--card-h": `${L.cardH}px` })}
    >
      <div ref={track} className="rv-track">
        {ORDER.map((ch, k) => (
          <ChapterCard key={ch.id} c={ch} k={k} onRef={setCard} />
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {`${c.title}, ${c.org}, ${datesOf(c)}. Chapter ${sel + 1} of ${N}.`}
      </p>
    </div>
  );
}
