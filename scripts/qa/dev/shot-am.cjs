// Dev: screenshots of the anklet memory and the mehendi at a few sizes (SIZES="1440x900,..." PART=am|mh|all).
const SIZES = (process.env.SIZES || "1440x900,2560x1380,390x844").split(",").map((s) => {
  const [w, h] = s.split("x").map(Number);
  return { width: w, height: h, dsf: w < 800 ? 3 : 1, mobile: w < 800 };
});
const PART = process.env.PART || "all";
module.exports = async (page, { ok, wait }) => {
  const shot0 = page.shot.bind(page);
  page.shot = async (n, o) => { try { return await shot0(n, o); } catch (e) { console.log("SHOT FAIL", n, String(e.message || e)); } };
  const to = async (sel, off = 70) => {
    await page.eval((sel, off) => {
      const el = document.querySelector(sel);
      scrollTo(0, el.getBoundingClientRect().top + scrollY - off);
    }, sel, off);
    await wait(1200);
  };
  const press = (sel, re) => page.eval((sel, re) => { const b = [...document.querySelectorAll(sel)].find((x) => new RegExp(re).test(x.textContent || x.getAttribute("aria-label") || "")); if (b) b.click(); return !!b; }, sel, re);
  for (const vp of SIZES) {
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1200 });
    const W = vp.width;
    if (PART === "all" || PART === "am") {
      await to("#anklet-memory", 0);
      await wait(800);
      await page.shot(`am-${W}-rest`);
      const box = await page.eval(() => { const r = document.querySelector("#anklet-memory").getBoundingClientRect(); return { y: r.top, h: r.height }; });
      console.log(W, "anklet section", JSON.stringify(box));
      await press("#anklet-memory button", "See the moment");
      await wait(900);
      await page.shot(`am-${W}-film-0`);
      await wait(1900);
      await page.shot(`am-${W}-film-whole`);
      await wait(2000);
      await page.shot(`am-${W}-film-moment`);
      await wait(3600);
      await page.shot(`am-${W}-film-close`);
      await wait(7000);
      await page.shot(`am-${W}-film-still`);
      await page.key("Escape");
      await wait(1500);
      await page.shot(`am-${W}-after`);
      await page.eval(() => document.querySelector(".am-drawn").scrollIntoView({ block: "center", behavior: "instant" }));
      await wait(400);
      await press(".am-drawn button", "Look at the clasp");
      await wait(1800);
      await page.shot(`am-${W}-clasp`, { clip: await page.eval(() => { const r = document.querySelector(".am-drawn").getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }) });
    }
    if (PART === "all" || PART === "mh") {
      await to("#mehendi", 150);
      await page.shot(`mh-${W}-rest`);
      const box = await page.eval(() => { const r = document.querySelector("#mehendi").getBoundingClientRect(); const b = document.querySelector(".mh-board").getBoundingClientRect(); return { y: r.top, h: r.height, board: [b.left, b.top, b.width, b.height].map(Math.round) }; });
      console.log(W, "mehendi", JSON.stringify(box));
      await press("#mehendi button", "Fill it in for me");
      await wait(2500);
      await page.shot(`mh-${W}-filling`);
      await press("#mehendi button", "Finish it now");
      await wait(800);
      await page.shot(`mh-${W}-paste`);
      await press("#mehendi button", "^Let it dry$");
      await wait(5200);
      await page.shot(`mh-${W}-dry`);
      await press("#mehendi button", "Scrape it off");
      await wait(500);
      await press("#mehendi button", "Scrape it all away");
      await wait(8800);
      await page.shot(`mh-${W}-stain`);
      await press("#mehendi button", "The palm");
      await wait(1500);
      await page.shot(`mh-${W}-zoom`);
    }
    if (page.errors.length) console.log("ERRORS", page.errors.slice(0, 6));
    ok(page.errors.length === 0, "no errors " + W);
  }
};
