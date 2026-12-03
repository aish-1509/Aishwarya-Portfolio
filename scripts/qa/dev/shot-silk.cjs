// Dev: screenshots of the saree shop and the jewellery box through their steps, at a few sizes.
const SIZES = (process.env.SIZES || "1440x900").split(",").map((s) => { const [w, h] = s.split("x").map(Number); return { width: w, height: h, dsf: w < 800 ? 3 : 1, mobile: w < 800 }; });
const ONLY = process.env.ONLY || "shop,box";
module.exports = async (page, { ok, wait }) => {
  const btn = (scope, re) => page.eval((scope, re) => { const b = [...document.querySelectorAll(scope + " button")].find((x) => new RegExp(re).test(x.textContent + " " + (x.getAttribute("aria-label") || ""))); if (b) { b.click(); return true; } return false; }, scope, re);
  const to = (sel, off = 70) => page.eval((sel, off) => { const el = document.querySelector(sel); scrollTo(0, el.getBoundingClientRect().top + scrollY - off); }, sel, off);
  for (const vp of SIZES) {
    const W = vp.width;
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1200 });
    if (ONLY.includes("shop")) {
      await to("#saree-shop", 90);
      await wait(1200);
      await page.shot(`ss-${W}-0`);
      await btn("#saree-shop", "Open the Kanchipuram silk shelf");
      await wait(1600);
      await page.shot(`ss-${W}-1-shelf`);
      await btn("#saree-shop .ss-list", "Peacock");
      await wait(1200);
      await btn("#saree-shop", "^Unfold the silk");
      await wait(500);
      await page.shot(`ss-${W}-2-unfolding`);
      await wait(2600);
      const b = await page.eval(() => { const r = document.querySelector(".ss-stage").getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
      await page.mouse.move(b.x + b.w * 0.62, b.y + b.h * 0.3);
      await wait(900);
      await page.shot(`ss-${W}-3-open`);
      await btn("#saree-shop", "Next: look closer");
      await wait(1200);
      await page.shot(`ss-${W}-4-weave`);
      await btn("#saree-shop", "Where they join");
      await wait(900);
      await page.shot(`ss-${W}-4b-korvai`);
      await btn("#saree-shop", "Next: compare");
      await wait(1200);
      await page.shot(`ss-${W}-5-compare`);
      await btn("#saree-shop", "Next: drape");
      await wait(500);
      await btn("#saree-shop", "Drape it on the mannequin");
      await wait(1500);
      await page.shot(`ss-${W}-6-drape`);
      await btn("#saree-shop", "Next: pair");
      await wait(1200);
      await page.shot(`ss-${W}-7-pair`);
    }
    if (ONLY.includes("box")) {
      await to("#jhumkas", 90);
      await wait(900);
      await page.shot(`jx-${W}-0`);
      await btn("#jhumkas", "Open the jewellery box");
      await wait(1700);
      await page.shot(`jx-${W}-1-open`);
      const d = await page.eval(() => { const r = document.querySelector(".jx-display").getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
      await page.mouse.move(d.x + d.w * 0.3, d.y + d.h * 0.5);
      await page.mouse.press();
      await page.mouse.move(d.x + d.w * 0.5, d.y + d.h * 0.5, { steps: 8 });
      await page.mouse.release();
      await wait(300);
      await page.shot(`jx-${W}-2-turned`);
      await btn("#jhumkas .jx-tray", "Temple");
      await wait(900);
      await page.shot(`jx-${W}-3-temple`);
      await btn("#jhumkas", "^Look closer");
      await page.mouse.move(d.x + d.w * 0.36, d.y + d.h * 0.42);
      await wait(600);
      await page.shot(`jx-${W}-4-loupe`);
    }
    console.log("errors", JSON.stringify(page.errors.slice(0, 6)));
    ok(page.errors.length === 0, "no errors " + W);
  }
};
