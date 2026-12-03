// Dev: why the finished masala does not show — inspect the images in the cook shot.
module.exports = async (page, { ok, wait }) => {
  await page.setViewport({ width: 1440, height: 900, dsf: 1, mobile: false });
  await page.goto("/robots.txt");
  await page.eval(() => sessionStorage.clear());
  await page.goto("/roots", { clear: true, idle: 1200 });
  await page.eval(() => { const el = document.querySelector("#biryani"); scrollTo(0, el.getBoundingClientRect().top + scrollY - 70); });
  await wait(2500);
  const click = (re) => page.eval((re) => { const b = [...document.querySelectorAll("#biryani button")].find((x) => new RegExp(re, "i").test(x.textContent.trim()) && !x.disabled); if (b) b.click(); return !!b; }, re);
  await click("^Next"); await wait(800);
  for (let i = 0; i < 8; i++) { await click("^Swirl"); await wait(1000); if (!(await click("^Pour off"))) break; await wait(1500); }
  await click("^Next"); await wait(700); await click("^Next"); await wait(700); await click("^Next"); await wait(900);
  for (let i = 0; i < 5; i++) { await page.eval(() => document.querySelector("#biryani .xp-btns .xp-btn-primary")?.click()); await wait(1200); }
  await wait(1500);
  const info = await page.eval(() => [...document.querySelectorAll("#biryani .by-enter image")].map((im) => { const cs = getComputedStyle(im); const r = im.getBoundingClientRect(); return { cls: im.getAttribute("class"), op: cs.opacity, anim: cs.animationName, w: Math.round(r.width), h: Math.round(r.height), href: (im.getAttribute("href") || "").slice(0, 30) }; }));
  console.log(JSON.stringify(info, null, 1));
  const st = await page.eval(() => document.querySelector("#biryani .xp-status")?.textContent);
  console.log("status:", st);
  // Check the masala painting's pixels.
  const px = await page.eval(async () => {
    const ims = [...document.querySelectorAll("#biryani .by-enter image")];
    const out = [];
    for (const im of ims) {
      const u = im.getAttribute("href");
      const img = new Image(); img.src = u; await img.decode();
      const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
      const g = c.getContext("2d"); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let a = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 10) a++;
      out.push({ w: img.width, h: img.height, cover: Math.round((a / (d.length / 4)) * 100) });
    }
    return out;
  });
  console.log(JSON.stringify(px));
  await page.shot("dbg-masala");
  ok(true, "done");
};
