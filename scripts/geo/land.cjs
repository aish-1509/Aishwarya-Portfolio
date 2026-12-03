/**
 * Builds src/content/geo.ts — the coastline and places for the /roots family map.
 *
 * Input: Natural Earth land (public domain), as TopoJSON from the world-atlas package (land-10m.json).
 *   npm install world-atlas@2.0.2 --ignore-scripts   (in a scratch directory)
 *   node scripts/geo/land.cjs <path>/world-atlas/land-10m.json
 *
 * The land is clipped to one frame (South India to Singapore), projected equirectangularly (longitude
 * scaled by the cosine of the frame's middle latitude), simplified, and written as one SVG path. The
 * three places are city-level coordinates; the distances between them are great-circle (haversine).
 * Nothing here is drawn by hand.
 */
const fs = require("fs");
const path = require("path");

const src = process.argv[2];
if (!src) throw new Error("usage: node scripts/geo/land.cjs <land-10m.json>");
const topo = JSON.parse(fs.readFileSync(src, "utf8"));

// The frame, in degrees.
const F = { lon0: 66, lon1: 112, lat0: -11, lat1: 26 };
const W = 1000;
const k = Math.cos((((F.lat0 + F.lat1) / 2) * Math.PI) / 180);
const scale = W / ((F.lon1 - F.lon0) * k);
const H = Math.round((F.lat1 - F.lat0) * scale);
const proj = ([lon, lat]) => [(lon - F.lon0) * k * scale, (F.lat1 - lat) * scale];

// Decode TopoJSON arcs (quantized, delta-encoded).
const { scale: [sx, sy], translate: [tx, ty] } = topo.transform;
const arcs = topo.arcs.map((arc) => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => ((x += dx), (y += dy), [x * sx + tx, y * sy + ty]));
});
const ring = (ids) => {
  const out = [];
  ids.forEach((i, n) => {
    const a = i >= 0 ? arcs[i] : arcs[~i].slice().reverse();
    out.push(...(n ? a.slice(1) : a));
  });
  return out;
};
const polys = [];
const visit = (g) => {
  if (g.type === "GeometryCollection") g.geometries.forEach(visit);
  else if (g.type === "Polygon") polys.push(g.arcs.map(ring));
  else if (g.type === "MultiPolygon") g.arcs.forEach((p) => polys.push(p.map(ring)));
};
visit(topo.objects.land);

// Clip a ring to the frame (Sutherland–Hodgman, with a small margin so no edge shows).
const M = 0.5;
const box = { x0: F.lon0 - M, x1: F.lon1 + M, y0: F.lat0 - M, y1: F.lat1 + M };
const clip = (pts) => {
  const edges = [
    [(p) => p[0] >= box.x0, (a, b) => [box.x0, a[1] + ((b[1] - a[1]) * (box.x0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= box.x1, (a, b) => [box.x1, a[1] + ((b[1] - a[1]) * (box.x1 - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= box.y0, (a, b) => [a[0] + ((b[0] - a[0]) * (box.y0 - a[1])) / (b[1] - a[1]), box.y0]],
    [(p) => p[1] <= box.y1, (a, b) => [a[0] + ((b[0] - a[0]) * (box.y1 - a[1])) / (b[1] - a[1]), box.y1]],
  ];
  let out = pts;
  for (const [inside, cut] of edges) {
    const input = out;
    out = [];
    for (let i = 0; i < input.length; i++) {
      const cur = input[i];
      const prev = input[(i + input.length - 1) % input.length];
      if (inside(cur)) {
        if (!inside(prev)) out.push(cut(prev, cur));
        out.push(cur);
      } else if (inside(prev)) out.push(cut(prev, cur));
    }
    if (!out.length) break;
  }
  return out;
};

// Douglas–Peucker, in projected units.
const simplify = (pts, tol) => {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let best = -1, bi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) {
      // A closed ring starts and ends on one point: measure from it, not from a line.
      const d = len < 1e-9 ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay) : Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len;
      if (d > best) {
        best = d;
        bi = i;
      }
    }
    if (best > tol) {
      keep[bi] = 1;
      stack.push([a, bi], [bi, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
};

const TOL = 0.45;
const MIN_AREA = 1.2; // drop specks smaller than this (projected units²)
const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return s + x * y2 - x2 * y; }, 0) / 2);
let d = "";
let rings = 0, points = 0;
for (const poly of polys) {
  for (const r of poly) {
    const c = clip(r);
    if (c.length < 3) continue;
    const p = simplify(c.map(proj), TOL);
    if (p.length < 3 || area(p) < MIN_AREA) continue;
    rings++;
    points += p.length;
    d += "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
  }
}

// Town- and temple-level coordinates (WGS84, degrees) — never addresses. Kamalavalli Nachiyar Kovil stands for
// Woraiyur; the Ranganathaswamy and Jambukeswarar temples for Srirangam and Thiruvanaikaval; the Brihadisvara
// for Thanjavur; Kumbakonam, Bangalore and Singapore at their centres.
const places = {
  woraiyur: { name: "Woraiyur", region: "Tiruchirappalli, Tamil Nadu", lat: 10.8286, lon: 78.6797 },
  srirangam: { name: "Srirangam", region: "Tiruchirappalli, Tamil Nadu", lat: 10.8625, lon: 78.6897 },
  thiruvanaikaval: { name: "Thiruvanaikaval", region: "Tiruchirappalli, Tamil Nadu", lat: 10.853, lon: 78.7056 },
  kumbakonam: { name: "Kumbakonam", region: "Thanjavur district, Tamil Nadu", lat: 10.96, lon: 79.39 },
  thanjavur: { name: "Thanjavur", region: "Tamil Nadu", lat: 10.7831, lon: 79.1319 },
  bangalore: { name: "Bangalore", region: "Karnataka", lat: 12.9716, lon: 77.5946 },
  singapore: { name: "Singapore", region: "", lat: 1.3521, lon: 103.8198 },
};
const R = 6371.0088;
const rad = (x) => (x * Math.PI) / 180;
const hav = (a, b) => {
  const dl = rad(b.lat - a.lat), dn = rad(b.lon - a.lon);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const at = Object.fromEntries(Object.entries(places).map(([id, p]) => { const [x, y] = proj([p.lon, p.lat]); return [id, { ...p, x: +x.toFixed(3), y: +y.toFixed(3) }]; }));
const km = {};
const ids = Object.keys(places);
ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => (km[`${a}-${b}`] = Math.round(hav(places[a], places[b]) * 10) / 10)));
// One-degree graticule positions, for the faint grid.
const lons = []; for (let l = Math.ceil(F.lon0 / 5) * 5; l <= F.lon1; l += 5) lons.push({ deg: l, x: +proj([l, 0])[0].toFixed(1) });
const lats = []; for (let l = Math.ceil(F.lat0 / 5) * 5; l <= F.lat1; l += 5) lats.push({ deg: l, y: +proj([0, l])[1].toFixed(1) });

// The world, for the globe: Natural Earth 110 m land (lon/lat, 0.1° — about 11 km), one ring per line.
const world = (() => {
  const t = JSON.parse(fs.readFileSync(path.join(path.dirname(src), "land-110m.json"), "utf8"));
  const { scale: [wx, wy], translate: [ux, uy] } = t.transform;
  const warcs = t.arcs.map((arc) => { let x = 0, y = 0; return arc.map(([dx, dy]) => ((x += dx), (y += dy), [x * wx + ux, y * wy + uy])); });
  const wring = (ids) => ids.flatMap((i, n) => { const a = i >= 0 ? warcs[i] : warcs[~i].slice().reverse(); return n ? a.slice(1) : a; });
  const out = [];
  const visitW = (g) => {
    if (g.type === "GeometryCollection") g.geometries.forEach(visitW);
    else if (g.type === "Polygon") g.arcs.forEach((r) => out.push(wring(r)));
    else if (g.type === "MultiPolygon") g.arcs.forEach((p) => p.forEach((r) => out.push(wring(r))));
  };
  visitW(t.objects.land);
  return out.map((r) => {
    const pts = [];
    let last = "";
    for (const [x, y] of r) {
      const k = `${x.toFixed(1)},${y.toFixed(1)}`;
      if (k !== last) pts.push(k);
      last = k;
    }
    return pts.join(" ");
  }).filter((r) => r.split(" ").length >= 4);
})();

const out = `/**
 * The /roots atlas — generated by scripts/geo/land.cjs from Natural Earth land (public domain, via the
 * world-atlas package: land-10m for the map, land-110m for the globe). Do not edit by hand: re-run the script.
 *
 * Map: equirectangular, longitude scaled by cos(${((F.lat0 + F.lat1) / 2).toFixed(0)}°); ${rings} rings, ${points} points. Places are temple-
 * or town-level coordinates (never addresses); distances are great-circle ("as the crow flies"), in km.
 */
export const GEO = ${JSON.stringify({ frame: { ...F, w: W, h: H, k: +k.toFixed(6), scale: +scale.toFixed(6) }, places: at, km, lons, lats }, null, 2)} as const;

export const LAND = ${JSON.stringify(d)};

/** Natural Earth 110 m land, "lon,lat lon,lat …" per ring — for the globe. */
export const WORLD: readonly string[] = ${JSON.stringify(world)};
`;
const dest = path.join(__dirname, "../../src/content/geo.ts");
fs.writeFileSync(dest, out);
console.log({ rings, points, bytes: out.length, H, worldRings: world.length, km, at });
