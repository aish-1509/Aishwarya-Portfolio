/**
 * Arrangement geometry for the career universe, in a virtual 1000 × 640 stage
 * (positions become percentages, so the stage can be any size). Pure and
 * deterministic — the same data always lands in the same place.
 */

import { chapters, domainWeights, KIND, type Chapter, type Kind } from "@/content/career";
import { domains } from "@/content/skills";

export const VW = 1000;
export const VH = 640;
export type XY = { x: number; y: number };
export type Layout = Record<string, XY>;

const year = (c: Chapter) => Number(c.start.slice(0, 4));

/* ------------------------------------------------------------- orbit */

/** A node's footprint (orb + label) in virtual units — what must never overlap. */
const FOOT = { w: 122, h: 86 };
const overlap = (a: XY, b: XY, w = FOOT.w, h = FOOT.h) =>
  Math.max(0, w - Math.abs(a.x - b.x)) * Math.max(0, h - Math.abs(a.y - b.y));

export const ORBIT = { cx: 500, cy: 302, stretch: 1.62 };
/** School starts before this year share one outer ring (the school years) instead of a ring each. */
const SCHOOL_BEFORE = 2022;
/**
 * One tilted ring per start year, newest innermost; the current role is the centre. The school years
 * (kindergarten, primary, NPS) share the outermost ring, labelled with their span.
 */
export const RINGS: { year: number; from: number; ry: number; label: string }[] = (() => {
  const starts = [...new Set(chapters.filter((c) => !c.now).map(year))].sort((a, b) => b - a);
  const recent = starts.filter((y) => y >= SCHOOL_BEFORE);
  const school = starts.filter((y) => y < SCHOOL_BEFORE);
  const RY = [104, 166, 212, 244, 270];
  const rings = recent.map((y, k) => ({ year: y, from: y, ry: RY[Math.min(k, RY.length - 1)], label: String(y) }));
  if (school.length) {
    const from = Math.min(...school);
    const to = Math.max(...school);
    rings.push({ year: to, from, ry: RY[Math.min(rings.length, RY.length - 1)], label: from === to ? String(to) : `${from}–${String(to).slice(2)}` });
  }
  return rings;
})();
const ringOf = (c: Chapter) => RINGS.findIndex((r) => year(c) >= r.from && year(c) <= r.year);
const onRing = (a: number, ry: number, rot: number): XY => ({
  x: ORBIT.cx + Math.cos(a + rot) * ry * ORBIT.stretch,
  y: ORBIT.cy + Math.sin(a + rot) * ry,
});

/**
 * Base angles: each ring's chapters evenly spaced (newest first, clockwise from
 * the top), and each ring turned to the offset that keeps its nodes clear of
 * every other ring's — checked across a full turn, since the orbit can be
 * dragged round. The rings turn together, so a clear layout stays clear.
 */
const ORBIT_ANGLES: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  const placed: { id: string; a: number; ry: number }[] = [];
  const turns = Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2);
  const centre = { x: ORBIT.cx, y: ORBIT.cy };
  const order = RINGS.map((_, k) => k).sort((a, b) => (a === 1 ? -1 : b === 1 ? 1 : a - b));
  for (const k of order) {
    const on = chapters.filter((c) => !c.now && ringOf(c) === k).sort((a, b) => b.start.localeCompare(a.start));
    const n = on.length;
    const step = (Math.PI * 2) / n;
    let best = 0;
    let bestScore = Infinity;
    for (let c = 0; c < 90; c++) {
      const off = -Math.PI / 2 + (c / 90) * step;
      let score = 0;
      for (const r of turns)
        on.forEach((_, i) => {
          const p = onRing(off + i * step, RINGS[k].ry, r);
          score += overlap(p, centre, 150, 110);
          placed.forEach((q) => (score += overlap(p, onRing(q.a, q.ry, r))));
        });
      if (score < bestScore) {
        bestScore = score;
        best = off;
      }
    }
    on.forEach((c, i) => {
      out[c.id] = best + i * step;
      placed.push({ id: c.id, a: best + i * step, ry: RINGS[k].ry });
    });
  }
  return out;
})();

export function orbitLayout(rot: number): Layout {
  const out: Layout = {};
  chapters.forEach((c) => {
    out[c.id] = c.now ? { x: ORBIT.cx, y: ORBIT.cy } : onRing(ORBIT_ANGLES[c.id], RINGS[ringOf(c)].ry, rot);
  });
  return out;
}

/** Where a month sits on the orbit — a clock-hand angle, on the radius of its year. */
export function orbitPoint(m: number, rot: number): XY {
  const y = Math.floor(m / 12);
  const mo = m % 12;
  if (nowStart !== null && m >= nowStart) return { x: ORBIT.cx, y: ORBIT.cy };
  // The school years all sit on their shared ring; later years interpolate between the rings either side.
  const outer = RINGS[RINGS.length - 1];
  if (y <= outer.year) return onRing(-Math.PI / 2 + (mo / 12) * Math.PI * 2, outer.ry, rot);
  const above = [...RINGS].reverse().find((r) => r.year >= y) ?? RINGS[0];
  const below = RINGS.find((r) => r.year <= y) ?? outer;
  const span = above.year - below.year || 1;
  const ry = above === below ? above.ry : below.ry + ((y - below.year) / span) * (above.ry - below.ry);
  return onRing(-Math.PI / 2 + (mo / 12) * Math.PI * 2, ry, rot);
}
const nowChapter = chapters.find((c) => c.now);
const nowStart = nowChapter ? Number(nowChapter.start.slice(0, 4)) * 12 + Number(nowChapter.start.slice(5, 7)) - 1 : null;

/** How crowded the orbit is at a rotation, for a stage of this size (overlap area, px²). */
export function orbitCrowding(rot: number, stageW: number, stageH: number) {
  const f = Math.min(1, Math.max(0.78, stageW / 888)); // nodes shrink with the stage
  const W = 100 * f;
  const H = 78 * f;
  const sx = stageW / VW;
  const sy = stageH / VH;
  const L = orbitLayout(rot);
  const pts = Object.values(L);
  let score = 0;
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++)
      score += Math.max(0, W - Math.abs(pts[i].x - pts[j].x) * sx) * Math.max(0, H - Math.abs(pts[i].y - pts[j].y) * sy);
  return score;
}

/** The rotation nearest `near` at which no two nodes overlap (or overlap least). */
export function cleanRotation(near: number, stageW: number, stageH: number) {
  let best = near;
  let bestScore = Infinity;
  for (let k = -360; k <= 360; k++) {
    const r = near + (k / 360) * Math.PI;
    const score = orbitCrowding(r, stageW, stageH) + Math.abs(r - near) * 0.5;
    if (score < bestScore) {
      bestScore = score;
      best = r;
    }
  }
  return best;
}

/* ------------------------------------------------------------- story */

/** Oldest to newest along a serpentine path — three rows, alternating direction, as even as the count allows. */
export const STORY_ORDER = [...chapters].sort((a, b) => a.start.localeCompare(b.start)).map((c) => c.id);
export const storyLayout: Layout = (() => {
  const n = STORY_ORDER.length;
  const rows = [0, 1, 2].map((r) => Math.floor(n / 3) + (r < n % 3 ? 1 : 0));
  const ys = [150, 330, 510];
  const out: Layout = {};
  let i = 0;
  rows.forEach((count, r) => {
    for (let k = 0; k < count && i < STORY_ORDER.length; k++, i++) {
      const u = count === 1 ? 0.5 : k / (count - 1);
      const x = 120 + (r % 2 ? 1 - u : u) * 760;
      out[STORY_ORDER[i]] = { x, y: ys[r] };
    }
  });
  return out;
})();

/** A smooth SVG path through the story nodes (Catmull-Rom → Bézier). */
export const storyPath = (() => {
  const P = STORY_ORDER.map((id) => storyLayout[id]);
  let d = `M${P[0].x},${P[0].y}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] ?? P[i];
    const p1 = P[i];
    const p2 = P[i + 1];
    const p3 = P[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 5, y: p1.y + (p2.y - p0.y) / 5 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 5, y: p2.y - (p3.y - p1.y) / 5 };
    d += ` C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`;
  }
  return d;
})();

/* ---------------------------------------------------------- clusters */

export const CLUSTER_BOXES: Record<Kind, { x: number; y: number; w: number; h: number }> = {
  industry: { x: 40, y: 54, w: 450, h: 262 },
  research: { x: 520, y: 54, w: 440, h: 262 },
  leadership: { x: 40, y: 350, w: 450, h: 252 },
  education: { x: 520, y: 350, w: 440, h: 252 },
};
export const clusterLayout: Layout = (() => {
  const out: Layout = {};
  (Object.keys(KIND) as Kind[]).forEach((k) => {
    const list = chapters.filter((c) => c.kind === k);
    const b = CLUSTER_BOXES[k];
    // Four in a row would overlap in a box this wide — they go two by two.
    const cols = list.length > 4 ? 3 : list.length === 4 ? 2 : list.length;
    const rows = Math.ceil(list.length / cols);
    list.forEach((c, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      out[c.id] = {
        x: b.x + (b.w * (col + 0.5)) / cols,
        y: b.y + 56 + ((b.h - 64) * (row + 0.5)) / rows,
      };
    });
  });
  return out;
})();

/* ----------------------------------------------------- constellation */

export const ANCHORS: Record<string, XY> = Object.fromEntries(
  domains.map((d, i) => {
    const a = -Math.PI / 2 + (i / domains.length) * Math.PI * 2;
    return [d.id, { x: 500 + Math.cos(a) * 420, y: 322 + Math.sin(a) * 262 }];
  }),
);

/** Each chapter sits between the domains its verified skills come from; then footprints are relaxed apart. */
export const constellationLayout: Layout = (() => {
  const home = chapters.map((c) => {
    const w = domainWeights(c);
    const total = w.reduce((a, b) => a + b, 0) || 1;
    let x = 0;
    let y = 0;
    domains.forEach((d, i) => {
      x += (w[i] / total) * ANCHORS[d.id].x;
      y += (w[i] / total) * ANCHORS[d.id].y;
    });
    return { x: 500 + (x - 500) * 0.66, y: 322 + (y - 322) * 0.66 };
  });
  const p = home.map((h) => ({ ...h }));
  const anchors = Object.values(ANCHORS);
  for (let it = 0; it < 500; it++) {
    for (let i = 0; i < p.length; i++) {
      for (let j = i + 1; j < p.length; j++) {
        const dx = p[j].x - p[i].x;
        const dy = p[j].y - p[i].y;
        const ox = FOOT.w - Math.abs(dx);
        const oy = FOOT.h - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        if (ox / FOOT.w < oy / FOOT.h) {
          const s = Math.sign(dx) || (i % 2 ? 1 : -1);
          p[i].x -= (s * ox) / 2;
          p[j].x += (s * ox) / 2;
        } else {
          const s = Math.sign(dy) || (j % 2 ? 1 : -1);
          p[i].y -= (s * oy) / 2;
          p[j].y += (s * oy) / 2;
        }
      }
      // Domain labels are fixed obstacles.
      anchors.forEach((a) => {
        const dx = p[i].x - a.x;
        const dy = p[i].y - a.y;
        const ox = 150 - Math.abs(dx);
        const oy = 74 - Math.abs(dy);
        if (ox > 0 && oy > 0) {
          if (ox / 150 < oy / 74) p[i].x += (Math.sign(dx) || 1) * ox;
          else p[i].y += (Math.sign(dy) || 1) * oy;
        }
      });
    }
    p.forEach((q, i) => {
      q.x += (home[i].x - q.x) * 0.006;
      q.y += (home[i].y - q.y) * 0.006;
      q.x = Math.min(930, Math.max(70, q.x));
      q.y = Math.min(566, Math.max(48, q.y));
    });
  }
  return Object.fromEntries(chapters.map((c, i) => [c.id, p[i]]));
})();

export function layoutFor(arrangement: "orbit" | "constellation" | "clusters" | "story", rot: number): Layout {
  if (arrangement === "orbit") return orbitLayout(rot);
  if (arrangement === "story") return storyLayout;
  if (arrangement === "clusters") return clusterLayout;
  return constellationLayout;
}

/** "2025–26", "2026 – now", "2015–22". */
export const yearsOf = (c: Chapter) => {
  const s = year(c);
  if (!c.end) return `${s} – now`;
  const e = Number(c.end.slice(0, 4));
  return s === e ? `${s}` : `${s}–${String(e).slice(2)}`;
};
