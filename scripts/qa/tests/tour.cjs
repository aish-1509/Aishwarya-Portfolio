// Viewport-by-viewport tour of every page (the real rendered result, incl. pinned and scroll-driven scenes).
module.exports = async (page, { ok, note, wait }) => {
  const routes = (process.env.ROUTES || "/,/story,/work,/work/aapred,/work/llm-evaluation-panasonic,/work/production-ocr,/experience,/about,/contact").split(",");
  const vps = (process.env.VPS || "desktop").split(",");
  for (const vp of vps) {
    const mobile = vp === "mobile";
    await page.setViewport(mobile ? { width: 390, height: 844, mobile: true, dsf: 2 } : { width: 1440, height: 900, dsf: 1 });
    await page.media({ scheme: process.env.SCHEME || "light" });
    for (const r of routes) {
      await page.goto(r, { clear: true, idle: 300 });
      await wait(1600);
      const H = await page.eval(() => document.documentElement.scrollHeight);
      const vh = mobile ? 844 : 900;
      const step = Math.round(vh * 0.9);
      const slug = (r === "/" ? "home" : r.replace(/^\//, "").replace(/\//g, "-")) + "-" + vp;
      let i = 0;
      for (let y = 0; y < H - 40 && i < 40; y += step, i++) {
        await page.scrollTo(y);
        await wait(950);
        await page.shot(`${slug}-${String(i).padStart(2, "0")}`);
      }
      const ov = await page.eval(() => document.documentElement.scrollWidth - innerWidth);
      ok(ov <= 0, `${r} ${vp}: no horizontal overflow (${ov})`);
      note(`${r} ${vp}: ${i} views, height ${H}px, errors: ${page.errors.length ? page.errors.join(" | ").slice(0, 400) : "none"}`);
    }
  }
};
