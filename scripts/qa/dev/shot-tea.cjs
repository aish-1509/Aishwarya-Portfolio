// Dev: the tea, step by step through its buttons, screenshotted at a few sizes (SIZES=1440x900,…; ONLY=0,5 to keep a few shots).
const SIZES = (process.env.SIZES || "1440x900").split(",").map((s) => { const [w, h] = s.split("x").map(Number); return { width: w, height: h, dsf: w < 800 ? 3 : 1, mobile: w < 800 }; });
module.exports = async (page, { ok, wait }) => {
  for (const vp of SIZES) {
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1200 });
    await page.eval(() => { const el = document.getElementById("ginger-tea"); el.scrollIntoView({ block: "start", behavior: "instant" }); });
    await wait(1800);
    const W = vp.width;
    let n = 0;
    const shot = async (tag) => { await page.shot(`tea-${W}-${String(n++).padStart(2, "0")}-${tag}`); };
    const btn = (re) => page.eval((re) => { const b = [...document.querySelectorAll("#ginger-tea button, #ginger-tea a.xp-btn")].find((x) => new RegExp(re).test(x.textContent.trim()) && !x.disabled); if (b) { b.click(); return true; } return false; }, re);
    const st = () => page.eval(() => { const s = document.querySelector(".tea-stage"); const r = s.getBoundingClientRect(); return { stage: s.dataset.stage, w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), sec: Math.round(document.getElementById("ginger-tea").getBoundingClientRect().height), say: document.querySelector("#ginger-tea .xp-status")?.textContent }; });
    console.log(W, JSON.stringify(await st()));
    await shot("choose");
    await btn("^Black pepper$"); await wait(900); await shot("inspect");
    await btn("^Black pepper$"); await wait(300);
    await btn("Begin"); await wait(1900); await shot("crush");
    for (let i = 0; i < 2; i++) { await btn("^Crush$"); await wait(900); }
    await shot("crushing");
    for (let i = 0; i < 2; i++) { await btn("^Crush$"); await wait(900); }
    await wait(2600); console.log(JSON.stringify(await st())); await shot("boil");
    await btn("Pour in the water"); await wait(900); await shot("water"); await wait(1300);
    await btn("Light the stove"); await wait(1500); await shot("simmer"); await wait(1400); await shot("boiling"); await wait(1400);
    console.log(JSON.stringify(await st()));
    await btn("Tip in the spices"); await wait(950); await shot("tip"); await wait(3900); await shot("steeped");
    console.log(JSON.stringify(await st()));
    await btn("Add the tea leaves"); await wait(950); await shot("leaves"); await wait(1100); await shot("dark");
    await btn("Pour in the milk"); await wait(1300); await shot("milk"); await wait(1400);
    await btn("Add sugar"); await wait(1900); await shot("rise"); await wait(3600);
    console.log(JSON.stringify(await st())); await shot("strain");
    await btn("Pour it all"); await wait(1100); await shot("pouring"); await wait(3600);
    console.log(JSON.stringify(await st())); await shot("cup");
    await btn("Lift the cup"); await wait(1000); await shot("lifted");
    if (page.errors.length) console.log("ERRORS", JSON.stringify(page.errors.slice(0, 6)));
    ok(true, "shots " + W);
  }
};
