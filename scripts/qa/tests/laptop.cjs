// Short laptop screens (9 Nov 2026): /roots at 1280×720 and 1366×768 — the sizes where a tall design breaks first.
// The Earth's words must fit the screen's height; the map must keep a clear area above its caption; the house's
// porthole must not sit on the rail; nothing may run past the width. Screenshots of each stage for review.
module.exports = async (page, { ok, note, wait }) => {
  for (const vp of [{ width: 1280, height: 720 }, { width: 1366, height: 768 }]) {
    const tag = `${vp.width}x${vp.height}`;
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1200 });
    const go = async (sel, frac = 0.35) => {
      await page.eval((sel, frac) => { const el = document.querySelector(sel); const r = el.getBoundingClientRect(); window.scrollTo({ top: scrollY + r.top + Math.min(r.height * frac, 260) - innerHeight * 0.495, behavior: "instant" }); }, sel, frac);
      await wait(2000);
    };
    await go(".r-globe", 0.45);
    const g = await page.eval(() => { const t = document.querySelector(".r-globe-text").getBoundingClientRect(); return { top: Math.round(t.top), bottom: Math.round(t.bottom), h: innerHeight }; });
    ok(g.bottom <= g.h - 8 && g.top >= 56, `${tag}: the Earth's words fit the screen (${g.top}–${g.bottom} of ${g.h})`);
    await page.shot(`${tag}-globe`);
    for (const step of ["woraiyur", "srirangam", "branches", "thanjavur", "bangalore"]) {
      await go(`[data-atlas-step="${step}"]`);
      const m = await page.eval(() => {
        const a = document.querySelector(".atlas").getBoundingClientRect();
        const c = document.querySelector(".at-card").getBoundingClientRect();
        const pins = [...document.querySelectorAll('.at-pin:not([data-hidden="true"])')].map((p) => p.getBoundingClientRect()).filter((r) => r.width);
        const under = pins.filter((r) => r.top + r.height / 2 > c.top - 4).length;
        return { clear: Math.round(c.top - a.top), panel: Math.round(a.height), under };
      });
      ok(m.clear >= m.panel * 0.45 && m.under === 0, `${tag}, ${step}: the map keeps ${m.clear}px clear above its caption (of ${m.panel}px), no pin beneath it`);
      await page.shot(`${tag}-${step}`);
    }
    await go(".r-birth", 0.4);
    const d = await page.eval(() => { const p = document.querySelector(".at-port").getBoundingClientRect(); const r = document.querySelector(".r-rail").getBoundingClientRect(); return { port: { x: Math.round(p.x), y: Math.round(p.y), w: Math.round(p.width) }, rail: { right: Math.round(r.right), top: Math.round(r.top) }, overlap: !(p.left > r.right || p.right < r.left || p.top > r.bottom || p.bottom < r.top) }; });
    ok(!d.overlap, `${tag}: the porthole sits clear of the chapter rail (${JSON.stringify(d)})`);
    for (const room of ["door", "kitchen", "pooja"]) {
      await page.eval((id) => document.getElementById(`home-${id}`).scrollIntoView({ block: "start", behavior: "instant" }), room);
      await wait(1100);
      await page.shot(`${tag}-room-${room}`);
    }
    const ov = await page.eval(() => document.documentElement.scrollWidth - innerWidth);
    ok(ov <= 0, `${tag}: nothing runs past the width (${ov}px)`);
  }
};
