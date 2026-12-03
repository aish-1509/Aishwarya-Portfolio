// Dev: the monsoon window with a cup of tea made earlier (seeded), closed, open in the rain, the cup lifted.
const SIZES = (process.env.SIZES || "1440x900").split(",").map((s) => { const [w, h] = s.split("x").map(Number); return { width: w, height: h, dsf: w < 800 ? 3 : 1, mobile: w < 800 }; });
module.exports = async (page, { ok, wait }) => {
  for (const vp of SIZES) {
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval((milk) => { sessionStorage.clear(); sessionStorage.setItem("roots-atlas", JSON.stringify({ explored: [], opened: { "tea-poured": true, "tea-milk": milk }, flowers: [], leaves: 0, audio: false })); }, process.env.MILK !== "0");
    await page.goto("/roots", { idle: 1200 });
    await page.eval(() => document.querySelector(".window-monsoon").scrollIntoView({ block: "center", behavior: "instant" }));
    await wait(1800);
    const r = await page.eval(() => { const b = document.querySelector(".window-monsoon").getBoundingClientRect(); return { x: b.left, y: b.top, width: b.width, height: b.height }; });
    const W = vp.width;
    await page.shot(`win-${W}-a-closed`, { clip: r });
    await page.click(".window-monsoon .bath-btn");
    await wait(1800);
    await page.eval(() => { const i = document.querySelector(".window-monsoon input[type=range]"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, "2"); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); });
    await wait(2500);
    await page.shot(`win-${W}-b-rain`, { clip: r });
    await page.click(".rwin-tea-btn");
    await wait(2000);
    await page.shot(`win-${W}-c-lifted`, { clip: r });
    await page.shot(`win-${W}-d-room`);
    const st = await page.eval(() => ({ tea: document.querySelector(".window-monsoon").hasAttribute("data-tea"), opened: JSON.parse(sessionStorage.getItem("roots-atlas")).opened, lamp: document.querySelector('.room[data-room="night"]').hasAttribute("data-amb-lamp"), note: document.querySelector(".rwin-tea-note")?.textContent }));
    console.log(W, JSON.stringify(st));
    if (page.errors.length) console.log("ERRORS", JSON.stringify(page.errors.slice(0, 5)));
    ok(true, "window " + W);
  }
};
