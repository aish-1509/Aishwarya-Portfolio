"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useLenis } from "lenis/react";
import { ArrowLeft } from "lucide-react";
import { useAtlas } from "@/components/roots/atlas/state";
import { ProvTag } from "@/components/roots/home/Prov";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";
import { rootsPhotos } from "@/content/media";

/**
 * Thatha tying my anklet — the quietest moment on the page, and the most important. Her own photograph, never
 * altered: only framed, moved and brought closer. At rest it hangs in a warm, dim space. "See the moment" lifts it
 * out of the page: everything else recedes into the dark, the photograph comes to the middle, then the view moves
 * slowly in to his hands at the clasp — the rest of the photograph dissolving away, and a close crop cut from the
 * original at its full resolution taking over, so the anklet's links can be seen — her three lines come one after
 * another, and it is still. No music, no voice, no effects; the photograph is the whole of it. Beside it, small and
 * secondary, an anklet drawn (and labelled a drawing) to turn and look at its clasp.
 *
 * Everything that moves is a transform or an opacity: one layer, in the photograph's own pixels, carried by a
 * transform; the crop is a window in the same layer, so it can never drift from the photograph under it.
 */

const PHOTO = "blr-anklet" as const;
const DETAIL = "blr-anklet-detail" as const;
/** Her words, exactly. */
export const ANKLET_LINES = ["Some of the most beautiful expressions of love are the quietest.", "Thatha tying my anklet.", "A small gesture. A memory I will always treasure."] as const;

/* The photograph's own units (its pixels). The close crop covers exactly CROP of it — cut from the original at
   1.54× this resolution (checked: it registers with the photograph to within a pixel). */
const W = rootsPhotos[PHOTO].src.width;
const H = rootsPhotos[PHOTO].src.height;
const CROP = { x: 229.7, y: 1060.2, w: 968.7, h: 639.7 };
const DETAIL_SCALE = rootsPhotos[DETAIL].src.width / CROP.w;
/** The clasp, between his thumb and finger; and the middle of his hands, for framing. */
const CLASP = { x: 716, y: 1450 };
const HANDS_Y = 1392;
const FULL = { x: 0, y: 0, w: W, h: H };
/** The same sizes and quality in the page and in the film, so the film reuses the photograph already loaded. */
const SIZES = "(min-width: 1024px) 46vw, 92vw";
const RADIUS = 14;

type Rect = { x: number; y: number; w: number; h: number };
type Phase = "enter" | "whole" | "moment" | "close" | "exit";
type Open = { start: Rect | null; vw: number; vh: number };

const r2 = (v: number) => Math.round(v * 100) / 100;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Where a source rectangle of the photograph sits on screen: as large as fits the box, centred in it. */
function fit(src: Rect, box: Rect): Rect {
  const s = Math.min(box.w / src.w, box.h / src.h);
  return { x: box.x + (box.w - src.w * s) / 2, y: box.y + (box.h - src.h * s) / 2, w: src.w * s, h: src.h * s };
}
/**
 * The transform that shows `src` (in the photograph's pixels) at `dst` on screen, for the layer that carries it —
 * a layer the size the whole photograph has on screen (k0 of its pixels per CSS pixel), so it is never larger
 * than the screen needs (an iPhone holds no 1199 × 2400-point layers gladly).
 */
const tf = (src: Rect, dst: Rect, k0: number) => {
  const s = dst.w / (src.w * k0);
  return `translate3d(${r2(dst.x - src.x * k0 * s)}px, ${r2(dst.y - src.y * k0 * s)}px, 0) scale(${s.toFixed(5)})`;
};

/**
 * The film's composition for a screen: the box the photograph may fill (the lines beneath it), the whole
 * photograph in it, the window onto his hands (its shape follows the screen's — wide on a desktop, upright on a
 * phone — always inside the close crop), and how far the last slow move may go before the crop runs out of detail.
 */
function compose(vw: number, vh: number) {
  const narrow = vw < 760;
  const top = narrow ? 62 : Math.round(clamp(vh * 0.075, 52, 110));
  const bottom = narrow ? 206 : Math.round(clamp(vh * 0.22, 176, 300));
  const side = narrow ? 12 : Math.round(vw * 0.05);
  const box = { x: side, y: top, w: vw - side * 2, h: Math.max(180, vh - top - bottom) };
  const whole = fit(FULL, box);
  const want = clamp(box.w / box.h, 0.78, 1.6);
  let win: Rect;
  if (want >= CROP.w / CROP.h) {
    const h = CROP.w / want;
    win = { x: CROP.x, y: clamp(HANDS_Y - h / 2, CROP.y, CROP.y + CROP.h - h), w: CROP.w, h };
  } else {
    const w = CROP.h * want;
    win = { x: clamp(CLASP.x - w / 2, CROP.x, CROP.x + CROP.w - w), y: CROP.y, w, h: CROP.h };
  }
  const moment = fit(win, box);
  const perPixel = moment.w / (win.w * DETAIL_SCALE);
  const k = clamp(1.4 / perPixel, 1.12, 1.6);
  return { box, whole, win, moment, k, narrow };
}

export function AnkletMemory() {
  const a = useAtlas();
  const [film, setFilm] = useState<Open | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLButtonElement>(null);
  const ph = rootsPhotos[PHOTO];
  const seen = !!a.opened["anklet-memory"];

  const play = useCallback(() => {
    const r = frame.current?.getBoundingClientRect();
    setFilm({ start: r && r.width > 0 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null, vw: window.innerWidth, vh: window.innerHeight });
    a.explore("anklet-memory");
    a.open("anklet-memory", true);
  }, [a]);
  const done = useCallback(() => {
    setFilm(null);
    requestAnimationFrame(() => anchor.current?.focus({ preventScroll: true }));
  }, []);

  return (
    <section id="anklet-memory" className="am" aria-labelledby="am-title" data-seen={seen || undefined}>
      {/* The room is lit by the photograph itself: its own tiny preview, spread across the whole width and dimmed. */}
      <div className="am-glow" aria-hidden style={{ backgroundImage: `url(${ph.src.blurDataURL})` }} />
      <div className="am-grid container-wide">
        <figure className="am-photo">
          {/* The photograph itself is a second way in for the pointer; the button beside it is the real one. */}
          <div ref={frame} className="am-frame" data-hidden={film ? "" : undefined} onClick={play}>
            <Image src={ph.src} alt={ph.alt} fill placeholder="blur" quality={85} sizes={SIZES} style={{ objectFit: "cover" }} />
          </div>
          <figcaption className="am-cap">
            <ProvTag kind="photo" />
            <span>{ph.place}</span>
          </figcaption>
        </figure>

        <div className="am-side">
          {/* Her words stay beside the photograph while it passes, from his shoulders down to his hands. */}
          <div className="am-words-run">
            <div className="am-words">
              <p className="am-kicker">A photograph</p>
              <h3 id="am-title" className="am-title">
                Thatha tying my anklet
              </h3>
              <p className="am-lead">{ANKLET_LINES[0]}</p>
              <button ref={anchor} type="button" className="am-anchor" onClick={play} aria-haspopup="dialog">
                <AnkletMark className="am-anchor-art" />
                <span className="am-anchor-text">
                  <span className="am-anchor-label">{seen ? "See the moment again" : "See the moment"}</span>
                  <span className="am-anchor-hint">The photograph, close</span>
                </span>
              </button>
              <p className="am-coda" aria-hidden={!seen}>
                {ANKLET_LINES[2]}
              </p>
            </div>
          </div>
          {/* The drawn anklet arrives level with his hands. */}
          <AnkletDrawn />
        </div>
      </div>
      {film && <Film from={frame} open={film} onDone={done} />}
    </section>
  );
}

/* --------------------------------------------------------------- the film */

function Film({ from, open, onDone }: { from: RefObject<HTMLDivElement | null>; open: Open; onDone: () => void }) {
  const enhanced = useEnhancedMotion();
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const [vp, setVp] = useState({ w: open.vw, h: open.vh });
  const [start, setStart] = useState<Rect | null>(open.start);
  const [phase, setPhase] = useState<Phase>("enter");
  const [lines, setLines] = useState(0);
  const timers = useRef<number[]>([]);
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  // Hold the page still while the film is up; give everything back after.
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    html.setAttribute("data-viewer", "");
    lenis?.stop();
    const onResize = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      html.style.overflow = prev;
      html.removeAttribute("data-viewer");
      lenis?.start();
    };
  }, [lenis]);

  // The sequence: to the middle; slowly in to his hands; the lines one by one while the view drifts a little
  // closer to the clasp; then stillness. Without motion: the whole photograph, then a calm crossfade to the crop.
  useEffect(() => {
    root.current?.focus({ preventScroll: true });
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setPhase("whole")));
    if (enhanced) {
      later(2900, () => setPhase("moment"));
      later(6100, () => {
        setPhase("close");
        setLines(1);
      });
      later(8900, () => setLines(2));
      later(11700, () => setLines(3));
    } else {
      later(2200, () => setPhase("moment"));
      later(3400, () => setLines(1));
      later(5200, () => setLines(2));
      later(7000, () => setLines(3));
    }
    return () => {
      cancelAnimationFrame(raf);
      clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const leave = useCallback(() => {
    clear();
    const r = from.current?.getBoundingClientRect();
    if (r && r.width > 0) setStart({ x: r.left, y: r.top, w: r.width, h: r.height });
    setPhase("exit");
    later(enhanced ? 1150 : 600, onDone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enhanced, onDone, from]);
  const whole = () => {
    clear();
    setLines(3);
    setPhase("whole");
  };
  const close = () => {
    clear();
    setLines(3);
    setPhase("close");
  };

  const L = useMemo(() => compose(vp.w, vp.h), [vp.w, vp.h]);
  const k0 = L.whole.w / W;
  const shotAt = (p: Phase) => (p === "enter" || p === "exit" ? tf(FULL, start ?? L.whole, k0) : p === "whole" ? tf(FULL, L.whole, k0) : tf(L.win, L.moment, k0));

  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (phase !== "exit") leave();
    } else if (e.key === "Tab") {
      const f = [...(root.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [])];
      if (!f.length) return;
      const i = f.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : i === f.length - 1 ? 0 : i + 1;
      e.preventDefault();
      f[next]?.focus();
    }
  };

  const ph = rootsPhotos[PHOTO];
  const det = rootsPhotos[DETAIL];
  const near = phase === "moment" || phase === "close";
  const shot = { L, k0, baseR: RADIUS, winR: RADIUS / (L.moment.w / (L.win.w * k0)) };
  return createPortal(
    <div
      ref={root}
      className="am-film"
      role="dialog"
      aria-modal="true"
      aria-labelledby="am-film-title"
      tabIndex={-1}
      data-phase={phase}
      data-motion={enhanced ? "" : undefined}
      data-narrow={L.narrow ? "" : undefined}
      onKeyDown={onKey}
    >
      <div className="am-film-dark" onClick={() => phase !== "exit" && leave()} aria-hidden />
      {enhanced ? (
        <Shot className="am-shot" transform={shotAt(phase)} base win {...shot} />
      ) : (
        <>
          <Shot className="am-shot am-shot-a" transform={tf(FULL, L.whole, k0)} base {...shot} />
          <Shot className="am-shot am-shot-b" transform={tf(L.win, L.moment, k0)} win {...shot} />
        </>
      )}
      <h2 id="am-film-title" className="sr-only">
        Thatha tying my anklet — the photograph, close
      </h2>
      <p className="sr-only" aria-live="polite">
        {near ? det.alt : ph.alt}
      </p>
      <div className="am-film-lines" style={{ "--lines-top": `${Math.round(L.box.y + L.box.h)}px` } as CSSProperties}>
        {ANKLET_LINES.map((l, i) => (
          <p key={i} className={`am-film-line am-film-line-${i + 1}`} data-on={lines > i ? "" : undefined}>
            {l}
          </p>
        ))}
      </div>
      <div className="am-film-ctl">
        {phase === "whole" || phase === "enter" ? (
          <button type="button" className="am-film-btn" onClick={close}>
            His hands, close
          </button>
        ) : (
          <button type="button" className="am-film-btn" onClick={whole} disabled={phase === "exit"}>
            The whole photograph
          </button>
        )}
        <button type="button" className="am-film-btn am-film-back" onClick={() => phase !== "exit" && leave()}>
          <ArrowLeft aria-hidden /> Back to the house
        </button>
      </div>
    </div>,
    document.body,
  );
}

/** The photograph in its own pixels, placed by one transform: the whole of it, and/or the window onto his hands. */
function Shot({
  className,
  transform,
  base,
  win,
  L,
  k0,
  baseR,
  winR,
}: {
  className: string;
  transform: string;
  base?: boolean;
  win?: boolean;
  L: ReturnType<typeof compose>;
  k0: number;
  baseR: number;
  winR: number;
}) {
  const ph = rootsPhotos[PHOTO];
  const det = rootsPhotos[DETAIL];
  const w = L.win;
  const k = (v: number) => r2(v * k0);
  return (
    <div className={className} style={{ width: k(W), height: k(H), transform }} aria-hidden>
      {base && <Image src={ph.src} alt="" width={W} height={H} sizes={SIZES} quality={80} className="am-shot-img" style={{ borderRadius: r2(baseR) }} />}
      {win && (
        <div className="am-win" style={{ left: k(w.x), top: k(w.y), width: k(w.w), height: k(w.h), borderRadius: r2(winR) }}>
          <div className="am-win-in" style={{ transformOrigin: `${k(CLASP.x - w.x)}px ${k(CLASP.y - w.y)}px`, "--k": L.k.toFixed(3) } as CSSProperties}>
            <Image src={ph.src} alt="" width={W} height={H} sizes={SIZES} quality={80} className="am-win-base" style={{ left: k(-w.x), top: k(-w.y), width: k(W), height: k(H) }} />
            <Image
              src={det.src}
              alt=""
              width={det.src.width}
              height={det.src.height}
              sizes="100vw"
              quality={86}
              className="am-win-detail"
              onLoad={(e) => (e.currentTarget.dataset.loaded = "")}
              style={{ left: k(CROP.x - w.x), top: k(CROP.y - w.y), width: k(CROP.w), height: k(CROP.h) }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------- the anklet, drawn */

/** A small drawn anklet for the button: a fine chain of beads in perspective, its clasp and bells at the front. */
function AnkletMark({ className }: { className?: string }) {
  const beads = useMemo(() => {
    const n = 30;
    return Array.from({ length: n }, (_, i) => {
      const t = 0.22 + (i / (n - 1)) * (Math.PI * 2 - 0.44);
      const z = Math.cos(t);
      return { x: r2(48 + Math.sin(t) * 37), y: r2(34 + z * 14), r: r2(1.5 + z * 0.42), z, k: i };
    }).sort((p, q) => p.z - q.z);
  }, []);
  const wire = useMemo(() => {
    const pts = Array.from({ length: 41 }, (_, i) => {
      const t = 0.22 + (i / 40) * (Math.PI * 2 - 0.44);
      return `${r2(48 + Math.sin(t) * 37)} ${r2(34 + Math.cos(t) * 14)}`;
    });
    return `M${pts.join(" L")}`;
  }, []);
  return (
    <svg className={className} viewBox="0 0 96 66" aria-hidden>
      <defs>
        <radialGradient id="am-mark-bead" cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor="#fff6d2" />
          <stop offset="0.35" stopColor="#f0c564" />
          <stop offset="0.75" stopColor="#a8701c" />
          <stop offset="1" stopColor="#5c3a0c" />
        </radialGradient>
      </defs>
      <path d={wire} fill="none" stroke="#9a6a24" strokeWidth="0.6" opacity="0.7" />
      {beads.map((b) => (
        <circle key={b.k} cx={b.x} cy={b.y} r={b.r} fill="url(#am-mark-bead)" opacity={b.z < 0 ? 0.55 : 1} />
      ))}
      {/* the S-hook through its ring, at the front */}
      <circle cx="43.2" cy="47.6" r="2.3" fill="none" stroke="#c9963a" strokeWidth="1" />
      <path d="M44.6 46.4 C47.6 43.8 51.4 45 50.6 47.8 C49.9 50.3 46.6 49.6 47.6 52.2 C48.4 54.4 51.8 54 53.4 51.6" fill="none" stroke="#f2cd72" strokeWidth="1.15" strokeLinecap="round" />
      {/* small bells hanging below */}
      {[
        [44.6, 56.6],
        [48.6, 58.4],
        [52.6, 56.8],
      ].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x} ${r2(y - 4.2)} V${r2(y - 1.6)}`} stroke="#b8862f" strokeWidth="0.5" />
          <circle cx={x} cy={y} r="1.75" fill="url(#am-mark-bead)" />
          <path d={`M${r2(x - 0.9)} ${r2(y + 0.6)} H${r2(x + 0.9)}`} stroke="#5c3a0c" strokeWidth="0.35" />
        </g>
      ))}
    </svg>
  );
}

const PITCH = { min: 0.2, max: 1.12 };

/**
 * The anklet explorer (secondary, and labelled a drawing): a fine chain of gold beads in true perspective, with an
 * S-hook clasp and small bells. Drag it, use the arrow keys or the buttons to turn it; "Look at the clasp" turns
 * the clasp to the front and brings it close. Lit from above and to the left; the beads at the back sit in shadow.
 */
function AnkletDrawn() {
  const enhanced = useEnhancedMotion();
  const [yaw, setYaw] = useState(-0.42);
  const [pitch, setPitch] = useState(0.46);
  const [near, setNear] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const spin = useRef(0);

  const R = 104;
  const CX = 180;
  const CY = 100;
  /** A point on the loop (its own angle t; 0 is the clasp, at the front) as seen: turned by yaw, tilted by pitch. */
  const project = useCallback(
    (t: number) => {
      const px = Math.sin(t) * R;
      const pz = Math.cos(t) * R;
      const x1 = px * Math.cos(yaw) + pz * Math.sin(yaw);
      const z1 = -px * Math.sin(yaw) + pz * Math.cos(yaw);
      const persp = 1 + (z1 * Math.cos(pitch)) / 760;
      return { x: r2(CX + x1 * persp), y: r2(CY + z1 * Math.sin(pitch) * persp), s: r2(persp), z: z1 };
    },
    [yaw, pitch],
  );
  const N = 76;
  const beads = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        // A chain of beads, large and small by turns as in a fine bead chain, with a gap at the front for the clasp.
        const p = project(0.13 + (i / (N - 1)) * (Math.PI * 2 - 0.26));
        const big = i % 2 === 0;
        return { x: p.x, y: p.y, r: r2((big ? 3.3 : 2.1) * p.s), z: p.z, k: i };
      }),
    [project],
  );
  const wire = useMemo(() => {
    const pts = Array.from({ length: 97 }, (_, i) => project(0.13 + (i / 96) * (Math.PI * 2 - 0.26)));
    return pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
  }, [project]);
  const clasp = useMemo(() => project(0), [project]);
  const shadow = { rx: r2(R * 1.02), ry: r2(Math.max(6, R * Math.sin(pitch) * 0.42)) };
  const back = beads.filter((b) => b.z < 0).sort((p, q) => p.z - q.z);
  const front = beads.filter((b) => b.z >= 0).sort((p, q) => p.z - q.z);

  const turnTo = (target: number, then?: () => void) => {
    cancelAnimationFrame(spin.current);
    if (!enhanced) {
      setYaw(target);
      then?.();
      return;
    }
    const from = yaw;
    const d = ((((target - from) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 700);
      const e = 1 - Math.pow(1 - k, 3);
      setYaw(from + d * e);
      if (k < 1) spin.current = requestAnimationFrame(step);
      else then?.();
    };
    spin.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(spin.current), []);

  const onDown = (e: RPointerEvent<SVGSVGElement>) => {
    if (near || e.button !== 0) return;
    cancelAnimationFrame(spin.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onMove = (e: RPointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d) return;
    const r = e.currentTarget.getBoundingClientRect();
    const k = 360 / Math.max(1, r.width);
    setYaw((v) => v + (e.clientX - d.x) * k * 0.011);
    setPitch((v) => clamp(v + (e.clientY - d.y) * k * 0.006, PITCH.min, PITCH.max));
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = () => {
    drag.current = null;
  };
  const onKey = (e: RKeyboardEvent<SVGSVGElement>) => {
    if (near) return;
    if (e.key === "ArrowLeft") setYaw((v) => v - 0.26);
    else if (e.key === "ArrowRight") setYaw((v) => v + 0.26);
    else if (e.key === "ArrowUp") setPitch((v) => clamp(v - 0.1, PITCH.min, PITCH.max));
    else if (e.key === "ArrowDown") setPitch((v) => clamp(v + 0.1, PITCH.min, PITCH.max));
    else return;
    e.preventDefault();
  };
  const lookClose = () => {
    if (near) return setNear(false);
    setPitch(0.5);
    turnTo(0, () => setNear(true));
  };

  const bead = (b: { x: number; y: number; r: number; z: number; k: number }) => (
    <g key={b.k}>
      <circle cx={b.x} cy={b.y} r={b.r} fill={b.z < 0 ? "url(#am-bead-back)" : "url(#am-bead)"} />
      {b.z >= 0 && b.r > 2.6 && <circle cx={r2(b.x - b.r * 0.34)} cy={r2(b.y - b.r * 0.4)} r={r2(b.r * 0.22)} fill="#fffbe8" opacity="0.9" />}
    </g>
  );
  const zoom: CSSProperties = { transformOrigin: `${clasp.x}px ${r2(clasp.y + 9)}px` };

  return (
    <div className="am-drawn" data-near={near || undefined}>
      <div className="am-drawn-stage">
        <svg
          className="am-drawn-art"
          viewBox="0 0 360 214"
          role="img"
          aria-label={
            near
              ? "Drawn close: the S-shaped hook through its ring, small gold bells hanging below"
              : "A drawing of a fine gold anklet: a chain of small gold beads with an S-hook clasp. Drag, or use the arrow keys, to turn it."
          }
          tabIndex={0}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
        >
          <defs>
            <radialGradient id="am-bead" cx="0.36" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#fff6d6" />
              <stop offset="0.2" stopColor="#ffe08e" />
              <stop offset="0.52" stopColor="#d9a23c" />
              <stop offset="0.84" stopColor="#8a5614" />
              <stop offset="1" stopColor="#4e2f08" />
            </radialGradient>
            <radialGradient id="am-bead-back" cx="0.4" cy="0.34" r="0.8">
              <stop offset="0" stopColor="#d9b25e" />
              <stop offset="0.5" stopColor="#94661c" />
              <stop offset="1" stopColor="#3e2506" />
            </radialGradient>
            <linearGradient id="am-wire" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff1b8" />
              <stop offset="0.45" stopColor="#e2ad45" />
              <stop offset="1" stopColor="#8a5714" />
            </linearGradient>
            <radialGradient id="am-floor" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="rgba(0,0,0,0.5)" />
              <stop offset="0.6" stopColor="rgba(0,0,0,0.22)" />
              <stop offset="1" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          <ellipse cx={CX} cy="192" rx={shadow.rx} ry={shadow.ry} fill="url(#am-floor)" />
          <g className="am-drawn-zoom" style={zoom}>
            <path d={wire} fill="none" stroke="#7a4f12" strokeWidth="0.9" opacity="0.8" />
            {back.map(bead)}
            {clasp.z < 0 && <Clasp {...clasp} />}
            {front.map(bead)}
            {clasp.z >= 0 && <Clasp {...clasp} />}
          </g>
        </svg>
        <ProvTag kind="illustration" />
      </div>
      <div className="am-drawn-cap">
        <p className="am-drawn-title">An anklet, drawn</p>
        <p className="am-drawn-note">A fine chain of gold beads with an S-hook clasp and small bells — the kind in the photograph, drawn to turn in the hand.</p>
        <div className="am-drawn-btns">
          <button type="button" className="am-drawn-btn am-drawn-turn" onClick={() => turnTo(yaw - Math.PI / 4)} disabled={near} aria-label="Turn it left">
            <span aria-hidden>‹</span>
          </button>
          <button type="button" className="am-drawn-btn am-drawn-turn" onClick={() => turnTo(yaw + Math.PI / 4)} disabled={near} aria-label="Turn it right">
            <span aria-hidden>›</span>
          </button>
          <button type="button" className="am-drawn-btn" aria-pressed={near} onClick={lookClose}>
            {near ? "The whole anklet" : "Look at the clasp"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** The S-hook through its jump ring, with small bells hanging — the clasp, drawn at its place on the loop. */
function Clasp({ x, y, s }: { x: number; y: number; s: number; z: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the ring */}
      <circle cx="-7.2" cy="0" r="3.7" fill="none" stroke="url(#am-wire)" strokeWidth="1.5" />
      <path d="M-10.2 -1.6 A3.7 3.7 0 0 1 -6 -3.5" fill="none" stroke="rgba(255,250,224,0.8)" strokeWidth="0.5" strokeLinecap="round" />
      {/* the S-hook, through it */}
      <path d="M-6.4 -2.2 C-2.6 -5.6 1.8 -4.6 1.2 -1 C0.6 2.2 -3.6 1.6 -2.2 4.6 C-0.8 7.6 4.4 6.6 6.6 3" fill="none" stroke="url(#am-wire)" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M-5.6 -2.9 C-2.6 -5 1 -4.3 0.8 -1.6" fill="none" stroke="rgba(255,250,224,0.85)" strokeWidth="0.45" strokeLinecap="round" />
      <circle cx="6.6" cy="3" r="1.4" fill="url(#am-bead)" />
      {/* small bells, each on its own ring */}
      {[
        [-3.6, 10.2, 1.7],
        [0.4, 11.6, 2],
        [4.4, 10.2, 1.7],
      ].map(([bx, by, br], i) => (
        <g key={i}>
          <path d={`M${r2(bx * 0.42)} 5.4 L${bx} ${r2(by - br - 0.7)}`} stroke="#c99433" strokeWidth="0.5" />
          <circle cx={bx} cy={r2(by - br - 0.6)} r="0.7" fill="none" stroke="#d9a643" strokeWidth="0.35" />
          <circle cx={bx} cy={by} r={br} fill="url(#am-bead)" />
          <path d={`M${r2(bx - br * 0.6)} ${r2(by + br * 0.35)} H${r2(bx + br * 0.6)}`} stroke="#4e2f08" strokeWidth="0.3" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}
