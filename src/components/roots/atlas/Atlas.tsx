"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import Image from "next/image";
import { GEO, LAND } from "@/content/geo";
import { CAMERAS, LINKS, LINK_KIND, PLACES, STEPS, type CameraId, type LinkKind, type PlaceId, type StepId } from "@/content/atlas";
import { rootsPhotos } from "@/content/media";
import { GopuramOutline } from "@/components/roots/Ornaments";
import { GlobeCanvas } from "@/components/roots/atlas/Globe";
import { useAtlas, type Lens } from "@/components/roots/atlas/state";
import { KAVERI_LOWER, KAVERI_MIDDLE, KAVERI_UPPER, KOLLIDAM, KRS, METTUR, type LonLat } from "@/content/kaveri-geo";
import { kaveri, smooth, type XY } from "@/components/roots/xp/kaveriMap";

/**
 * The atlas: one map for the whole story, fixed on the screen and never replaced. On the globe it fills the
 * screen; through the story of the places it holds the right of the screen (a band across the top, on a
 * phone) and moves with the story — diving from the Earth into Woraiyur, closing on Srirangam across the
 * Kaveri, opening out over the Kaveri country to Kumbakonam and Thanjavur, then South India and Bangalore,
 * then Singapore; in the house it waits in a corner, a small map of South India with Bangalore lit. One
 * camera, one set of pins and threads, animated between views and interruptible at any moment.
 *
 * Geography is real: Natural Earth coastlines, temple- and town-level coordinates, a true scale bar, distance
 * rings in true kilometres. Pin size says how much a place matters to the story, never how big it is. Each
 * kind of connection has its own line; journeys are drawn only for moves that happened. The caption beneath
 * the map says what you are looking at; the camera keeps the places clear of it.
 */

const F = GEO.frame;
const P = GEO.places;
const toXY = (lon: number, lat: number) => [(lon - F.lon0) * F.k * F.scale, (F.lat1 - lat) * F.scale] as const;
type VB = { x: number; y: number; w: number; h: number };
/** A camera: a centre and the span that must fit, in map units — the view box follows the panel's shape. */
type Cam = { cx: number; cy: number; s: number };

const camOf = (id: CameraId): Cam => {
  const c = CAMERAS[id];
  const [cx, cy] = toXY(c.lon, c.lat);
  return { cx, cy, s: c.span * F.scale };
};
/** The view box for a camera in a W×H panel whose bottom `pad` pixels are under the caption: the span fits the clear area, centred in it. */
const vbOf = (c: Cam, W: number, H: number, pad: number): VB => {
  const clear = Math.max(1, H - pad);
  const a = W / clear;
  const perPx = (a >= 1 ? c.s * a : c.s) / W;
  return { x: c.cx - (W / 2) * perPx, y: c.cy - (clear / 2) * perPx, w: W * perPx, h: H * perPx };
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/**
 * Between two cameras, as one move: the zoom travels in log space, and the point being zoomed toward (or away
 * from) slides steadily across the screen — so a dive from the Earth into Woraiyur keeps Woraiyur in view the
 * whole way down, instead of passing over empty sea.
 */
const mix = (a: Cam, b: Cam, t: number): Cam => {
  const s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), t));
  if (b.s <= a.s) {
    const ux = (b.cx - a.cx) / a.s;
    const uy = (b.cy - a.cy) / a.s;
    return { cx: b.cx - lerp(ux, 0, t) * s, cy: b.cy - lerp(uy, 0, t) * s, s };
  }
  const vx = (a.cx - b.cx) / b.s;
  const vy = (a.cy - b.cy) / b.s;
  return { cx: a.cx - lerp(0, vx, t) * s, cy: a.cy - lerp(0, vy, t) * s, s };
};

/** A connection's curve: a quadratic with its bend to one side; `t` cuts it short (de Casteljau) as it draws. */
function curve(a: PlaceId, b: PlaceId, t: number) {
  const A = P[a];
  const B = P[b];
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const bend = 0.2;
  const C = [(A.x + B.x) / 2 - dy * bend, (A.y + B.y) / 2 + dx * bend];
  const q1 = [lerp(A.x, C[0], t), lerp(A.y, C[1], t)];
  const q2 = [lerp(C[0], B.x, t), lerp(C[1], B.y, t)];
  const end = [lerp(q1[0], q2[0], t), lerp(q1[1], q2[1], t)];
  return `M${A.x.toFixed(3)} ${A.y.toFixed(3)}Q${q1[0].toFixed(3)} ${q1[1].toFixed(3)} ${end[0].toFixed(3)} ${end[1].toFixed(3)}`;
}

/** Which way a name sits from its pin, so neighbours don't collide (it turns inward near the panel's edge). */
const SIDE: Record<PlaceId, "left" | "right" | "top" | "bottom"> = {
  woraiyur: "bottom",
  srirangam: "top",
  thiruvanaikaval: "right",
  kumbakonam: "right",
  thanjavur: "bottom",
  bangalore: "left",
  singapore: "left",
};
/** And which way its medallion sits. */
const MEDAL: Record<PlaceId, [number, number]> = {
  woraiyur: [-1.1, -0.5],
  srirangam: [-0.9, -0.9],
  thiruvanaikaval: [1, -0.9],
  kumbakonam: [0.9, -1],
  thanjavur: [0.9, 0.8],
  bangalore: [-1, -0.8],
  singapore: [-0.9, -1],
};
/** A place appears on the map when the story reaches it — and leaves again if you scroll back before it. */
const STEP_AT = Object.fromEntries(STEPS.map((s, i) => [s.id, i])) as Record<StepId, number>;
const REVEAL: Record<PlaceId, StepId> = {
  woraiyur: "woraiyur",
  srirangam: "srirangam",
  thiruvanaikaval: "srirangam",
  kumbakonam: "branches",
  thanjavur: "branches",
  bangalore: "bangalore",
  singapore: "singapore",
};
const deg = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;
/** Rings round the heart, in true kilometres — Srirangam sits just inside the fourth. */
const RINGS_KM = [1, 2, 4];
const KM = F.scale / 111.32;

const NICE_KM = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];

/** The Kaveri itself (World Data Bank II; the reservoirs from GSHHG), beneath the pins and threads: the same course as the
 * river's own map (kaveriMap.ts), ended where it meets this coast, its vertices joined smoothly. */
const riverD = (pts: readonly LonLat[], close = false) =>
  (close ? pts.map(([lo, la]) => toXY(lo, la) as unknown as XY) : smooth(pts.map(([lo, la]) => [...toXY(lo, la)] as XY), 0.6))
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(3)} ${y.toFixed(3)}`)
    .join("") + (close ? "Z" : "");
const RIVER = [KAVERI_UPPER, KAVERI_MIDDLE, [...KAVERI_LOWER.slice(0, -1), kaveri().mouth]].map((l) => riverD(l)).join("");
const BRANCH = riverD(KOLLIDAM);
const RESERVOIRS = riverD(KRS, true) + riverD(METTUR, true);
const kmKey = (a: PlaceId, b: PlaceId) => (`${a}-${b}` in GEO.km ? `${a}-${b}` : `${b}-${a}`) as keyof typeof GEO.km;

export function Atlas() {
  const a = useAtlas();
  const host = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const fine = useRef<HTMLDivElement>(null);
  const river = useRef<SVGGElement>(null);
  const card = useRef<HTMLElement>(null);
  const scaleBar = useRef<HTMLDivElement>(null);
  const port = useRef<HTMLSpanElement>(null);
  /** The panel's shrink into the porthole (0–1), and the glow's own size, eased frame by frame. */
  const dockS = useRef(0.2);
  /** The root size against 16 px: the medallions grow with the page on large displays. */
  const remK = useRef(1);
  const glowK = useRef(1);
  const [detailFor, setDetailFor] = useState<PlaceId | null>(null);

  const mode = a.mode;
  const camera: CameraId = mode === "dock" ? "dock" : a.camera;
  const view = useRef<Cam | null>(null);
  const tween = useRef<{ from: Cam; to: Cam; t0: number; dur: number } | null>(null);
  const linkT = useRef<Record<string, number>>({});
  const live = useRef({ camera, shown: a.shown, place: a.place, mode, step: a.step });
  useLayoutEffect(() => {
    live.current = { camera, shown: a.shown, place: a.place, mode, step: a.step };
  });

  // The page's chrome (the chapter rail) moves aside for the map; it reads the mode from <html>.
  useLayoutEffect(() => {
    document.documentElement.dataset.atlas = mode;
  }, [mode]);
  useEffect(() => () => void delete document.documentElement.dataset.atlas, []);

  // The porthole: the panel, shrunk and moved onto its frame (.at-port, placed by CSS) — measured from the
  // panel's own box, which no mode changes, so the dock is a transform and the page never shifts for it.
  useLayoutEffect(() => {
    const el = host.current;
    const frame = port.current;
    if (!el || !frame) return;
    const fit = () => {
      remK.current = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
      const cs = getComputedStyle(el);
      const W = el.offsetWidth;
      const H = el.offsetHeight;
      const f = frame.getBoundingClientRect();
      if (!W || !H || !f.width) return;
      const cx = parseFloat(cs.left) + W / 2;
      const cy = parseFloat(cs.top) + H / 2;
      const r = Math.min(W, H) / 2;
      const k = f.width / (2 * r);
      dockS.current = k;
      el.style.setProperty("--dock-s", k.toFixed(5));
      el.style.setProperty("--dock-r", `${r.toFixed(1)}px`);
      el.style.setProperty("--dock-rfull", `${(Math.hypot(W, H) / 2 + 2).toFixed(1)}px`);
      el.style.setProperty("--dock-dx", `${(f.left + f.width / 2 - cx).toFixed(1)}px`);
      el.style.setProperty("--dock-dy", `${(f.top + f.height / 2 - cy).toFixed(1)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    ro.observe(frame);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  // A new view to go to: start from wherever the camera is now. Coming off the globe, start from the wide view,
  // so the map seems to dive in from the Earth.
  const prevMode = useRef(mode);
  /** Whether the map has been on screen yet: after that, coming back from "off" (the map stepped aside, as it
   * does for the temple) picks up where it was instead of diving from the Earth again. */
  const shown = useRef(false);
  useEffect(() => {
    const to = camOf(camera);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fromGlobe = prevMode.current === "globe" || (prevMode.current === "off" && !shown.current);
    prevMode.current = mode;
    if (mode === "split" || mode === "dock") shown.current = true;
    const from = !view.current || (fromGlobe && mode === "split") ? camOf("wide") : view.current;
    if (reduced) {
      view.current = to;
      tween.current = null;
      return;
    }
    const zoom = Math.abs(Math.log(to.s / from.s));
    tween.current = { from, to, t0: performance.now(), dur: Math.min(2000, 700 + zoom * 240) };
    if (!view.current) view.current = from;
  }, [camera, mode]);

  // One frame loop: the camera, the threads drawing in, the pins and medallions following the view.
  useEffect(() => {
    let raf = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [hx, hy] = [P.woraiyur.x, P.woraiyur.y];
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const el = host.current;
      const s = svg.current;
      if (!el || !s || !view.current) return;
      const m = live.current.mode;
      // On the globe the atlas fills the screen, but only shows within the globe's own section of the story.
      if (m === "globe") {
        const g = document.querySelector(".r-globe")?.getBoundingClientRect();
        if (g) {
          el.style.setProperty("--clip-t", `${Math.max(0, g.top).toFixed(1)}px`);
          el.style.setProperty("--clip-b", `${Math.max(0, window.innerHeight - g.bottom).toFixed(1)}px`);
        }
      }
      if (m === "off") return;
      const W = el.clientWidth;
      const H = el.clientHeight;
      if (!W || !H) return;
      // Where overflow: clip isn't supported, a focused control could scroll the panel's contents: undo it.
      if (el.scrollTop || el.scrollLeft) el.scrollTo(0, 0);
      const tw = tween.current;
      if (tw) {
        const t = Math.min(1, (now - tw.t0) / tw.dur);
        view.current = mix(tw.from, tw.to, ease(t));
        if (t >= 1) tween.current = null;
      }
      // The caption beneath the map: the camera keeps the places in the clear area above it.
      const c = card.current;
      const pad = m === "split" && c && c.offsetParent ? H - c.offsetTop + 6 : 0;
      const vb = vbOf(view.current, W, H, pad);
      s.setAttribute("viewBox", `${vb.x.toFixed(4)} ${vb.y.toFixed(4)} ${vb.w.toFixed(4)} ${vb.h.toFixed(4)}`);
      const sx = (x: number) => ((x - vb.x) / vb.w) * W;
      const sy = (y: number) => ((y - vb.y) / vb.h) * H;
      const spanDeg = vb.w / F.scale;
      const close = spanDeg < 0.7;
      el.toggleAttribute("data-close", close);

      // Threads: each kind shown draws in; the rest withdraw.
      const shown = live.current.shown;
      s.querySelectorAll<SVGPathElement>("path[data-link]").forEach((p) => {
        const key = p.dataset.link as string;
        const kind = p.dataset.kind as LinkKind;
        const want = shown.includes(kind) ? 1 : 0;
        const cur = linkT.current[key] ?? 0;
        const next = reduced ? want : cur + (want - cur) * 0.07;
        linkT.current[key] = Math.abs(next - want) < 0.002 ? want : next;
        const t = linkT.current[key];
        const [pa, pb] = key.split(">") as [PlaceId, PlaceId];
        p.setAttribute("d", curve(pa, pb, Math.max(0.0001, t)));
        p.style.opacity = t > 0.001 ? String(Math.min(1, t * 1.6)) : "0";
      });

      // Close in, a fine survey grid (every 0.01°, about a kilometre) and rings round the heart in true km.
      const fg = fine.current;
      if (fg) {
        const stepX = (0.01 * F.k * F.scale * W) / vb.w;
        const stepY = (0.01 * F.scale * H) / vb.h;
        const o = Math.max(0, Math.min(1, (0.9 - spanDeg) / 0.4));
        fg.style.opacity = o.toFixed(3);
        if (o > 0) {
          fg.style.backgroundSize = `${stepX.toFixed(2)}px ${stepY.toFixed(2)}px`;
          fg.style.backgroundPosition = `${(sx(0) % stepX).toFixed(2)}px ${(sy(0) % stepY).toFixed(2)}px`;
        }
      }
      // The river: clear from the Kaveri country out to South India, gone by the time the map shows the ocean.
      const rv = river.current;
      if (rv) {
        const o = String(Math.round(Math.max(0, Math.min(1, (11 - spanDeg) / 5)) * 100) / 100);
        if (rv.style.opacity !== o) rv.style.opacity = o;
      }
      const ringO = Math.max(0, Math.min(1, (0.45 - spanDeg) / 0.2));
      s.querySelectorAll<SVGCircleElement>(".at-ring").forEach((r) => (r.style.opacity = ringO.toFixed(3)));

      // Pins, names and medallions in screen space. Close-together places fold into the heart when far away.
      const L = layer.current;
      if (L) {
        const wx = sx(hx);
        const wy = sy(hy);
        const taken: [number, number][] = [];
        const order = [live.current.place, ...(Object.keys(PLACES) as PlaceId[]).filter((id) => id !== live.current.place)];
        for (const id of order) {
          const pin = L.querySelector<HTMLElement>(`.at-pin[data-place="${id}"]`);
          const medal = L.querySelector<HTMLElement>(`.at-medal[data-place="${id}"]`);
          const x = sx(P[id].x);
          const y = sy(P[id].y);
          const inside = x > -40 && x < W + 40 && y > -40 && y < H - pad + 30;
          const near = id !== "woraiyur" && Math.hypot(x - wx, y - wy) < 30;
          const secondaryHidden = PLACES[id].secondary && spanDeg > 0.6;
          const revealed = STEP_AT[REVEAL[id]] <= STEP_AT[live.current.step];
          const visible = inside && !near && !secondaryHidden && revealed;
          if (pin) {
            pin.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
            pin.dataset.hidden = visible ? "" : "true";
            pin.tabIndex = visible && m === "split" ? 0 : -1;
            // A name near the edge turns inward, so it is never cut off; seen from far off, only the heart and
            // the place in the story keep their names (the rest show theirs to a pointer or the keyboard).
            const side = SIDE[id];
            pin.dataset.side = side === "right" && x > W - 150 ? "left" : side === "left" && x < 150 ? "right" : side;
            pin.dataset.quiet = spanDeg > 3 && id !== live.current.place && id !== "woraiyur" ? "true" : "";
          }
          if (medal) {
            const active = id === live.current.place;
            // In rem terms (the page grows on large displays): 76 / 56 / 34 px at the base size.
            const big = (active && close ? 76 : active ? 56 : 34) * (W < 560 ? 0.7 : 1) * remK.current;
            const [mx, my] = MEDAL[id];
            const ox = x + mx * (big + 22);
            const oy = y + my * (big + 12);
            const clash = taken.some(([tx, ty]) => Math.hypot(tx - ox, ty - oy) < big * 2 + 10);
            const fits = ox - big > 4 && ox + big < W - 4 && oy - big > 4 && oy + big < H - pad - 4;
            // Far off, or on a small screen, only the place in the story and the heart keep their medallions.
            const show = visible && fits && !clash && m === "split" && ((spanDeg < 2.5 && W >= 560) || active || id === "woraiyur");
            if (show) taken.push([ox, oy]);
            // One box (radius 76), scaled to its size: a change of size is then a transform, not a layout shift.
            const k = big / (76 * remK.current);
            medal.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) scale(${k.toFixed(4)})`;
            medal.style.setProperty("--k", k.toFixed(4));
            medal.style.setProperty("--lx", `${((x - ox) / k).toFixed(1)}px`);
            medal.style.setProperty("--ly", `${((y - oy) / k).toFixed(1)}px`);
            medal.dataset.active = active ? "true" : "";
            medal.dataset.hidden = show ? "" : "true";
          }
        }
        // The heart's lamp-light, and the ring labels.
        // Its size: wide when close in, smaller far off, a small warm point in the porthole (scaled, never resized).
        const glow = L.querySelector<HTMLElement>(".at-glow");
        const narrowGlow = W < 1024 && window.matchMedia("(max-width: 1023px)").matches;
        const kWant = m === "dock" ? 68 / (420 * dockS.current) : close ? (narrowGlow ? 260 / 420 : 1) : 220 / 420;
        glowK.current = reduced ? kWant : glowK.current + (kWant - glowK.current) * 0.12;
        if (glow) glow.style.transform = `translate(${wx.toFixed(1)}px, ${wy.toFixed(1)}px) scale(${glowK.current.toFixed(4)})`;
        L.querySelectorAll<HTMLElement>(".at-ring-km").forEach((lb) => {
          const km = Number(lb.dataset.km);
          lb.style.transform = `translate(${(wx + ((km * KM * W) / vb.w) * 0.7071).toFixed(1)}px, ${(wy - ((km * KM * H) / vb.h) * 0.7071).toFixed(1)}px)`;
          lb.style.opacity = ringO.toFixed(3);
        });
      }

      // A true scale: kilometres per pixel at this latitude.
      const bar = scaleBar.current;
      if (bar) {
        const kmPerPx = (vb.w / W / F.scale) * 111.32;
        const km = [...NICE_KM].reverse().find((k) => k / kmPerPx <= 110) ?? NICE_KM[0];
        bar.style.setProperty("--bar", `${(km / kmPerPx).toFixed(1)}px`);
        const label = bar.querySelector("span");
        const text = `${km.toLocaleString("en-GB")} km`;
        if (label && label.textContent !== text) label.textContent = text;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Holding the globe lights the places; a short press lights them all; Enter does the same from the button.
  const hold = useRef<{ t0: number; from: number; raf: number; x: number; y: number; moved: boolean } | null>(null);
  const startHold = (e: RPointerEvent<HTMLDivElement>) => {
    if (mode !== "globe" || e.button !== 0) return;
    const from = a.lit;
    const h = { t0: performance.now(), from, raf: 0, x: e.clientX, y: e.clientY, moved: false };
    hold.current = h;
    host.current?.setAttribute("data-holding", "");
    const step = () => {
      if (hold.current !== h) return;
      a.setLit(from + (performance.now() - h.t0) / 2600);
      h.raf = requestAnimationFrame(step);
    };
    h.raf = requestAnimationFrame(step);
  };
  const moveHold = (e: RPointerEvent<HTMLDivElement>) => {
    const h = hold.current;
    if (h && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 10) h.moved = true;
  };
  const endHold = () => {
    const h = hold.current;
    if (!h) return;
    cancelAnimationFrame(h.raf);
    hold.current = null;
    host.current?.removeAttribute("data-holding");
    if (!h.moved && performance.now() - h.t0 < 240) a.setLit(1);
  };

  const place = PLACES[a.place];
  const showDetail = detailFor === a.place;
  const dist = a.place !== "woraiyur" ? GEO.km[kmKey("woraiyur", a.place)] : null;
  const lens: { id: Lens; label: string }[] = [
    { id: "all", label: "All" },
    { id: "family", label: "Family" },
    { id: "culture", label: "Temples & heritage" },
  ];

  return (
    <>
      <span ref={port} className="at-port" aria-hidden />
      <div
        ref={host}
        className="atlas"
        data-mode={mode}
        data-place={a.place}
        data-tone="night"
        onPointerDown={startHold}
        onPointerMove={moveHold}
        onPointerUp={endHold}
        onPointerCancel={endHold}
        onPointerLeave={endHold}
        aria-hidden={mode === "off" || undefined}
      >
        <GlobeCanvas lit={a.lit} active={mode === "globe"} />

        <div className="at-map" aria-hidden={mode === "globe" || undefined}>
          <svg ref={svg} className="at-svg" preserveAspectRatio="none" aria-hidden>
            <g className="at-grid">
              {Array.from({ length: Math.floor(F.lon1 - F.lon0) + 1 }, (_, i) => {
                const lon = Math.ceil(F.lon0) + i;
                const [x] = toXY(lon, 0);
                return <line key={`x${lon}`} x1={x} x2={x} y1={-20} y2={F.h + 20} data-major={lon % 5 === 0 || undefined} vectorEffect="non-scaling-stroke" />;
              })}
              {Array.from({ length: Math.floor(F.lat1 - F.lat0) + 1 }, (_, i) => {
                const lat = Math.ceil(F.lat0) + i;
                const [, y] = toXY(0, lat);
                return <line key={`y${lat}`} y1={y} y2={y} x1={-20} x2={F.w + 20} data-major={lat % 5 === 0 || undefined} vectorEffect="non-scaling-stroke" />;
              })}
            </g>
            <path className="at-land" d={LAND} vectorEffect="non-scaling-stroke" />
            <g ref={river} className="at-river" aria-hidden>
              <path className="at-river-glow" d={RIVER + BRANCH} vectorEffect="non-scaling-stroke" />
              <path className="at-river-res" d={RESERVOIRS} vectorEffect="non-scaling-stroke" />
              <path className="at-river-line" d={RIVER} vectorEffect="non-scaling-stroke" />
              <path className="at-river-line at-river-branch" d={BRANCH} vectorEffect="non-scaling-stroke" />
            </g>
            <g className="at-rings">
              {RINGS_KM.map((km) => (
                <circle key={km} className="at-ring" cx={P.woraiyur.x} cy={P.woraiyur.y} r={km * KM} vectorEffect="non-scaling-stroke" style={{ opacity: 0 }} />
              ))}
            </g>
            <g className="at-links">
              {LINKS.map((l) => (
                <path key={`${l.a}>${l.b}`} data-link={`${l.a}>${l.b}`} data-kind={l.kind} className="at-link" vectorEffect="non-scaling-stroke" style={{ opacity: 0 }} />
              ))}
            </g>
          </svg>
          <div ref={fine} className="at-fine" aria-hidden style={{ opacity: 0 }} />

          <div ref={layer} className="at-layer">
            <span className="at-glow" aria-hidden />
            {RINGS_KM.map((km) => (
              <span key={km} className="at-ring-km" data-km={km} aria-hidden style={{ opacity: 0 }}>
                {km} km
              </span>
            ))}
            {(Object.keys(PLACES) as PlaceId[]).map((id) => {
              const p = PLACES[id];
              const ph = p.photo ? rootsPhotos[p.photo] : null;
              return (
                <div key={id} className="at-medal" data-place={id} data-hidden="true" aria-hidden>
                  <span className="at-medal-leader" />
                  <span className="at-medal-face">
                    {ph ? (
                      <Image src={ph.src} alt="" fill sizes="160px" style={{ objectFit: "cover" }} />
                    ) : p.emblem === "gopuram" ? (
                      <GopuramOutline className="at-medal-emblem" />
                    ) : (
                      <svg className="at-medal-emblem" viewBox="0 0 100 100" aria-hidden>
                        {/* A street of old houses: tiled roofs over pillared thinnai verandas, drawn, not photographed. */}
                        <path d="M8 62 L22 48 L36 62 M32 62 L46 46 L60 62 M56 62 L70 48 L86 62" />
                        <path d="M12 62 V84 M32 62 V84 M36 62 V84 M56 62 V84 M60 62 V84 M82 62 V84 M8 84 H92 M6 90 H94" />
                        <path d="M18 70 V84 M26 70 V84 M42 70 V84 M50 70 V84 M66 70 V84 M74 70 V84" />
                      </svg>
                    )}
                  </span>
                </div>
              );
            })}
            {(Object.keys(PLACES) as PlaceId[]).map((id) => {
              const p = PLACES[id];
              return (
                <button
                  key={id}
                  type="button"
                  className="at-pin"
                  data-place={id}
                  data-role={p.role}
                  data-side={SIDE[id]}
                  data-hidden="true"
                  tabIndex={-1}
                  data-active={a.place === id || undefined}
                  aria-label={`${p.name}${p.region ? `, ${p.region}` : ""} — ${p.tagline} Go to this part of the story.`}
                  aria-pressed={a.place === id}
                  onClick={(e) => {
                    e.stopPropagation();
                    a.goTo(id);
                  }}
                >
                  <span className="at-pin-mark" aria-hidden />
                  <span className="at-pin-name" aria-hidden>
                    {p.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="at-tools" aria-hidden>
            <div className="at-compass">
              <span>N</span>
            </div>
            <div ref={scaleBar} className="at-scale">
              <i />
              <span>10 km</span>
            </div>
          </div>

          {mode === "dock" && (
            <button type="button" className="at-dock-btn" onClick={() => a.goTo("bangalore")} aria-label="Bangalore, on the map. Go back to the map of my roots.">
              <span className="at-dock-label" aria-hidden>
                Bangalore
              </span>
            </button>
          )}

          <section ref={card} className="at-card" aria-live="polite" aria-label="On the map">
            <div className="at-card-main">
              <p className="at-card-kind">{roleLabel(place.role)}</p>
              <h2 className="at-card-name">
                {place.name}
                {place.region && <span className="at-card-region">{place.region}</span>}
              </h2>
              <p className="at-card-line">{place.tagline}</p>
              <p className="at-card-coord">
                {deg(GEO.places[a.place].lat, "N", "S")} · {deg(GEO.places[a.place].lon, "E", "W")}
                {dist !== null && <span className="at-card-dist"> · {dist < 10 ? `${dist.toFixed(1)} km` : `about ${Math.round(dist / 5) * 5} km`} from Woraiyur, in a straight line</span>}
              </p>
              {place.details && (
                <div className="at-card-more">
                  <button type="button" className="at-chip" aria-expanded={showDetail} onClick={() => setDetailFor(showDetail ? null : a.place)}>
                    {showDetail ? "Less" : "Family detail"}
                  </button>
                  {showDetail && place.details.map((d) => <p key={d.label} className="at-card-detail">{d.text}</p>)}
                </div>
              )}
            </div>
            <div className="at-card-foot">
              <div className="at-lens" role="radiogroup" aria-label="Connections to show">
                {lens.map((l) => (
                  <button key={l.id} type="button" role="radio" aria-checked={a.lens === l.id} className="at-lens-btn" onClick={() => a.setLens(l.id)}>
                    {l.label}
                  </button>
                ))}
              </div>
              <ul className="at-legend" aria-label="What the lines mean">
                {a.shown.map((k) => (
                  <li key={k} data-kind={k}>
                    <i aria-hidden />
                    {LINK_KIND[k].label}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function roleLabel(r: (typeof PLACES)[PlaceId]["role"]) {
  return { heart: "The heart · both sides of the family", sacred: "Temple tradition", maternal: "Maternal branch", cultural: "Heritage landscape", birthplace: "Birthplace · family home", upbringing: "Where I grew up" }[r];
}
