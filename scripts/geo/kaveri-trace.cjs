const fs = require("fs");
const L = JSON.parse(fs.readFileSync("/tmp/aa-geo/wdb_south.json", "utf8")).map((l) => l.pts);
const lakes = JSON.parse(fs.readFileSync("/tmp/aa-geo/lakes.json", "utf8"));
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const nearestIdx = (pts, p) => pts.reduce((bi, q, i) => (d2(q, p) < d2(pts[bi], p) ? i : bi), 0);
// Where the branches leave line 19 (Mukkombu) and line 24 (near Kumbakonam), and where 21 leaves 20 (Kallanai).
const mukk = L[20][0], kall = L[21][0], kum = L[26][0];
const i19 = nearestIdx(L[19], mukk), i20 = nearestIdx(L[20], kall), i24 = nearestIdx(L[24], kum);
console.log("split 19 at", i19, L[19][i19], "d", Math.sqrt(d2(L[19][i19], mukk)).toFixed(4));
console.log("split 20 at", i20, L[20][i20], "d", Math.sqrt(d2(L[20][i20], kall)).toFixed(4));
console.log("split 24 at", i24, L[24][i24], "d", Math.sqrt(d2(L[24][i24], kum)).toFixed(4));
const join = (...parts) => parts.reduce((a, p) => (a.length && d2(a[a.length - 1], p[0]) < 1e-10 ? a.concat(p.slice(1)) : a.concat(p)), []);
// Upper course (Talakaveri → KRS), middle (KRS dam → Mettur), lower (Mettur dam → the sea at Poompuhar).
const upper = join(L[2], L[4]);
const middle = join(L[3], L[6], L[14]);
const lower = join(L[13], L[15], L[19].slice(0, i19 + 1), L[20].slice(0, i20 + 1), L[21], L[24].slice(0, i24 + 1), L[26], L[18]);
const kollidam = join(L[19].slice(i19), L[22], L[17]);
// Douglas–Peucker
function dp(pts, eps) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  let im = 0, dm = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]; const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    const d = Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
    if (d > dm) { dm = d; im = i; }
  }
  if (dm <= eps) return [a, b];
  return dp(pts.slice(0, im + 1), eps).slice(0, -1).concat(dp(pts.slice(im), eps));
}
const E = 0.0025;
const r = (pts) => dp(pts, E).map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]);
const krs = lakes.find((l) => l.pts[0][0] < 77), met = lakes.find((l) => l.pts[0][0] > 77);
const out = { upper: r(upper), middle: r(middle), lower: r(lower), kollidam: r(kollidam), krs: dp(krs.pts, 0.0015).map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]), mettur: dp(met.pts, 0.0015).map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]) };
for (const [k, v] of Object.entries(out)) console.log(k, v.length, "pts", JSON.stringify(v[0]), "→", JSON.stringify(v[v.length - 1]));
// length of the course (haversine), counting straight across the two reservoirs
const hav = (a, b) => { const R = 6371, t = Math.PI / 180; const dLa = (b[1] - a[1]) * t, dLo = (b[0] - a[0]) * t; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[1] * t) * Math.cos(b[1] * t) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const len = (p) => p.slice(1).reduce((s, q, i) => s + hav(p[i], q), 0);
const all = [...upper, ...middle, ...lower];
console.log("course km (full-res, incl. reservoir gaps)", len(all).toFixed(0), " parts:", len(upper).toFixed(0), len(middle).toFixed(0), len(lower).toFixed(0), " kollidam", len(kollidam).toFixed(0));
fs.writeFileSync("/tmp/aa-geo/kaveri.json", JSON.stringify(out));
