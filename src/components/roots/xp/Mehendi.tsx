"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import Image, { getImageProps } from "next/image";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { ProvTag } from "@/components/roots/home/Prov";
import { PhotoSet, useViewerFor, type ViewItem } from "@/components/roots/Viewer";
import { XpButton, XpLinks, XpStatus, XpSteps } from "@/components/roots/xp/Xp";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";
import { rootsPhotos, type RootsPhotoId } from "@/content/media";
import { CREASES, HAND_PARTS, PADS, PATTERNS, SLEEVE, SLEEVE_EDGE, type PatternId, type Stroke } from "./mehendi-geo";

/**
 * Mehendi, drawn on a hand. Choose a skin tone and a design; draw with the cone (mouse, finger or stylus) — the
 * design's guide lies faintly on the palm to trace, or "Fill it in for me" draws it, the cone moving along each
 * line. The paste is raised and glossy; let it dry and it turns matte and cracks; scrape it away and the stain
 * comes through, orange, deepening over the next day or two. Then look closer: everything is drawn, so the lines
 * stay sharp at any zoom. Beside it, her own mehendi — the photographs, to look into. The hand and the time it
 * takes are illustrations (drying and staining are compressed to seconds; every stain is different); the
 * photographs are hers, shown whole or cropped, never altered.
 *
 * The frame is the house's (the .xp classes), written out here so that her photographs can stand as a third
 * column beside the hand: the panel, the hand, the photographs — and on a phone, the hand first under the title.
 */

const VW = 600;
const VH = 840;
const PASTE_W = 3.8;
const SCRAPE_W = 34;
const STORE = "roots-mehendi";

/** Five skin tones, none of them "the" default: each visit starts on one of them at random. */
const TONES = [
  { id: "deep", label: "Deep", base: "#5b3826", palm: "#86573d", shade: "#3a2015", pad: "#9a6748", guide: "rgba(255, 238, 214, 0.34)" },
  { id: "brown", label: "Brown", base: "#7d4e2f", palm: "#a87452", shade: "#522f1a", pad: "#bb8562", guide: "rgba(255, 238, 214, 0.32)" },
  { id: "warm", label: "Warm brown", base: "#9e6844", palm: "#c4916d", shade: "#714325", pad: "#d4a17f", guide: "rgba(58, 28, 12, 0.3)" },
  { id: "wheat", label: "Wheat", base: "#c09068", palm: "#ddb492", shade: "#93633f", pad: "#e8c4a5", guide: "rgba(70, 34, 14, 0.3)" },
  { id: "light", label: "Light", base: "#dcb18c", palm: "#efcfb3", shade: "#b4835c", pad: "#f6dcc6", guide: "rgba(80, 40, 18, 0.28)" },
] as const;
type Tone = (typeof TONES)[number];
type ToneId = Tone["id"];

/** A stain is the dye in the skin, so it looks different on every skin: the colour multiplied into the palm's. */
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const multiply = (a: string, b: string) => {
  const [r, g, bl] = hex(a).map((v, i) => Math.round((v * hex(b)[i]) / 255));
  return `rgb(${r}, ${g}, ${bl})`;
};

const STEPS = [
  { id: "choose", label: "Choose" },
  { id: "draw", label: "Draw" },
  { id: "dry", label: "Let it dry" },
  { id: "stain", label: "The stain" },
  { id: "look", label: "Look closer" },
] as const;
const STAINS = [
  { label: "Just scraped off", note: "bright orange at first" },
  { label: "The next morning", note: "deepening towards red-brown" },
  { label: "Two days on", note: "often at its darkest" },
] as const;
const VIEWS = [
  { id: "palm", label: "The palm", z: 2.6, cx: 302, cy: 566 },
  { id: "tips", label: "The fingertips", z: 2.4, cx: 300, cy: 262 },
  { id: "wrist", label: "The wrist", z: 2.6, cx: 314, cy: 736 },
] as const;

type UserStroke = { p: number[]; w: number };
type Zoom = { z: number; cx: number; cy: number };

const f1 = (v: number) => Math.round(v * 10) / 10;
/** A stroke as a smooth path: midpoint quadratics through the points; a tap is a dot. */
function strokeD(p: number[], w: number) {
  const n = p.length / 2;
  if (n === 1 || (n === 2 && Math.hypot(p[2] - p[0], p[3] - p[1]) < 1.2)) {
    const r = w * 0.85;
    return `M${f1(p[0] - r)} ${f1(p[1])} a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0 a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`;
  }
  let d = `M${f1(p[0])} ${f1(p[1])}`;
  for (let i = 1; i < n - 1; i++) {
    const x = p[i * 2];
    const y = p[i * 2 + 1];
    d += ` Q${f1(x)} ${f1(y)} ${f1((x + p[i * 2 + 2]) / 2)} ${f1((y + p[i * 2 + 3]) / 2)}`;
  }
  return `${d} L${f1(p[(n - 1) * 2])} ${f1(p[(n - 1) * 2 + 1])}`;
}
const isDot = (s: UserStroke) => s.p.length <= 2 || (s.p.length === 4 && Math.hypot(s.p[2] - s.p[0], s.p[3] - s.p[1]) < 1.2);
const clampZoom = (z: Zoom): Zoom => {
  const zz = Math.max(1, Math.min(5, z.z));
  const hw = VW / zz / 2;
  const hh = VH / zz / 2;
  return { z: zz, cx: Math.max(hw, Math.min(VW - hw, z.cx)), cy: Math.max(hh, Math.min(VH - hh, z.cy)) };
};

/* ------------------------------------------------------------ the paste */

/**
 * Strokes of paste, in their layers, bottom to top: the stain they leave (hidden until the paste comes off, and
 * deepening over the days), then the paste — a soft shadow beneath, the dark body, its rounded lighter core, the
 * matte colour it dries to, the cracks of drying, and the wet highlight along the top.
 */
type Item = { d: string; fill: boolean; w: number; i: number };
const Layers = memo(function Layers({ items, auto }: { items: Item[]; auto?: boolean }) {
  const one = (cls: string, sw: (it: Item) => number | undefined, opts: { lines?: boolean; reveal?: boolean } = {}) =>
    items.map((it) =>
      opts.lines && it.fill ? null : (
        <path
          key={it.i}
          className={`${cls}${it.fill ? " is-fill" : ""}`}
          d={it.d}
          data-i={it.i}
          style={{ strokeWidth: sw(it) }}
          {...(auto ? { "data-auto": "" } : {})}
          {...(auto && opts.reveal !== false && !it.fill ? { pathLength: 1 } : {})}
        />
      ),
    );
  return (
    <>
      <g className="mh-stain">{one("mh-st", (it) => (it.fill ? 0.5 : it.w * 0.92))}</g>
      <g className="mh-stain-deep">{one("mh-sd", (it) => (it.fill ? 0.5 : it.w * 0.92))}</g>
      <g className="mh-paste">
        <g className="mh-sh">{one("mh-sh-p", (it) => (it.fill ? 1.8 : it.w + 1.9))}</g>
        <g className="mh-base">{one("mh-b", (it) => (it.fill ? 0.6 : it.w))}</g>
        <g className="mh-body">{one("mh-bd", (it) => it.w * 0.5, { lines: true })}</g>
        <g className="mh-dry">{one("mh-dr", (it) => (it.fill ? 0.6 : it.w))}</g>
        <g className="mh-crack">{one("mh-cr", (it) => (it.fill ? undefined : it.w + 0.3), { reveal: false })}</g>
        <g className="mh-hl">{one("mh-hl-p", (it) => (it.fill ? undefined : it.w * 0.24))}</g>
      </g>
    </>
  );
});

/* ------------------------------------------------------------ the cone */

/** The mehendi cone: paste in a cone of printed red film, twisted shut and banded at the top; its tip at the origin. */
function Cone() {
  return (
    <g className="mh-cone-art">
      <path d="M2 2 L-9 -82 C-4 -86 10 -86 15 -80 Z" fill="rgba(0,0,0,0.28)" filter="url(#mh-soft)" transform="translate(7 5)" />
      {/* the cone: deep red film, a sheen down one side, the paste showing dark through the clear tip */}
      <path d="M0 0 L-10.5 -78 C-6 -82.5 6 -82.5 10.5 -78 Z" fill="url(#mh-cone-film)" />
      <path d="M0 0 L-3.4 -24 C-1.2 -25.2 1.2 -25.2 3.4 -24 Z" fill="#2f2610" opacity="0.92" />
      <path d="M-6.6 -50 L-2.2 -12" stroke="rgba(255,236,236,0.5)" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M-8.2 -60 L-7 -52" stroke="rgba(255,236,236,0.35)" strokeWidth="1" strokeLinecap="round" />
      {/* a printed gold border and a small label, as cones are sold */}
      <path d="M-8.6 -64 C-4 -66.4 4 -66.4 8.6 -64" fill="none" stroke="#e8c163" strokeWidth="1.3" />
      <path d="M-7.8 -58 C-3.6 -60.2 3.6 -60.2 7.8 -58" fill="none" stroke="#e8c163" strokeWidth="0.7" />
      <rect x="-5.2" y="-56" width="10.4" height="12" rx="1.6" fill="#1d3f8f" opacity="0.92" />
      <path d="M-3.4 -51.4 H3.4 M-2.6 -48.4 H2.6" stroke="#f3d27a" strokeWidth="0.7" strokeLinecap="round" />
      {/* the twist at the top and its band */}
      <path d="M-10.5 -78 C-5 -84 -6 -90 0 -96 C6 -90 5 -84 10.5 -78 C6 -82.5 -6 -82.5 -10.5 -78 Z" fill="url(#mh-cone-film)" />
      <rect x="-6.4" y="-87" width="12.8" height="3.6" rx="1.5" fill="#e8c163" />
      <circle cx="0" cy="0" r="1.2" fill="#2a2010" />
    </g>
  );
}

/* ------------------------------------------------------------ the hand */

const Hand = memo(function Hand({ tone }: { tone: Tone }) {
  return (
    <>
      <defs>
        <radialGradient id="mh-skin" gradientUnits="userSpaceOnUse" cx="304" cy="560" r="430">
          <stop offset="0" stopColor={tone.palm} />
          <stop offset="0.58" stopColor={tone.base} />
          <stop offset="1" stopColor={tone.shade} />
        </radialGradient>
        <clipPath id="mh-clip">
          {HAND_PARTS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </clipPath>
        <filter id="mh-inner" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="11" result="b" />
          <feComposite in="SourceAlpha" in2="b" operator="out" result="edge" />
          <feFlood floodColor={tone.shade} floodOpacity="0.85" />
          <feComposite in2="edge" operator="in" result="rim" />
          <feGaussianBlur in="rim" stdDeviation="3" result="rim2" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="rim2" />
          </feMerge>
        </filter>
        <filter id="mh-drop" x="-15%" y="-10%" width="130%" height="125%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="14" />
          <feOffset dx="10" dy="18" result="o" />
          <feFlood floodColor="#0b0503" floodOpacity="0.55" />
          <feComposite in2="o" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="mh-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <radialGradient id="mh-pad" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={tone.pad} stopOpacity="0.62" />
          <stop offset="1" stopColor={tone.pad} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g filter="url(#mh-drop)">
        <g filter="url(#mh-inner)" fill="url(#mh-skin)">
          {HAND_PARTS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      </g>
      <g clipPath="url(#mh-clip)" className="mh-form" aria-hidden>
        {/* the fleshy pads, catching the light: fingertips, the pads between the creases, the mounts under the fingers, the thumb's mound, the heel of the hand */}
        {PADS.map((p, i) => (
          <ellipse key={i} cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} fill="url(#mh-pad)" opacity={p.o} transform={`rotate(${p.a} ${p.cx} ${p.cy})`} />
        ))}
        {/* the hollow of the palm */}
        <ellipse cx="312" cy="560" rx="70" ry="60" fill={tone.shade} opacity="0.12" filter="url(#mh-soft)" />
        <g className="mh-creases" stroke={tone.shade} fill="none" strokeLinecap="round">
          {CREASES.map((d, i) => (
            <path key={i} d={d} strokeWidth={i < 3 ? 1.6 : 1.1} />
          ))}
        </g>
      </g>
    </>
  );
});

/** A small hand with its design, for the design picker. */
const Thumb = memo(function Thumb({ id }: { id: PatternId }) {
  const pat = PATTERNS.find((p) => p.id === id)!;
  const lines = pat.strokes.filter((s) => !s.fill).map((s) => s.d).join(" ");
  const fills = pat.strokes.filter((s) => s.fill).map((s) => s.d).join(" ");
  return (
    <svg viewBox="150 150 340 700" className="mh-thumb-art" aria-hidden>
      <g className="mh-thumb-hand">
        {HAND_PARTS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <path d={lines} fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <path d={fills} fill="currentColor" />
    </svg>
  );
});

/* ------------------------------------------------------------ the experience */

export function Mehendi() {
  const a = useAtlas();
  const enhanced = useEnhancedMotion();
  const [tone, setTone] = useState<ToneId>("warm");
  const [pattern, setPattern] = useState<PatternId>("full");
  const [guide, setGuide] = useState(true);
  const [strokes, setStrokes] = useState<UserStroke[]>([]);
  const [auto, setAuto] = useState<"none" | "running" | "done">("none");
  const [stage, setStage] = useState(0);
  const [reached, setReached] = useState(0);
  const [level, setLevel] = useState(0);
  const [scrapes, setScrapes] = useState<number[][]>([]);
  const [bare, setBare] = useState(false);
  const [zoom, setZoom] = useState<Zoom>({ z: 1, cx: VW / 2, cy: VH / 2 });
  const [hover, setHover] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const live = useRef<SVGGElement>(null);
  const liveScrape = useRef<SVGPathElement>(null);
  const cone = useRef<SVGGElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const drawing = useRef<{ id: number; p: number[]; w: number; scrape: boolean } | null>(null);
  const panning = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const animRaf = useRef(0);
  const deepen = useRef<number[]>([]);
  const loaded = useRef(false);

  const T = TONES.find((t) => t.id === tone)!;
  const pat = PATTERNS.find((p) => p.id === pattern)!;
  const dried = stage >= 2;
  const stained = stage >= 3;
  const hasPaste = strokes.length > 0 || auto !== "none";

  // The visit's drawing comes back if she returns (sessionStorage — nothing personal); a first visit starts on a
  // skin tone chosen at random, so that no tone is the one the hand "is".
  useEffect(() => {
    const restore = requestAnimationFrame(() => {
      try {
        const raw = sessionStorage.getItem(STORE);
        const s = raw ? JSON.parse(raw) : null;
        if (s && TONES.some((t) => t.id === s.tone)) setTone(s.tone);
        else setTone(TONES[Math.floor(Math.random() * TONES.length)].id);
        if (s) {
          if (PATTERNS.some((p) => p.id === s.pattern)) setPattern(s.pattern);
          if (Array.isArray(s.strokes)) setStrokes(s.strokes.slice(0, 600));
          if (s.auto === "done") setAuto("done");
          if (typeof s.stage === "number") {
            setStage(Math.min(4, s.stage));
            setReached(Math.min(4, s.reached ?? s.stage));
          }
          if (typeof s.level === "number") setLevel(Math.min(2, s.level));
          if (s.bare) setBare(true);
        }
      } catch {}
      loaded.current = true;
    });
    return () => cancelAnimationFrame(restore);
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    const t = window.setTimeout(() => {
      try {
        sessionStorage.setItem(STORE, JSON.stringify({ tone, pattern, strokes, auto: auto === "running" ? "done" : auto, stage, reached, level, bare }));
      } catch {}
    }, 300);
    return () => window.clearTimeout(t);
  }, [tone, pattern, strokes, auto, stage, reached, level, bare]);

  const go = useCallback((s: number) => {
    setStage(s);
    setReached((r) => Math.max(r, s));
  }, []);

  /* --- pointer: draw, scrape, or move around when looking closer --- */
  const toSvg = (e: { clientX: number; clientY: number }) => {
    const r = board.current?.getBoundingClientRect();
    if (!r || !r.width) return [0, 0] as const;
    const bx = ((e.clientX - r.left) / r.width) * VW;
    const by = ((e.clientY - r.top) / r.height) * VH;
    return [zoom.cx + (bx - VW / 2) / zoom.z, zoom.cy + (by - VH / 2) / zoom.z] as const;
  };
  const placeCone = (x: number, y: number) => {
    const c = cone.current;
    if (!c) return;
    c.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(26) scale(${(1 / Math.sqrt(zoom.z)).toFixed(3)})`);
    c.dataset.on = "";
  };
  const restCone = useCallback(() => {
    const c = cone.current;
    if (!c) return;
    c.setAttribute("transform", "translate(524 778) rotate(58) scale(1.1)");
    c.dataset.on = "rest";
  }, []);
  useEffect(() => {
    restCone();
  }, [restCone]);

  const canDraw = stage <= 1 && auto !== "running";
  const canScrape = stage === 3 && !bare;
  const canPan = (stage === 2 || stage >= 4 || (stage === 3 && bare)) && zoom.z > 1;
  const paintLive = () => {
    const d = drawing.current;
    if (!d) return;
    if (d.scrape) {
      liveScrape.current?.setAttribute("d", strokeD(d.p, SCRAPE_W / 2));
      return;
    }
    const g = live.current;
    if (!g) return;
    const path = strokeD(d.p, d.w);
    const fill = d.p.length <= 4;
    g.querySelectorAll("path").forEach((el) => {
      el.setAttribute("d", path);
      el.classList.toggle("is-fill", fill);
    });
  };
  const onDown = (e: RPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const [x, y] = toSvg(e);
    if (canPan) {
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.panning = "";
      panning.current = { x: e.clientX, y: e.clientY, cx: zoom.cx, cy: zoom.cy };
      return;
    }
    if (!canDraw && !canScrape) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
    const w = PASTE_W * (e.pointerType === "pen" ? 0.55 + (e.pressure || 0.5) * 0.9 : 1);
    drawing.current = { id: e.pointerId, p: [f1(x), f1(y)], w, scrape: canScrape };
    paintLive();
    if (canScrape) {
      if (a.audio) chime("rustle");
    } else {
      placeCone(x, y);
      if (stage === 0) go(1);
    }
  };
  const onMove = (e: RPointerEvent<SVGSVGElement>) => {
    const pn = panning.current;
    if (pn) {
      const r = board.current!.getBoundingClientRect();
      const k = VW / zoom.z / r.width;
      setZoom((z) => clampZoom({ ...z, cx: pn.cx - (e.clientX - pn.x) * k, cy: pn.cy - (e.clientY - pn.y) * k }));
      return;
    }
    const d = drawing.current;
    const ne = e.nativeEvent as PointerEvent;
    const evs = d && typeof ne.getCoalescedEvents === "function" ? ne.getCoalescedEvents() : [];
    const list = evs.length ? evs : [ne];
    let last: readonly [number, number] = toSvg(ne);
    if (d) {
      for (const ev of list) {
        const q = toSvg(ev);
        last = q;
        const n = d.p.length;
        if (Math.hypot(q[0] - d.p[n - 2], q[1] - d.p[n - 1]) < 0.9 / zoom.z) continue;
        d.p.push(f1(q[0]), f1(q[1]));
      }
      paintLive();
    }
    if (canScrape && ring.current) {
      ring.current.setAttribute("cx", last[0].toFixed(1));
      ring.current.setAttribute("cy", last[1].toFixed(1));
      ring.current.dataset.on = "";
    } else if (canDraw && (d || e.pointerType === "mouse")) placeCone(last[0], last[1]);
  };
  const onUp = () => {
    panning.current = null;
    if (svg.current) delete svg.current.dataset.panning;
    const d = drawing.current;
    if (!d) return;
    drawing.current = null;
    if (d.scrape) {
      setScrapes((v) => [...v, d.p]);
      liveScrape.current?.setAttribute("d", "");
      return;
    }
    setStrokes((v) => [...v, { p: d.p, w: d.w }]);
    live.current?.querySelectorAll("path").forEach((el) => el.setAttribute("d", ""));
    a.explore("mehendi");
  };
  const onEnter = (e: RPointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse") setHover(true);
  };
  const onLeave = () => {
    setHover(false);
    if (ring.current) ring.current.dataset.on = "rest";
    if (!drawing.current) restCone();
  };

  /* --- "Fill it in for me": the design drawn line by line, the cone moving along each --- */
  const fillIn = useCallback(() => {
    if (auto === "running") return;
    setAuto(enhanced ? "running" : "done");
    a.explore("mehendi");
    if (stage === 0) go(1);
  }, [auto, a, stage, go, enhanced]);
  useEffect(() => {
    if (auto !== "running") return;
    const root = svg.current;
    if (!root) return;
    const n = pat.strokes.length;
    const groups: SVGPathElement[][] = Array.from({ length: n }, (_, i) => [...root.querySelectorAll<SVGPathElement>(`path[data-auto][data-i="${i}"]`)]);
    const base = groups.map((g) => g.find((el) => el.classList.contains("mh-b")) ?? g[0]);
    const lens = base.map((el, i) => (pat.strokes[i].fill ? 26 : el ? el.getTotalLength() : 0));
    const total = lens.reduce((s, v) => s + v, 0);
    const reset = () =>
      groups.flat().forEach((g) => {
        g.style.strokeDasharray = "";
        g.style.strokeDashoffset = "";
        g.style.opacity = "";
      });
    if (!enhanced) {
      reset();
      const finish = requestAnimationFrame(() => setAuto("done"));
      return () => cancelAnimationFrame(finish);
    }
    // About seven seconds for a whole hand, never too quick for a small motif.
    const speed = Math.max(220, total / 7.2);
    groups.flat().forEach((el) => {
      el.style.opacity = "0";
      if (!el.classList.contains("is-fill") && !el.classList.contains("mh-cr")) {
        el.style.strokeDasharray = "1 1";
        el.style.strokeDashoffset = "1";
      }
    });
    let i = 0;
    let t0 = performance.now();
    const tick = (t: number) => {
      while (i < n) {
        const dur = (lens[i] / speed) * 1000;
        const k = Math.min(1, (t - t0) / Math.max(dur, 1));
        const el = base[i];
        if (pat.strokes[i].fill) {
          groups[i].forEach((g) => (g.style.opacity = String(k)));
          if (el) {
            const b = el.getBBox();
            placeCone(b.x + b.width / 2, b.y + b.height / 2);
          }
        } else {
          groups[i].forEach((g) => {
            g.style.opacity = "";
            if (!g.classList.contains("mh-cr")) g.style.strokeDashoffset = String(1 - k);
          });
          if (el) {
            const q = el.getPointAtLength(lens[i] * k);
            placeCone(q.x, q.y);
          }
        }
        if (k < 1) break;
        i++;
        t0 = t;
      }
      if (i >= n) {
        reset();
        restCone();
        setAuto("done");
        return;
      }
      animRaf.current = requestAnimationFrame(tick);
    };
    animRaf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRaf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, pattern, enhanced]);
  const skip = () => {
    cancelAnimationFrame(animRaf.current);
    svg.current?.querySelectorAll<SVGPathElement>("path[data-auto]").forEach((g) => {
      g.style.strokeDasharray = "";
      g.style.strokeDashoffset = "";
      g.style.opacity = "";
    });
    restCone();
    setAuto("done");
  };

  const undo = () => {
    if (strokes.length) setStrokes((v) => v.slice(0, -1));
    else if (auto === "done") setAuto("none");
  };
  const stopDeepening = () => {
    deepen.current.forEach((t) => window.clearTimeout(t));
    deepen.current = [];
  };
  useEffect(() => stopDeepening, []);
  const clearAll = () => {
    cancelAnimationFrame(animRaf.current);
    stopDeepening();
    setStrokes([]);
    setAuto("none");
    setStage(0);
    setReached(0);
    setLevel(0);
    setScrapes([]);
    setBare(false);
    setZoom({ z: 1, cx: VW / 2, cy: VH / 2 });
    restCone();
  };
  const choosePattern = (id: PatternId) => {
    if (id === pattern) return;
    cancelAnimationFrame(animRaf.current);
    setPattern(id);
    if (auto !== "none") setAuto("none");
    setGuide(true);
  };
  const letDry = () => {
    if (!hasPaste) return;
    go(2);
  };
  const scrape = () => {
    if (stage < 2) return;
    go(3);
  };
  /** All the paste away: the stain shows, and (time compressed) deepens over the next day or two. */
  const scrapeAll = () => {
    if (stage < 3) go(3);
    setBare(true);
    setLevel(0);
    if (a.audio) chime("rustle");
    stopDeepening();
    if (enhanced) {
      deepen.current.push(window.setTimeout(() => setLevel(1), 3200));
      deepen.current.push(window.setTimeout(() => setLevel(2), 6800));
    }
  };
  const fresh = () => {
    // Back to fresh paste: the drying, the scraping and the stain undone.
    stopDeepening();
    setStage(1);
    setScrapes([]);
    setBare(false);
    setLevel(0);
  };
  const pick = (i: number) => {
    if (i <= 1) {
      if (stage >= 2) fresh();
      else setStage(i);
    } else if (i === 2) {
      if (stage >= 3) {
        stopDeepening();
        setScrapes([]);
        setBare(false);
        setStage(2);
      } else letDry();
    } else if (i === 3) scrape();
    else if (i === 4) {
      if (!bare) scrapeAll();
      go(4);
    }
  };

  /* --- zoom: the drawing itself is moved by a transform; it is vector, so it is sharp at any size --- */
  const zoomTo = (z: number) => setZoom((v) => clampZoom({ ...v, z, ...(v.z === 1 && z > 1 ? { cx: 302, cy: 540 } : {}) }));
  const look = (v: (typeof VIEWS)[number]) => setZoom(clampZoom({ z: v.z, cx: v.cx, cy: v.cy }));
  const onBoardKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    if (zoom.z <= 1) return;
    const step = 60 / zoom.z;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    setZoom((z) => clampZoom({ ...z, cx: z.cx + d[0], cy: z.cy + d[1] }));
  };
  const zoomStyle: CSSProperties =
    zoom.z > 1
      ? { transform: `translate(${((0.5 - (zoom.cx * zoom.z) / VW) * 100).toFixed(3)}%, ${((0.5 - (zoom.cy * zoom.z) / VH) * 100).toFixed(3)}%) scale(${zoom.z.toFixed(3)})` }
      : {};

  /* --- what's drawn --- */
  const autoItems = useMemo<Item[]>(() => (auto === "none" ? [] : pat.strokes.map((s: Stroke, i) => ({ d: s.d, fill: !!s.fill, w: s.w ?? PASTE_W, i }))), [auto, pat]);
  const userItems = useMemo<Item[]>(() => strokes.map((s, i) => ({ d: strokeD(s.p, s.w), fill: isDot(s), w: s.w, i: 10000 + i })), [strokes]);
  const scrapeD = useMemo(() => scrapes.map((p) => strokeD(p, SCRAPE_W / 2)), [scrapes]);
  const guideOn = guide && stage <= 1 && auto !== "done";
  const inkVars = { "--stain": multiply("#e8742e", T.palm), "--stain-deep": multiply("#9c2a1c", T.palm), "--guide": T.guide } as CSSProperties;

  const status =
    auto === "running"
      ? "The cone is drawing the design, line by line."
      : stage === 0
        ? "Choose a skin tone and a design, then draw on the palm with the cone — or let it fill itself in."
        : stage === 1
          ? auto === "done" && !strokes.length
            ? "Fresh paste, raised and glossy. Add lines of your own, or let it dry."
            : strokes.length
              ? "Fresh paste, raised and glossy. Trace the faint lines, or draw anything you like."
              : "Draw on the palm with the cone."
          : stage === 2
            ? "Drying — in life, a few hours; here, a few seconds. It turns matte, and cracks a little."
            : stage === 3 && !bare
              ? "Scrape the dried paste away — drag across the hand — and the stain shows through."
              : stage === 3
                ? `${STAINS[level].label}: ${STAINS[level].note}.`
                : "Look closer — zoom in, and drag to move around the hand.";

  const SHOTS: RootsPhotoId[] = ["blr-mehendi", "blr-mehendi-2", "blr-mehendi-cone"];

  return (
    <section id="mehendi" className="xp mh" data-tone="warm" data-layout="split" aria-labelledby="mehendi-title">
      <div className="xp-panel mh-panel">
        <div className="mh-panel-a">
        <header className="xp-head">
          <p className="xp-kicker">Mehendi</p>
          <h4 id="mehendi-title" className="xp-title">
            Draw mehendi on a hand
          </h4>
          <p className="xp-lead">Choose a design and trace it with the cone — or let the cone fill it in — then let it dry, scrape it away, and watch the stain come through.</p>
        </header>
        <div className="mh-pick">
          <p className="mh-pick-label" id="mh-tone-label">
            Skin tone <span>— {T.label}</span>
          </p>
          <div className="mh-tones" role="radiogroup" aria-labelledby="mh-tone-label">
            {TONES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={tone === t.id} aria-label={t.label} title={t.label} className="mh-tone" style={{ "--c": t.base, "--c2": t.palm } as CSSProperties} onClick={() => setTone(t.id)} />
            ))}
          </div>
          <p className="mh-pick-label" id="mh-pat-label">
            Design <span>— {pat.label}</span>
          </p>
          <div className="mh-pats" role="radiogroup" aria-labelledby="mh-pat-label">
            {PATTERNS.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={pattern === p.id} className="mh-pat" onClick={() => choosePattern(p.id)} disabled={stage >= 2}>
                <Thumb id={p.id} />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>
        </div>
        <div className="mh-panel-b">
        <XpSteps steps={STEPS} at={stage} done={reached > stage ? reached : stage} onPick={pick} label="Mehendi, step by step" />
        <div className="xp-btns mh-btns">
          {stage <= 1 && (
            <>
              {auto === "running" ? (
                <XpButton primary onClick={skip}>
                  Finish it now
                </XpButton>
              ) : (
                <XpButton primary={!hasPaste} onClick={fillIn} disabled={auto === "done"}>
                  Fill it in for me
                </XpButton>
              )}
              <XpButton onClick={letDry} disabled={!hasPaste || auto === "running"} primary={hasPaste && auto !== "running"}>
                Let it dry
              </XpButton>
              <XpButton onClick={undo} disabled={!hasPaste || auto === "running"}>
                Undo
              </XpButton>
              {auto !== "done" && (
                <XpButton onClick={() => setGuide((g) => !g)} pressed={guide}>
                  Guide
                </XpButton>
              )}
            </>
          )}
          {stage === 2 && (
            <>
              <XpButton primary onClick={scrape}>
                Scrape it off
              </XpButton>
              <XpButton onClick={fresh}>Fresh paste again</XpButton>
            </>
          )}
          {stage === 3 && !bare && (
            <XpButton primary onClick={scrapeAll}>
              {scrapes.length ? "Scrape the rest away" : "Scrape it all away"}
            </XpButton>
          )}
          {stained && bare && (
            <div className="mh-stain-pick" role="radiogroup" aria-label="How long after">
              {STAINS.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  role="radio"
                  aria-checked={level === i}
                  className="xp-btn"
                  onClick={() => {
                    stopDeepening();
                    setLevel(i);
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
          {stage === 3 && bare && <XpButton onClick={() => go(4)}>Look closer</XpButton>}
          {(hasPaste || stage > 0) && (
            <XpButton onClick={clearAll} disabled={auto === "running"}>
              Start again
            </XpButton>
          )}
        </div>
        <XpStatus>{status}</XpStatus>
        <p className="xp-note">An illustration: the drying and the stain are compressed into seconds, and every stain is different — the paste, the skin and the time it is left all change it.</p>
        <XpLinks
          links={[
            { href: "#home-silk", label: "Silk and gold" },
            { href: "#anklet-memory", label: "Thatha tying my anklet" },
          ]}
        />
        </div>
      </div>

      <div className="xp-stage mh-stage">
        <div
          ref={board}
          className="mh-board"
          role="group"
          aria-label={zoom.z > 1 ? "The hand, closer — the arrow keys move around it" : "The hand"}
          data-zoom={zoom.z > 1 || undefined}
          tabIndex={zoom.z > 1 ? 0 : -1}
          onKeyDown={onBoardKey}
        >
          <svg
            ref={svg}
            className="mh-svg"
            viewBox={`0 0 ${VW} ${VH}`}
            role="img"
            aria-label={`A drawn hand, palm up, in the ${T.label.toLowerCase()} skin tone${hasPaste ? `, with mehendi ${stained && bare ? "stain" : stained ? "paste being scraped away" : dried ? "paste, dried" : "paste"} on it` : ""}. ${pat.label} design${guideOn ? ", its guide shown faintly to trace" : ""}.`}
            style={{ ...inkVars, ...zoomStyle }}
            data-stage={stage}
            data-level={level}
            data-bare={bare || undefined}
            data-draw={canDraw || undefined}
            data-filling={auto === "running" || undefined}
            data-scrape={canScrape || undefined}
            data-pan={canPan || undefined}
            data-hover={hover || undefined}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onPointerEnter={onEnter}
            onPointerLeave={onLeave}
          >
            <defs>
              <radialGradient id="mh-lamp" gradientUnits="userSpaceOnUse" cx="170" cy="110" r="780">
                <stop offset="0" stopColor="#5e2c19" />
                <stop offset="0.5" stopColor="#2c1310" />
                <stop offset="1" stopColor="#140807" />
              </radialGradient>
              <pattern id="mh-weave" width="6" height="6" patternUnits="userSpaceOnUse">
                <path d="M0 3 H6 M3 0 V6" stroke="rgba(255,220,170,0.035)" strokeWidth="1" />
              </pattern>
              <linearGradient id="mh-sleeve" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7c1626" />
                <stop offset="1" stopColor="#3e0710" />
              </linearGradient>
              <linearGradient id="mh-cone-film" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#7a0f2a" />
                <stop offset="0.3" stopColor="#d4234f" />
                <stop offset="0.55" stopColor="#a8163c" />
                <stop offset="1" stopColor="#5c0a20" />
              </linearGradient>
              <radialGradient id="mh-gloss" cx="0.36" cy="0.3" r="0.6">
                <stop offset="0" stopColor="rgba(255,248,226,0.62)" />
                <stop offset="1" stopColor="rgba(255,248,226,0)" />
              </radialGradient>
              <pattern id="mh-crackle" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
                <path d="M0 4.5 L4 5.6 L6.5 3 M6.5 3 L10 6 L14 5 M4 5.6 L5 10 L3.6 14 M10 6 L11 11 L9 14 M0 11 L5 10" fill="none" stroke="rgba(26,14,5,0.5)" strokeWidth="0.45" />
              </pattern>
              {/* a stain's edge is never as crisp as the paste's */}
              <filter id="mh-bleed" x="-2%" y="-2%" width="104%" height="104%">
                <feGaussianBlur stdDeviation="0.42" />
              </filter>
              <mask id="mh-scrape" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1400" height="1640">
                <rect x="-400" y="-400" width="1400" height="1640" fill="#fff" />
                <g fill="none" stroke="#000" strokeWidth={SCRAPE_W} strokeLinecap="round" strokeLinejoin="round">
                  {scrapeD.map((d, i) => (
                    <path key={i} d={d} />
                  ))}
                  <path ref={liveScrape} />
                </g>
              </mask>
            </defs>
            <rect x="-400" y="-400" width="1400" height="1640" fill="url(#mh-lamp)" />
            <rect x="-400" y="-400" width="1400" height="1640" fill="url(#mh-weave)" />
            <Hand tone={T} />
            <g clipPath="url(#mh-clip)" className="mh-ink">
              <g className="mh-guide" data-on={guideOn || undefined} aria-hidden>
                {pat.strokes.map((s, i) => (
                  <path key={`${pattern}${i}`} d={s.d} className={s.fill ? "is-fill" : undefined} style={s.fill ? undefined : { strokeWidth: (s.w ?? PASTE_W) * 0.55 }} />
                ))}
              </g>
              <g className="mh-all" mask={stage === 3 ? "url(#mh-scrape)" : undefined}>
                {autoItems.length > 0 && <Layers key={`a${pattern}`} items={autoItems} auto />}
                <Layers items={userItems} />
                <g ref={live} className="mh-live">
                  <path className="mh-sh-p" style={{ strokeWidth: PASTE_W + 1.9 }} />
                  <path className="mh-b" style={{ strokeWidth: PASTE_W }} />
                  <path className="mh-bd" style={{ strokeWidth: PASTE_W * 0.5 }} />
                  <path className="mh-hl-p" style={{ strokeWidth: PASTE_W * 0.24 }} />
                </g>
              </g>
            </g>
            <path d={SLEEVE} fill="url(#mh-sleeve)" />
            <path d={SLEEVE_EDGE} fill="none" stroke="#e2b04c" strokeWidth="3.2" />
            <path d={SLEEVE_EDGE} fill="none" stroke="#f6dd8f" strokeWidth="0.8" strokeDasharray="1 5" transform="translate(0 7)" />
            <circle ref={ring} className="mh-ring" r={SCRAPE_W / 2} cx="-100" cy="-100" data-on="rest" />
            <g ref={cone} className="mh-cone" data-on="rest">
              <Cone />
            </g>
          </svg>
          <ProvTag kind="illustration" />
        </div>
        <div className="mh-zoom" role="group" aria-label="Look closer">
          <button type="button" className="mh-zoom-btn" onClick={() => zoomTo(zoom.z / 1.5)} disabled={zoom.z <= 1} aria-label="Zoom out">
            −
          </button>
          <input type="range" min={1} max={5} step={0.1} value={zoom.z} onChange={(e) => zoomTo(+e.target.value)} aria-label="Zoom" className="mh-zoom-range" style={{ "--v": ((zoom.z - 1) / 4).toFixed(3) } as CSSProperties} />
          <button type="button" className="mh-zoom-btn" onClick={() => zoomTo(zoom.z * 1.5)} disabled={zoom.z >= 5} aria-label="Zoom in">
            +
          </button>
          <span className="mh-zoom-views">
            {VIEWS.map((v) => (
              <button key={v.id} type="button" className="mh-zoom-view" onClick={() => look(v)}>
                {v.label}
              </button>
            ))}
            {zoom.z > 1 && (
              <button type="button" className="mh-zoom-view mh-zoom-fit" onClick={() => setZoom({ z: 1, cx: VW / 2, cy: VH / 2 })}>
                The whole hand
              </button>
            )}
          </span>
        </div>
      </div>

      <MehendiGallery ids={SHOTS} />
    </section>
  );
}

/* ------------------------------------------------------------ her photographs */

/** Her own mehendi: one large at a time, cross-fading; a lens to look into the linework; the full viewer for the whole photograph. */
function MehendiGallery({ ids }: { ids: RootsPhotoId[] }) {
  const items: ViewItem[] = ids.map((id) => ({ id, caption: rootsPhotos[id].caption, place: rootsPhotos[id].place }));
  return (
    <PhotoSet items={items} tone="night">
      <GalleryInner ids={ids} />
    </PhotoSet>
  );
}
/** Where each photograph is framed when its frame is a different shape from it (cropped, never altered). */
const FOCUS: Partial<Record<RootsPhotoId, string>> = { "blr-mehendi": "50% 56%", "blr-mehendi-2": "54% 46%", "blr-mehendi-cone": "64% 52%" };
/**
 * One frame per photograph, so each is on the page once: beside the hand (a large screen) they stand in one place
 * and cross-fade, chosen by the thumbnails; under it (a laptop) they stand side by side.
 */
function GalleryInner({ ids }: { ids: RootsPhotoId[] }) {
  const [sel, setSel] = useState(0);
  return (
    <div className="mh-gal" role="group" aria-labelledby="mh-gal-title">
      <div className="mh-gal-head">
        <p id="mh-gal-title" className="mh-gal-title">
          My mehendi
        </p>
        <ProvTag kind="photo" />
      </div>
      <div className="mh-gal-frames">
        {ids.map((k, i) => (
          <Frame key={k} id={k} on={i === sel} />
        ))}
      </div>
      <div className="mh-gal-thumbs" role="radiogroup" aria-label="My mehendi photographs">
        {ids.map((k, i) => (
          <button key={k} type="button" role="radio" aria-checked={i === sel} aria-label={rootsPhotos[k].caption} className="mh-gal-thumb" onClick={() => setSel(i)} style={{ backgroundImage: `url(${thumbOf(k)})`, backgroundPosition: FOCUS[k] }} />
        ))}
      </div>
    </div>
  );
}
const thumbOf = (k: RootsPhotoId) => {
  const s = rootsPhotos[k].src;
  return getImageProps({ src: s, alt: "", width: 120, height: Math.round((120 * s.height) / s.width), quality: 60 }).props.src;
};
function Frame({ id, on }: { id: RootsPhotoId; on: boolean }) {
  const ph = rootsPhotos[id];
  const openViewer = useViewerFor(id);
  const [lens, setLens] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const Z = 2.6;
  const R = 78;
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setLens({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height });
  };
  // The lens samples the photograph as the frame shows it (object-fit: cover, at its focus).
  let lensStyle: CSSProperties | undefined;
  if (lens) {
    const ar = ph.src.width / ph.src.height;
    const cover = lens.w / lens.h > ar ? { w: lens.w, h: lens.w / ar } : { w: lens.h * ar, h: lens.h };
    const [fx, fy] = (FOCUS[id] ?? "50% 50%").split(" ").map((v) => parseFloat(v) / 100);
    const ox = (lens.w - cover.w) * fx;
    const oy = (lens.h - cover.h) * fy;
    lensStyle = {
      transform: `translate3d(${Math.round(lens.x - R)}px, ${Math.round(lens.y - R)}px, 0)`,
      width: R * 2,
      height: R * 2,
      backgroundImage: `url(${ph.src.src})`,
      backgroundSize: `${Math.round(cover.w * Z)}px ${Math.round(cover.h * Z)}px`,
      backgroundPosition: `${Math.round(-((lens.x - ox) * Z - R))}px ${Math.round(-((lens.y - oy) * Z - R))}px`,
    };
  }
  return (
    <div className="mh-gal-frame" data-on={on || undefined}>
      <div className="mh-gal-photo" onPointerMove={onMove} onPointerLeave={() => setLens(null)}>
        <Image src={ph.src} alt={ph.alt} fill placeholder="blur" quality={75} sizes="(min-width: 1681px) 22vw, (min-width: 1024px) 30vw, 86vw" style={{ objectFit: "cover", objectPosition: FOCUS[id] }} />
        {lens && <span className="mh-lens" aria-hidden style={lensStyle} />}
        <button type="button" className="mh-gal-open" onClick={(e) => openViewer(e.currentTarget)} aria-label={`See it whole: ${ph.caption}`}>
          See it whole
        </button>
      </div>
      <p className="mh-gal-cap">{ph.caption}</p>
    </div>
  );
}
