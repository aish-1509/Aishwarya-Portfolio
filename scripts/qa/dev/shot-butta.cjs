// Dev: the hot butta walked through with real drags at a few sizes, screenshots of each state.
const SIZES = (process.env.SIZES || "1440x900,2560x1380,390x844").split(",").map((s) => { const [w, h] = s.split("x").map(Number); return { width: w, height: h, dsf: w < 800 ? 3 : 1, mobile: w < 800 }; });
module.exports = async (page, { ok, wait }) => {
  const view = async () => { await page.eval(() => { const el = document.querySelector("#butta .bt"); scrollTo(0, el.getBoundingClientRect().top + scrollY - 130); }); await wait(300); };
  const at = (ux, uy) => page.eval((ux, uy) => { const r = document.querySelector("#butta .bt-cam").getBoundingClientRect(); return { x: r.left + (ux / 1400) * r.width, y: r.top + (uy / 800) * r.height }; }, ux, uy);
  const opened = () => page.eval(() => JSON.parse(sessionStorage.getItem("roots-atlas") || "{}").opened || {});
  for (const vp of SIZES) {
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1200 });
    await view();
    await wait(1000);
    const W = vp.width;
    const b = await page.eval(() => { const r = document.querySelector("#butta .bt").getBoundingClientRect(); const x = document.querySelector("#butta").getBoundingClientRect(); return { stage: [Math.round(r.width), Math.round(r.height)], xp: [Math.round(x.width), Math.round(x.height)] }; });
    console.log(W, JSON.stringify(b));
    await page.shot(`bt-${W}-0`);
    // Turn the cob: strokes down across it, for a few seconds.
    for (let s = 0; s < 7; s++) {
      const p0 = await at(700, 350), p1 = await at(700, 440);
      await page.mouse.move(p0.x, p0.y); await page.mouse.press();
      await page.mouse.move(p1.x, p1.y, { steps: 12 }); await page.mouse.release();
      await wait(250);
      if (s === 3) await page.shot(`bt-${W}-1-turning`);
    }
    await wait(300);
    const mid = await page.eval(() => document.querySelector("#butta .xp-status").textContent);
    console.log("after drags:", mid);
    await page.shot(`bt-${W}-2-partial`);
    let o = await opened();
    if (!o["butta-roasted"]) { await page.eval(() => document.querySelector("#butta .bt-roast").click()); await wait(3600); }
    o = await opened();
    console.log("roasted", !!o["butta-roasted"]);
    await view(); await wait(900);
    await page.shot(`bt-${W}-3-roasted`);
    // The lemon: pick it up from the plate and rub it along the cob.
    const lp = await at(1132, 640);
    await page.mouse.move(lp.x, lp.y); await page.mouse.press();
    for (let k = 0; k < 4; k++) { const q = await at(k % 2 ? 470 : 990, 352); await page.mouse.move(q.x, q.y, { steps: 18 }); }
    await page.shot(`bt-${W}-4-lemon`);
    await page.mouse.release();
    await wait(1800);
    o = await opened();
    console.log("lemon", !!o["butta-lemon"]);
    await page.shot(`bt-${W}-5-dipped`);
    const lp2 = await at(1010, 300);
    await page.mouse.move(lp2.x, lp2.y); await page.mouse.press();
    for (let k = 0; k < 4; k++) { const q = await at(k % 2 ? 990 : 470, 352); await page.mouse.move(q.x, q.y, { steps: 18 }); }
    await page.shot(`bt-${W}-6-chilli`);
    await page.mouse.release();
    await wait(1800);
    o = await opened();
    console.log("chilli", !!o["butta-chilli"]);
    await page.shot(`bt-${W}-7-held`);
    if (page.errors.length) console.log("ERRORS", JSON.stringify(page.errors.slice(0, 6)));
    ok(!!o["butta-chilli"], "walked through " + W);
  }
};
