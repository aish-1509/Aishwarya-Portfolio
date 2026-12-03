"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { GEO, WORLD } from "@/content/geo";
import { GLOBE_LINES, type PlaceId } from "@/content/atlas";

/**
 * The Earth, at rest: a dark midnight globe, its continents in faint gold, turned toward South India. Hold
 * on it (or press the button beside it) and the places of the story light up in the order she tells them —
 * Woraiyur first, then Srirangam, Kumbakonam and Thanjavur around it, Bangalore, and Singapore — the globe
 * leaning in to show each, the threads between them drawing as the light spreads.
 *
 * Canvas, orthographic projection, Natural Earth 110 m land (src/content/geo.ts). `lit` (0–1) is the only
 * input; everything else is a function of it and of the slow turn of the globe.
 */

const RAD = Math.PI / 180;
const rings: [number, number][][] = WORLD.map((r) => r.split(" ").map((p) => p.split(",").map(Number) as [number, number]));
const P = GEO.places;
const ORDER: PlaceId[] = ["woraiyur", "srirangam", "kumbakonam", "thanjavur", "bangalore", "singapore"];
/** When each place lights, as a share of the hold. */
export const LIGHT_AT: Record<PlaceId, number> = { woraiyur: 0.06, srirangam: 0.24, thiruvanaikaval: 0.26, kumbakonam: 0.42, thanjavur: 0.46, bangalore: 0.64, singapore: 0.84 };
export const LINE_AT = GLOBE_LINES.map((l) => Math.min(...l.places.map((p) => LIGHT_AT[p])));

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (v: number, a: number, b: number) => ease(clamp01((v - a) / (b - a)));

/** Where the globe looks, and how close, as the light spreads. */
function view(lit: number, t: number) {
  // Leaning in: the whole Earth → South India → the Trichy country → back out to Bangalore and Singapore.
  const zIn = seg(lit, 0.02, 0.3);
  const zOut = seg(lit, 0.58, 0.96);
  // Back out to a little closer than at rest (1.18×): the Earth stays in its frame, South India to Singapore large.
  const zoom = 1 + zIn * 2.6 - zOut * 2.42;
  const lon = 78.7 + zOut * 10 + Math.sin(t / 9000) * (1 - zIn) * 6;
  const lat = 10.8 - zOut * 3.5;
  return { lon, lat, zoom };
}

/** Clear space between stacked names, beyond their boxes — enough for a descender over a capital. */
const GAP = 7;
/** A name's height, measured once (the frame loop shouldn't read layout every frame). */
const HEIGHTS = new WeakMap<HTMLElement, number>();
const labelHeight = (el: HTMLElement) => {
  let h = HEIGHTS.get(el);
  if (!h) {
    h = el.offsetHeight || 18;
    if (el.offsetHeight) HEIGHTS.set(el, h);
  }
  return h;
};

/** Which way each name sits from its point, so the close-together places of the Kaveri country read apart. */
const LABEL: Record<PlaceId, [number, number]> = {
  woraiyur: [-1, 0.35],
  srirangam: [-0.75, -0.9],
  thiruvanaikaval: [0.6, -1],
  kumbakonam: [0.9, -0.75],
  thanjavur: [0.85, 0.8],
  bangalore: [-1, -0.4],
  singapore: [1, -0.2],
};

/**
 * `active`: the globe is on screen. It draws while active and for a moment after (as the map takes over), then
 * stops its frame loop until it is needed again; the light it has reached is kept between.
 */
export function GlobeCanvas({ lit, active }: { lit: number; active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const litRef = useRef(lit);
  const shownRef = useRef(lit);
  /** On a desktop, the right edge of the globe's words: the Earth takes the space beside them. */
  const beside = useRef(0);
  useEffect(() => {
    const measure = () => {
      const t = document.querySelector(".r-globe-text");
      beside.current = t && window.innerWidth >= 1024 ? t.getBoundingClientRect().right : 0;
    };
    measure();
    const t = document.querySelector(".r-globe-text");
    const ro = new ResizeObserver(measure);
    if (t) ro.observe(t);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  useLayoutEffect(() => {
    litRef.current = lit;
  }, [lit]);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let shown = shownRef.current;
    const t0 = performance.now();
    const stopAt = active ? Infinity : t0 + 1100;

    const draw = (now: number) => {
      if (now > stopAt) return;
      raf = requestAnimationFrame(draw);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = c.clientWidth;
      const H = c.clientHeight;
      if (!W || !H) return;
      // Resize the backing store with the element — on a phone the panel changes height, not width.
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      }
      // The light eases toward the hold's value, so a quick press still blooms rather than snapping.
      shown += (litRef.current - shown) * (reduced ? 1 : 0.08);
      shownRef.current = shown;
      const lv = shown;
      const v = view(lv, reduced ? 0 : now - t0);
      const wide = W > 720;
      // Desktop: centred in the space beside the words and as large as that space and the height allow — so on a
      // wide screen it neither sits under the words nor leaves a third of the screen empty. Else, as before.
      const side = beside.current;
      const free = side > 0 ? W - side : 0;
      const R0 = free > 0 ? Math.min(free * 0.45, H * 0.43) : Math.min(W * (wide ? 0.36 : 0.46), H * 0.42);
      const R = R0 * v.zoom;
      const cx = free > 0 ? side + free * 0.5 : W * (wide ? 0.64 : 0.5);
      const cy = H * (wide ? 0.53 : 0.58);
      const l0 = v.lon * RAD;
      const p0 = v.lat * RAD;
      const sp0 = Math.sin(p0);
      const cp0 = Math.cos(p0);
      const proj = (lon: number, lat: number) => {
        const l = lon * RAD - l0;
        const p = lat * RAD;
        const cp = Math.cos(p);
        const cosc = sp0 * Math.sin(p) + cp0 * cp * Math.cos(l);
        let x = cp * Math.sin(l);
        let y = cp0 * Math.sin(p) - sp0 * cp * Math.cos(l);
        if (cosc < 0) {
          // Beyond the horizon: held to the rim, so a coast that crosses it fills cleanly along the edge.
          const n = Math.hypot(x, y) || 1;
          x /= n;
          y /= n;
        }
        return [cx + x * R, cy - y * R, cosc] as const;
      };

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      g.globalAlpha = 1;

      // Atmosphere and the sea.
      const atm = g.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.22);
      atm.addColorStop(0, "rgba(120, 150, 255, 0.22)");
      atm.addColorStop(0.5, "rgba(241, 211, 138, 0.06)");
      atm.addColorStop(1, "rgba(0, 0, 0, 0)");
      g.fillStyle = atm;
      g.beginPath();
      g.arc(cx, cy, R * 1.22, 0, Math.PI * 2);
      g.fill();
      const sea = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      sea.addColorStop(0, "#16213f");
      sea.addColorStop(0.7, "#0b1128");
      sea.addColorStop(1, "#060915");
      g.fillStyle = sea;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();

      g.save();
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.clip();

      // Graticule, every 15°.
      g.strokeStyle = "rgba(241, 211, 138, 0.07)";
      g.lineWidth = 1;
      for (let lon = -180; lon < 180; lon += 15) {
        g.beginPath();
        let pen = false;
        for (let lat = -90; lat <= 90; lat += 3) {
          const [x, y, vis] = proj(lon, lat);
          if (vis <= 0) pen = false;
          else if (pen) g.lineTo(x, y);
          else {
            g.moveTo(x, y);
            pen = true;
          }
        }
        g.stroke();
      }
      for (let lat = -75; lat <= 75; lat += 15) {
        g.beginPath();
        let pen = false;
        for (let lon = -180; lon <= 180; lon += 3) {
          const [x, y, vis] = proj(lon, lat);
          if (vis <= 0) pen = false;
          else if (pen) g.lineTo(x, y);
          else {
            g.moveTo(x, y);
            pen = true;
          }
        }
        g.stroke();
      }

      // Land: faint gold, warming toward the places as they light.
      g.beginPath();
      for (const ring of rings) {
        let any = false;
        for (let i = 0; i < ring.length; i++) {
          const [x, y, vis] = proj(ring[i][0], ring[i][1]);
          if (vis > -0.2) any = true;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        if (any) g.closePath();
      }
      const land = g.createRadialGradient(...(proj(78.7, 10.8).slice(0, 2) as [number, number]), 0, cx, cy, R * 1.1);
      land.addColorStop(0, `rgba(176, 120, 52, ${0.55 + lv * 0.3})`);
      land.addColorStop(1, "rgba(92, 66, 40, 0.5)");
      g.fillStyle = land;
      g.fill("evenodd");
      g.strokeStyle = `rgba(241, 211, 138, ${0.28 + lv * 0.3})`;
      g.lineWidth = 0.8;
      g.stroke();

      // The threads between places, as great-circle arcs drawing in with the light.
      const arc = (a: PlaceId, b: PlaceId, at: number, color: string) => {
        const k = seg(lv, at, at + 0.12);
        if (k <= 0) return;
        const A = P[a];
        const B = P[b];
        const v1 = [Math.cos(A.lat * RAD) * Math.cos(A.lon * RAD), Math.cos(A.lat * RAD) * Math.sin(A.lon * RAD), Math.sin(A.lat * RAD)];
        const v2 = [Math.cos(B.lat * RAD) * Math.cos(B.lon * RAD), Math.cos(B.lat * RAD) * Math.sin(B.lon * RAD), Math.sin(B.lat * RAD)];
        const dot = Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]));
        const om = Math.acos(dot) || 1e-6;
        g.beginPath();
        const n = 48;
        for (let i = 0; i <= n * k; i++) {
          const t = i / n;
          const s1 = Math.sin((1 - t) * om) / Math.sin(om);
          const s2 = Math.sin(t * om) / Math.sin(om);
          const x = s1 * v1[0] + s2 * v2[0];
          const y = s1 * v1[1] + s2 * v2[1];
          const z = s1 * v1[2] + s2 * v2[2];
          // Lift the arc a little off the surface, so it reads as a thread, not a road.
          const lift = 1 + Math.sin(Math.PI * t) * Math.min(0.08, om * 0.35);
          const lat = Math.asin(z / Math.hypot(x, y, z)) / RAD;
          const lon = Math.atan2(y, x) / RAD;
          const [px, py] = proj(lon, lat);
          const ox = cx + (px - cx) * lift;
          const oy = cy + (py - cy) * lift;
          if (i === 0) g.moveTo(ox, oy);
          else g.lineTo(ox, oy);
        }
        g.strokeStyle = color;
        g.lineWidth = 1.6;
        g.shadowColor = color;
        g.shadowBlur = 8;
        g.stroke();
        g.shadowBlur = 0;
      };
      arc("woraiyur", "srirangam", LIGHT_AT.srirangam, "rgba(220, 230, 255, 0.85)");
      arc("woraiyur", "kumbakonam", LIGHT_AT.kumbakonam, "rgba(240, 168, 150, 0.9)");
      arc("woraiyur", "thanjavur", LIGHT_AT.thanjavur, "rgba(214, 170, 110, 0.9)");
      arc("woraiyur", "bangalore", LIGHT_AT.bangalore, "rgba(241, 211, 138, 0.95)");
      arc("bangalore", "singapore", LIGHT_AT.singapore, "rgba(255, 243, 200, 0.95)");
      g.restore();

      // The places: points of light, the heart brightest.
      for (const id of ORDER) {
        const k = seg(lv, LIGHT_AT[id], LIGHT_AT[id] + 0.08);
        if (k <= 0) continue;
        const [x, y, vis] = proj(P[id].lon, P[id].lat);
        if (vis <= 0) continue;
        const heart = id === "woraiyur";
        const r = (heart ? 7 : 4.2) * (0.6 + 0.4 * k);
        const glow = g.createRadialGradient(x, y, 0, x, y, r * 6);
        glow.addColorStop(0, `rgba(255, 236, 180, ${0.55 * k})`);
        glow.addColorStop(1, "rgba(255, 200, 110, 0)");
        g.fillStyle = glow;
        g.beginPath();
        g.arc(x, y, r * 6, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = `rgba(255, 249, 232, ${k})`;
        g.beginPath();
        g.arc(x, y, r * 0.55, 0, Math.PI * 2);
        g.fill();
      }
      // Their names, beside them. From this far out the Kaveri country's places are a few pixels apart, so names
      // on the same side are stacked clear of each other (the heart keeps its place), and a hairline leads from
      // each moved name back to its point.
      const placed: { el: HTMLElement; id: PlaceId; px: number; py: number; x: number; y: number; h: number; side: "left" | "right"; k: number; vis: number }[] = [];
      labels.current?.querySelectorAll<HTMLElement>("[data-place]").forEach((el) => {
        const id = el.dataset.place as PlaceId;
        const k = seg(lv, LIGHT_AT[id], LIGHT_AT[id] + 0.08);
        const [x, y, vis] = proj(P[id].lon, P[id].lat);
        const [dx, dy] = LABEL[id];
        placed.push({ el, id, px: x, py: y, x: x + dx * 16, y: y + dy * 16, h: labelHeight(el), side: dx < 0 ? "left" : "right", k, vis });
      });
      for (const side of ["left", "right"] as const) {
        // Top to bottom, each name at least clear of the one above; then every run of names that had to move
        // shifts together, so the heart (Woraiyur) sits exactly beside its point and the rest stack round it.
        const col = placed.filter((p) => p.side === side && p.k > 0.02 && p.vis > 0).sort((p, q) => p.y - q.y);
        const want = col.map((p) => p.y);
        for (let i = 1; i < col.length; i++) col[i].y = Math.max(col[i].y, col[i - 1].y + (col[i - 1].h + col[i].h) / 2 + GAP);
        let start = 0;
        for (let i = 1; i <= col.length; i++) {
          const joined = i < col.length && col[i].y - want[i] > 0.01;
          if (joined) continue;
          const run = col.slice(start, i);
          const heart = run.findIndex((p) => p.id === "woraiyur");
          const shift = heart >= 0 ? want[start + heart] - run[heart].y : -run.reduce((s, p, k) => s + (p.y - want[start + k]), 0) / run.length;
          run.forEach((p) => (p.y += shift));
          start = i;
        }
      }
      for (const p of placed) {
        p.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        p.el.style.opacity = p.vis > 0 ? String(p.k) : "0";
        p.el.dataset.side = p.side;
        if (p.vis > 0 && p.k > 0.02 && Math.hypot(p.x - p.px, p.y - p.py) > 22) {
          g.strokeStyle = `rgba(255, 236, 180, ${0.35 * p.k})`;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(p.px, p.py);
          g.lineTo(p.x + (p.side === "left" ? 3 : -3), p.y);
          g.stroke();
        }
      }
      // A glint of the dawn on the rim.
      const rim = g.createRadialGradient(cx + R * 0.5, cy - R * 0.5, R * 0.1, cx, cy, R);
      rim.addColorStop(0, "rgba(255, 220, 160, 0.06)");
      rim.addColorStop(1, "rgba(255, 220, 160, 0)");
      g.fillStyle = rim;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();
      // Hand the canvas's own idea of where the places are to anyone who asks (labels, tests).
      c.dataset.lit = lv.toFixed(3);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <div className="at-globe-wrap" aria-hidden>
      <canvas ref={canvas} className="at-globe" />
      <div ref={labels} className="at-globe-labels">
        {ORDER.map((id) => (
          <span key={id} className="at-globe-label" data-place={id} data-heart={id === "woraiyur" || undefined}>
            {P[id].name}
          </span>
        ))}
      </div>
    </div>
  );
}
