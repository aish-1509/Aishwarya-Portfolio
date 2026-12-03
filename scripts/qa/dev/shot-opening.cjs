// Dev: the opening at her sizes — geometry of every block + a screenshot (SIZES=WxH,…; TAG=suffix; THEME=light|dark).
const SIZES = (process.env.SIZES || "1440x900,1830x1044,2560x1440,2560x1380").split(",").map((s) => { const [w, h] = s.split("x").map(Number); return { width: w, height: h, dsf: w < 800 ? 3 : +(process.env.DSF || 1), mobile: w < 800 }; });
module.exports = async (page, { ok, wait }) => {
  for (const vp of SIZES) {
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval((t) => { sessionStorage.clear(); localStorage.setItem("theme", t); }, process.env.THEME || "light");
    await page.goto("/", { idle: 3800 });
    const g = await page.eval(() => {
      const R = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
      const ws = [...document.querySelectorAll(".op-w")].map((w) => { const r = w.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; });
      return { vw: innerWidth, vh: innerHeight, n: getComputedStyle(document.querySelector(".op")).getPropertyValue("--n"), nPx: getComputedStyle(document.querySelector(".op-name")).fontSize, op: R(".op"), main: R(".op-main"), l1: ws[0], l2: ws[1], plate: R(".op-plate"), copy: R(".op-copy"), cta: R(".op-actions"), index: R(".op-index"), now: R(".op-now"), signal: R(".op-signal"), cue: R(".op-cue"), caption: R(".op-caption"), gl: document.querySelector(".op").dataset.gl };
    });
    console.log(JSON.stringify(g));
    await page.shot(`opening-${vp.width}x${vp.height}${process.env.TAG || ""}`);
    ok(true, `${vp.width}×${vp.height}`);
  }
  if (page.errors.length) console.log("ERRORS", JSON.stringify(page.errors.slice(0, 6)));
};
