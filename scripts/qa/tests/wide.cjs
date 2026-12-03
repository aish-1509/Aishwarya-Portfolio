// Large displays (9 Nov 2026): /roots at 1920×1080, 2560×1380 (her screen — a 27" at 2560 in Safari) and
// 3008×1692. The page used to keep a 1440-wide layout in the middle of the screen; these check that it fills
// the screen instead: how much of the width the main bands use, the Earth beside (not under) its words and in
// frame, the lit Earth's names apart, nothing past the width.
const SIZES = [
  { width: 1920, height: 1080, dsf: 1 },
  { width: 2560, height: 1380, dsf: 1 },
  { width: 3008, height: 1692, dsf: 1 },
];
module.exports = async (page, { ok, note, wait }) => {
  for (const vp of SIZES) {
    const tag = `${vp.width}×${vp.height}`;
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1200 });
    const share = (sel) =>
      page.eval((sel) => {
        const rs = [...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
        return rs.length ? (Math.max(...rs.map((r) => r.right)) - Math.min(...rs.map((r) => r.left))) / innerWidth : 0;
      }, sel);
    const story = await share(".r-story-grid > *");
    const rooms = await share("#home-kitchen .room-grid");
    const steps = await share(".aj-woraiyur > *");
    ok(story >= 0.72 && rooms >= 0.72 && steps >= 0.4, `${tag}: the page fills the screen — the palm leaves and temple arches ${Math.round(story * 100)}%, the rooms ${Math.round(rooms * 100)}%, a step's story ${Math.round(steps * 100)}% (its column beside the map)`);
    // The Earth: beside its words, whole within the screen's height at rest.
    await page.eval(() => { const el = document.querySelector(".r-globe"); scrollTo(0, el.getBoundingClientRect().top + scrollY + innerHeight * 0.45); });
    await wait(1800);
    const globe = await page.eval(() => {
      const t = document.querySelector(".r-globe-text").getBoundingClientRect();
      const c = document.querySelector(".at-globe");
      const g = c.getContext("2d");
      // Find the globe's disc by its rim: scan the middle row and the column at its centre for non-background pixels.
      const W = c.width, H = c.height, k = W / c.clientWidth;
      const row = g.getImageData(0, Math.round(H * 0.53), W, 1).data;
      let L = -1, R = -1;
      for (let x = 0; x < W; x++) { const a = row[x * 4 + 3]; if (a > 40) { if (L < 0) L = x; R = x; } }
      return { cardRight: Math.round(t.right), cardBottom: Math.round(t.bottom), discLeft: Math.round(L / k), discRight: Math.round(R / k), vw: innerWidth, vh: innerHeight };
    });
    ok(globe.discLeft > globe.cardRight && globe.discRight <= globe.vw && globe.cardBottom <= globe.vh, `${tag}: the Earth sits beside its words, not under them, and the words fit the screen (${JSON.stringify(globe)})`);
    const btn = await page.find({ role: "button", name: "Light every place" });
    await page.eval((id) => document.querySelector(`[data-qa="${id}"]`).click(), btn);
    await wait(3400);
    const hits = await page.eval(() => {
      const L = [...document.querySelectorAll(".at-globe-label")].filter((el) => +el.style.opacity > 0.5).map((el) => ({ id: el.dataset.place, r: el.getBoundingClientRect() }));
      const h = [];
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i].r, b = L[j].r; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) h.push(`${L[i].id}/${L[j].id}`); }
      return { n: L.length, h };
    });
    ok(hits.n >= 6 && hits.h.length === 0, `${tag}: the lit Earth's ${hits.n} names stand apart${hits.h.length ? ` — overlapping: ${hits.h.join(", ")}` : ""}`);
    await page.shot(`${vp.width}-globe-lit`);
    // The story's steps: as tall as what they say — no long empty band below any of them.
    const gaps = await page.eval(() =>
      [...document.querySelectorAll(".aj [data-atlas-step]")].map((el) => {
        const r = el.getBoundingClientRect();
        const kids = [...el.children].filter((c) => getComputedStyle(c).position !== "absolute").map((c) => c.getBoundingClientRect()).filter((b) => b.height);
        return { id: el.dataset.atlasStep, empty: Math.round(r.bottom - Math.max(...kids.map((b) => b.bottom))) };
      }),
    );
    const worst = gaps.reduce((a, b) => (b.empty > a.empty ? b : a), { empty: 0 });
    ok(worst.empty <= 160, `${tag}: no step ends in an empty band — the most below any step's content is ${worst.empty}px (${worst.id})`);
    // The temple: the whole entrance (tower, doors, steps) seen at once, clear of the words and the lotus.
    await page.eval(() => { const el = document.querySelector(".tg"); el.scrollIntoView({ block: "center", behavior: "instant" }); });
    await wait(1600);
    const gate = await page.eval(() => {
      const t = document.querySelector(".tg").getBoundingClientRect();
      const g = document.querySelector(".tg-portal").getBoundingClientRect();
      const w = document.querySelector(".tg-words").getBoundingClientRect();
      const l = document.querySelector(".tg-lotus").getBoundingClientRect();
      const apart = (a, b) => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
      return { h: Math.round(t.height), vh: innerHeight, clear: apart(g, w) && apart(g, l), mode: document.querySelector(".atlas").dataset.mode, share: Math.round((Math.max(w.right, l.right, t.right) - Math.min(w.left, l.left, t.left)) / innerWidth * 100) };
    });
    ok(gate.h <= gate.vh - 40 && gate.clear && gate.mode === "off" && gate.share >= 70, `${tag}: the temple's entrance — the map stepped aside, the gate ${gate.h}px tall in a ${gate.vh}px screen, the words and lotus clear of it, ${gate.share}% of the width`);
    await page.shot(`${vp.width}-temple`);
    const ov = await page.eval(() => document.documentElement.scrollWidth - innerWidth);
    ok(ov <= 0, `${tag}: nothing runs past the width (${ov}px)`);
  }
};
