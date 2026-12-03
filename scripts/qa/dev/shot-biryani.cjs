// Dev: walk the biryani and the rasmalai through every step at one size, a screenshot of each.
// SIZE=1440x900 (default) · WHICH=biryani|rasmalai|both
const [W, H] = (process.env.SIZE || "1440x900").split("x").map(Number);
const WHICH = process.env.WHICH || "both";
module.exports = async (page, { ok, wait }) => {
  const mobile = W < 800;
  await page.setViewport({ width: W, height: H, dsf: mobile ? 3 : 1, mobile });
  await page.goto("/robots.txt");
  await page.eval(() => sessionStorage.clear());
  await page.goto("/roots", { clear: true, idle: 1200 });
  const btn = (sel, re) =>
    page.eval(
      (sel, re) => {
        const b = [...document.querySelectorAll(`${sel} button`)].find((x) => new RegExp(re, "i").test(x.textContent.trim()) && !x.disabled);
        if (!b) return false;
        b.click();
        return true;
      },
      sel,
      re,
    );
  const top = (sel) => page.eval((sel) => { const el = document.querySelector(sel); scrollTo(0, el.getBoundingClientRect().top + scrollY - 70); }, sel);
  const snap = async (sel, name) => {
    const r = await page.eval((sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { x: b.left, y: Math.max(0, b.top), width: b.width, height: Math.min(innerHeight - Math.max(0, b.top), b.height) }; }, sel);
    await page.shot(`${name}-${W}`, { clip: r });
  };
  const next = async (sel) => { await btn(sel, "^Next"); await wait(900); };
  const painted = async (label) => {
    const t0 = Date.now();
    let st = null;
    while (Date.now() - t0 < 15000) {
      st = await page.eval(() => (window.__aaPaint ? { done: window.__aaPaint.done(), waiting: window.__aaPaint.waiting() } : null));
      if (st && st.waiting === 0) break;
      await wait(200);
    }
    console.log(`painted (${label}): ${JSON.stringify(st)} after ${Date.now() - t0} ms`);
  };

  if (WHICH !== "rasmalai") {
    const S = "#biryani";
    await top(S);
    await wait(300);
    await painted("biryani");
    await snap(S, "by-0-spread");
    await btn(S, "^Basmati rice$");
    await wait(600);
    await snap(".by-stage", "by-0-sel");
    await next(S);
    await snap(".by-stage", "by-1-wash");
    for (let i = 0; i < 6; i++) {
      await btn(S, "^Swirl the rice$");
      await wait(1100);
      if (i === 0) await snap(".by-stage", "by-1-milky");
      if (!(await btn(S, "^Pour off"))) break;
      await wait(i === 0 ? 700 : 1500);
      if (i === 0) await snap(".by-stage", "by-1-pour");
    }
    await snap(".by-stage", "by-1-clear");
    await next(S);
    await snap(".by-stage", "by-2-veg");
    await btn(S, "^Cauliflower$");
    await wait(700);
    await snap(".by-stage", "by-2-cauli");
    await next(S);
    await btn(S, "^Star anise$");
    await wait(800);
    await btn(S, "^Cloves$");
    await wait(800);
    await snap(".by-stage", "by-3-spices");
    await next(S);
    await snap(".by-stage", "by-4-handi");
    for (let i = 0; i < 5; i++) {
      await page.eval(() => document.querySelector("#biryani .xp-btns .xp-btn-primary")?.click());
      await wait(i === 1 ? 900 : 1900);
      if (i === 1) await snap(".by-stage", "by-4-bloom");
    }
    await snap(".by-stage", "by-4-masala");
    await next(S);
    for (let i = 0; i < 4; i++) {
      await page.eval(() => document.querySelector("#biryani .xp-btns .xp-btn-primary")?.click());
      await wait(1900);
      if (i === 1) await snap(".by-stage", "by-5-layer2");
    }
    await snap(".by-stage", "by-5-layers");
    await next(S);
    await btn(S, "^Seal the lid");
    await wait(1700);
    await snap(".by-stage", "by-6-sealed");
    await btn(S, "^Low heat");
    await wait(2600);
    await snap(".by-stage", "by-6-dum");
    await wait(3200);
    await snap(".by-stage", "by-6-done");
    await next(S);
    await snap(".by-stage", "by-7-lid");
    await btn(S, "^Lift the lid$");
    await wait(1400);
    await snap(".by-stage", "by-7-steam");
    await wait(3000);
    await snap(".by-stage", "by-7-open");
    await next(S);
    await snap(".by-stage", "by-8-serve");
    await btn(S, "^Onion raita$");
    await btn(S, "^Mirchi ka salan$");
    await wait(900);
    await snap(S, "by-8-sides");
    await btn(S, "^Look closer$");
    await wait(1500);
    await snap(".by-stage", "by-8-close");
  }
  if (WHICH !== "biryani") {
    const S = "#rasmalai";
    await top(S);
    await wait(300);
    await painted("rasmalai");
    await snap(S, "rm-0-milk");
    await btn(S, "^Bring it to the boil");
    await wait(1400);
    await snap(".rm-stage", "rm-0-heating");
    await wait(1800);
    await snap(".rm-stage", "rm-0-boil");
    await next(S);
    for (let i = 0; i < 3; i++) {
      await btn(S, "^A little lemon");
      await wait(1500);
      if (i === 0) await snap(".rm-stage", "rm-1-lemon");
    }
    await btn(S, "^Stir gently");
    await wait(800);
    await snap(".rm-stage", "rm-1-split");
    await next(S);
    await btn(S, "^Pour through");
    await wait(900);
    await snap(".rm-stage", "rm-2-pour");
    await wait(1200);
    await btn(S, "^Rinse");
    await wait(2000);
    await btn(S, "^Gather");
    await wait(2200);
    await snap(".rm-stage", "rm-2-hung");
    await next(S);
    await snap(".rm-stage", "rm-3-crumbs");
    for (let i = 0; i < 2; i++) { await btn(S, "^Knead$"); await wait(300); }
    await snap(".rm-stage", "rm-3-half");
    for (let i = 0; i < 3; i++) { await btn(S, "^Knead$"); await wait(300); }
    await wait(400);
    await snap(".rm-stage", "rm-3-smooth");
    await btn(S, "^Shape");
    await wait(2500);
    await snap(".rm-stage", "rm-3-discs");
    await next(S);
    await btn(S, "^Into the syrup");
    await wait(2500);
    await snap(".rm-stage", "rm-4-syrup");
    await wait(3000);
    await snap(".rm-stage", "rm-4-swollen");
    await next(S);
    await btn(S, "^Reduce");
    await wait(4600);
    await snap(".rm-stage", "rm-5-reduced");
    await btn(S, "^Sugar$");
    await wait(1500);
    await btn(S, "^Saffron$");
    await wait(2200);
    await snap(".rm-stage", "rm-5-saffron");
    await wait(2200);
    await btn(S, "^Cardamom$");
    await wait(1500);
    await snap(".rm-stage", "rm-5-rabdi");
    await next(S);
    await snap(".rm-stage", "rm-6-bowl");
    await btn(S, "^Into the saffron");
    await wait(2800);
    await snap(".rm-stage", "rm-6-soaked");
    await next(S);
    await snap(".rm-stage", "rm-7-plain");
    await btn(S, "^Pistachio");
    await btn(S, "^Almond");
    await wait(900);
    await snap(".rm-stage", "rm-7-garnish");
    await btn(S, "^Rose");
    await btn(S, "^Look closer");
    await wait(1500);
    await snap(".rm-stage", "rm-7-close");
    await btn(S, "^The real thing");
    await wait(1500);
    await snap(S, "rm-7-real");
  }
  if (page.errors.length) console.log("ERRORS", page.errors.slice(0, 8));
  ok(page.errors.length === 0, "no errors");
};
