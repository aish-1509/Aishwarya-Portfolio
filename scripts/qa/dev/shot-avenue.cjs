// Dev: screenshots of the avenue at a few sizes, with a pointer sweep and a chosen flower.
const SIZES = (process.env.SIZES || "1440x900,2560x1380,390x844").split(",").map((s) => { const [w, h] = s.split("x").map(Number); return { width: w, height: h, dsf: w < 800 ? 3 : 1, mobile: w < 800 }; });
module.exports = async (page, { ok, wait }) => {
  for (const vp of SIZES) {
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1200 });
    await page.eval(() => { const el = document.querySelector("#flowering-avenue"); scrollTo(0, el.getBoundingClientRect().top + scrollY - 70); });
    await wait(1500);
    const b = await page.eval(() => { const r = document.querySelector(".av-stage").getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
    console.log(vp.width, JSON.stringify(b));
    await page.shot(`av-${vp.width}-a`);
    // sweep across the crown
    await page.mouse.move(b.x + b.w * 0.5, b.y + b.h * 0.25);
    for (let i = 0; i <= 24; i++) await page.mouse.move(b.x + b.w * (0.5 + i * 0.018), b.y + b.h * (0.25 + Math.sin(i / 3) * 0.06), { steps: 2 });
    await wait(300);
    await page.shot(`av-${vp.width}-sweep`);
    if (page.errors.length) console.log("ERRORS", page.errors.slice(0, 5));
    await page.eval(() => [...document.querySelectorAll("#flowering-avenue button")].find((x) => /Look closer/.test(x.textContent)).click());
    await wait(900);
    await page.shot(`av-${vp.width}-loupe`);
    await page.eval(() => [...document.querySelectorAll("#flowering-avenue button")].find((x) => /Open it/.test(x.textContent)).click());
    await wait(900);
    await page.shot(`av-${vp.width}-open`);
    ok(true, "shots " + vp.width);
  }
};
