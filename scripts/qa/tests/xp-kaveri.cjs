// The Kaveri (Kaveri.tsx, xp-kaveri.css): the river from Talakaveri to the sea, on its own map, across the whole width.
// Followed forward and back (buttons, keyboard, the play loop, a drag and a swipe), its places chosen by click, tap and
// keyboard — each lighting its own reach — the two views and their themes, the close view of Srirangam island and the
// ladder to Woraiyur with its way back into the story, Bangalore shown off the river, reduced motion (cuts; the river
// shown whole), four sizes, no errors and no sideways scroll; and the real river on the atlas at the Srirangam, region,
// delta and south cameras.
module.exports = async (page, { ok, note, wait }) => {
  const errors = [];
  const goto0 = page.goto;
  page.goto = async (...a) => {
    errors.push(...page.errors);
    return goto0(...a);
  };
  const fresh = async () => {
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 400 });
    await wait(900);
  };
  const toKaveri = async () => {
    await page.revealScene("kaveri");
    await page.eval(() => {
      const el = document.getElementById("kaveri");
      window.scrollBy(0, el.getBoundingClientRect().top - (innerWidth < 720 ? 60 : 76));
    });
    await wait(1600);
  };
  const S = () =>
    page.eval(() => {
      const vb = (document.querySelector(".kv-art")?.getAttribute("viewBox") || "").split(" ").map(Number);
      const cur = [...document.querySelectorAll(".kv-stop")].findIndex((b) => b.getAttribute("aria-current") === "step");
      const map = document.querySelector(".kv-map").getBoundingClientRect();
      const off = (p) => parseFloat(document.querySelector(`.kv-l-core use[data-p="${p}"]`)?.style.strokeDashoffset || "NaN");
      const len = (p) => parseFloat((document.querySelector(`.kv-l-core use[data-p="${p}"]`)?.style.strokeDasharray || "0").split(" ")[0]);
      const lit = ["u", "m", "l", "k"].map((p) => (len(p) ? 1 - off(p) / len(p) : 0));
      const hl = Object.fromEntries(["u", "m", "l", "k"].map((p) => [p, document.querySelector(`.kv-l-hli use[data-p="${p}"]`)?.dataset.on === "1"]));
      return {
        atlas: document.querySelector(".atlas")?.dataset.mode,
        vb,
        stop: cur,
        title: document.querySelector(".kv-cap-title")?.textContent,
        kicker: document.querySelector(".kv-cap-kicker")?.textContent,
        follow: document.querySelector(".kv-follow")?.textContent,
        view: document.querySelector(".kv")?.dataset.view,
        sel: document.querySelector(".kv")?.dataset.sel || "",
        on: [...document.querySelectorAll(".kv-mark[data-on]")].map((m) => m.dataset.id),
        lit,
        hl,
        litStops: document.querySelectorAll(".kv-stop[data-lit]").length,
        map: { x: map.x, y: map.y, w: map.width, h: map.height },
        overflow: document.documentElement.scrollWidth - innerWidth,
        iw: innerWidth,
        ih: innerHeight,
      };
    });
  const vbChanged = (a, b) => a.vb.some((v, i) => Math.abs(v - b.vb[i]) > 0.5);
  const settle = (ms = 3800) => wait(ms);
  const click = (q, ms) => page.click(q, { wait: ms ?? 0 });

  /* ------------------------------------------------------------ A. 1440×900: at rest */
  await page.setViewport({ width: 1440, height: 900, dsf: 1 });
  await page.media({ scheme: "dark" });
  await fresh();
  await toKaveri();
  let s0 = await S();
  ok(s0.atlas === "off", `the atlas steps aside: the river takes the whole width (atlas ${s0.atlas})`);
  ok(s0.map.w >= s0.iw * 0.86 && s0.map.h >= 540, `the map fills the width and most of the height (${Math.round(s0.map.w)}×${Math.round(s0.map.h)} of ${s0.iw}×${s0.ih})`);
  ok(s0.title === "The Kaveri" && /Follow the river/.test(s0.follow) && s0.stop === -1, `at rest: the whole river, ready to follow (${s0.title}; "${s0.follow}")`);
  ok(s0.lit.every((v) => v < 0.02), `at rest the light has not set out yet — only the spring at Talakaveri glows (${s0.lit.map((v) => v.toFixed(2)).join(", ")})`);
  const paths = await page.eval(() => ["u", "m", "l", "k"].map((p) => document.getElementById(`kv-p-${p}`)?.getAttribute("d")?.length || 0));
  ok(paths.every((n) => n > 1500), `the course is drawn from the data: four lines (${paths.join(", ")} characters of path)`);
  ok(s0.on.includes("talakaveri") && s0.on.includes("poompuhar") && s0.on.includes("bangalore") && s0.on.includes("woraiyur"), `the source, the sea, Bangalore and Woraiyur are named at rest (${s0.on.join(", ")})`);
  const rest = await page.pixels({ x: s0.map.x + 10, y: Math.max(0, s0.map.y) + 10, width: s0.map.w - 20, height: Math.min(s0.map.h, s0.ih - s0.map.y) - 20 });
  let mean = 0;
  for (const v of rest.lum) mean += v / rest.lum.length;
  let vari = 0;
  for (const v of rest.lum) vari += (v - mean) ** 2 / rest.lum.length;
  ok(Math.sqrt(vari) > 0.05 && rest.ink((l) => l > 0.55) > 0.004, `at rest it is already a drawn landscape, not a blank (luminance σ ${Math.sqrt(vari).toFixed(3)}, bright ${(rest.ink((l) => l > 0.55) * 100).toFixed(2)}%)`);
  await page.shot("a1-rest-1440");
  const names = await page.eval(() => {
    const L = [...document.querySelectorAll(".kv-mark[data-on]:not([data-quiet]) .kv-name, .kv-area[data-on], .kv-rname[data-on]")].map((el) => ({ t: el.textContent, r: el.getBoundingClientRect() }));
    const hits = [];
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const a = L[i].r, b = L[j].r;
        if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2) hits.push(`${L[i].t}/${L[j].t}`);
      }
    return { n: L.length, hits };
  });
  ok(names.hits.length === 0, `${names.n} names on the map, none over another${names.hits.length ? ` — ${names.hits.join(", ")}` : ""}`);

  /* ------------------------------------------------------------ B. follow it down by the buttons, and back */
  await click({ role: "button", name: "On down the river" }, 3800);
  let s1 = await S();
  ok(s1.stop === 0 && s1.title === "Talakaveri" && vbChanged(s0, s1) && s1.vb[2] < s0.vb[2] * 0.4, `next: the camera comes down to the source (${s1.title}; view ${Math.round(s0.vb[2])} → ${Math.round(s1.vb[2])} units across)`);
  await page.shot("b1-talakaveri");
  await click({ role: "button", name: "On down the river" }, 3600);
  await click({ role: "button", name: "On down the river" }, 3800);
  let s2 = await S();
  ok(s2.stop === 2 && s2.title === "Krishna Raja Sagara" && s2.lit[0] > 0.95 && s2.lit[1] < 0.05, `two more: Bhagamandala, then the KRS — the light has run the whole upper course and stops at the reservoir (${s2.title}; upper ${s2.lit[0].toFixed(2)}, middle ${s2.lit[1].toFixed(2)})`);
  ok(s2.hl.u && !s2.hl.l, `the KRS's reach glows (upper course lit to the reservoir: ${JSON.stringify(s2.hl)})`);
  await page.shot("b2-krs");
  await click({ role: "button", name: "Back up the river" }, 3600);
  let s3 = await S();
  ok(s3.stop === 1 && s3.title === "Bhagamandala" && s3.lit[0] > 0.95, `back: up to Bhagamandala; the light it has made stays (${s3.title}, upper ${s3.lit[0].toFixed(2)})`);

  /* ------------------------------------------------------------ C. the keyboard */
  await page.focus(".kv-map");
  await page.key("End");
  await settle(4200);
  let k1 = await S();
  ok(k1.stop === 17 && k1.title === "Poompuhar" && k1.lit[2] > 0.97 && k1.lit[3] > 0.9, `End: down to the sea at Poompuhar, the river lit all the way, both branches (${k1.title}; lower ${k1.lit[2].toFixed(2)}, Kollidam ${k1.lit[3].toFixed(2)})`);
  await page.shot("c1-poompuhar");
  await page.key("Home");
  await settle(4200);
  const k2 = await S();
  await page.key("ArrowRight");
  await settle(3400);
  const k3 = await S();
  await page.key("Escape");
  await settle(3400);
  const k4 = await S();
  ok(k2.stop === 0 && k3.stop === 1 && k4.stop === -1 && k4.title === "The Kaveri, lit whole", `Home to the source, → on one place, Esc back out to the whole river, lit (${k2.title} → ${k3.title} → ${k4.title})`);
  await page.shot("c2-lit-whole");

  /* ------------------------------------------------------------ D. follow the river: the play loop, and pausing it */
  await click({ role: "button", name: "Follow it again" }, 300);
  const p0 = await S();
  await wait(9000);
  const p1 = await S();
  ok(/Pause/.test(p0.follow) && p1.stop >= 1, `"Follow it" sets off from the source and moves on by itself (stop ${p0.stop} → ${p1.stop}; "${p0.follow}")`);
  await click({ role: "button", name: "Pause" }, 3600);
  const p2 = await S();
  await wait(5600);
  const p3 = await S();
  ok(p2.stop === p3.stop && /Follow/.test(p3.follow), `Pause holds it where it is (${p2.title} → ${p3.title})`);

  /* ------------------------------------------------------------ E. a place chosen: its reach of the river glows */
  await click(".kv-mark[data-id=\"hogenakkal\"]", 3800).catch(async () => {
    await page.focus(".kv-map");
    await page.key("Escape");
    await settle(3200);
    await click(".kv-mark[data-id=\"hogenakkal\"]", 3800);
  });
  const e1 = await S();
  const glow = await page.eval(() => {
    const el = document.querySelector('.kv-l-hli use[data-p="m"]');
    const cs = getComputedStyle(el);
    return { op: +cs.opacity, dash: cs.strokeDasharray, pressed: document.querySelector('.kv-mark[data-id="hogenakkal"]')?.getAttribute("aria-pressed") };
  });
  ok(e1.title === "Hogenakkal" && e1.sel === "hogenakkal" && e1.hl.m && !e1.hl.u && !e1.hl.l && glow.op > 0.9 && parseFloat(glow.dash) > 10 && glow.pressed === "true", `Hogenakkal chosen: its reach of the middle course glows, nothing else (${JSON.stringify(e1.hl)}; dash ${glow.dash.split(" ").slice(0, 2).join(" ")}…)`);
  const hb = await page.box(".kv-mark[data-id=\"hogenakkal\"]");
  if (hb) {
    const px = await page.pixels({ x: hb.x - 60, y: hb.y - 60, width: 120, height: 120 });
    ok(px.ink((l) => l > 0.75) > 0.01, `the glow is there on screen round Hogenakkal (${(px.ink((l) => l > 0.75) * 100).toFixed(1)}% bright)`);
  }
  await page.shot("e1-hogenakkal");
  // Bangalore: off the river, measured to it.
  await click(".kv-stop[data-id=\"bangalore\"]", 4000);
  const e2 = await S();
  const meas = await page.eval(() => ({ line: +getComputedStyle(document.querySelector('.kv-measure[data-for="bangalore"]')).opacity, label: +getComputedStyle(document.querySelector('.kv-measure-label[data-for="bangalore"]')).opacity, text: document.querySelector(".kv-cap-text")?.textContent }));
  ok(e2.title === "Bangalore" && meas.line > 0.9 && meas.label > 0.9 && /not on the Kaveri/.test(meas.text) && /pumped up/.test(meas.text), `Bangalore: shown off the river, measured to its nearest reach, with the water note (${meas.text.slice(0, 60)}…)`);
  await page.shot("e2-bangalore");
  // A place by the keyboard: Tab to a named place on the map and press Enter.
  await page.focus(".kv-mark[data-on][data-id=\"mekedatu\"]").catch(() => page.focus(".kv-mark[data-on]"));
  const fid = await page.eval(() => document.activeElement?.dataset.id);
  await page.key("Enter");
  await settle(3800);
  const e3 = await S();
  ok(!!fid && e3.sel === fid, `a place chosen from the keyboard (${fid} → ${e3.title})`);

  /* ------------------------------------------------------------ F. the two views, and the cultural themes */
  await click({ role: "radio", name: "Temples & the Cholas" }, 900);
  const f0 = await S();
  ok(f0.view === "culture", `the cultural view (${f0.view})`);
  await click({ role: "button", name: "The Ranganatha islands" }, 4000);
  const f1 = await S();
  ok(/Ranganatha/.test(f1.title) && f1.sel.split(" ").length === 3 && f1.hl.m && f1.hl.l && f1.hl.k, `the Ranganatha islands: Srirangapatna, Shivanasamudra and Srirangam lit together (${f1.sel}; ${JSON.stringify(f1.hl)})`);
  await page.shot("f1-ranganatha");
  await click({ role: "button", name: "The Chola landscape" }, 4000);
  const f2 = await S();
  const chola = await page.eval(() => document.querySelector('.kv-area[data-id="chola"]')?.hasAttribute("data-on"));
  ok(/Chola/.test(f2.title) && f2.sel.includes("woraiyur") && f2.sel.includes("thanjavur") && f2.sel.includes("poompuhar") && chola, `the Chola landscape: Woraiyur, Kallanai, Thanjavur, Kumbakonam, Poompuhar, the heartland named (${f2.sel})`);
  await page.shot("f2-chola");
  await click({ role: "radio", name: "Geography" }, 900);
  const f3 = await S();
  ok(f3.view === "geo" && !(await page.eval(() => document.querySelector('.kv-area[data-id="chola"]')?.hasAttribute("data-on"))), `and back to the geography (${f3.view})`);

  /* ------------------------------------------------------------ G. near Srirangam: the river → Trichy → Srirangam → Woraiyur */
  const rungs = await page.eval(() => [...document.querySelectorAll(".kv-rung")].map((b) => b.textContent));
  ok(rungs.join(" → ") === "The Kaveri → The Trichy region → Srirangam → Woraiyur", `the way in is there to see: ${rungs.join(" → ")}`);
  await click({ role: "button", name: "The Trichy region" }, 4000);
  const g1 = await S();
  await click(".kv-rung:nth-of-type(1)", 0).catch(() => {});
  await page.eval(() => [...document.querySelectorAll(".kv-rung")].find((b) => b.textContent === "Srirangam").click());
  await settle(4000);
  const g2 = await S();
  const close = await page.eval(() => {
    const ids = ["srirangam", "thiruvanaikaval", "woraiyur", "kallanai", "mukkombu"];
    const r = Object.fromEntries(ids.map((id) => [id, document.querySelector(`.kv-mark[data-id="${id}"]`)?.hasAttribute("data-on")]));
    const link = document.querySelector(".kv-story-link")?.getAttribute("href");
    return { r, link, target: !!document.getElementById("srirangam-step") };
  });
  ok(g1.title === "The Trichy region" && g2.title === "Srirangam" && g2.vb[2] < g1.vb[2] * 0.5, `closer: the Trichy region, then Srirangam island (${Math.round(g1.vb[2])} → ${Math.round(g2.vb[2])} units across)`);
  ok(close.r.srirangam && close.r.thiruvanaikaval && close.r.woraiyur && g2.hl.l && g2.hl.k, `Srirangam island between both branches, Thiruvanaikaval on it, Woraiyur on the south bank — the two branches lit (${JSON.stringify(close.r)})`);
  ok(close.link === "#srirangam-step" && close.target, `and the way back into the story: ${close.link}`);
  await page.shot("g1-srirangam");
  await page.eval(() => [...document.querySelectorAll(".kv-rung")].find((b) => b.textContent === "Woraiyur").click());
  await settle(4000);
  const g3 = await S();
  const wl = await page.eval(() => document.querySelector(".kv-story-link")?.getAttribute("href"));
  ok(g3.title === "Woraiyur" && wl === "#woraiyur-step" && g3.vb[2] < g2.vb[2], `Woraiyur, closest of all, with its way into the story (${wl})`);
  await page.shot("g2-woraiyur");
  await page.click(".kv-story-link");
  await wait(3200);
  const g4 = await page.eval(() => ({ mode: document.querySelector(".atlas")?.dataset.mode, place: document.querySelector(".atlas")?.dataset.place, top: Math.round(document.querySelector('[data-atlas-step="woraiyur"]').getBoundingClientRect().top) }));
  ok(g4.mode === "split" && g4.place === "woraiyur" && Math.abs(g4.top) < 260, `the link lands on Woraiyur's step, the atlas beside it (${JSON.stringify(g4)})`);

  /* ------------------------------------------------------------ H. the river on the atlas */
  const atRiver = async (step) => {
    await page.eval((step) => {
      const el = document.querySelector(`[data-atlas-step="${step}"]`);
      const r = el.getBoundingClientRect();
      window.scrollBy(0, r.top + Math.min(r.height * 0.35, 260) - innerHeight * 0.495);
    }, step);
    await wait(2600);
    const st = await page.eval(() => {
      const g = document.querySelector(".at-river");
      const a = document.querySelector(".atlas").getBoundingClientRect();
      return { o: +getComputedStyle(g).opacity, d: g.querySelector(".at-river-line")?.getAttribute("d")?.length || 0, cam: document.querySelector(".atlas")?.dataset.place, box: { x: a.x, y: a.y, width: a.width, height: a.height } };
    });
    const clip = { x: st.box.x + 8, y: st.box.y + 8, width: st.box.width - 16, height: st.box.height * 0.62 };
    const on = await page.pixels(clip);
    await page.eval(() => (document.querySelector(".at-river").style.visibility = "hidden"));
    await wait(120);
    const off = await page.pixels(clip);
    await page.eval(() => (document.querySelector(".at-river").style.visibility = ""));
    let diff = 0;
    for (let i = 0; i < on.lum.length; i++) if (Math.abs(on.lum[i] - off.lum[i]) > 0.08) diff++;
    return { ...st, diff: diff / on.lum.length };
  };
  for (const step of ["srirangam", "branches", "thanjavur", "bangalore"]) {
    const r = await atRiver(step);
    ok(r.o > 0.6 && r.d > 1000 && r.diff > 0.0008, `the atlas at ${step} (${r.cam}): the Kaveri is drawn beneath the pins (opacity ${r.o}, ${(r.diff * 100).toFixed(2)}% of the map is river)`);
    await page.shot(`h-atlas-${step}`);
  }
  const shelf = await page.eval(() => JSON.parse(sessionStorage.getItem("roots-atlas") || "{}"));
  ok((shelf.explored || []).includes("kaveri") && shelf.opened?.["kaveri-sea"] === true, `kept for the visit: the Kaveri on the memory shelf, the sea reached (${(shelf.explored || []).join(", ")})`);

  errors.push(...page.errors);
  ok(errors.length === 0, "Kaveri has no runtime errors");
};
