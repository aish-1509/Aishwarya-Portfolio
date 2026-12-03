/**
 * The Kaveri's own map (Kaveri.tsx): projection, the river's drawn course, the coast, the relief, the landmarks and
 * the camera's stops — all from real data, computed once, the same on the server and in the browser (plain
 * arithmetic, rounded to 0.1 unit ≈ 11 m, so the two always agree).
 *
 * Projection: equirectangular, 1000 units to a degree of latitude, longitude scaled by cos 11.5° (the basin's middle).
 * Course: src/content/kaveri-geo.ts (World Data Bank II; the reservoirs from GSHHG). Its vertices are joined by a
 * centripetal Catmull–Rom curve (which never loops or overshoots) — a drawing of the same line, never a new one. The
 * last vertex of the lower course lies just past the Natural Earth coast, so the course is cut where it meets it.
 * Coast: Natural Earth land (LAND in geo.ts, the atlas's own), clipped to the basin's surroundings.
 */
import { GEO, LAND } from "@/content/geo";
import { KAVERI_LOWER, KAVERI_MIDDLE, KAVERI_UPPER, KOLLIDAM, KRS, METTUR, type LonLat } from "@/content/kaveri-geo";

export type XY = [number, number];

/* ---------------------------------------------------------------- projection */
export const KX = 0.98;
export const S = 1000;
const LON0 = 72;
const LAT1 = 16.5;
export const proj = (lon: number, lat: number): XY => [(lon - LON0) * KX * S, (LAT1 - lat) * S];
/** Kilometres per unit (a thousandth of a degree of latitude). */
export const KM = 0.11132;
const r1 = (v: number) => Math.round(v * 10) / 10;
const f1 = (v: number) => String(r1(v));
/** The camera never looks outside this (the land is clipped a little beyond it). */
export const WORLD = { x0: proj(73.2, 0)[0], x1: proj(82.6, 0)[0], y0: proj(0, 15.7)[1], y1: proj(0, 7.4)[1] };

/* ---------------------------------------------------------------- geometry helpers */
const dist = (a: XY, b: XY) => Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));

/** Centripetal Catmull–Rom through `p`, sampled about every `step` units (vertices kept). */
export function smooth(p: readonly XY[], step = 8): XY[] {
  if (p.length < 3) return p.map((q) => [q[0], q[1]]);
  const out: XY[] = [[p[0][0], p[0][1]]];
  const at = (i: number): XY => {
    if (i < 0) return [2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]];
    if (i >= p.length) return [2 * p[p.length - 1][0] - p[p.length - 2][0], 2 * p[p.length - 1][1] - p[p.length - 2][1]];
    return p[i] as XY;
  };
  for (let i = 0; i < p.length - 1; i++) {
    const P0 = at(i - 1);
    const P1 = at(i);
    const P2 = at(i + 1);
    const P3 = at(i + 2);
    const t0 = 0;
    const t1 = t0 + Math.sqrt(dist(P0, P1)) + 1e-9;
    const t2 = t1 + Math.sqrt(dist(P1, P2)) + 1e-9;
    const t3 = t2 + Math.sqrt(dist(P2, P3)) + 1e-9;
    const n = Math.max(1, Math.min(14, Math.ceil(dist(P1, P2) / step)));
    for (let k = 1; k <= n; k++) {
      if (k === n) {
        out.push([P2[0], P2[1]]);
        break;
      }
      const t = t1 + ((t2 - t1) * k) / n;
      const mix = (a: XY, b: XY, ta: number, tb: number): XY => [((tb - t) * a[0] + (t - ta) * b[0]) / (tb - ta), ((tb - t) * a[1] + (t - ta) * b[1]) / (tb - ta)];
      const A1 = mix(P0, P1, t0, t1);
      const A2 = mix(P1, P2, t1, t2);
      const A3 = mix(P2, P3, t2, t3);
      const B1 = mix(A1, A2, t0, t2);
      const B2 = mix(A2, A3, t1, t3);
      out.push(mix(B1, B2, t1, t2));
    }
  }
  return out;
}

const pathD = (pts: readonly XY[], close = false) => pts.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join("") + (close ? "Z" : "");

/** A polyline measured: its points (rounded as drawn), cumulative lengths, total. */
export type Line = { pts: XY[]; cum: Float64Array; len: number; d: string };
function line(pts: readonly XY[]): Line {
  const r = pts.map((q) => [r1(q[0]), r1(q[1])] as XY);
  const cum = new Float64Array(r.length);
  for (let i = 1; i < r.length; i++) cum[i] = cum[i - 1] + dist(r[i - 1], r[i]);
  return { pts: r, cum, len: cum[r.length - 1], d: pathD(r) };
}
/** The point `s` along a line (clamped), and its direction. */
export function along(l: Line, s: number): { p: XY; dir: XY } {
  const n = l.pts.length;
  if (s <= 0) return { p: l.pts[0], dir: unit(l.pts[0], l.pts[1]) };
  if (s >= l.len) return { p: l.pts[n - 1], dir: unit(l.pts[n - 2], l.pts[n - 1]) };
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (l.cum[m] <= s) lo = m;
    else hi = m;
  }
  const a = l.pts[lo];
  const b = l.pts[hi];
  const t = (s - l.cum[lo]) / (l.cum[hi] - l.cum[lo] || 1);
  return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dir: unit(a, b) };
}
function unit(a: XY, b: XY): XY {
  const d = dist(a, b) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
}
/** The nearest point of a line to `q`: its distance along the line and how far off it lies. */
export function nearest(l: Line, q: XY): { s: number; d: number } {
  let best = { s: 0, d: Infinity };
  for (let i = 0; i < l.pts.length - 1; i++) {
    const a = l.pts[i];
    const b = l.pts[i + 1];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L));
    const d = dist(q, [a[0] + dx * t, a[1] + dy * t]);
    if (d < best.d) best = { s: l.cum[i] + Math.sqrt(L) * t, d };
  }
  return best;
}

/* ---------------------------------------------------------------- the coast (Natural Earth, as the atlas draws it) */
const F = GEO.frame;
const CLIP = { w: 72.2, e: 84, s: 6.2, n: 16.3 };
function clipRing(pts: LonLat[]): LonLat[] {
  type P = LonLat;
  const at = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const edge = (ps: P[], inside: (q: P) => boolean, cross: (a: P, b: P) => P) => {
    const out: P[] = [];
    for (let i = 0; i < ps.length; i++) {
      const a = ps[i];
      const b = ps[(i + 1) % ps.length];
      if (inside(a)) out.push(a);
      if (inside(a) !== inside(b)) out.push(cross(a, b));
    }
    return out;
  };
  let p = pts;
  p = edge(p, (q) => q[0] >= CLIP.w, (a, b) => at(a, b, (CLIP.w - a[0]) / (b[0] - a[0])));
  p = edge(p, (q) => q[0] <= CLIP.e, (a, b) => at(a, b, (CLIP.e - a[0]) / (b[0] - a[0])));
  p = edge(p, (q) => q[1] >= CLIP.s, (a, b) => at(a, b, (CLIP.s - a[1]) / (b[1] - a[1])));
  p = edge(p, (q) => q[1] <= CLIP.n, (a, b) => at(a, b, (CLIP.n - a[1]) / (b[1] - a[1])));
  return p;
}
function landRings(): XY[][] {
  const rings: XY[][] = [];
  for (const chunk of LAND.split("M")) {
    if (!chunk.trim()) continue;
    const pts = chunk
      .replace(/Z\s*$/, "")
      .split("L")
      .map((s) => s.trim().split(/\s+/).map(Number))
      .map(([x, y]) => [x / (F.k * F.scale) + F.lon0, F.lat1 - y / F.scale] as LonLat);
    if (!pts.some(([lo, la]) => lo > CLIP.w && lo < CLIP.e && la > CLIP.s && la < CLIP.n)) continue;
    const c = clipRing(pts);
    if (c.length >= 3) rings.push(c.map(([lo, la]) => proj(lo, la)));
  }
  return rings;
}
const inPoly = (q: XY, poly: readonly XY[]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a[1] > q[1] !== b[1] > q[1] && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};
/** Where segment a→b first leaves the polygon (a inside): the crossing nearest a. */
function exitPoint(a: XY, b: XY, poly: readonly XY[]): XY {
  let best: XY = b;
  let bt = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const p = poly[j];
    const q = poly[i];
    const rx = b[0] - a[0];
    const ry = b[1] - a[1];
    const sx = q[0] - p[0];
    const sy = q[1] - p[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-12) continue;
    const t = ((p[0] - a[0]) * sy - (p[1] - a[1]) * sx) / den;
    const u = ((p[0] - a[0]) * ry - (p[1] - a[1]) * rx) / den;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1 && t < bt) {
      bt = t;
      best = [a[0] + rx * t, a[1] + ry * t];
    }
  }
  return best;
}

/* ---------------------------------------------------------------- the places along it */
export type View = "geo" | "culture";
export type Kind = "source" | "confluence" | "reservoir" | "island" | "falls" | "gorge" | "city" | "dam" | "divide" | "temple" | "heart" | "anicut" | "town" | "mouth";
export type Mark = {
  id: string;
  name: string;
  lon: number;
  lat: number;
  kind: Kind;
  /** Which views show its marker. */
  views: View[];
  /** Where it is — the caption's kicker. */
  where: string;
  /** What it is, geographically — and (where it differs) culturally. */
  geo: string;
  culture?: string;
  /** Her story, kept apart from the geography — only what the page already says. */
  story?: string;
  storyHref?: string;
  storyLabel?: string;
  /** How it touches the river: on the main stream (± km), the island between the branches, a reservoir, or off it. */
  on: "main" | "island" | "krs" | "mettur" | "off";
  reach?: number;
  /** Shown only when the view spans less than this (degrees). */
  within?: number;
  /** Label priority — higher keeps its name when names would collide. */
  pri: number;
  side?: "r" | "l" | "t" | "b";
};

export const MARKS: Mark[] = [
  { id: "talakaveri", name: "Talakaveri", lon: 75.4925, lat: 12.3856, kind: "source", views: ["geo", "culture"], where: "The source · Kodagu, Karnataka", geo: "The Kaveri rises here, in the Brahmagiri hills of Kodagu — a sacred spring and temple tank.", on: "main", reach: 6, pri: 10, side: "l" },
  { id: "bhagamandala", name: "Bhagamandala", lon: 75.533, lat: 12.386, kind: "confluence", views: ["geo"], where: "Kodagu, Karnataka", geo: "A few kilometres down, at Bhagamandala, the young river is joined by the Kannike.", on: "main", reach: 3, within: 1.6, pri: 5, side: "b" },
  { id: "krs", name: "Krishna Raja Sagara", lon: 76.5728, lat: 12.4244, kind: "reservoir", views: ["geo"], where: "Near Mysore, Karnataka", geo: "The KRS reservoir, built across the river near Mysore in the twentieth century.", on: "krs", pri: 7, side: "b" },
  { id: "srirangapatna", name: "Srirangapatna", lon: 76.6826, lat: 12.4227, kind: "island", views: ["geo", "culture"], where: "An island town · Karnataka", geo: "An island town in the river, with its Ranganathaswamy temple.", culture: "An island town in the river, with its Ranganathaswamy temple — one of the Kaveri’s island temples to Ranganatha.", on: "main", reach: 4, within: 3.2, pri: 6, side: "t" },
  { id: "shivanasamudra", name: "Shivanasamudra", lon: 77.17, lat: 12.297, kind: "falls", views: ["geo", "culture"], where: "Falls · Karnataka", geo: "The river divides round an island here, and falls.", culture: "The river divides round an island here and falls — and the island holds a temple to Ranganatha.", on: "main", reach: 4, pri: 7, side: "t" },
  { id: "mekedatu", name: "Mekedatu", lon: 77.44, lat: 12.264, kind: "gorge", views: ["geo"], where: "A gorge · Karnataka", geo: "Mekedatu, “the goat’s leap”: the river runs through a narrow gorge. Near here it passes closest to Bangalore — about 78 km to the south of the city.", on: "main", reach: 4, pri: 6, side: "b" },
  { id: "bangalore", name: "Bangalore", lon: GEO.places.bangalore.lon, lat: GEO.places.bangalore.lat, kind: "city", views: ["geo", "culture"], where: "Karnataka · not on the river", geo: "Bangalore is not on the Kaveri. The river’s nearest reach, near Mekedatu, is about 78 km to the south — but much of the city’s drinking water is pumped up from it.", story: "Where I was born, and where my family’s story continued.", storyHref: "#beginnings", storyLabel: "Bangalore, in my story", on: "off", reach: 5, pri: 9, side: "r" },
  { id: "hogenakkal", name: "Hogenakkal", lon: 77.776, lat: 12.119, kind: "falls", views: ["geo"], where: "Into Tamil Nadu", geo: "Hogenakkal, “smoking rocks”: falls where the river comes into Tamil Nadu, known for its round coracles.", on: "main", reach: 4, pri: 7, side: "r" },
  { id: "mettur", name: "Mettur", lon: 77.801, lat: 11.798, kind: "dam", views: ["geo"], where: "Tamil Nadu", geo: "The Mettur dam, completed in 1934, holds back the river’s great reservoir in Tamil Nadu.", on: "mettur", pri: 7, side: "r" },
  { id: "bhavani", name: "Bhavani", lon: 77.683, lat: 11.446, kind: "confluence", views: ["geo"], where: "Tamil Nadu", geo: "At the town of Bhavani, the Bhavani river joins the Kaveri.", on: "main", reach: 4, pri: 5, side: "l" },
  { id: "mukkombu", name: "Mukkombu", lon: 78.598, lat: 10.877, kind: "divide", views: ["geo"], where: "The Upper Anicut · Tamil Nadu", geo: "Here the river divides: the Kollidam to the north, the Kaveri to the south — with Srirangam island between them.", on: "main", reach: 3, within: 1.7, pri: 6, side: "l" },
  { id: "srirangam", name: "Srirangam", lon: GEO.places.srirangam.lon, lat: GEO.places.srirangam.lat, kind: "island", views: ["geo", "culture"], where: "An island in the river · Tiruchirappalli", geo: "An island between the Kaveri and the Kollidam, home to the Sri Ranganathaswamy temple.", culture: "An island between the Kaveri and the Kollidam, home to the Sri Ranganathaswamy temple — one of the Kaveri’s island temples to Ranganatha.", story: "Across the river from Woraiyur, and joined to it by temple tradition.", storyHref: "#srirangam-step", storyLabel: "Srirangam, in my story", on: "island", pri: 9, side: "t" },
  { id: "thiruvanaikaval", name: "Thiruvanaikaval", lon: GEO.places.thiruvanaikaval.lon, lat: GEO.places.thiruvanaikaval.lat, kind: "temple", views: ["geo", "culture"], where: "On Srirangam island", geo: "On the same island: the Jambukeswarar temple at Thiruvanaikaval.", on: "island", within: 0.5, pri: 6, side: "r" },
  { id: "woraiyur", name: "Woraiyur", lon: GEO.places.woraiyur.lon, lat: GEO.places.woraiyur.lat, kind: "heart", views: ["geo", "culture"], where: "Uraiyur · on the south bank at Tiruchirappalli", geo: "On the south bank at Tiruchirappalli — Uraiyur, an early capital of the Cholas.", story: "My family’s ancestral place: both sides of my family come from Woraiyur, the home of the Kamalavalli Nachiyar temple.", storyHref: "#woraiyur-step", storyLabel: "Woraiyur, in my story", on: "main", reach: 2.5, pri: 10, side: "b" },
  { id: "kallanai", name: "Kallanai", lon: 78.819, lat: 10.83, kind: "anicut", views: ["geo", "culture"], where: "The Grand Anicut · Tamil Nadu", geo: "The Grand Anicut, attributed to the Chola king Karikalan nearly two thousand years ago — and still in use.", on: "main", reach: 3, within: 1.7, pri: 7, side: "b" },
  { id: "thiruvaiyaru", name: "Thiruvaiyaru", lon: 79.103, lat: 10.88, kind: "town", views: ["geo", "culture"], where: "Thanjavur district", geo: "A town on the Kaveri whose name means “five rivers”.", on: "main", reach: 3, within: 1.7, pri: 5, side: "t" },
  { id: "thanjavur", name: "Thanjavur", lon: GEO.places.thanjavur.lon, lat: GEO.places.thanjavur.lat, kind: "temple", views: ["geo", "culture"], where: "In the delta · about 10 km from the main stream", geo: "In the delta, about 10 km from the main stream: the Brihadisvara Temple — the Big Temple — built by Rajaraja Chola I and completed around 1010 CE.", story: "A family visit to the Big Temple.", on: "off", reach: 4, pri: 8, side: "b" },
  { id: "kumbakonam", name: "Kumbakonam", lon: GEO.places.kumbakonam.lon, lat: GEO.places.kumbakonam.lat, kind: "temple", views: ["geo", "culture"], where: "In the delta · Thanjavur district", geo: "A temple town of the delta, on the Kaveri.", story: "My maternal grandfather’s town.", on: "main", reach: 3, pri: 8, side: "t" },
  { id: "mayiladuthurai", name: "Mayiladuthurai", lon: 79.653, lat: 11.102, kind: "town", views: ["geo"], where: "The lower delta", geo: "A town of the lower delta, on the Kaveri, near the sea.", on: "main", reach: 3, within: 1.7, pri: 4, side: "b" },
  { id: "poompuhar", name: "Poompuhar", lon: 79.855, lat: 11.143, kind: "mouth", views: ["geo", "culture"], where: "Kaveripoompattinam · the river’s mouth", geo: "Where the Kaveri meets the Bay of Bengal: Poompuhar, the ancient Chola port at the river’s mouth.", on: "main", reach: 5, pri: 8, side: "r" },
];
export const MARK: Record<string, Mark> = Object.fromEntries(MARKS.map((m) => [m.id, m]));

/** A camera: where it looks (lon, lat) and the box (degrees across, degrees down) that must fit. */
export type Cam = { lon: number; lat: number; w: number; h: number };
/** The river followed, stop by stop — each a place, and how close to be. */
export const STOPS: { id: string; short: string; cam: Cam }[] = [
  { id: "talakaveri", short: "Talakaveri", cam: { lon: 75.57, lat: 12.385, w: 0.55, h: 0.3 } },
  { id: "bhagamandala", short: "Bhagamandala", cam: { lon: 75.66, lat: 12.41, w: 0.75, h: 0.4 } },
  { id: "krs", short: "KRS", cam: { lon: 76.52, lat: 12.46, w: 0.44, h: 0.25 } },
  { id: "srirangapatna", short: "Srirangapatna", cam: { lon: 76.69, lat: 12.415, w: 0.32, h: 0.18 } },
  { id: "shivanasamudra", short: "Shivanasamudra", cam: { lon: 77.15, lat: 12.27, w: 0.42, h: 0.23 } },
  { id: "mekedatu", short: "Mekedatu", cam: { lon: 77.45, lat: 12.25, w: 0.4, h: 0.22 } },
  { id: "bangalore", short: "Bangalore", cam: { lon: 77.52, lat: 12.62, w: 0.8, h: 0.88 } },
  { id: "hogenakkal", short: "Hogenakkal", cam: { lon: 77.75, lat: 12.1, w: 0.34, h: 0.19 } },
  { id: "mettur", short: "Mettur", cam: { lon: 77.78, lat: 11.88, w: 0.44, h: 0.27 } },
  { id: "bhavani", short: "Bhavani", cam: { lon: 77.7, lat: 11.45, w: 0.36, h: 0.2 } },
  { id: "mukkombu", short: "Mukkombu", cam: { lon: 78.63, lat: 10.87, w: 0.26, h: 0.14 } },
  { id: "srirangam", short: "Srirangam", cam: { lon: 78.69, lat: 10.85, w: 0.17, h: 0.095 } },
  { id: "kallanai", short: "Kallanai", cam: { lon: 78.82, lat: 10.83, w: 0.22, h: 0.12 } },
  { id: "thiruvaiyaru", short: "Thiruvaiyaru", cam: { lon: 79.1, lat: 10.87, w: 0.24, h: 0.13 } },
  { id: "thanjavur", short: "Thanjavur", cam: { lon: 79.12, lat: 10.83, w: 0.32, h: 0.18 } },
  { id: "kumbakonam", short: "Kumbakonam", cam: { lon: 79.39, lat: 10.965, w: 0.26, h: 0.14 } },
  { id: "mayiladuthurai", short: "Mayiladuthurai", cam: { lon: 79.65, lat: 11.1, w: 0.28, h: 0.15 } },
  { id: "poompuhar", short: "Poompuhar", cam: { lon: 79.76, lat: 11.2, w: 0.44, h: 0.3 } },
];
/** The whole river, source to sea, with Bangalore. */
export const OVERVIEW: Cam = { lon: 77.66, lat: 11.83, w: 4.85, h: 2.62 };
/** From the river to the heart of it: the Kaveri → the Trichy region → Srirangam → Woraiyur. */
export const LADDER: { id: string; label: string; cam: Cam; mark?: string }[] = [
  { id: "river", label: "The Kaveri", cam: OVERVIEW },
  { id: "trichy", label: "The Trichy region", cam: { lon: 78.71, lat: 10.86, w: 0.56, h: 0.3 } },
  { id: "srirangam", label: "Srirangam", cam: { lon: 78.69, lat: 10.85, w: 0.17, h: 0.095 }, mark: "srirangam" },
  { id: "woraiyur", label: "Woraiyur", cam: { lon: 78.685, lat: 10.842, w: 0.09, h: 0.05 }, mark: "woraiyur" },
];
/** Two ways into the cultural view. */
export const THEMES: { id: string; label: string; cam: Cam; marks: string[]; title: string; text: string }[] = [
  { id: "ranganatha", label: "The Ranganatha islands", cam: { lon: 77.7, lat: 11.64, w: 2.5, h: 1.95 }, marks: ["srirangapatna", "shivanasamudra", "srirangam"], title: "Ranganatha, on the river’s islands", text: "Islands in the river hold temples to Ranganatha at Srirangapatna, at Shivanasamudra and at Srirangam." },
  { id: "chola", label: "The Chola landscape", cam: { lon: 79.27, lat: 10.97, w: 1.46, h: 0.62 }, marks: ["woraiyur", "kallanai", "thanjavur", "kumbakonam", "poompuhar"], title: "The Chola country", text: "The delta of the Kaveri was the Cholas’ heartland: Woraiyur an early capital, Kallanai attributed to Karikalan, Rajaraja Chola I’s Big Temple at Thanjavur, and Poompuhar their port at the river’s mouth." },
];

/* ---------------------------------------------------------------- the built map (once, on first use) */
export type Range = [number, number];
/** What lights when a place is chosen: stretches of the main course and of the Kollidam (in units along each), and reservoirs. */
export type Glow = { main: Range[]; kollidam: Range[]; res: ("krs" | "mettur")[] };
export type Area = { id: string; text: string; xy: XY; kind: "sea" | "state" | "range" | "district" | "town" | "region" | "chola"; rot?: number };
export type Built = {
  land: string;
  upper: Line;
  middle: Line;
  lower: Line;
  kollidam: Line;
  /** Where each line starts along the whole course (the two reservoirs are crossed straight). */
  s0: { upper: number; middle: number; lower: number; kollidam: number };
  total: number;
  krs: { d: string; s0: number; s1: number };
  mettur: { d: string; s0: number; s1: number };
  marks: Record<string, { xy: XY; s: number; glow: Glow; near?: XY; off?: number }>;
  grid: string;
  relief: { tone: "forest" | "plateau" | "hill" | "delta" | "plains"; cx: number; cy: number; rx: number; ry: number; rot: number }[];
  areas: Area[];
  names: { text: string; s: number; on: "main" | "kollidam" }[];
  /** Where the lower course meets the coast (its last vertex lies just past it), [lon, lat]. */
  mouth: LonLat;
};

const RELIEF: [Built["relief"][number]["tone"], number, number, number, number, number][] = [
  // The Western Ghats, forested, down the west of the map — Kodagu, Wayanad's edge, the Nilgiris, the hills to the south.
  ["forest", 75.0, 14.25, 0.34, 0.95, 12],
  ["forest", 75.28, 13.25, 0.3, 0.75, 14],
  ["forest", 75.58, 12.42, 0.3, 0.55, 18],
  ["forest", 75.9, 11.8, 0.3, 0.4, 35],
  ["forest", 76.25, 11.6, 0.34, 0.2, 10],
  ["forest", 76.68, 11.38, 0.38, 0.22, 0],
  ["forest", 76.98, 10.35, 0.32, 0.34, 0],
  ["forest", 77.45, 10.22, 0.32, 0.17, 0],
  ["forest", 77.25, 9.55, 0.26, 0.55, 10],
  // The plateau of Mysore and Bangalore.
  ["plateau", 76.75, 13.05, 1.5, 0.78, -8],
  ["plateau", 77.8, 13.25, 0.95, 0.55, 0],
  // Hills where the river leaves the plateau, and the lone hills of the Tamil Nadu plains.
  ["hill", 77.38, 11.98, 0.38, 0.16, 8],
  ["hill", 78.22, 11.8, 0.17, 0.11, 0],
  ["hill", 78.36, 11.27, 0.12, 0.1, 0],
  // The plains of Tamil Nadu, and the delta.
  ["plains", 78.15, 11.15, 1.0, 0.72, -12],
  ["delta", 79.36, 10.8, 0.56, 0.4, -12],
  ["delta", 79.63, 11.12, 0.3, 0.24, 0],
];
const AREAS: [string, string, number, number, Area["kind"], number?][] = [
  ["arabian", "Arabian Sea", 74.3, 12.05, "sea"],
  ["bay", "Bay of Bengal", 80.55, 11.7, "sea"],
  ["karnataka", "Karnataka", 76.5, 13.15, "state"],
  ["tamilnadu", "Tamil Nadu", 78.45, 11.6, "state"],
  ["kerala", "Kerala", 76.15, 10.95, "state"],
  ["ghats", "Western Ghats", 75.36, 12.95, "range", -70],
  ["nilgiris", "Nilgiris", 76.7, 11.33, "range"],
  ["kodagu", "Kodagu", 75.82, 12.24, "district"],
  ["mysore", "Mysore", 76.6394, 12.2958, "town"],
  ["trichy", "Tiruchirappalli", 78.705, 10.795, "town"],
  ["delta", "The Kaveri delta", 79.42, 10.66, "region"],
  ["chola", "The Chola heartland", 79.28, 10.6, "chola"],
];

let built: Built | null = null;
export function kaveri(): Built {
  if (built) return built;
  const rings = landRings();
  const lowerRaw = KAVERI_LOWER.map(([lo, la]) => proj(lo, la));
  // The lower course's last vertex lies just past this coast: end it where it meets the sea.
  const home = rings.find((r) => inPoly(lowerRaw[0], r));
  if (home) {
    let i = lowerRaw.length - 1;
    while (i > 0 && !inPoly(lowerRaw[i], home)) i--;
    if (i < lowerRaw.length - 1) lowerRaw.splice(i + 1, lowerRaw.length, exitPoint(lowerRaw[i], lowerRaw[i + 1], home));
  }
  const P = (l: readonly LonLat[]) => l.map(([lo, la]) => proj(lo, la));
  const upper = line(smooth(P(KAVERI_UPPER)));
  const middle = line(smooth(P(KAVERI_MIDDLE)));
  const lower = line(smooth(lowerRaw));
  const kollidam = line(smooth(P(KOLLIDAM)));
  const cross1 = dist(upper.pts[upper.pts.length - 1], middle.pts[0]);
  const cross2 = dist(middle.pts[middle.pts.length - 1], lower.pts[0]);
  const s0 = { upper: 0, middle: upper.len + cross1, lower: 0, kollidam: 0 };
  s0.lower = s0.middle + middle.len + cross2;
  s0.kollidam = s0.lower + nearest(lower, kollidam.pts[0]).s;
  const total = s0.lower + lower.len;
  const sOf = (q: XY) => {
    const a = nearest(upper, q);
    const b = nearest(middle, q);
    const c = nearest(lower, q);
    const best = [
      { s: a.s, d: a.d },
      { s: s0.middle + b.s, d: b.d },
      { s: s0.lower + c.s, d: c.d },
    ].sort((x, y) => x.d - y.d)[0];
    return best;
  };
  const km = (v: number) => v / KM;
  const krs = { d: pathD(P(KRS), true), s0: upper.len, s1: s0.middle };
  const mettur = { d: pathD(P(METTUR), true), s0: s0.middle + middle.len, s1: s0.lower };
  const marks: Built["marks"] = {};
  const mk = MARK.mukkombu;
  const ka = MARK.kallanai;
  for (const m of MARKS) {
    const xy = proj(m.lon, m.lat);
    const n = sOf(xy);
    const r = km(m.reach ?? 4);
    const glow: Glow = { main: [], kollidam: [], res: [] };
    if (m.on === "main" || m.on === "off") glow.main.push([n.s - r, n.s + r]);
    if (m.on === "island") {
      const a = sOf(proj(mk.lon, mk.lat)).s;
      const b = sOf(proj(ka.lon, ka.lat)).s;
      glow.main.push([a, b]);
      glow.kollidam.push([0, nearest(kollidam, proj(ka.lon, ka.lat)).s]);
    }
    if (m.on === "krs" || m.on === "mettur") {
      const res = m.on === "krs" ? krs : mettur;
      glow.res.push(m.on);
      glow.main.push([res.s0 - km(3), res.s1 + km(3)]);
    }
    const near = m.on === "off" ? courseAt({ upper, middle, lower, s0, total }, n.s) : undefined;
    marks[m.id] = { xy, s: n.s, glow, near, off: m.on === "off" ? n.d * KM : undefined };
  }
  let grid = "";
  for (let lon = 73; lon <= 83; lon += 0.5) grid += `M${f1(proj(lon, 0)[0])} ${f1(proj(0, 15.6)[1])}V${f1(proj(0, 7.5)[1])}`;
  for (let lat = 7.5; lat <= 15.5; lat += 0.5) grid += `M${f1(proj(73, 0)[0])} ${f1(proj(0, lat)[1])}H${f1(proj(83, 0)[0])}`;
  const relief = RELIEF.map(([tone, lon, lat, rx, ry, rot]) => {
    const [cx, cy] = proj(lon, lat);
    return { tone, cx: r1(cx), cy: r1(cy), rx: r1(rx * KX * S), ry: r1(ry * S), rot };
  });
  const areas = AREAS.map(([id, text, lon, lat, kind, rot]) => ({ id, text, xy: proj(lon, lat), kind, rot }));
  const names: Built["names"] = [
    // On the straighter reaches: towards the KRS, between Mekedatu and Hogenakkal, above Mukkombu, in the delta.
    { text: "Kaveri", s: km(118), on: "main" },
    { text: "Kaveri", s: km(318), on: "main" },
    { text: "Kaveri", s: km(528), on: "main" },
    { text: "Kaveri", s: km(648), on: "main" },
    { text: "Kollidam", s: km(58), on: "kollidam" },
  ];
  const end = lowerRaw[lowerRaw.length - 1];
  const mouth: LonLat = [end[0] / (KX * S) + LON0, LAT1 - end[1] / S];
  built = { land: rings.map((r) => pathD(r, true)).join(""), upper, middle, lower, kollidam, s0, total, krs, mettur, marks, grid, relief, areas, names, mouth };
  return built;
}
/** A point along the main course (the reservoirs crossed straight), and along the Kollidam. */
export function courseAt(b: Pick<Built, "upper" | "middle" | "lower" | "s0" | "total">, s: number): XY {
  const { upper, middle, lower, s0 } = b;
  const c = Math.max(0, Math.min(b.total, s));
  if (c < upper.len) return along(upper, c).p;
  if (c < s0.middle) {
    const a = upper.pts[upper.pts.length - 1];
    const t = (c - upper.len) / (s0.middle - upper.len || 1);
    return [a[0] + (middle.pts[0][0] - a[0]) * t, a[1] + (middle.pts[0][1] - a[1]) * t];
  }
  if (c < s0.middle + middle.len) return along(middle, c - s0.middle).p;
  if (c < s0.lower) {
    const a = middle.pts[middle.pts.length - 1];
    const t = (c - s0.middle - middle.len) / (s0.lower - s0.middle - middle.len || 1);
    return [a[0] + (lower.pts[0][0] - a[0]) * t, a[1] + (lower.pts[0][1] - a[1]) * t];
  }
  return along(lower, c - s0.lower).p;
}
