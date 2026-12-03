// Dev: the homepage's My roots card (between the opening and My story) and About's, at a few sizes.
const SIZES = (process.env.SIZES || "1440x900,2560x1440,1280x720,390x844").split(",").map((s) => { const [w, h] = s.split("x").map(Number); return { width: w, height: h, dsf: w < 800 ? 3 : 1, mobile: w < 800 }; });
module.exports = async (page, { ok, wait }) => {
  for (const vp of SIZES) {
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/", { clear: true, idle: 200 });
    if (process.env.THEME) { await page.eval((t) => localStorage.setItem("theme", t), process.env.THEME); await page.goto("/", { idle: 1200 }); }
    const W = vp.width;
    // As a visitor arrives: scroll down to it.
    await page.eval(() => document.getElementById("roots").scrollIntoView({ block: "center", behavior: "instant" }));
    await wait(1800);
    const m = await page.eval(() => {
      const s = document.getElementById("roots"), c = s.querySelector(".roots-card"), img = c.querySelector("img"), t = c.querySelector(".roots-card-title");
      const r = c.getBoundingClientRect();
      return { card: [Math.round(r.width), Math.round(r.height)], img: Math.round(img.getBoundingClientRect().width), title: getComputedStyle(t).fontSize, op: getComputedStyle(s.querySelector(".home-roots-card")).opacity, nav: document.querySelector(".nv-section")?.textContent, overflow: document.documentElement.scrollWidth - innerWidth, links: [...document.querySelectorAll('main a[href="/roots"]')].length };
    });
    console.log(W, JSON.stringify(m));
    await page.shot(`home-roots-${W}${process.env.THEME || ""}`);
    // The opening's cue lands on it.
    await page.scrollTo(0); await wait(900);
    await page.click(".op-cue", { wait: 1600 });
    const top = await page.eval(() => Math.round(document.getElementById("roots").getBoundingClientRect().top));
    await page.shot(`home-roots-${W}${process.env.THEME || ""}-cue`);
    ok(m.op === "1" && m.overflow <= 0 && Math.abs(top - (W < 800 ? 56 : 64)) < 90, `${W}: card ${m.card.join("×")}, image ${m.img}px, title ${m.title}, nav “${m.nav}”, cue → roots top ${top}px, ${m.links} /roots link(s) in main`);
    await page.goto("/about", { idle: 1000 });
    await page.eval(() => document.querySelector(".about-roots").scrollIntoView({ block: "center", behavior: "instant" }));
    await wait(1500);
    await page.shot(`about-roots-${W}${process.env.THEME || ""}`);
  }
  if (page.errors.length) console.log("ERRORS", JSON.stringify(page.errors.slice(0, 6)));
};
