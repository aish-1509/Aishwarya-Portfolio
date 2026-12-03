// World Data Bank II rivers (basemap-data-hires, "f" resolution) inside a box -> JSON lines [{typ, pts:[[lon,lat],...]}]
const fs = require("fs");
const D = process.env.HOME + "/Downloads/.aa-forks/_geo/x/mpl_toolkits/basemap_data/";
const meta = fs.readFileSync(D + "riversmeta_f.dat", "utf8").trim().split("\n");
const bin = fs.readFileSync(D + "rivers_f.dat");
const B = { w: 75.2, e: 80.2, s: 9.9, n: 13.2 };
const lines = [];
for (const l of meta) {
  const [typ, , npts, south, north, off] = l.trim().split(/\s+/).map(Number);
  if (north < B.s || south > B.n) continue;
  const pts = [];
  for (let i = 0; i < npts; i++) pts.push([+bin.readFloatLE(off + i * 8).toFixed(5), +bin.readFloatLE(off + i * 8 + 4).toFixed(5)]);
  if (!pts.some(([x, y]) => x >= B.w && x <= B.e && y >= B.s && y <= B.n)) continue;
  lines.push({ typ, pts });
}
fs.writeFileSync(process.env.OUT || "/tmp/aa-geo/wdb_south.json", JSON.stringify(lines));
const f = (p) => p[0].toFixed(3) + "," + p[1].toFixed(3);
lines.forEach((l, i) => console.log(i, l.typ, l.pts.length, f(l.pts[0]), "→", f(l.pts[l.pts.length - 1])));
