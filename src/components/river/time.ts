/**
 * Time for the career river — chronological order, honest durations, the
 * swimlanes, the concurrency river and the Time Lens. Pure and deterministic:
 * every position comes from a chapter's own start and end months
 * (src/content/experience.ts, profile.ts). Nothing here invents a date; where
 * a chapter is only dated to the year, it says so.
 */

import { chapters, KIND, month, monthLabel, type Chapter, type Kind } from "@/content/career";

const ongoingKey = (c: Chapter) => (c.end ? month(c.end) : Number.MAX_SAFE_INTEGER);

/** Oldest → newest. Time runs left to right everywhere on the site. */
export const ORDER: Chapter[] = chapters
  .map((c, i) => ({ c, i }))
  .sort((a, b) => month(a.c.start) - month(b.c.start) || ongoingKey(a.c) - ongoingKey(b.c) || b.i - a.i)
  .map(({ c }) => c);

export const N = ORDER.length;
export const NEWEST = N - 1;
export const indexOf = (id: string) => ORDER.findIndex((c) => c.id === id);

/* ------------------------------------------------------------ dates */

const MONTH_NAME = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/;

/** "month" when the verified period names months; "year" when it only names years. */
export const precisionOf = (c: Chapter): "month" | "year" => (MONTH_NAME.test(c.period) ? "month" : "year");

/** This month as a fractional month index (2026-11-07 → Nov 2026 + 0.2). Client only. */
export const presentAt = (d: Date) => d.getFullYear() * 12 + d.getMonth() + (d.getDate() - 1) / 31;

/** The latest month the data reaches — a deterministic "present" for the server. */
export const dataPresent = () => Math.max(...chapters.map((c) => month(c.end ?? c.start) + 1));

/** A chapter's span in continuous months: [a, b) — `b` is the end of its last month, or now. */
export const spanOf = (c: Chapter, present: number) => ({
  a: month(c.start),
  b: c.end ? month(c.end) + 1 : Math.max(present, month(c.start) + 1),
});

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Duration, honestly: months when the record has them, "about N years" when it only has years. */
export function duration(c: Chapter, present: number): { short: string; long: string } {
  if (precisionOf(c) === "year") {
    const y = Number((c.end ?? String(Math.floor(present / 12))).slice(0, 4)) - Number(c.start.slice(0, 4));
    const long = y <= 1 ? "about a year" : `about ${y} years`;
    return { short: y <= 1 ? "≈ 1 yr" : `≈ ${y} yrs`, long };
  }
  // A finished role counts its months inclusively; an ongoing one only the months fully elapsed.
  const n = Math.max(1, c.end ? month(c.end) - month(c.start) + 1 : Math.floor(present - month(c.start)));
  const y = Math.floor(n / 12);
  const m = n % 12;
  const short = [y ? `${y} yr${y > 1 ? "s" : ""}` : "", m ? `${m} mo${m > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ");
  const long = [y ? plural(y, "year", "years") : "", m ? plural(m, "month", "months") : ""].filter(Boolean).join(" ");
  return c.end ? { short, long } : { short: `${short} so far`, long: `${long} so far` };
}

/** "Dec 2025 – Jul 2026", "Sep 2026 – now", "2022 – 2023" (the verified label when only years are known). */
export function datesOf(c: Chapter) {
  if (precisionOf(c) === "year") return c.period;
  const a = monthLabel(month(c.start));
  if (!c.end) return `${a} – now`;
  const b = monthLabel(month(c.end));
  return a === b ? a : `${a} – ${b}`;
}

/** The kicker on a card and its canvas: "Industry · Dec 2025 – Jul 2026", "Now · since Sep 2026". */
export const kickerOf = (c: Chapter) => (c.now ? `Now · since ${monthLabel(month(c.start))}` : `${KIND[c.kind].label} · ${datesOf(c)}`);

/** "2025–26", "2026–now", "2015–22". */
export function yearsOf(c: Chapter) {
  const s = c.start.slice(0, 4);
  if (!c.end) return `${s}–now`;
  const e = c.end.slice(0, 4);
  return s === e ? s : `${s}–${e.slice(2)}`;
}

/* ------------------------------------------------------------ lanes */

export const LANE_KINDS: Kind[] = ["industry", "research", "leadership", "education"];

/**
 * Swimlanes by kind. Within a kind, chapters share a lane when they don't
 * overlap in time (with a month of air), so every overlap is visible.
 */
export const LANES = (() => {
  const laneOf: number[] = new Array(N).fill(0);
  const lanes: { kind: Kind; sub: number }[] = [];
  LANE_KINDS.forEach((kind) => {
    const ends: number[] = [];
    const base = lanes.length;
    ORDER.forEach((c, k) => {
      if (c.kind !== kind) return;
      const a = month(c.start);
      const b = c.end ? month(c.end) : Number.MAX_SAFE_INTEGER;
      let sub = ends.findIndex((e) => a >= e + 2);
      if (sub < 0) sub = ends.length;
      ends[sub] = b;
      laneOf[k] = base + sub;
    });
    ends.forEach((_, sub) => lanes.push({ kind, sub }));
  });
  return { laneOf, lanes };
})();

/* ------------------------------------------------------------ scale */

export const LO = Math.min(...chapters.map((c) => Number(c.start.slice(0, 4)))) * 12; // January of the first year

export type Lens = { a: number; b: number; share: number; amt: number };

/**
 * Proportional time (every month the same width), optionally blended toward a
 * lens that gives the window [a, b) `share` of the width. Both maps are
 * piecewise linear with breaks at a and b, so their blend is too — and stays
 * monotonic, so order and overlaps are always preserved.
 */
export function makeScale(lo: number, hi: number, lens: Lens | null) {
  const span = hi - lo;
  const lin = (m: number) => (m - lo) / span;
  if (!lens || lens.amt <= 0.0005) {
    return { x: lin, m: (u: number) => lo + u * span, mag: () => 1 };
  }
  const a = Math.max(lo, Math.min(hi, lens.a));
  const b = Math.max(a + 0.5, Math.min(hi, lens.b));
  const outside = a - lo + (hi - b);
  const s1 = outside > 0 ? ((a - lo) / outside) * (1 - lens.share) : 0;
  const s2 = s1 + lens.share;
  const lensed = (m: number) =>
    m <= a ? (a > lo ? ((m - lo) / (a - lo)) * s1 : 0) : m <= b ? s1 + ((m - a) / (b - a)) * lens.share : s2 + (hi > b ? ((m - b) / (hi - b)) * (1 - s2) : 0);
  const t = Math.min(1, lens.amt);
  const x = (m: number) => lin(m) + (lensed(m) - lin(m)) * t;
  // Inverse: x is linear on each of the three pieces — invert piece by piece.
  const knots = [lo, a, b, hi].map((m) => ({ m, u: x(m) }));
  const m = (u: number) => {
    for (let i = 0; i < 3; i++) {
      const p = knots[i];
      const q = knots[i + 1];
      if (u <= q.u || i === 2) return q.u === p.u ? p.m : p.m + ((u - p.u) / (q.u - p.u)) * (q.m - p.m);
    }
    return hi;
  };
  // Local magnification relative to proportional time (for the lens badge).
  const mag = (mm: number) => {
    const d = 0.25;
    return (x(mm + d) - x(mm - d)) / ((2 * d) / span);
  };
  return { x, m, mag };
}

export type Scale = ReturnType<typeof makeScale>;

/** The window the lens magnifies for a chapter: the chapter itself (or its latest stretch), with context either side. */
export function lensWindow(c: Chapter, present: number, lo: number, hi: number, len = 18): [number, number] {
  const { a, b } = spanOf(c, present);
  const mid = b - a <= len * 0.8 ? (a + b) / 2 : b - len * 0.3;
  let wa = mid - len / 2;
  let wb = mid + len / 2;
  if (wa < lo) [wa, wb] = [lo, lo + len];
  if (wb > hi) [wa, wb] = [hi - len, hi];
  return [wa, wb];
}

/* ------------------------------------------------------------ the river */

/** How many chapters ran in each month — the width of the river. Smoothed for an organic edge. */
export function concurrency(present: number, lo: number, hi: number) {
  const months = Math.ceil(hi - lo);
  const raw = Array.from({ length: months + 1 }, (_, i) => {
    const m = lo + i + 0.5;
    return ORDER.reduce((n, c) => {
      const s = spanOf(c, present);
      return n + (s.a <= m && m < s.b ? 1 : 0);
    }, 0);
  });
  const k = [0.06, 0.24, 0.4, 0.24, 0.06];
  const smooth = raw.map((_, i) => k.reduce((s, w, j) => s + w * (raw[Math.min(raw.length - 1, Math.max(0, i + j - 2))] ?? 0), 0));
  return { raw, smooth, max: Math.max(...raw) };
}

export const yearTicks = (lo: number, hi: number) => {
  const out: number[] = [];
  for (let y = Math.ceil(lo / 12); y * 12 <= hi; y++) out.push(y * 12);
  return out;
};
