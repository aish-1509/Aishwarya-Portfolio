const fs = require("fs");
const sharp = require("sharp");
const lines = JSON.parse(fs.readFileSync("/tmp/aa-geo/wdb_south.json", "utf8"));
const D = process.env.HOME + "/Downloads/.aa-forks/_geo/x/mpl_toolkits/basemap_data/";
// GSHHS lakes (level 2) near KRS and Mettur
const meta = fs.readFileSync(D + "gshhsmeta_f.dat", "utf8").trim().split("\n");
const bin = fs.readFileSync(D + "gshhs_f.dat");
const lakes = [];
for (const l of meta) {
  const c = l.trim().split(/\s+/); const [typ, area, npts, south, north, off] = c.map(Number);
  if (typ !== 2 || north < 11.5 || south > 12.8) continue;
  const pts = []; for (let i = 0; i < npts; i++) pts.push([bin.readFloatLE(off + i * 8), bin.readFloatLE(off + i * 8 + 4)]);
  const xs = pts.map((p) => p[0]); if (Math.max(...xs) < 76.2 || Math.min(...xs) > 78.2) continue;
  lakes.push({ area, pts: pts.map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)]) });
}
fs.writeFileSync("/tmp/aa-geo/lakes.json", JSON.stringify(lakes));
console.log("lakes", lakes.map((l) => l.area.toFixed(1) + "km2/" + l.pts.length).join(" "));
const B = { w: 75.3, e: 80.0, s: 10.2, n: 12.8 };
const W = 2400, H = Math.round(W * (B.n - B.s) / ((B.e - B.w) * Math.cos(11.5 * Math.PI / 180)));
const px = ([x, y]) => [((x - B.w) / (B.e - B.w)) * W, ((B.n - y) / (B.n - B.s)) * H];
const cols = ["#c00", "#06c", "#090", "#c0c", "#e70", "#088", "#808", "#880", "#048", "#a40"];
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/>`;
for (const lk of lakes) s += `<path d="M${lk.pts.map((p) => px(p).map((v) => v.toFixed(1)).join(" ")).join("L")}Z" fill="#7bd" stroke="#06c"/>`;
lines.forEach((l, i) => {
  s += `<path d="M${l.pts.map((p) => px(p).map((v) => v.toFixed(1)).join(" ")).join("L")}" fill="none" stroke="${cols[i % 10]}" stroke-width="3"/>`;
  const m = px(l.pts[Math.floor(l.pts.length / 2)]);
  s += `<text x="${m[0] + 5}" y="${m[1] - 6}" font-size="30" font-weight="bold" font-family="Helvetica" fill="${cols[i % 10]}">${i}</text>`;
});
const towns = { Talakaveri: [75.4925, 12.3856], Kushalnagar: [75.96, 12.46], "KRS dam": [76.573, 12.424], Srirangapatna: [76.68, 12.42], Shivanasamudra: [77.17, 12.29], Mekedatu: [77.43, 12.27], Hogenakkal: [77.78, 12.12], "Mettur dam": [77.80, 11.80], Bhavani: [77.68, 11.45], Erode: [77.72, 11.34], Karur: [78.08, 10.96], Mukkombu: [78.61, 10.88], Srirangam: [78.69, 10.86], Woraiyur: [78.68, 10.83], Kallanai: [78.82, 10.83], Thiruvaiyaru: [79.10, 10.88], Thanjavur: [79.14, 10.79], Kumbakonam: [79.39, 10.96], Mayiladuthurai: [79.65, 11.10], Poompuhar: [79.855, 11.14], Karaikal: [79.83, 10.92], Bangalore: [77.59, 12.97], Mysore: [76.64, 12.30] };
for (const [n, p] of Object.entries(towns)) { const [x, y] = px(p); s += `<circle cx="${x}" cy="${y}" r="7" fill="#000"/><text x="${x + 9}" y="${y + 22}" font-size="24" font-family="Helvetica">${n}</text>`; }
s += "</svg>";
sharp(Buffer.from(s)).resize(1800).png().toFile("/tmp/aa-geo/label.png").then((i) => console.log(i.width, i.height));
