"use client";

import { useEffect, useRef, useState, ViewTransition, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { profile } from "@/content/profile";
import { brandArt, portrait } from "@/content/media";
import { useEnhancedMotion, useFinePointer, useHydrated, useLowPower, useMediaQuery } from "@/lib/useEnhancedMotion";
import { useMode } from "@/lib/mode";
import { SIGNAL_EVENT } from "@/components/fx/EasterEgg";
import { requestChapter } from "@/components/river/store";
import { NOW, ROLES } from "@/components/hero/roles";
import { Field, type ClearRect } from "@/components/hero/field";
import { NameModel, type ModelStats } from "@/components/hero/name-model";
import { IDENTITIES, identityById, nextIdentity, type IdentityId } from "@/components/hero/identities";
import { lanePoints, layoutIdentity, measureLockup, readingKey, samplePoints, type Box } from "@/components/hero/compose";
import { Signal, type SignalHub } from "@/components/hero/Signal";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const INTRO_KEY = "opening-seen";
const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";
type P = { x: number; y: number };

/** A link that opens its page through the site's portal transitions (template.tsx). */
function Portal({ href, kind, className, children, onPointerMove }: { href: string; kind: "work" | "about"; className: string; children: React.ReactNode; onPointerMove?: (e: RPointerEvent<HTMLAnchorElement>) => void }) {
  return (
    <Link
      href={href}
      className={className}
      transitionTypes={[`portal-${kind}`]}
      onPointerMove={onPointerMove}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        document.documentElement.style.setProperty("--portal-x", `${Math.round(r.left + r.width / 2)}px`);
        document.documentElement.style.setProperty("--portal-y", `${Math.round(r.top + r.height / 2)}px`);
      }}
      data-cursor={kind === "work" ? "Enter" : "Meet"}
    >
      {children}
    </Link>
  );
}

/** An identity's evidence link — a chapter link opens that chapter in place. */
function SayLink({ href, children }: { href: string; children: React.ReactNode }) {
  const chapter = href.startsWith("/story?chapter=") ? href.slice("/story?chapter=".length) : null;
  return (
    <Link
      href={href}
      className="op-say-link"
      onClick={(e) => {
        if (!chapter || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        requestChapter(chapter, (h) => (window.location.href = h));
      }}
    >
      {children}
      <ArrowUpRight size={14} aria-hidden />
    </Link>
  );
}

/**
 * The opening — one composition, two layers.
 *
 * The human layer: her name, monumental, on two lines with her photograph set
 * into it — "Aishwarya", then the portrait, then "Anand" — the real picture,
 * unaltered, presented as a lit editorial plate with print crop marks and a
 * figure caption. One statement, one sentence, one way in.
 *
 * The computational layer: the name is a model (name-model.ts) — thousands of
 * points that train themselves into the letters, answer the pointer (part,
 * wake, vortex, fling, smear), show their loss as they converge, and retrain
 * as each of her roles when clicked. Around it, a lattice (field.ts) keeps
 * clear of the letters and the face; on scroll both fold into the lanes of the
 * career river below — the same lines of light.
 *
 * Server-rendered as readable HTML (the letters are the page's text, and the
 * fallback everywhere: Focus mode, reduced motion, no WebGL); the arrival
 * plays once per session; everything that follows the pointer mounts after
 * hydration in Explore mode.
 */
export function Opening() {
  const enhanced = useEnhancedMotion();
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const mode = useMode();
  const [allowNameMotion, setAllowNameMotion] = useState(false);
  const [software, setSoftware] = useState(false);
  const hydrated = useHydrated();
  const nameEnabled = hydrated && mode === "explore" && (!reduced || allowNameMotion);
  const fine = useFinePointer();
  const wide = useMediaQuery("(min-width: 1180px)");
  const phone = useMediaQuery("(max-width: 719px)");
  const lowPower = useLowPower();
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const modelCanvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<Field | null>(null);
  const model = useRef<NameModel | null>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const plateRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLElement>(null);
  const hubRef = useRef<SignalHub | null>(null);
  const boxesRef = useRef<Box[] | null>(null);
  const identityRef = useRef<IdentityId>("name");
  const originRef = useRef<P | null>(null);
  const quietRef = useRef(false);
  const outRef = useRef(false);
  const onNameRef = useRef(false);
  const lastInputRef = useRef(0);
  const reclearRef = useRef<(() => void) | null>(null);
  const pressRef = useRef<{ x: number; y: number; t: number; hold: number } | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [identity, setIdentity] = useState<IdentityId>("name");
  const [gl, setGl] = useState<"on" | "off" | null>(null);

  // Pointer position, normalised to −1…1 across the opening, through springs.
  const nx = useSpring(0, { stiffness: 70, damping: 18, mass: 0.9 });
  const ny = useSpring(0, { stiffness: 70, damping: 18, mass: 0.9 });
  const paintParallax = () => {
    const el = root.current;
    if (!el) return;
    el.style.setProperty("--px", nx.get().toFixed(4));
    el.style.setProperty("--py", ny.get().toFixed(4));
  };
  useMotionValueEvent(nx, "change", paintParallax);
  useMotionValueEvent(ny, "change", paintParallax);
  const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end start"] });

  /* ---- the arrival: once per session ---- */
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
    }, 1800);
    return () => clearTimeout(t);
  }, []);

  /* ---- the field ---- */
  useEffect(() => {
    if (!enhanced) return;
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let f: Field;
    try {
      f = new Field(cv, { dark: isDark(), spacing: window.innerWidth < 720 ? 22 : 26 });
    } catch {
      return; // no canvas: the composition stands on its own
    }
    field.current = f;
    // The field keeps clear of what's written — line by line, not whole blocks — and of the portrait.
    const clearRects = () => {
      const base = el.getBoundingClientRect();
      const rel = (r: DOMRect, pad: number, grow = 0): ClearRect => ({ x0: r.left - base.left - grow, y0: r.top - base.top - grow, x1: r.right - base.left + grow, y1: r.bottom - base.top + grow, pad });
      const lines = (n: Element | null | undefined, pad: number) => {
        if (!n) return [];
        const range = document.createRange();
        range.selectNodeContents(n);
        return [...range.getClientRects()].filter((r) => r.width > 2 && r.height > 2).map((r) => rel(r, pad, 3));
      };
      const rects: ClearRect[] = [];
      // The letters: wherever the model has written them (a role may run wider than her name), else the HTML name.
      const words = model.current ? boxesRef.current : null;
      if (words) words.forEach((b) => rects.push({ x0: b.x0 - 6, y0: b.y0 - 6, x1: b.x1 + 6, y1: b.y1 + 6, pad: 34 }));
      else nameRef.current?.querySelectorAll(".op-w").forEach((w) => rects.push(rel(w.getBoundingClientRect(), 34, 6)));
      if (plateRef.current) rects.push(rel(plateRef.current.getBoundingClientRect(), 30, 22));
      el.querySelectorAll(".op-statement, .op-say > p[data-on], .op-kicker, .op-caption, .op-cue, .op-index-k, .op-role, .op-role-line, .op-now").forEach((n) => rects.push(...lines(n, 22)));
      el.querySelectorAll(".op-cta, .op-quiet, .op-access, .op-cue-arrow, .op-signal").forEach((n) => rects.push(rel(n.getBoundingClientRect(), 22, 2)));
      return rects;
    };
    const originX = () => (el.querySelector(".op-frame")?.getBoundingClientRect().left ?? 0) - el.getBoundingClientRect().left + parseFloat(getComputedStyle(el.querySelector(".op-frame")!).paddingLeft || "0");
    f.resize(originX());
    f.setClear(clearRects());
    reclearRef.current = () => f.setClear(clearRects());
    // Arriving for the first time this session: the field fades in after the name; returning: it's simply there.
    if (document.documentElement.getAttribute("data-intro") === "seen") f.showNow();
    else window.setTimeout(() => f.arrive(1300), 450);
    let size = `${el.clientWidth}x${el.clientHeight}`;
    const ro = new ResizeObserver(() => {
      const next = `${el.clientWidth}x${el.clientHeight}`;
      if (next === size) return;
      size = next;
      f.resize(originX());
      f.setClear(clearRects());
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => f.setVisible(e.isIntersecting));
    io.observe(el);
    const mo = new MutationObserver(() => f.setDark(isDark()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    // Fonts settling can move the letters by a pixel or two: re-take the clear zones once they have.
    document.fonts?.ready.then(() => f.setClear(clearRects()));
    const signal = () => {
      const n = nameRef.current?.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      if (n) f.ripple(n.left - b.left + n.width * 0.6, n.top - b.top + n.height / 2, 11);
    };
    window.addEventListener(SIGNAL_EVENT, signal);
    return () => {
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener(SIGNAL_EVENT, signal);
      f.destroy();
      field.current = null;
      reclearRef.current = null;
    };
  }, [enhanced]);

  /* ---- the model: the name, as points ---- */
  // Measure the lockup and lay an identity into it (also the portrait the points flow around).
  const place = (id: IdentityId) => {
    const el = root.current;
    const m = model.current;
    if (!el || !m) return null;
    const L = measureLockup(el);
    if (!L) return null;
    const placed = layoutIdentity(identityById(id), L);
    boxesRef.current = placed.boxes;
    m.setObstacle(L.plate);
    return { pts: samplePoints(placed, L, m.count), key: readingKey(L) };
  };
  const paint = (id: IdentityId) => {
    const m = model.current;
    if (!m) return;
    const dark = isDark();
    const it = identityById(id);
    m.setDark(dark);
    m.setPalette(dark ? it.light : it.ink);
  };
  const onStats = (st: ModelStats) => hubRef.current?.stats(st);
  const centre = (): P | null => {
    const b = boxesRef.current;
    if (!b) return null;
    return { x: (Math.min(...b.map((r) => r.x0)) + Math.max(...b.map((r) => r.x1))) / 2, y: (Math.min(...b.map((r) => r.y0)) + Math.max(...b.map((r) => r.y1))) / 2 };
  };
  const scatter = () => {
    lastInputRef.current = performance.now();
    const c = centre();
    if (c) model.current?.burst(c.x, c.y, 13);
  };
  const retrain = (origin: P | null) => {
    lastInputRef.current = performance.now();
    originRef.current = origin;
    setIdentity((cur) => nextIdentity(cur));
  };

  useEffect(() => {
    if (!nameEnabled) return;
    const el = root.current;
    const cv = modelCanvas.current;
    if (!el || !cv) return;
    const w = window.innerWidth;
    // A larger name (a wide screen) gets more points, a little larger, so it reads as densely as at 205 px.
    const grow = w < 1180 ? 1 : Math.max(1, parseFloat(getComputedStyle(nameRef.current ?? el).fontSize) / 205);
    const capacity = (w < 720 ? 5200 : w < 1180 ? 11000 : 16000 * Math.min(2.4, grow ** 1.4)) * (lowPower ? 0.6 : 1);
    let m: NameModel;
    try {
      m = new NameModel(cv, {
        software,
        capacity: software ? Math.min(capacity, 6500) : capacity,
        size: (w < 720 ? 1.8 : 2.1) * Math.min(1.4, grow ** 0.4) * (software ? Math.sqrt(Math.max(1, capacity / 6500)) : 1),
        dark: isDark(),
        onStats: (st) => onStats(st),
      });
    } catch {
      // Canvas contexts are exclusive. Remount on a fresh canvas for the software renderer.
      const r = requestAnimationFrame(() => software ? setGl("off") : setSoftware(true));
      return () => cancelAnimationFrame(r);
    }
    const loseContext = (event: Event) => {
      event.preventDefault();
      setSoftware(true);
    };
    cv.addEventListener("webglcontextlost", loseContext);
    model.current = m;
    let alive = true;
    let timer = 0;
    const seen = document.documentElement.getAttribute("data-intro") === "seen";
    // A slow start (the letters have already shown themselves): take over in place instead of arriving.
    const late = Number(el.querySelector(".op-l1 .op-w")?.getAnimations?.()[0]?.currentTime ?? 0) > 2200;
    const start = () => {
      if (!alive) return;
      const t = place(identityRef.current);
      if (!t) return;
      paint(identityRef.current);
      if (!reduced && scrollYProgress.get() > 0.3) {
        outRef.current = true;
        m.compose(lanePoints(el.clientWidth, el.clientHeight, m.count), { from: "targets" });
      } else if (reduced || seen || late) m.compose(t.pts, { from: "targets" });
      else {
        m.compose(t.pts, { from: "nebula", sweep: 760 });
        hubRef.current?.begin(null); // the first training run, shown as it happens
      }
      reclearRef.current?.();
      requestAnimationFrame(() => alive && setGl("on"));
    };
    // The letters are sampled from the page's own font: wait for it (briefly — system fonts are already there).
    Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => (timer = window.setTimeout(r, 700)))]).then(start);

    // Only a real size change re-lays the name.
    let size = `${el.clientWidth}x${el.clientHeight}`;
    const ro = new ResizeObserver(() => {
      const next = `${el.clientWidth}x${el.clientHeight}`;
      if (next === size) return;
      size = next;
      m.resize();
      if (outRef.current) m.compose(lanePoints(el.clientWidth, el.clientHeight, m.count), { sweep: 0 });
      else {
        const t = place(identityRef.current);
        if (t) m.compose(t.pts, { sweep: 0, key: t.key });
      }
      reclearRef.current?.();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => m.setVisible(e.isIntersecting));
    io.observe(el);
    const mo = new MutationObserver(() => paint(identityRef.current));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener(SIGNAL_EVENT, scatter);
    return () => {
      alive = false;
      clearTimeout(timer);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      cv.removeEventListener("webglcontextlost", loseContext);
      window.removeEventListener(SIGNAL_EVENT, scatter);
      m.destroy();
      model.current = null;
      boxesRef.current = null;
      outRef.current = false;
      setGl(null);
    };
    // Mount-time: identity, layout and paint are read through refs, not as dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nameEnabled, software, reduced]);

  /* A new identity: the points retrain toward it — outward from where it was clicked — and change their light. */
  useEffect(() => {
    if (identityRef.current === identity) return;
    identityRef.current = identity;
    const quiet = quietRef.current;
    quietRef.current = false;
    const m = model.current;
    if (!m) return;
    paint(identity);
    if (outRef.current) return;
    const t = place(identity);
    if (!t) return;
    const o = originRef.current;
    originRef.current = null;
    m.compose(t.pts, { sweep: 640, origin: o ?? undefined, key: t.key });
    if (o) m.kick(o.x, o.y, 170, 4.5);
    reclearRef.current?.();
    if (!quiet) hubRef.current?.begin(identityById(identity).label);
  }, [identity]);

  /* After a while without input, the name returns. */
  useEffect(() => {
    if (identity === "name") return;
    const t = window.setInterval(() => {
      if (performance.now() - lastInputRef.current < 16000) return;
      quietRef.current = true;
      setIdentity("name");
    }, 1000);
    return () => clearInterval(t);
  }, [identity]);

  /* ---- leaving: the composition lifts away and the field folds into the river ---- */
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const el = root.current;
    if (!el || !enhanced) return;
    el.style.setProperty("--sp", Math.min(1, Math.max(0, p)).toFixed(4));
    field.current?.setFold(Math.min(1, Math.max(0, (p - 0.06) / 0.62)));
    // The name streams down into the lanes the lattice folds into — and gathers back on the way up.
    const m = model.current;
    if (!m) return;
    m.setFade(Math.min(1, Math.max(0, (p - 0.1) * 1.2)));
    if (p > 0.3 && !outRef.current) {
      outRef.current = true;
      m.compose(lanePoints(el.clientWidth, el.clientHeight, m.count), { sweep: 380 });
    } else if (p < 0.18 && outRef.current) {
      outRef.current = false;
      const t = place(identityRef.current);
      if (t) m.compose(t.pts, { sweep: 420, key: t.key });
      reclearRef.current?.();
    }
  });

  /* ---- the visitor ---- */
  const local = (e: { clientX: number; clientY: number }): P => {
    const r = root.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  // On the letters — wherever the model has written them, or the HTML name.
  const inName = (p: P) => {
    const pad = 20;
    const hit = (b: Box) => p.x > b.x0 - pad && p.x < b.x1 + pad && p.y > b.y0 - pad && p.y < b.y1 + pad;
    if (boxesRef.current?.some(hit)) return true;
    const r = root.current!.getBoundingClientRect();
    return [...(nameRef.current?.querySelectorAll(".op-w") ?? [])].some((w) => {
      const q = w.getBoundingClientRect();
      return hit({ x0: q.left - r.left, y0: q.top - r.top, x1: q.right - r.left, y1: q.bottom - r.top });
    });
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const el = root.current;
    if (!el) return;
    lastInputRef.current = performance.now();
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    field.current?.pointer(x, y, true);
    const m = model.current;
    if (m) {
      m.pointer(x, y, true);
      const on = !outRef.current && inName({ x, y });
      if (on !== onNameRef.current) el.toggleAttribute("data-on-name", (onNameRef.current = on));
    }
    if (!enhanced || !fine || e.pointerType !== "mouse") return;
    nx.set((x / r.width) * 2 - 1);
    ny.set((y / r.height) * 2 - 1);
    // The plate's edge catches the light from the pointer's side.
    const pr = plateRef.current?.getBoundingClientRect();
    if (pr) {
      const cx = pr.left + pr.width / 2;
      const cy = pr.top + pr.height / 2;
      const ang = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
      const near = Math.max(0, 1 - Math.hypot(e.clientX - cx, e.clientY - cy) / Math.max(pr.width, pr.height) / 1.6);
      plateRef.current!.style.setProperty("--ang", `${ang.toFixed(1)}deg`);
      plateRef.current!.style.setProperty("--edge", near.toFixed(3));
    }
  };
  const onLeave = () => {
    field.current?.pointer(-1e5, -1e5, false);
    model.current?.pointer(-1e5, -1e5, false);
    onNameRef.current = false;
    root.current?.removeAttribute("data-on-name");
    nx.set(0);
    ny.set(0);
    plateRef.current?.style.setProperty("--edge", "0");
  };
  // Press: the field brightens; on the name or open space the model is grabbed — held, it becomes a vortex.
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    lastInputRef.current = performance.now();
    const t = e.target as HTMLElement;
    if (t.closest("a, button, input, label")) return;
    const m = model.current;
    // The copy stays selectable (and so does the name, until it is points); a press anywhere else moves points.
    const copy = !!t.closest(m ? "p, figcaption, li" : ".op-w, p, figcaption, li");
    if (e.pointerType === "mouse" && !copy) e.preventDefault();
    field.current?.press(true);
    if (!m || copy) return;
    const el = root.current!;
    el.setAttribute("data-pressing", "");
    try {
      el.setPointerCapture(e.pointerId);
    } catch {}
    m.hurry();
    const p = local(e);
    m.pointer(p.x, p.y, true);
    m.press(true);
    pressRef.current = { ...p, t: performance.now(), hold: window.setTimeout(() => m.holdAttract(true), 170) };
  };
  // Release: a held vortex flings outward and the name trains itself back; a quick tap on the letters retrains it as the next role.
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    field.current?.press(false);
    const pr = pressRef.current;
    if (!pr) return;
    clearTimeout(pr.hold);
    pressRef.current = null;
    root.current?.removeAttribute("data-pressing");
    const m = model.current;
    const p = local(e);
    const tap = e.type === "pointerup" && performance.now() - pr.t < 280 && Math.hypot(p.x - pr.x, p.y - pr.y) < 10;
    m?.press(false, { fling: !tap });
    if (tap && m && !reduced && !outRef.current && inName(p)) retrain(p);
    if (e.pointerType !== "mouse") m?.pointer(-1e5, -1e5, false);
  };

  /* The way in: magnetic, and its edge light follows the pointer. */
  const ctaMove = (e: RPointerEvent<HTMLAnchorElement>) => {
    const t = e.currentTarget;
    const r = t.getBoundingClientRect();
    t.style.setProperty("--cx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    t.style.setProperty("--cy", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    if (!enhanced || !fine) return;
    const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
    const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
    t.style.setProperty("--mx", `${(dx * 5).toFixed(2)}px`);
    t.style.setProperty("--my", `${(dy * 3).toFixed(2)}px`);
  };

  const shown = ROLES.find((r) => r.id === role);
  const current = identityById(identity);

  return (
    <div
      ref={root}
      className="op"
      data-enhanced={enhanced || undefined}
      data-gl={gl ?? undefined}
      data-identity={identity}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onLostPointerCapture={onUp}
    >
      <div className="op-atmos" aria-hidden>
        <span className="op-key" />
        <span className="op-floor" />
        <span className="op-grain" />
      </div>
      <div className="op-cols container-wide" aria-hidden>
        {Array.from({ length: 13 }, (_, i) => (
          <span key={i} style={vars({ "--i": i })} />
        ))}
      </div>
      {enhanced && <canvas ref={canvas} className="op-field" aria-hidden />}
      {nameEnabled && <canvas key={software ? "canvas2d" : "webgl"} ref={modelCanvas} className="op-model" aria-hidden />}

      <div className="op-frame container-wide">
        <div className="op-main">
          {reduced && mode === "explore" && (
            <div className="op-signal op-motion-choice">
              <button type="button" className="op-sig-btn" aria-pressed={allowNameMotion} onClick={() => setAllowNameMotion(!allowNameMotion)}>
                {allowNameMotion ? "Pause name animation" : "Animate name"}
              </button>
            </div>
          )}
          {enhanced && !reduced && (
            <Signal
              hubRef={hubRef}
              compact={phone}
              touch={!fine}
              next={identityById(nextIdentity(identity)).label}
              onRetrain={() => retrain(centre())}
              onScatter={scatter}
            />
          )}
          <p className="op-kicker op-in" style={vars({ "--d": "40ms" })}>
            {profile.roles.join(" · ")}
          </p>
          <div className="op-lockup">
            <h1 ref={nameRef} className="op-name">
              <span className="op-l op-l1">
                <span className="op-w" style={vars({ "--d": "80ms" })}>
                  Aishwarya
                </span>
              </span>
              <span className="op-l op-l2">
                <span className="op-w" style={vars({ "--d": "170ms" })}>
                  Anand
                  <span className="op-dot" aria-hidden />
                </span>
              </span>
            </h1>
            <figure ref={plateRef} className="op-plate">
              <span className="op-plate-light" aria-hidden />
              <ViewTransition name="hero-portrait" share="morph" default="none">
                <span className="op-plate-frame">
                  <Image src={portrait.src} alt={portrait.alt} fill preload quality={90} placeholder="blur" sizes="(min-width: 2200px) 480px, (min-width: 1180px) 22vw, (min-width: 720px) 300px, 64vw" className="op-photo" />
                  <span className="op-plate-sheen" aria-hidden />
                </span>
              </ViewTransition>
              <span className="op-plate-edge" aria-hidden />
              <svg className="op-marks" aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M0,10 V0 H10 M90,0 H100 V10 M100,90 V100 H90 M10,100 H0 V90" pathLength={100} vectorEffect="non-scaling-stroke" />
              </svg>
              <figcaption className="op-caption">
                <span>Fig. 01</span> {profile.name}, {profile.location}
              </figcaption>
            </figure>
          </div>

          <div ref={copyRef} className="op-copy">
            <p className="op-statement op-in" style={vars({ "--d": "560ms" })}>
              Engineering <em>intelligence.</em>
              <br />
              Designing <em>trust.</em>
            </p>
            {/* One slot, every sentence stacked in it (so nothing below ever moves): her line, or the role the name has become. */}
            <div className="op-say op-in" style={vars({ "--d": "660ms" })}>
              <p className="op-support" data-on={identity === "name" || undefined} aria-hidden={identity !== "name" || undefined}>
                I build and evaluate AI systems with precision, curiosity and a human-centred eye — around one question: do they actually work?
              </p>
              {IDENTITIES.filter((it) => it.line).map((it) => (
                <p key={it.id} className="op-say-id" data-on={identity === it.id || undefined} aria-hidden={identity !== it.id || undefined}>
                  {it.line} {it.link && <SayLink href={it.link.href}>{it.link.label}</SayLink>}
                </p>
              ))}
            </div>
            <p className="sr-only" aria-live="polite">
              {identity !== "name" ? `The name now reads: ${current.label}.` : ""}
            </p>
            <div className="op-actions op-in" style={vars({ "--d": "760ms" })}>
              {/* The way in stays on the page: the introduction carries on below. */}
              <a href="#work" className="op-cta" onPointerMove={ctaMove} data-cursor="Explore">
                <span className="op-cta-edge" aria-hidden />
                <span className="op-cta-label">Explore the work</span>
                <span className="op-cta-arrow" aria-hidden>
                  <ArrowDown size={17} />
                </span>
              </a>
              <a className="op-quiet" href={profile.links.resume} download>Download résumé</a>
              <Portal href="/about" kind="about" className="op-quiet">
                About me
              </Portal>
              <div className="op-access">
                <p>{profile.availability}.</p>
                <nav aria-label="Professional links">
                  <a href={profile.links.linkedin}>LinkedIn</a>
                  <a href={profile.links.github}>GitHub</a>
                  <a href={`mailto:${profile.links.email}`}>Email me</a>
                </nav>
              </div>
            </div>
          </div>
        </div>

        <aside ref={indexRef} className="op-index op-in" style={vars({ "--d": "700ms" })} aria-label="Roles, and now">
          <p className="op-index-k op-index-k-roles">Roles</p>
          <ol className="op-roles" onPointerLeave={() => setRole(null)}>
            {ROLES.map((r, i) => (
              <li key={r.id}>
                <Link
                  href={r.href}
                  className="op-role"
                  data-on={role === r.id || undefined}
                  data-current={identity === r.id || undefined}
                  onPointerEnter={() => setRole(r.id)}
                  onFocus={() => setRole(r.id)}
                  onBlur={() => setRole(null)}
                  aria-describedby={`op-role-${r.id}`}
                >
                  <span className="op-role-n tabular-nums">0{i + 1}</span>
                  <span className="op-role-t">{r.label}</span>
                  <ArrowUpRight size={14} aria-hidden className="op-role-arrow" />
                  {/* Where its evidence is — shown in the desktop strip (hero.css); the line is read out via aria-describedby. */}
                  <span className="op-role-go" aria-hidden>
                    {r.cta} →
                  </span>
                </Link>
                <span id={`op-role-${r.id}`} className="sr-only">
                  {r.line}
                </span>
              </li>
            ))}
          </ol>
          <p className="op-role-line" aria-hidden>
            {shown ? (
              <>
                {shown.line} <span className="op-role-cta">{shown.cta} →</span>
              </>
            ) : wide ? (
              <span className="op-role-hint">Each role links to its evidence.</span>
            ) : null}
          </p>
          {/* On a desktop this sits beside the portrait, on the baseline of "Anand" (hero.css). */}
          <div className="op-now-wrap">
            <p className="op-index-k op-index-k-now">Now</p>
            <Link href="/story#now" className="op-now">
              <Image className="op-now-logo" src={brandArt.apple.src} alt="" width={20} height={20} />
              <span>
                {NOW.title}, {NOW.org}
                <small>
                  {NOW.engagement} · {NOW.location}
                </small>
              </span>
            </Link>
          </div>
        </aside>
      </div>

      <a href="#overview" className="op-cue op-in" style={vars({ "--d": "1000ms" })} data-cursor="Scroll">
        <span className="op-cue-line" aria-hidden />
        <span className="op-cue-label">
          Everything at a glance <span>· now, roots, the work</span>
        </span>
        <span className="op-cue-arrow" aria-hidden>
          ↓
        </span>
      </a>
    </div>
  );
}
