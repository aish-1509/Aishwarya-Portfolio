// Dev: the pani puri walked through at a few sizes, with screenshots of each state.
const SIZES = (process.env.SIZES || "1440x900,2560x1380,390x844").split(",").map((s) => { const [w, h] = s.split("x").map(Number); return { width: w, height: h, dsf: w < 800 ? 3 : 1, mobile: w < 800 }; });
module.exports = async (page, { ok, wait }) => {
  const btn = (re) => page.eval((re) => { const b = [...document.querySelectorAll("#pani-puri button")].find((x) => new RegExp(re).test(x.textContent) && !x.disabled); b?.click(); return !!b; }, re);
  const view = async () => { await page.eval(() => { const el = document.querySelector("#pani-puri .pp"); scrollTo(0, el.getBoundingClientRect().top + scrollY - 70); }); await wait(250); };
  for (const vp of SIZES) {
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1200 });
    await view();
    await wait(1200);
    const b = await page.eval(() => { const r = document.querySelector("#pani-puri .pp").getBoundingClientRect(); const x = document.querySelector("#pani-puri").getBoundingClientRect(); return { stage: [Math.round(r.width), Math.round(r.height)], xp: [Math.round(x.width), Math.round(x.height)] }; });
    console.log(vp.width, JSON.stringify(b));
    const W = vp.width;
    await page.shot(`pp-${W}-0`);
    await btn("^Take a puri"); await wait(900); await view(); await page.shot(`pp-${W}-1`);
    await btn("^Make the opening"); await wait(900); await view(); await page.shot(`pp-${W}-2`);
    for (const f of ["Masala potato", "Hot ragda", "Boondi"]) { await btn("^" + f); await wait(800); }
    await view(); await page.shot(`pp-${W}-3`);
    await btn("^Both"); await wait(1900); await view(); await page.shot(`pp-${W}-4-meetha`);
    await wait(1400); await page.shot(`pp-${W}-4-pour`);
    await wait(1800); await page.shot(`pp-${W}-5-full`);
    await btn("^Eat it"); await wait(250); await page.shot(`pp-${W}-6-bite`); await wait(900); await page.shot(`pp-${W}-6-eaten`);
    await page.scrollTo(0);
    await page.eval(() => document.querySelector("#home-city").scrollIntoView({ block: "start" })); await wait(700); await page.shot(`city-${W}`);
    if (page.errors.length) console.log("ERRORS", JSON.stringify(page.errors.slice(0, 6)));
    ok(true, "shots " + W);
  }
};
