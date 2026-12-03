// Dev: the whole homepage, section by section, at one size (SIZE=WxH): each [data-section]/#id start + every screen.
module.exports = async (page, { ok, wait }) => {
  const [w, h] = (process.env.SIZE || "1830x1044").split("x").map(Number);
  const mobile = w < 720;
  await page.setViewport({ width: w, height: h, mobile, dsf: mobile ? 2 : 1 });
  await page.goto("/robots.txt");
  await page.eval(() => { sessionStorage.clear(); }); await page.eval((t) => localStorage.setItem("theme", t), process.env.THEME || "light");
  await page.goto(process.env.PAGE || "/", { idle: 3000 });
  const H = await page.eval(() => document.documentElement.scrollHeight);
  const secs = await page.eval(() => [...document.querySelectorAll("main section[id], main [data-section]")].map((s) => ({ id: s.id || s.dataset.section, top: Math.round(s.getBoundingClientRect().top + scrollY), h: Math.round(s.offsetHeight) })));
  console.log(JSON.stringify({ H, secs }));
  let i = 0;
  const max = +(process.env.MAX || 99);
  for (let y = 0; y < H - h / 2 && i < max; y += Math.round(h * 0.95)) {
    await page.scrollTo(y);
    await wait(1100);
    await page.shot(`tour-${process.env.TAG || ""}${String(i++).padStart(2, "0")}`);
  }
  ok(true, `${i} screens`);
};
