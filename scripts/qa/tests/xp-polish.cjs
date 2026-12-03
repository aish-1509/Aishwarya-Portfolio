// Part III, polished: the Varalakshmi alankaaram (explorer + the space prepared), the whole banana plant, the
// flowering street, the pooja tray, the offering and bringing Ganesha home. At four sizes (her 2560 screen, 1440,
// 1280 and a phone): every experience fills its width with no empty band inside it, no overflow, photographs load,
// and every interaction works — pointer, touch, keyboard — calm under reduced motion, without console errors.
// ONLY=layout|alankaram|altar|banana|avenue|tray|offering|ganesha|phone|calm runs one part; SHOTS=0 skips pictures.
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const run = (k) => !ONLY || ONLY.includes(k);
const SIZES = [
  { width: 2560, height: 1380, dsf: 1 },
  { width: 1440, height: 900, dsf: 1 },
  { width: 1280, height: 720, dsf: 1 },
  { width: 390, height: 844, dsf: 3, mobile: true },
];
const XPS = ["alankaram-photo", "alankaram-altar", "banana-plant", "flowering-avenue", "pooja-tray", "offering", "ganesha"];
const NAV = 140; // the site's bar and the day bar, over the top of the screen

module.exports = async (page, { ok, note, wait }) => {
  const fresh = async (vp) => {
    if (vp) await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1000 });
  };
  const rect = (sel) =>
    page.eval((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height, top: r.top + scrollY };
    }, sel);
  const toTop = async (sel, off = NAV) => {
    await page.eval((sel, off) => scrollTo(0, document.querySelector(sel).getBoundingClientRect().top + scrollY - off), sel, off);
    await wait(500);
  };
  const shot = async (name) => process.env.SHOTS !== "0" && page.shot(name);
  /** The longest run of blank rows (uniform across the column, like its neighbours) in a column of an experience,
   * stepping down through it a screen at a time — what you would see as an empty band. */
  const bandIn = async (xpSel, colSel) => {
    const vp = await page.eval(() => ({ w: innerWidth, h: innerHeight }));
    const box = await rect(xpSel);
    let worst = 0;
    for (let y = box.top - NAV; y < box.top + box.h - NAV; y += Math.max(200, vp.h - NAV - 120)) {
      await page.eval((y) => scrollTo(0, y), y);
      await wait(260);
      const c = await rect(`${xpSel} ${colSel}`);
      const x = await rect(xpSel);
      if (!c || !x) return -1;
      const top = Math.max(NAV, c.y, x.y);
      const bottom = Math.min(vp.h - 90, c.y + c.h, x.y + x.h);
      if (bottom - top < 40 || c.w < 20) continue;
      const px = await page.pixels({ x: Math.max(0, c.x) + 4, y: top, width: Math.min(c.w, vp.w - c.x) - 8, height: bottom - top });
      let run = 0;
      let prev = -1;
      for (let r = 0; r < px.h; r++) {
        let s = 0;
        let s2 = 0;
        for (let i = 0; i < px.w; i += 2) {
          const v = px.lum[r * px.w + i];
          s += v;
          s2 += v * v;
        }
        const n = Math.ceil(px.w / 2);
        const m = s / n;
        const sd = Math.sqrt(Math.max(0, s2 / n - m * m));
        const blank = sd < 0.012 && (prev < 0 || Math.abs(m - prev) < 0.006);
        prev = m;
        run = blank ? run + 1 : 0;
        worst = Math.max(worst, run);
      }
    }
    return Math.round(worst);
  };

  // ------------------------------------------------------------------ layout at every size
  if (run("layout")) {
    for (const vp of SIZES) {
      await fresh(vp);
      const W = vp.width;
      const over = await page.eval(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 0, `${W}: no horizontal overflow (${over})`);
      for (const id of XPS) {
        const sel = `#${id}`;
        const b = await rect(sel);
        if (!b) {
          ok(false, `${W}: #${id} is on the page`);
          continue;
        }
        const room = await page.eval((sel) => {
          const el = document.querySelector(sel);
          const box = el.getBoundingClientRect();
          const wall = el.closest(".room")?.querySelector(".room-grid, .photo-wall, .wall") || el.parentElement;
          const w = wall.getBoundingClientRect();
          return { w: box.width, room: w.width, spill: el.scrollWidth - el.clientWidth };
        }, sel);
        ok(room.w >= room.room - 4 && room.spill === 0, `${W}: #${id} fills the room's width (${Math.round(room.w)} of ${Math.round(room.room)}) and nothing spills out (${room.spill})`);
        const s = await bandIn(sel, ".xp-stage");
        const p = await bandIn(sel, ".xp-panel");
        ok(s >= 0 && s < 160 && p < 160, `${W}: #${id} has no empty band — stage ${s}px, panel ${p}px at most`);
      }
      // her photographs, loaded
      const imgs = await page.eval(async () => {
        const list = [...document.querySelectorAll("#alankaram img, #banana-plant .bp-photos img, #flowering-avenue .av-photos img")];
        for (const im of list) im.loading = "eager";
        await new Promise((r) => setTimeout(r, 2500));
        return { n: list.length, done: list.filter((im) => im.complete && im.naturalWidth > 0 && getComputedStyle(im).display !== "none" && im.getBoundingClientRect().width > 0).length, shown: list.filter((im) => getComputedStyle(im).display !== "none" && im.getBoundingClientRect().width > 0).length };
      });
      ok(imgs.shown > 0 && imgs.done === imgs.shown, `${W}: her photographs in the four experiences load (${imgs.done}/${imgs.shown} shown)`);
      for (const id of XPS) {
        await toTop(`#${id}`);
        await shot(`L-${W}-${id}`);
      }
      ok(page.errors.length === 0, `${W}: no console errors (${page.errors.slice(0, 2).join(" | ")})`);
    }
  }
};
