// Journeys (9 Nov 2026) — the site as a first-time visitor meets it, end to end and across pages, on the
// production build. Phase 15 of her integration brief:
//   A · understand my roots — from the homepage (its overview's roots tile, 19 Nov), find the heritage story; Woraiyur, Srirangam and the wider
//       landscape, with roots told apart from cultural geography;
//   B · explore the interactive world — the temple doors, the lotus, Thatha's garden, the hibiscus leaves into
//       the hair wash, the house, the idli steamer, the kitchen into the banana leaf, the pooja room — and back
//       to the map;
//   C · understand my life — Trichy to Bangalore, the birth, Singapore, and on into the portfolio;
//   D · navigate backward — from the portfolio back into the story, Bangalore, the garden (what was done there
//       still done), Woraiyur;
//   E · on a phone, by touch — tap to bloom, tap a place on the map, swipe the album;
//   F · keyboard only, then reduced motion.
module.exports = async (page, { ok, note, wait }) => {
  const atlas = () =>
    page.eval(() => {
      const a = document.querySelector(".atlas");
      return { mode: a?.dataset.mode, place: a?.dataset.place, kind: document.querySelector(".at-card-kind")?.textContent || "", name: document.querySelector(".at-card-name")?.firstChild?.textContent || "" };
    });
  // Bring a part of the story to the reading line, as scrolling would.
  const reach = async (sel, frac = 0.35, narrow = false) => {
    await page.eval(
      (sel, frac, narrow) => {
        const el = document.querySelector(sel);
        const r = el.getBoundingClientRect();
        window.scrollTo({ top: scrollY + r.top + Math.min(r.height * frac, 260) - innerHeight * (narrow ? 0.66 : 0.495), behavior: "instant" });
      },
      sel,
      frac,
      narrow,
    );
    await wait(1900);
  };
  const has = (sel) => page.eval((sel) => !!document.querySelector(sel), sel);
  const fresh = async () => {
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
  };

  /* ------------------------------------------------------------ A · understand my roots */
  await page.setViewport({ width: 1440, height: 900 });
  await fresh();
  await page.goto("/", { clear: true, idle: 1000 });
  // The homepage is the opening and everything at a glance (19 Nov): the roots have their own tile there, before My story.
  const ways = await page.eval(() => {
    const tiles = [...document.querySelectorAll("#overview .ov-tile")];
    return [...document.querySelectorAll('a[href="/roots"]')].map((a) => {
      const r = a.getBoundingClientRect();
      const story = tiles.findIndex((t) => t.classList.contains("ov-story"));
      return { text: a.textContent.trim().replace(/\s+/g, " ").slice(0, 56), h: Math.round(r.height), tile: a.classList.contains("ov-roots") && !!a.closest("#overview"), beforeStory: story > tiles.indexOf(a) && tiles.indexOf(a) >= 0 };
    });
  });
  const storyWay = ways.find((w) => w.tile);
  ok(ways.length >= 2 && storyWay && storyWay.beforeStory && storyWay.h >= 240 && /Woraiyur/.test(storyWay.text), `A · the homepage has a clear way into the roots — its own tile, before My story ("${storyWay?.text}", ${storyWay?.h}px tall), and the footer has one too (${ways.length} links)`);
  await page.click("#overview .ov-roots");
  await wait(3000);
  const landed = await page.eval(() => ({ path: location.pathname, title: document.querySelector("#r-title")?.textContent || "", top: Math.round(scrollY) }));
  ok(landed.path === "/roots" && /The places that made me/.test(landed.title) && landed.top < 60, `A · it opens the roots at their beginning: "${landed.title}" (scrolled ${landed.top}px)`);
  await page.shot("a1-roots-from-home");
  await reach('[data-atlas-step="woraiyur"]');
  const w = await atlas();
  await reach('[data-atlas-step="srirangam"]');
  const sr = await atlas();
  const tradition = await page.eval(() => document.querySelector(".aj-srirangam .aj-tradition")?.textContent || "");
  await reach('[data-atlas-step="kumbakonam"]');
  const ku = await atlas();
  await reach('[data-atlas-step="thanjavur"]');
  const th = await atlas();
  ok(
    w.place === "woraiyur" && /heart/i.test(w.kind) && sr.place === "srirangam" && /Temple tradition/.test(sr.kind) && ku.place === "kumbakonam" && /Maternal/.test(ku.kind) && th.place === "thanjavur" && /Heritage landscape/.test(th.kind),
    `A · the map names each place's part: Woraiyur "${w.kind}", Srirangam "${sr.kind}", Kumbakonam "${ku.kind}", Thanjavur "${th.kind}" — the family's roots told apart from the wider landscape`,
  );
  ok(/temple tradition, not a story of my family/.test(tradition), "A · the festival journey from Srirangam is told as a temple tradition, not as family history");

  /* ------------------------------------------------------------ B · the interactive world */
  await reach('[data-atlas-step="kamalavalli"]');
  await page.click({ role: "button", name: "Open the temple doors" });
  await wait(1700);
  await page.click({ role: "button", name: "Bloom the lotus" });
  await wait(1700);
  const temple = await page.eval(() => ({ doors: document.querySelector(".tdoor")?.hasAttribute("data-open"), light: document.querySelector(".aj-kamalavalli")?.hasAttribute("data-amb-window"), lotus: document.querySelector(".bloom-lotus")?.hasAttribute("data-open") }));
  ok(temple.doors && temple.light && temple.lotus, `B · the temple doors open — light falls into the step — and the lotus blooms (${JSON.stringify(temple)})`);
  await page.click('.r-rail-link[href="#belonging"]');
  await wait(2800);
  const inHouse = await page.eval(() => ({ hash: location.hash, top: Math.round(document.getElementById("belonging").getBoundingClientRect().top), mode: document.querySelector(".atlas").dataset.mode }));
  ok(inHouse.hash === "#belonging" && Math.abs(inHouse.top) < 90 && inHouse.mode === "dock", `B · the rail goes into the house; the map waits in its porthole (${JSON.stringify(inHouse)})`);
  await page.eval(() => document.getElementById("home-garden").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(1000);
  await page.click({ role: "button", name: "Bloom the hibiscus" });
  await page.click({ role: "button", name: "Pick this leaf" });
  await page.click({ role: "button", name: "Pick this leaf" });
  await page.click('.room-flowers .fpick-btn:nth-child(2)');
  await wait(900);
  await page.click(".hw-garden .hw-ahead");
  await wait(2200);
  const wash = await page.eval(() => ({ top: Math.round(document.getElementById("home-wash").getBoundingClientRect().top), leaves: document.querySelector(".hw-wash .hw-station")?.dataset.leaves, from: document.querySelector(".hw-from")?.textContent || "" }));
  ok(Math.abs(wash.top) < 160 && wash.leaves === "2" && /2 leaves from Thatha's garden/.test(wash.from), `B · from the garden, "On the grinding stone" goes on to the hair wash — with the two leaves picked there (${JSON.stringify(wash)})`);
  for (let i = 0; i < 3; i++) await page.click({ role: "button", name: "Grind" });
  await wait(900);
  ok(await has(".hw-real[data-ready]"), "B · the leaves ground to a paste; the real wash, from her photographs, comes up");
  await page.eval(() => document.getElementById("home-door").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(900);
  await page.click(".idli-btn");
  await wait(1500);
  ok(await has('.room[data-room="door"][data-amb-steam] .idli[data-open]'), "B · the idli steamer's lid lifts, steam in the air");
  await page.eval(() => document.getElementById("home-kitchen").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(900);
  await page.click(".sambar .bath-btn");
  await wait(400);
  await page.click(".sambar .hw-ahead");
  await wait(2000);
  const leaf = await page.eval(() => ({ top: Math.round(document.getElementById("banana-leaf").getBoundingClientRect().top), sambar: document.querySelector('#banana-leaf [data-dish="sambar"]')?.hasAttribute("data-on") }));
  ok(leaf.sambar && leaf.top > -200 && leaf.top < 700, `B · kitchen to table: the sambar, stirred, is on the banana leaf — and its link goes there (${JSON.stringify(leaf)})`);
  await page.eval(() => document.getElementById("home-pooja").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(900);
  await page.click('.room[data-room="pooja"] .lamplight-btn');
  await wait(1800);
  const pooja = await page.eval(() => ({ tray: [...document.querySelectorAll(".tray-flower")].length, warm: document.querySelector('.room[data-room="pooja"]').hasAttribute("data-amb-lamp") }));
  ok(pooja.tray === 1 && pooja.warm, `B · the pooja room: the jasmine picked in the garden is on the tray; the lamp, lit, warms the room (${JSON.stringify(pooja)})`);
  await page.click(".room-back-link");
  await wait(3000);
  const back = await atlas();
  const backAt = await page.eval(() => ({ hash: location.hash, top: Math.round(document.querySelector('[data-atlas-step="woraiyur"]').getBoundingClientRect().top) }));
  ok(back.mode === "split" && back.place === "woraiyur" && backAt.hash === "#woraiyur-step" && Math.abs(backAt.top) < 140, `B · "Back to the map — Woraiyur" returns to the map, at the heart (${JSON.stringify({ ...back, ...backAt })})`);

  /* ------------------------------------------------------------ C · understand my life */
  await reach('[data-atlas-step="bangalore"]');
  const blr = await atlas();
  await reach(".r-birth", 0.4);
  const birth = await page.eval(() => ({ year: document.querySelector(".r-birth-year")?.textContent, mode: document.querySelector(".atlas").dataset.mode }));
  await reach('[data-atlas-step="singapore"]');
  const sg = await atlas();
  const journeyLine = await page.eval(() => [...document.querySelectorAll('.at-link[data-kind="journey"]')].some((p) => +p.style.opacity > 0.5));
  ok(blr.place === "bangalore" && /Birthplace/.test(blr.kind) && birth.year === "2003" && birth.mode === "dock" && sg.place === "singapore" && journeyLine, `C · Bangalore (${blr.kind}) → born there, 2003 → Singapore, the one journey line drawn (${JSON.stringify({ birth, sg: sg.place, journeyLine })})`);
  await page.shot("c1-singapore");
  await page.click(".b-next-main");
  await wait(3200);
  const port = await page.eval(() => ({ path: location.pathname, hash: location.hash, top: Math.round(document.getElementById("path")?.getBoundingClientRect().top ?? 9999), first: document.querySelector("#path .eyebrow")?.textContent }));
  ok(port.path === "/story" && port.hash === "#path" && Math.abs(port.top) < 120, `C · Singapore hands on to the portfolio: My story, from the schools (${JSON.stringify(port)})`);

  /* ------------------------------------------------------------ D · navigate backward */
  await page.eval(() => history.back());
  await wait(3200);
  const backRoots = await page.eval(() => ({ path: location.pathname, hasAtlas: !!document.querySelector(".atlas"), hib: document.querySelector(".bloom-hibiscus")?.hasAttribute("data-open"), leaves: document.querySelector(".hw-garden .hw-count")?.textContent }));
  ok(backRoots.path === "/roots" && backRoots.hasAtlas && backRoots.hib && backRoots.leaves === "2 gathered", `D · Back from the portfolio returns to the story, everything done there still done (${JSON.stringify(backRoots)})`);
  await page.click('.r-rail-link[href="#beginnings"]');
  await wait(3000);
  const beg = await atlas();
  ok(beg.place === "bangalore" || beg.mode === "split", `D · the rail goes back to Bangalore (${JSON.stringify(beg)})`);
  await page.eval(() => document.getElementById("home-garden").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(1200);
  const garden = await page.eval(() => ({ hib: document.querySelector(".bloom-hibiscus")?.hasAttribute("data-open"), basket: document.querySelectorAll(".basket-flower").length, picked: [...document.querySelectorAll(".hw-pick[data-picked]")].length }));
  ok(garden.hib && garden.basket === 1 && garden.picked === 2, `D · revisiting Thatha's garden: the hibiscus still open, the jasmine in the basket, two leaves gone from the branch (${JSON.stringify(garden)})`);
  await page.click('.r-rail-link[href="#roots"]');
  await wait(3000);
  await reach('[data-atlas-step="woraiyur"]');
  const home = await atlas();
  ok(home.mode === "split" && home.place === "woraiyur", `D · and back to Woraiyur, the map with it (${JSON.stringify(home)})`);

  /* ------------------------------------------------------------ E · a phone, by touch */
  await page.setViewport({ width: 390, height: 844, mobile: true, dsf: 3 });
  await fresh();
  await page.goto("/roots", { clear: true, idle: 1200 });
  await reach('[data-atlas-step="kamalavalli"]', 0.6, true);
  const lotusBox = await page.box(".bloom-lotus .bloom-btn", { scroll: true });
  await wait(300);
  await page.tap(lotusBox.x + lotusBox.width / 2, lotusBox.y + lotusBox.height / 2);
  await wait(1600);
  ok(await has(".bloom-lotus[data-open]"), "E · tap to bloom: the lotus opens to a tap");
  await reach('[data-atlas-step="branches"]', 0.3, true);
  const pin = await page.box('.at-pin[data-place="kumbakonam"]');
  if (pin) {
    await page.tap(pin.x + pin.width / 2, pin.y + pin.height / 2);
    await wait(2400);
  }
  const tapped = await atlas();
  ok(!!pin && tapped.place === "kumbakonam", `E · tap a place on the map and the story goes there (${JSON.stringify(tapped)})`);
  // The family album: open it, then swipe a page.
  await page.eval(() => document.querySelector(".keep-album")?.scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(1200);
  const cover = await page.box(".keep-album .keep-cover");
  if (cover) {
    await page.tap(cover.x + cover.width / 2, cover.y + cover.height / 2);
    await wait(1400);
  }
  const before = await page.eval(() => document.querySelector(".keep-album")?.textContent.match(/(\d+)\s*(?:of|\/)\s*(\d+)/)?.[0] || document.querySelector(".keep-album [aria-live]")?.textContent || "");
  const al = await page.box(".keep-album");
  if (al) {
    const y = al.y + al.height * 0.45;
    const x0 = al.x + al.width * 0.8;
    const x1 = al.x + al.width * 0.2;
    await page.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y }] });
    for (let i = 1; i <= 8; i++) {
      await page.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 + ((x1 - x0) * i) / 8, y }] });
      await wait(16);
    }
    await page.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await wait(1400);
  }
  const after = await page.eval(() => document.querySelector(".keep-album")?.textContent.match(/(\d+)\s*(?:of|\/)\s*(\d+)/)?.[0] || document.querySelector(".keep-album [aria-live]")?.textContent || "");
  ok(!!cover && before !== after, `E · swipe to turn the album's pages ("${before}" → "${after}")`);
  const overflow = await page.eval(() => document.documentElement.scrollWidth - innerWidth);
  ok(overflow <= 0, `E · nothing runs past the phone's width (${overflow}px)`);

  /* ------------------------------------------------------------ F · keyboard only, then reduced motion */
  await page.setViewport({ width: 1440, height: 900 });
  await fresh();
  await page.goto("/roots", { clear: true, idle: 1200 });
  // From the top of the page, Tab reaches the chapter rail before the story's own controls.
  await page.eval(() => document.activeElement?.blur());
  const order = [];
  for (let i = 0; i < 14; i++) {
    await page.key("Tab");
    order.push(await page.eval(() => (document.activeElement?.getAttribute("href") || document.activeElement?.textContent || "").trim().slice(0, 28)));
  }
  ok(order.some((t) => t === "#roots") && order.some((t) => t === "#belonging"), `F · by keyboard, the chapter rail comes early (${order.filter(Boolean).slice(0, 10).join(" | ")})`);
  // Each signature control: focused, visibly; operated with Space.
  const operate = async (q, check, label) => {
    const id = await page.focus(q);
    await page.eval((id) => document.querySelector(`[data-qa="${id}"]`).scrollIntoView({ block: "center", behavior: "instant" }), id);
    await wait(500);
    // A visible focus indicator: an outline — or, on an SVG control, its drawn shape ringed in the accent.
    const ring = await page.eval(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      if (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 1) return true;
      const shape = el instanceof SVGElement ? el.querySelector("path") : null;
      return !!shape && parseFloat(getComputedStyle(shape).strokeWidth) >= 3;
    });
    await page.key(" ");
    await wait(1500);
    const done = await page.eval(check);
    ok(ring && done, `F · ${label}: focus ring shown, Space works`);
  };
  await operate({ role: "button", name: "Light every place" }, () => +(document.querySelector(".at-globe")?.dataset.lit || 0) > 0.99, "light every place on the Earth");
  await operate({ role: "button", name: "Open the temple doors" }, () => document.querySelector(".tdoor")?.hasAttribute("data-open"), "open the temple doors");
  await operate({ role: "button", name: "Bloom the lotus" }, () => document.querySelector(".bloom-lotus")?.hasAttribute("data-open"), "bloom the lotus");
  await operate({ role: "button", name: "Pick this leaf" }, () => (document.querySelector(".hw-garden .hw-count")?.textContent || "") === "1 gathered", "pick a hibiscus leaf");
  await operate({ role: "button", name: "Grind" }, () => +(getComputedStyle(document.querySelector(".hw-meter")).getPropertyValue("--g") || 0) > 0.3, "grind on the stone");
  await operate('.room[data-room="pooja"] .lamplight-btn', () => document.querySelector('.room[data-room="pooja"]')?.hasAttribute("data-amb-lamp"), "light the pooja lamp");
  // Reduced motion: the map cuts, the room's light simply appears, nothing waits on an animation.
  await page.media({ reduced: true });
  await fresh();
  await page.goto("/roots", { clear: true, idle: 1200 });
  await reach('[data-atlas-step="srirangam"]');
  const calm = await page.eval(() => ({ place: document.querySelector(".atlas").dataset.place, tr: getComputedStyle(document.querySelector(".atlas")).transitionDuration }));
  await page.eval(() => document.getElementById("home-pooja").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(800);
  await page.click('.room[data-room="pooja"] .lamplight-btn');
  await wait(300);
  const lampCalm = await page.eval(() => {
    const l = document.querySelector('.room[data-room="pooja"] .amb-lamp');
    return { on: l?.hasAttribute("data-on"), anim: getComputedStyle(l).animationName, op: getComputedStyle(l).opacity };
  });
  ok(calm.place === "srirangam" && /^0s/.test(calm.tr) && lampCalm.on && lampCalm.anim === "none" && +lampCalm.op > 0.9, `F · reduced motion: the map cuts straight to Srirangam; the lamp's light is there at once, still (${JSON.stringify({ ...calm, ...lampCalm })})`);
  await page.media({ reduced: false });
};
