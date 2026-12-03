/**
 * Numbers that render identically on the server and in every browser.
 *
 * Transcendental Math functions (sin, cos, exp, log, pow…) are not exactly
 * specified by JavaScript, so V8 (Node, where pages prerender) and
 * JavaScriptCore (Safari) can disagree in the last bits — enough for React to
 * reject hydration. Anything they produce must be rounded before it reaches
 * markup, and pseudo-randomness must come from integer arithmetic only.
 */

/** Round to `places` decimals; never renders "-0". */
export const stable = (v: number, places = 2) => {
  const k = 10 ** places;
  const r = Math.round(v * k) / k;
  return r === 0 ? 0 : r;
};

/** Integer hash → [0, 1). Exact in every engine: `Math.imul` and shifts are fully specified. */
export const hash01 = (i: number) => {
  let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
