// Dev: the homepage scrolled step by step from the top (SIZE=WxH, STEPS=0,250,…; THEME).
module.exports = async (page, { ok, wait }) => {
  const [w, h] = (process.env.SIZE || "1830x1044").split("x").map(Number);
  await page.setViewport({ width: w, height: h });
  await page.goto("/robots.txt");
  await page.eval((t) => { sessionStorage.clear(); localStorage.setItem("theme", t); }, process.env.THEME || "light");
  await page.goto("/", { idle: 3800 });
  const steps = (process.env.STEPS || "0,200,400,600,800,1000,1300,1700,2100").split(",").map(Number);
  for (const y of steps) {
    await page.scrollTo(y);
    await wait(1400);
    const m = await page.eval(() => ({ y: Math.round(scrollY), op: document.querySelector(".op").offsetHeight, sp: getComputedStyle(document.querySelector(".op")).getPropertyValue("--sp"), ov: Math.round(document.getElementById("overview")?.getBoundingClientRect().top ?? -1) }));
    console.log(JSON.stringify(m));
    await page.shot(`scroll-${w}-${String(y).padStart(4, "0")}`);
  }
  ok(true, "scroll shots");
};
