// Dev: look at the four Part III experiences (alankaaram, banana plant, avenue, pooja tray/offering/Ganesha)
// at several sizes — viewport shots down each one, its boxes, and empty bands inside its stage and panel.
const SIZES = (process.env.SIZES || "1440x900,2560x1380,1280x720,390x844").split(",").map((s) => {
  const [w, h] = s.split("x").map(Number);
  return { width: w, height: h, dsf: w < 800 ? 2 : 1, mobile: w < 800 };
});
const IDS = (process.env.IDS || "alankaram,banana-plant,flowering-avenue,pooja-tray,offering,ganesha").split(",");
module.exports = async (page, { ok, wait }) => {
  for (const vp of SIZES) {
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1200 });
    for (const id of IDS) {
      const info = await page.eval((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const r = (q) => {
          const e = typeof q === "string" ? el.querySelector(q) : q;
          if (!e) return null;
          const b = e.getBoundingClientRect();
          return [Math.round(b.left), Math.round(b.top + scrollY), Math.round(b.width), Math.round(b.height)];
        };
        return { xp: r(el), stage: r(":scope > .xp-stage"), panel: r(":scope > .xp-panel"), sw: document.documentElement.scrollWidth, cw: innerWidth };
      }, id);
      console.log(vp.width, id, JSON.stringify(info));
      if (!info) continue;
      const [, top, , h] = info.xp;
      let y = top - 60;
      let k = 0;
      while (y < top + h && k < 6) {
        await page.scrollTo(y);
        await wait(900);
        await page.shot(`${id}-${vp.width}-${k}`);
        y += vp.height - 80;
        k++;
      }
    }
    if (page.errors.length) console.log("ERRORS", page.errors.slice(0, 5));
    ok(true, "looked " + vp.width);
  }
};
