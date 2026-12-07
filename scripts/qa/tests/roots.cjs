// Roots (/roots) on the production build — the Living Atlas, forward and back (9 Nov 2026).
// One story on one map: the hero and palm leaves → the Earth, lit by holding it (or a click, or the keyboard)
// → the journey, the map beside the story (Woraiyur, the temple doors, Srirangam, the shrines, the family's
// branches, Kumbakonam, Thanjavur, Bangalore) → the beginning, the map docked over Bangalore → a day at
// Paati and Thatha's, room by room, everything touchable and every photograph on the walls → Singapore →
// on into the portfolio. Checks her words (nothing private, no Tamil or Kannada script, the year of birth
// only, the family details only behind their detail views); that the map is one map that never reloads;
// scroll → map and map → story, both directions, on a desktop, a tablet and a phone; the lens; the house's
// interactions and how they connect (flowers picked in the garden are on the pooja tray; what's touched is on
// the memory shelf, and still there after a reload); sound off by default; deep links, refresh, Back, the
// hand-on and the way back; calm modes, the light theme, the ways in, and the console.
const fs = require("fs");
const path = require("path");

const SCRIPT = /[\u0B80-\u0BFF\u0C80-\u0CFF]/; // Tamil, Kannada (written as escapes, so this file carries neither)
// Owner-specific checks live in an optional local fixture so the test cannot publish their values.
const fixture = path.join(__dirname, "../private-terms.json");
const privateTerms = fs.existsSync(fixture) ? JSON.parse(fs.readFileSync(fixture, "utf8")) : { html: [], chunks: [] };
const PRIVATE = privateTerms.html.map((term) => new RegExp(term, "i"));
const privateChunkTerms = privateTerms.chunks.map((term) => new RegExp(term, "i"));
const fullDate = /\b\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) 2003\b/i;
// The journey, in story order: the step, where the map must be, and what it must show.
const JOURNEY = [
  { step: "woraiyur", place: "woraiyur", kinds: [] },
  // At the temple the map steps aside: the whole screen is its entrance.
  { step: "kamalavalli", place: "woraiyur", kinds: [], mode: "off" },
  { step: "srirangam", place: "srirangam", kinds: ["sacred"] },
  { step: "shrines", place: "woraiyur", kinds: ["sacred"] },
  { step: "branches", place: "woraiyur", kinds: ["sacred", "maternal", "cultural"] },
  { step: "kumbakonam", place: "kumbakonam", kinds: ["maternal"] },
  { step: "thanjavur", place: "thanjavur", kinds: ["cultural", "maternal"] },
  { step: "bangalore", place: "bangalore", kinds: ["family", "maternal", "cultural", "sacred"] },
];
const ROOMS = ["door", "garden", "wash", "kitchen", "city", "silk", "pooja", "night"];

module.exports = async (page, { ok, note, wait }) => {
  const errors = [];
  const goto0 = page.goto;
  page.goto = async (...a) => {
    errors.push(...page.errors);
    return goto0(...a);
  };
  const glide = (to, steps = 12) =>
    page.eval(
      async (to, steps) => {
        const from = scrollY;
        for (let k = 1; k <= steps; k++) {
          window.scrollTo({ top: from + ((to - from) * k) / steps, behavior: "instant" });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }
      },
      to,
      steps,
    );
  const atlas = () =>
    page.eval(() => {
      const a = document.querySelector(".atlas");
      const links = [...document.querySelectorAll(".at-link")].filter((p) => +p.style.opacity > 0.5).map((p) => p.dataset.kind);
      const r = a?.getBoundingClientRect();
      return {
        mode: a?.dataset.mode,
        place: a?.dataset.place,
        card: document.querySelector(".at-card-name")?.firstChild?.textContent?.trim(),
        active: document.querySelector(".at-pin[data-active]")?.dataset.place,
        kinds: [...new Set(links)].sort(),
        vb: document.querySelector(".at-svg")?.getAttribute("viewBox"),
        box: r && { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        id: a?.dataset.qaInstance,
      };
    });
  // Bring a step's middle onto the reading line (the middle of the screen; on a phone, below the map band).
  const readStep = async (step, narrow) => {
    const y = await page.eval(
      (step, narrow) => {
        const el = document.querySelector(`[data-atlas-step="${step}"]`);
        const r = el.getBoundingClientRect();
        const line = innerHeight * (narrow ? 0.66 : 0.495);
        return Math.round(scrollY + r.top + Math.min(r.height * 0.35, 260) - line);
      },
      step,
      narrow,
    );
    await glide(y, 8);
    await wait(1900);
  };
  const rail = () => page.eval(() => ({ current: document.querySelector('.r-rail-link[aria-current="step"]')?.getAttribute("href"), tone: document.querySelector(".r-rail")?.dataset.tone }));

  await page.setViewport({ width: 1440, height: 900, dsf: 1 });
  await page.media({ scheme: "dark" });
  await page.goto("/roots", { clear: true, idle: 400 });
  await wait(1800);
  // Tag the one atlas: if anything ever unmounts and replaces it, the tag is gone.
  await page.eval(() => {
    document.querySelector(".atlas").dataset.qaInstance = "first";
    document.querySelector(".at-svg").dataset.qaInstance = "first";
  });

  /* ------------------------------------------------ A. the words: hers, public, in English */
  const html = await page.eval(() => document.documentElement.outerHTML);
  const words = await page.eval(() => document.body.innerText);
  ok(!SCRIPT.test(html), `no Tamil or Kannada script anywhere in the page, its data or its attributes${SCRIPT.test(html) ? ` — found “${html.match(SCRIPT)[0]}”` : ""}`);
  const leaks = [fullDate, ...PRIVATE].filter((r) => r.test(html)).map(String);
  ok(leaks.length === 0, `nothing private, unapproved or unverified is published — no full date of birth, birth time, area, hospital, relatives' records or unverified places (${leaks.join(", ") || "none"})`);
  const must = [
    "Before my story began, there was Woraiyur.",
    "On my mother's side and on my father's",
    "One family, many places — and one place at the heart of it.",
    "Woraiyur — the ground both sides of my family stand on.",
    "The Thirukkozhi Divya Desam · one of the 108",
    "According to the temple's sacred tradition",
    "Namperumal — Lord Ranganatha's festival image — travels from Srirangam to Woraiyur",
    "It is a temple tradition, not a story of my family's",
    "the Lord of five colours",
    "open to the sky",
    "From Woraiyur, the family's branches reach out.",
    "My maternal grandfather is from Kumbakonam",
    "Thanjavur city is about 34 km away",
    "The roots remained in Trichy. But another city became part of our family's story.",
    "Bangalore was part of our family's story before it became part of mine.",
    "My mother grew up here. My father worked here.",
    "Where my own story began.",
    "I grew up elsewhere. But Bangalore never became just another city.",
    "Paati is my grandmother, Thatha my grandfather.",
    "Paati's dal khichdi, dal with jeera rice, rasam",
    "masala puri near the Raghavendra temple",
    "Indiranagar, MG Road, rides on the Metro, the shelves of Blossom Book House",
    "I was born in Bangalore, but I grew up in Singapore.",
    "My roots are in Woraiyur. My story began in Bangalore. I carry both with me.",
  ];
  const missing = must.filter((m) => !words.includes(m));
  ok(missing.length === 0, `every part of the story is on the page${missing.length ? ` — missing: ${missing.join(" | ")}` : ""}`);
  const birth = await page.eval(() => ({ year: document.querySelector(".r-birth-year")?.textContent.trim(), kick: document.querySelector(".r-birth-kick")?.textContent.trim(), line: document.querySelector(".r-birth-line")?.textContent.trim() }));
  ok(birth.year === "2003" && birth.kick === "Bangalore" && birth.line === "Where my own story began.", `the beginning reads "${birth.kick} / ${birth.line} / ${birth.year}" — the year only`);
  // The family details are there only for those who open them.
  ok(!/Solaiyappan/.test(words) && !/Vyalikaval|New Thippasandra/.test(words) && /Solaiyappan/.test(html) && /Vyalikaval/.test(html), "the family details (Solaiyappan Street; the earlier Bangalore areas) stay closed in their detail views until opened");
  const title = await page.eval(() => document.title);
  ok(/Roots — Woraiyur, Bangalore and Singapore/.test(title) && !SCRIPT.test(title), `the tab says where the story is (${title})`);
  const chunks = [];
  const walk = (d) => fs.existsSync(d) && fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".js") && chunks.push(path.join(d, e.name))));
  walk(path.join(__dirname, "../../../.next/static"));
  const inJs = chunks.filter((f) => {
    const t = fs.readFileSync(f, "utf8");
    return fullDate.test(t) || SCRIPT.test(t) || privateChunkTerms.some((pattern) => pattern.test(t));
  });
  ok(chunks.length > 10 && inJs.length === 0, `no script the browser downloads carries the full birth date, an unverified place, or Tamil/Kannada text (${chunks.length} chunks${inJs.length ? `; found in ${inJs.map((f) => path.basename(f)).join(", ")}` : ""})`);

  /* ------------------------------------------------ B. the opening, the rail, the sound */
  const hero = await page.eval(() => {
    const img = document.querySelector(".r-hero-img img");
    return { loaded: !!img && img.complete && img.naturalWidth > 0, h: Math.round(document.querySelector(".r-hero")?.getBoundingClientRect().height ?? 0), place: document.querySelector(".r-hero-place")?.textContent };
  });
  ok(hero.loaded && hero.h >= 880 && hero.place === "Woraiyur · Bangalore · Singapore", `opening: the tank at dusk fills the screen, "${hero.place}"`);
  const a0 = await atlas();
  ok(a0.mode === "off", `opening: the map waits out of sight (${a0.mode})`);
  await page.shot("a1-hero");
  const links = await page.eval(() => [...document.querySelectorAll(".r-rail-link")].map((a) => `${a.getAttribute("href")}:${a.querySelector(".r-rail-label")?.textContent}`));
  ok(links.join(" ") === "#roots:Roots #beginnings:Beginnings #belonging:Belonging #becoming:Becoming", `rail: the four chapters (${links.join(" ")})`);
  const snd = await page.eval(() => ({ pressed: document.querySelector(".r-rail-sound")?.getAttribute("aria-pressed"), stored: localStorage.getItem("roots-atlas-audio") }));
  ok(snd.pressed === "false", `sound is off by default (${JSON.stringify(snd)})`);
  await page.click(".r-rail-sound");
  await wait(300);
  const snd2 = await page.eval(() => ({ pressed: document.querySelector(".r-rail-sound")?.getAttribute("aria-pressed"), stored: localStorage.getItem("roots-atlas-audio") }));
  await page.click(".r-rail-sound");
  await wait(300);
  const snd3 = await page.eval(() => document.querySelector(".r-rail-sound")?.getAttribute("aria-pressed"));
  ok(snd2.pressed === "true" && snd2.stored === "on" && snd3 === "false", `sound turns on only when asked, and off again (${snd2.pressed}/${snd2.stored} → ${snd3})`);

  /* ------------------------------------------------ C. the Earth: hold to light it */
  await page.eval(() => document.querySelector(".r-globe").scrollIntoView({ block: "start", behavior: "instant" }));
  await page.eval(() => window.scrollBy({ top: 120, behavior: "instant" }));
  await wait(1800);
  const g0 = await page.eval(() => ({ mode: document.querySelector(".atlas")?.dataset.mode, canvas: !!document.querySelector(".at-globe"), on: document.querySelectorAll(".r-globe-lines li[data-on]").length }));
  ok(g0.mode === "globe" && g0.canvas && g0.on === 0, `the globe: the Earth fills the screen behind the words, nothing lit yet (${JSON.stringify(g0)})`);
  await page.shot("c1-globe");
  // Press and hold on the Earth (the right of the screen), well clear of the words.
  await page.mouse.move(1000, 520);
  await page.mouse.press();
  await page.waitFor(".r-globe-lines li[data-on]");
  const early = await page.eval(() => document.querySelectorAll(".r-globe-lines li[data-on]").length);
  await page.waitFor(`.r-globe-lines li:nth-child(${early + 1})[data-on]`);
  await page.mouse.release();
  const holding = await page.eval(() => ({ lit: +document.querySelector(".at-globe")?.dataset.lit, on: document.querySelectorAll(".r-globe-lines li[data-on]").length }));
  await page.shot("c2-globe-holding");
  await wait(1200);
  const held = await page.eval(() => document.querySelectorAll(".r-globe-lines li[data-on]").length);
  ok(early >= 1 && holding.on > early && holding.on < 5 && held === holding.on, `holding the Earth lights the places in her order, line by line (${early} → ${holding.on} lines), and letting go keeps what's lit (${held})`);
  // The keyboard (and a click) light the rest.
  await page.focus({ role: "button", name: "Light every place" });
  await page.key(" ");
  await wait(2400);
  const g2 = await page.eval(() => ({ on: document.querySelectorAll(".r-globe-lines li[data-on]").length, begin: document.querySelector(".r-globe-begin")?.getAttribute("href"), labels: [...document.querySelectorAll(".at-globe-label")].filter((l) => +l.style.opacity > 0.5).map((l) => l.dataset.place) }));
  ok(g2.on === 5 && g2.begin === "#woraiyur-step" && g2.labels.includes("woraiyur") && g2.labels.includes("singapore"), `"Light every place" (from the keyboard) lights them all and offers the way in (${g2.on} lines; ${g2.labels.join(", ")})`);
  await page.shot("c3-globe-lit");
  // Lit, every name stands clear of every other (the Kaveri country's places are pixels apart at this scale).
  const names = await page.eval(() => {
    const L = [...document.querySelectorAll(".at-globe-label")].filter((el) => +el.style.opacity > 0.5).map((el) => ({ id: el.dataset.place, r: el.getBoundingClientRect() }));
    const hits = [];
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i].r, b = L[j].r;
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) hits.push(`${L[i].id}/${L[j].id}`);
    }
    return { shown: L.length, hits };
  });
  ok(names.shown >= 6 && names.hits.length === 0, `the lit Earth: ${names.shown} names, none over another${names.hits.length ? ` — overlapping: ${names.hits.join(", ")}` : ""}`);

  /* ------------------------------------------------ D. the journey: scroll the story, the map follows */
  const fwd = [];
  for (const j of JOURNEY) {
    await readStep(j.step, false);
    const s = await atlas();
    fwd.push(`${j.step}:${s.mode}/${s.place}/${s.kinds.join("+")}`);
    const want = j.mode || "split";
    ok(s.mode === want && s.place === j.place && (want !== "split" || (s.active === j.place && s.kinds.join(",") === [...j.kinds].sort().join(","))), `scroll → map, ${j.step}: ${want === "split" ? `the map beside the story shows ${s.place}${s.kinds.length ? ` and its ${s.kinds.join(", ")} lines` : ""}` : "the map steps aside for the temple"} (${s.mode}; card "${s.card}")`);
    await page.shot(`d-${j.step}`);
  }
  const box = await atlas();
  ok(box.box.x > 700 && box.box.w > 560 && box.box.h > 760, `the map holds the right of the screen beside the story (${JSON.stringify(box.box)})`);
  // …and back up the same way.
  for (const j of [...JOURNEY].reverse()) {
    await readStep(j.step, false);
    const s = await atlas();
    ok(s.mode === (j.mode || "split") && s.place === j.place && (j.mode || s.kinds.join(",") === [...j.kinds].sort().join(",")), `scroll back → map, ${j.step}: ${j.mode ? "stepped aside" : `${s.place}, ${s.kinds.join("+") || "no lines"}`}`);
  }
  const same = await page.eval(() => ({ atlases: document.querySelectorAll(".atlas").length, tag: document.querySelector(".atlas")?.dataset.qaInstance, svg: document.querySelector(".at-svg")?.dataset.qaInstance }));
  ok(same.atlases === 1 && same.tag === "first" && same.svg === "first", `one map, never replaced: the same atlas and the same SVG all the way through (${JSON.stringify(same)})`);

  /* ------------------------------------------------ E. choose a place on the map: the story goes there */
  await readStep("srirangam", false);
  const go = async (place) => {
    const b = await page.box(`.at-pin[data-place="${place}"]`);
    if (!b) return null;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await wait(2200);
    return page.eval((place) => {
      const step = { woraiyur: "woraiyur", srirangam: "srirangam", thiruvanaikaval: "srirangam", kumbakonam: "kumbakonam", thanjavur: "thanjavur", bangalore: "bangalore" }[place];
      const el = document.querySelector(`[data-atlas-step="${step}"]`);
      return { top: Math.round(el.getBoundingClientRect().top), place: document.querySelector(".atlas").dataset.place };
    }, place);
  };
  const toW = await go("woraiyur");
  ok(toW && Math.abs(toW.top - 76) < 50 && toW.place === "woraiyur", `map → story: Woraiyur's pin takes the story back to Woraiyur (top ${toW?.top}px, map on ${toW?.place})`);
  await readStep("branches", false);
  const toK = await go("kumbakonam");
  ok(toK && Math.abs(toK.top - 76) < 50 && toK.place === "kumbakonam", `map → story: Kumbakonam's pin opens Kumbakonam's part of the story (top ${toK?.top}px)`);
  await readStep("branches", false);
  const toT = await go("thanjavur");
  ok(toT && Math.abs(toT.top - 76) < 50 && toT.place === "thanjavur", `map → story: and Thanjavur's, its own place — not merged with Kumbakonam (top ${toT?.top}px)`);
  const pinKeys = await page.eval(() => [...document.querySelectorAll(".at-pin")].filter((p) => p.tabIndex === 0).map((p) => p.getAttribute("aria-label").split(" —")[0]));
  ok(pinKeys.length >= 3 && pinKeys.every((l) => /, /.test(l) || l === "Singapore"), `every visible place is a labelled button for the keyboard (${pinKeys.join(" · ")})`);

  /* ------------------------------------------------ F. the lens, the distances and the detail views */
  await readStep("branches", false);
  await page.click({ role: "radio", name: "Temples & heritage" });
  await wait(1500);
  const lensC = await atlas();
  await page.click({ role: "radio", name: "Family" });
  await wait(1500);
  const lensF = await atlas();
  await page.click({ role: "radio", name: "All" });
  await wait(1500);
  const lensA = await atlas();
  ok(lensC.kinds.join(",") === "cultural,sacred" && lensF.kinds.join(",") === "maternal" && lensA.kinds.join(",") === "cultural,maternal,sacred", `the lens: temples & heritage (${lensC.kinds}), family (${lensF.kinds}), all (${lensA.kinds})`);
  const still = await page.eval(() => ({ top: document.querySelector(".atlas").scrollTop, left: document.querySelector(".atlas").scrollLeft }));
  ok(still.top === 0 && still.left === 0, `choosing in the map's caption never slides the map inside its frame (${JSON.stringify(still)})`);
  await readStep("kumbakonam", false);
  const kd = await page.eval(() => document.querySelector(".at-card-dist")?.textContent);
  await page.click({ role: "button", name: "Family detail" });
  await wait(500);
  const kdet = await page.eval(() => document.querySelector(".at-card-detail")?.textContent);
  ok(/km from Woraiyur, in a straight line/.test(kd || "") && /Solaiyappan Street/.test(kdet || ""), `Kumbakonam on the map: ${kd}; its family detail opens on request (${(kdet || "").slice(0, 60)}…)`);
  const det = await page.eval(() => {
    const d = document.querySelector('[data-atlas-step="kumbakonam"] details');
    d.querySelector("summary").click();
    return { open: d.open, text: d.innerText };
  });
  ok(det.open && /Viswanathar temple/.test(det.text), "…and in the story, the same detail view opens from its summary");
  await page.shot("f1-kumbakonam-detail");

  /* ------------------------------------------------ G. the temple doors, the lotus, the lamp */
  await readStep("kamalavalli", false);
  await page.click({ role: "button", name: "Open the temple doors" });
  await wait(2200);
  const doors = await page.eval(() => ({ open: document.querySelector(".tdoor")?.hasAttribute("data-open"), t: getComputedStyle(document.querySelector(".tdoor-left")).transform }));
  ok(doors.open && doors.t !== "none", `the temple doors swing open on their hinges (${doors.t.slice(0, 30)})`);
  await page.shot("g1-doors-open");
  // The doors stay inside their half of the step — never over the words beside them.
  const doorFit = await page.eval(() => {
    const g = document.querySelector(".tg-portal").getBoundingClientRect();
    const w = document.querySelector(".tg-words").getBoundingClientRect();
    const l = document.querySelector(".tg-lotus").getBoundingClientRect();
    const apart = (a, b) => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
    return { words: apart(g, w), lotus: apart(g, l), gate: Math.round(g.width) };
  });
  ok(doorFit.words && doorFit.lotus, `the temple's entrance stands clear of the words and the lotus beside it (${JSON.stringify(doorFit)})`);
  // With the map stepped aside, nothing of it can be touched: probe the screen for any map element under the pointer.
  await wait(900);
  const ghost = await page.eval(() => {
    const hits = [];
    for (let x = 0.05; x < 1; x += 0.08) for (let y = 0.12; y < 0.95; y += 0.08) { const el = document.elementFromPoint(innerWidth * x, innerHeight * y); if (el && el.closest(".atlas")) hits.push(String(el.className?.baseVal ?? el.className).slice(0, 24)); }
    return { mode: document.querySelector(".atlas").dataset.mode, hits: [...new Set(hits)] };
  });
  ok(ghost.mode === "off" && ghost.hits.length === 0, `with the map stepped aside for the temple, none of it takes a click (${JSON.stringify(ghost)})`);
  await page.click({ role: "button", name: "Bloom the lotus" });
  await wait(1800);
  const lotus = await page.eval(() => document.querySelector(".bloom-lotus")?.hasAttribute("data-open"));
  await readStep("shrines", false);
  await page.click({ role: "button", name: "Light the lamp" });
  await wait(1500);
  const lamp = await page.eval(() => ({ lit: document.querySelector('[data-atlas-step="shrines"] .lamplight')?.hasAttribute("data-lit"), flame: +getComputedStyle(document.querySelector('[data-atlas-step="shrines"] .r-flame')).opacity }));
  ok(lotus && lamp.lit && lamp.flame > 0.9, `the lotus blooms, and the lamp is lit (${JSON.stringify(lamp)})`);
  await page.shot("g2-lamp");

  /* ------------------------------------------------ H. the beginning, the map in the corner */
  await page.eval(() => document.querySelector(".r-birth-core").scrollIntoView({ block: "start", behavior: "instant" }));
  await page.eval(() => window.scrollBy({ top: innerHeight * 0.8, behavior: "instant" }));
  await wait(2200);
  const born = await atlas();
  ok(born.mode === "dock" && born.place === "bangalore" && born.box.w < 320 && born.box.x > 1000, `the beginning: the map waits in the corner, Bangalore lit (${born.mode}, ${JSON.stringify(born.box)})`);
  await page.shot("h1-birth");

  /* ------------------------------------------------ I. a day at home: the rooms, in order */
  await page.eval(() => document.getElementById("belonging").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(1500);
  const rooms = await page.eval(() => [...document.querySelectorAll(".room")].map((r) => r.dataset.room));
  ok(rooms.join(",") === ROOMS.join(","), `the house: ${rooms.length} rooms, from the door at dawn to the night (${rooms.join(" → ")})`);
  await page.eval(() => document.getElementById("home-kitchen").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(900);
  const bar = await page.eval(() => {
    const d = document.querySelector(".day");
    const r = d.getBoundingClientRect();
    return { top: Math.round(r.top), current: d.querySelector('[aria-current="location"] .day-title')?.textContent, tone: d.dataset.tone };
  });
  ok(bar.top >= 50 && bar.top <= 90 && bar.current === "Paati's kitchen", `the day bar stays under the navigation and knows the hour (${JSON.stringify(bar)})`);
  await page.click('.day-link[href="#home-night"]');
  await wait(2400);
  const night = await page.eval(() => ({ top: Math.round(document.getElementById("home-night").getBoundingClientRect().top), tone: document.querySelector(".day").dataset.tone, mode: document.querySelector(".atlas").dataset.mode }));
  ok(night.top < 200 && night.tone === "night" && night.mode === "dock", `the day bar goes to a room — night, by candlelight (top ${night.top}px, ${night.tone}); the map still docked`);

  const prov = await page.eval(() => {
    const cards = [...document.querySelectorAll(".home-rooms .room-grid > *, .home-rooms .room-split > *:not(.wall), .home-rooms .room-stack > *, .hw-wash > .hw-station")];
    const bare = cards.filter((c) => !c.querySelector(":scope > .prov-tag") && !c.matches(".room-stack") && !c.querySelector(".prov")).map((c) => c.className.slice(0, 40));
    const kinds = {};
    document.querySelectorAll(".home-rooms .prov-tag").forEach((t) => (kinds[t.dataset.prov] = (kinds[t.dataset.prov] || 0) + 1));
    return { cards: cards.length, bare, kinds, key: document.querySelectorAll(".prov-key li").length };
  });
  ok(prov.bare.length === 0 && prov.key === 3 && prov.kinds.illustration > 10 && prov.kinds.remembered >= 9 && prov.kinds.photo >= 4, `every card in the house says where it comes from — illustration, remembered or photograph — with the key once at the door (${JSON.stringify(prov)})`);

  /* ------------------------------------------------ J. the house, touched: every interaction */
  const room = async (id) => {
    await page.eval((id) => document.getElementById(`home-${id}`).scrollIntoView({ block: "start", behavior: "instant" }), id);
    await wait(900);
  };
  const pressed = (sel) => page.eval((sel) => [...document.querySelectorAll(sel)].map((b) => b.getAttribute("aria-pressed")), sel);
  // Early morning.
  await room("door");
  await page.click({ role: "button", name: "Draw it for me" });
  await wait(3800);
  const kolam = await page.eval(() => document.querySelector(".kolam")?.hasAttribute("data-done"));
  ok(kolam, "the kolam draws itself, closing round every dot");
  if (!kolam) {
    // What the page was doing when it didn't (a load-dependent flake seen on 19 Nov): where it is, what's in the room.
    note("kolam not done — " + JSON.stringify(await page.eval(() => ({ href: location.href, kolam: document.querySelectorAll(".kolam").length, k: document.querySelector(".kolam path:last-of-type")?.getAttribute("d")?.split("L").length, idli: document.querySelectorAll(".idli-btn").length, rooms: document.querySelectorAll(".room").length, body: document.body.innerText.slice(0, 160) }))) + " console: " + [...errors, ...page.errors].join(" | ").slice(0, 600));
    await page.shot("j0-kolam-not-done");
  }
  await page.click(".idli-btn");
  await wait(1800);
  const idli = await page.eval(() => ({ open: document.querySelector(".idli")?.hasAttribute("data-open"), haze: document.querySelector('.room[data-room="door"]')?.hasAttribute("data-amb-steam"), layer: getComputedStyle(document.querySelector('.room[data-room="door"] .amb-steam[data-on]') || document.body).opacity }));
  ok(idli.open && idli.haze && +idli.layer > 0.5, `the idli steamer's lid lifts — and a little steam hangs in the room's air (${JSON.stringify(idli)})`);
  await page.shot("j1-door");
  // The garden: a bloom, hibiscus leaves for the hair wash, flowers for the pooja — and its own moving light.
  await room("garden");
  await page.click({ role: "button", name: "Bloom the hibiscus" });
  for (let i = 0; i < 3; i++) await page.click({ role: "button", name: "Pick this leaf" });
  await page.click('.room-flowers .fpick-btn:nth-child(2)');
  await page.click('.room-flowers .fpick-btn:nth-child(3)');
  await wait(1400);
  const garden = await page.eval(() => ({
    open: document.querySelector(".bloom-hibiscus")?.hasAttribute("data-open"),
    picked: [...document.querySelectorAll(".room-flowers .fpick-btn[aria-pressed=true]")].map((b) => b.textContent.trim()),
    leaves: document.querySelector(".hw-garden .hw-count")?.textContent,
    toStone: !!document.querySelector('.hw-garden .hw-ahead[href="#home-wash"]'),
    toTray: !!document.querySelector('.room-flowers .hw-ahead[href="#home-pooja"]'),
    dapple: getComputedStyle(document.querySelector('.room[data-room="garden"] .amb-dapple')).animationName,
  }));
  ok(
    garden.open && garden.picked.join(",") === "Jasmine,Marigold" && garden.leaves === "3 gathered" && garden.toStone && garden.toTray && garden.dapple === "amb-dapple",
    `Thatha's garden: the hibiscus opens; three leaves picked for the wash, jasmine and marigold for the pooja — each says where it will be; light moves through the leaves (${JSON.stringify(garden)})`,
  );
  await page.shot("j2-garden");
  // The hair wash: the garden's leaves are the ones on the stone; ground.
  await room("wash");
  const stone = await page.eval(() => ({ leaves: document.querySelector(".hw-wash .hw-station")?.dataset.leaves, drawn: document.querySelectorAll(".hw-stone .hw-leaf").length, from: document.querySelector(".hw-from")?.textContent }));
  ok(stone.leaves === "3" && stone.drawn === 3 && /3 leaves from Thatha's garden/.test(stone.from || ""), `the hair wash: the three leaves picked in the garden are the ones on the grinding stone (${JSON.stringify(stone)})`);
  await page.click({ role: "button", name: "Grind" });
  await page.click({ role: "button", name: "Grind" });
  await page.click({ role: "button", name: "Grind" });
  await wait(900);
  await page.eval(async () => {
    const v = document.querySelector(".aloe-video");
    v.scrollIntoView({ block: "center", behavior: "instant" });
    await v.play();
    v.pause();
  });
  const wash = await page.eval(() => ({ count: document.querySelector(".hw-count")?.textContent, ground: document.querySelector(".hw-real")?.hasAttribute("data-ready"), video: (() => { const v = document.querySelector(".aloe-video"); return !!v && v.muted && v.readyState >= 1; })() }));
  for (const name of ["Kadalai maavu", "Manjal", "Water"]) await page.click({ role: "button", name, exact: true });
  await page.click(".bath-mix");
  await page.click({ role: "button", name: "Light the saambraani" });
  await wait(1200);
  const bath = await page.eval(() => ({ smooth: !!document.querySelector(".bath-mix")?.textContent.includes("Smooth"), smoke: document.querySelector(".smoke")?.hasAttribute("data-lit"), haze: document.querySelector('.room[data-room="wash"]')?.hasAttribute("data-amb-smoke") }));
  // Pressed, and still under the pointer (as just after any click): the button stays legible.
  const legible = await page.eval(() => {
    const b = document.querySelector('.smoke .bath-btn[aria-pressed="true"]');
    if (!b || !b.matches(":hover")) return { hovered: false };
    // rgb()/rgba() are 0–255; color(srgb …) — what color-mix() computes to — is 0–1.
    const rgb = (c) => {
      const n = (c.match(/[\d.]+/g) || []).map(Number);
      return c.startsWith("color(") ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : n;
    };
    const L = ([r, g, bb]) => {
      const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bb);
    };
    const cs = getComputedStyle(b);
    const fg = rgb(cs.color);
    const bg = rgb(cs.backgroundColor);
    const a = L(fg), z = L(bg);
    return { hovered: true, alpha: bg[3] ?? 1, ratio: +((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)).toFixed(2) };
  });
  ok(wash.count === "3 gathered" && wash.ground && wash.video && bath.smooth && bath.smoke && bath.haze, `the hair wash: the leaves ground; the aloe film plays, silent; the paste stirred smooth; saambraani lit, its smoke drifting through the room (${JSON.stringify({ ...wash, ...bath })})`);
  ok(legible.hovered && (legible.alpha ?? 1) > 0.9 && legible.ratio >= 4.5, `a pressed button under the pointer stays solid and legible — contrast ${legible.ratio}:1 (${JSON.stringify(legible)})`);
  await page.shot("j3-wash");
  // Paati's kitchen.
  await room("kitchen");
  await page.click({ role: "button", name: "Lift the lid of the spice box" });
  await wait(1100);
  const cups = await page.eval(() => document.querySelectorAll(".dabba-cup").length);
  await page.click({ role: "button", name: "Mustard seeds (Kadugu)" });
  await wait(300);
  const cup = await page.eval(() => document.querySelector(".dabba-name")?.textContent);
  await page.click(".sambar .bath-btn");
  await page.click({ role: "button", name: "Into the oil" });
  await wait(1600);
  await page.click({ role: "button", name: "Lift it out" });
  await wait(1100);
  const kitchen = await page.eval(() => ({ stirred: document.querySelector(".sambar")?.hasAttribute("data-stirred"), appalam: document.querySelector(".appalam")?.dataset.stage }));
  ok(cups === 7 && /Kadugu/.test(cup || "") && kitchen.stirred && kitchen.appalam === "2", `Paati's kitchen: the spice box opens on its seven cups (${cup}); the sambar stirred; an appalam in, blistered, and out (${JSON.stringify(kitchen)})`);
  // Kitchen → the leaf: the sambar just stirred is already served, still steaming; the rasam (not yet ladled) isn't.
  await page.eval(() => document.getElementById("banana-leaf").scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitFor('#banana-leaf [data-dish="sambar"]');
  const leaf1 = await page.eval(() => {
    const d = (id) => document.querySelector(`#banana-leaf [data-dish="${id}"]`);
    return { sambar: d("sambar")?.hasAttribute("data-on"), from: d("sambar")?.dataset.from, steam: !!d("sambar")?.querySelector(".leaf-steam"), rasam: d("rasam")?.hasAttribute("data-on"), status: document.querySelector("#banana-leaf .meal-status")?.textContent, link: !!document.querySelector('.sambar .hw-ahead[href="#banana-leaf"]') };
  });
  ok(leaf1.sambar && leaf1.from === "kitchen" && leaf1.steam && !leaf1.rasam && /Sambar, from the kitchen/.test(leaf1.status || "") && leaf1.link, `kitchen → the banana leaf: the sambar stirred above is on the leaf, still steaming; the rasam waits for its ladle (${JSON.stringify(leaf1)})`);
  await page.shot("j4-kitchen");
  // The evening's pooja: the flowers picked in the garden are already on the tray.
  await room("pooja");
  const tray = await page.eval(() => document.querySelectorAll(".tray-flower").length);
  await page.click({ role: "button", name: "Ring the bell" });
  await page.click({ role: "button", name: "Open the vibhuti box" });
  // The vibhuti box sits on the pooja tray, below the room's cards (and the alankaaram opens the room, above
  // them): bring the cards back into view to read the lamp's light.
  await page.eval(() => document.querySelector('.room[data-room="pooja"] .room-grid').scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(900);
  // The lamp lights the room: read the room's own light, just above its cards, before and after.
  const above = await page.eval(() => {
    const g = document.querySelector('.room[data-room="pooja"] .room-grid').getBoundingClientRect();
    const l = document.querySelector('.room[data-room="pooja"] .lamplight').getBoundingClientRect();
    return { x: l.left + l.width / 2 + 40, y: g.top - 18, width: 160, height: 12 };
  });
  const lum0 = await page.pixels(above);
  await page.click('.room[data-room="pooja"] .lamplight-btn');
  await page.mouse.move(8, 400);
  await wait(2400);
  const lum1 = await page.pixels(above);
  const mean = (p) => p.lum.reduce((s, v) => s + v, 0) / p.lum.length;
  const warm = await page.eval(() => {
    const cards = [...document.querySelectorAll('.room[data-room="pooja"] .room-grid > *')];
    return { room: document.querySelector('.room[data-room="pooja"]').hasAttribute("data-amb-lamp"), warm: cards.map((c) => +(c.style.getPropertyValue("--warm") || 0)) };
  });
  ok(
    warm.room && mean(lum1) > mean(lum0) * 1.15 && warm.warm[0] > 0.8 && warm.warm[1] > warm.warm[warm.warm.length - 1] && warm.warm[1] > 0.1,
    `the pooja lamp, lit, lights the room around it — the air above the cards from ${mean(lum0).toFixed(3)} to ${mean(lum1).toFixed(3)} — and the cards catch it by distance (${warm.warm.join(", ")})`,
  );
  const pooja = await page.eval(() => ({ rung: document.querySelector(".bell-btn")?.hasAttribute("data-rung"), vib: document.querySelector(".pt-vib")?.hasAttribute("data-open"), lamp: document.querySelector('.room[data-room="pooja"] .lamplight')?.hasAttribute("data-lit") }));
  ok(tray === 2 && pooja.rung && pooja.vib && pooja.lamp, `the pooja room: the garden's two flowers are on the tray; the bell rung, the vibhuti opened, the lamp lit (${JSON.stringify(pooja)})`);
  await page.shot("j5-pooja");
  // Silk and gold.
  await room("silk");
  // The saree shop (SareeShop.tsx) and the jewellery box (Jhumkas.tsx) replaced the silk and box cards on 10 Nov.
  const press = (scope, re) => page.eval((scope, re) => { const b = [...document.querySelectorAll(scope + " button")].find((x) => !x.disabled && new RegExp(re).test(x.textContent + " " + (x.getAttribute("aria-label") || ""))); b?.click(); return !!b; }, scope, re);
  await press("#saree-shop", "Open the Kanchipuram silk shelf");
  await wait(1600);
  await press("#saree-shop .ss-list", "Peacock");
  await wait(1200);
  await press("#saree-shop", "^Unfold the silk");
  await wait(3000);
  await page.eval(() => document.getElementById("jhumkas").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(600);
  await press("#jhumkas", "Open the jewellery box");
  await wait(1800);
  const silk = await page.eval(() => ({ silk: document.querySelector("#saree-shop .ss-stage")?.hasAttribute("data-unfolded"), box: document.querySelector("#jhumkas .jx-box")?.hasAttribute("data-open") }));
  ok(silk.silk && silk.box, "silk and gold: the saree unfolds, the jewellery box opens");
  await page.shot("j6-silk");

  // The rest of the kitchen, the street, the windows and the keepsakes — each one on its own, in any order.
  const opened = () => page.eval(() => JSON.parse(sessionStorage.getItem("roots-atlas") || "{}").opened || {});
  await room("kitchen");
  for (let i = 1; i <= 4; i++) {
    await page.click(`.meal-tadka .bath-btn:nth-child(${i})`);
    await wait(i === 1 ? 700 : 500);
  }
  await page.click(".meal-rasam .bath-btn");
  await wait(300);
  const leaf2 = await page.eval(() => ({ rasam: document.querySelector('#banana-leaf [data-dish="rasam"]')?.hasAttribute("data-on"), from: document.querySelector('#banana-leaf [data-dish="rasam"]')?.dataset.from }));
  ok(leaf2.rasam && leaf2.from === "kitchen", `kitchen → the banana leaf: the rasam, once ladled, is served too (${JSON.stringify(leaf2)})`);
  await page.click(".meal-khichdi .bath-btn:nth-child(1)");
  await wait(700);
  await page.click(".meal-khichdi .bath-btn:nth-child(2)");
  await page.click(".meal-jeera .bath-btn:nth-child(1)");
  await wait(500);
  await page.click(".meal-jeera .bath-btn:nth-child(2)");
  await page.click({ role: "button", name: "Serve everything" });
  await page.click(".meal-omapodi .bath-btn:nth-child(1)");
  await wait(3200);
  await page.click(".meal-omapodi .bath-btn:nth-child(2)");
  await wait(1200);
  const meals = await opened();
  const mealIds = ["tadka-oil", "tadka-mustard", "tadka-dal", "tadka-leaves", "rasam-ladle", "khichdi-lid", "khichdi-ghee", "jeera-rice", "jeera-dal", "leaf-rice", "leaf-sambar", "leaf-rasam", "leaf-poriyal", "leaf-kootu", "leaf-appalam", "leaf-pickle", "leaf-payasam", "omapodi-pressed", "omapodi-out"];
  const mealsMissing = mealIds.filter((k) => !meals[k]);
  ok(mealsMissing.length === 0, `Paati's kitchen, the rest of it: the tempering, rasam, dal khichdi with ghee, dal and jeera rice, the banana leaf served, omapodi pressed and lifted${mealsMissing.length ? ` — not done: ${mealsMissing.join(", ")}` : ""}`);
  await page.shot("j7-kitchen-served");
  await room("door");
  for (let i = 0; i < 3; i++) {
    await page.click(".meal-coffee .bath-btn:nth-child(1)");
    await wait(2800);
  }
  await page.click(".window-morning .bath-btn");
  await wait(1600);
  const morning = await opened();
  ok(morning["coffee-poured"] && morning["morning-window"], `early morning: filter coffee poured to a froth; the shutters open on the light (${JSON.stringify({ coffee: morning["coffee-poured"], window: morning["morning-window"] })})`);
  await page.shot("j8-morning");
  await room("city");
  // The hot butta (Butta.tsx, 10 Nov): roasted through, then the lemon, then the chilli — by its buttons.
  await page.eval(() => document.getElementById("butta").scrollIntoView({block: "center", behavior: "instant"}));
  await page.click("#butta .bt-roast");
  await page.waitFor("#butta .bt-lemon-btn:enabled", 20000);
  await page.click("#butta .bt-lemon-btn:enabled");
  await page.waitFor("#butta .bt-chilli-btn:enabled", 20000);
  await page.click("#butta .bt-chilli-btn:enabled");
  await wait(2600);
  for (let i = 0; i < 5; i++) {
    await page.click(".street-masala-puri .bath-btn:nth-child(1)");
    await wait(450);
  }
  await page.click(".street-bakery .bath-btn");
  await wait(1200);
  const item = await page.eval(() => {
    const b = [...document.querySelectorAll(".street-bakery button[aria-label]")].find((x) => /bun/i.test(x.getAttribute("aria-label")));
    b?.click();
    return b?.getAttribute("aria-label");
  });
  await wait(400);
  const label = await page.eval(() => document.querySelector(".bakery-label")?.textContent);
  const street = await opened();
  const streetMissing = ["butta-roasted", "butta-lemon", "masala-puri-1", "masala-puri-5", "bakery-open"].filter((k) => !street[k]);
  ok(streetMissing.length === 0 && /bun/i.test(label || ""), `out in the city: hot butta roasted and rubbed with lemon and chilli; masala puri built up, layer by layer; the bakery case slid open on its ${item}${streetMissing.length ? ` — not done: ${streetMissing.join(", ")}` : ""}`);
  await page.shot("j9-city");
  await room("night");
  await page.click(".window-monsoon .bath-btn");
  await wait(1200);
  await page.eval(() => {
    const r = document.querySelector(".window-monsoon input[type=range]");
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    set.call(r, "2");
    r.dispatchEvent(new Event("input", { bubbles: true }));
    r.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await wait(1500);
  await wait(1800);
  const rain = await page.eval(() => ({ open: JSON.parse(sessionStorage.getItem("roots-atlas")).opened["monsoon-open"], level: document.querySelector(".window-monsoon input[type=range]")?.value, text: document.querySelector(".window-monsoon input[type=range]")?.getAttribute("aria-valuetext"), cool: document.querySelector('.room[data-room="night"]')?.hasAttribute("data-amb-rain"), layer: +getComputedStyle(document.querySelector('.room[data-room="night"] .amb-rain')).opacity }));
  ok(rain.open && rain.level === "2" && /rain/i.test(rain.text || "") && rain.cool && rain.layer > 0.9, `night: the monsoon window opens, the slider brings the rain on, and the room goes a little cooler (${rain.text}; ${JSON.stringify({ cool: rain.cool, layer: rain.layer })})`);
  await page.shot("j10-monsoon");
  await page.click({ role: "button", name: "Open the family album" });
  await wait(1600);
  await page.focus(".keep-album [role=region]");
  await page.key("ArrowRight");
  await wait(1600);
  const albumState = await page.eval(() => ({ open: JSON.parse(sessionStorage.getItem("roots-atlas")).opened["album-open"], status: document.querySelector(".keep-album [aria-live]")?.textContent?.trim(), imgs: document.querySelectorAll(".keep-album img").length }));
  ok(albumState.open && albumState.imgs >= 8 && /\d/.test(albumState.status || ""), `the family album opens, and its pages turn from the keyboard (${albumState.status}; ${albumState.imgs} approved photographs)`);
  await page.shot("j11-album");
  const shelf = await page.eval(() => [...document.querySelectorAll(".keep-shelf li")].map((l) => l.textContent.trim()));
  ok(shelf.length >= 15 && shelf.some((t) => /Hot butta/.test(t)) && shelf.some((t) => /Temple doors/.test(t)) && !/\b\d+\s*(of|\/)\s*\d+/.test(shelf.join(" ")), `the memory shelf keeps what was touched, in order, with nothing counted (${shelf.length}: ${shelf.slice(0, 4).join(", ")}…)`);
  await page.shot("j12-shelf");

  /* ------------------------------------------------ K. every photograph, on the walls */
  const photos = await page.eval(async () => {
    document.querySelectorAll("details").forEach(details => { if (details.querySelector("img")) details.open = true; });
    // The alankaaram's part thumbnails (.alk-tile) are shown on wide screens only; hidden, they never load.
    const all = [...document.querySelectorAll(".roots img")].filter((i) => !i.closest(".r-hero-img, .atlas") && !(i.closest(".alk-tile") && getComputedStyle(i.closest(".alk-tile")).display === "none"));
    for (const i of all) {
      i.scrollIntoView({ block: "center", behavior: "instant" });
      await new Promise((r) => setTimeout(r, 40));
    }
    await new Promise((r) => setTimeout(r, 2500));
    const srcs = new Set(all.map((i) => (i.currentSrc || i.src).replace(/.*url=([^&]+).*/, "$1")));
    const response = await fetch("/roots/photos");
    const archive = new DOMParser().parseFromString(await response.text(), "text/html");
    const archiveIds = new Set([...archive.querySelectorAll(".archive-print")].map(figure => figure.id));
    const selected = [...document.querySelectorAll(".album .wall-btn img")];
    const archiveAlt = new Set([...archive.querySelectorAll(".archive-print img")].map(img => img.alt));
    return { archive: archiveIds.size, selected: selected.length, catalogued: selected.every(img => archiveAlt.has(img.alt)), n: all.length, unique: srcs.size, broken: all.filter((i) => !(i.complete && i.naturalWidth > 0)).length, bare: all.filter((i) => !i.alt && !i.closest("[aria-hidden]")).length };
  });
  ok(photos.archive >= 143 && photos.selected >= 25 && photos.catalogued && photos.broken === 0 && photos.bare === 0, `all exhibited images load and have descriptions, and the selection is in the full archive (${photos.selected} selected, ${photos.archive} archive entries, ${photos.broken} broken images, ${photos.bare} without descriptions)`);
  const album = await page.eval(() => ({ count: document.querySelector(".album-count")?.textContent, tiles: document.querySelectorAll(".album .wall-tile").length }));
  ok(album.count === album.tiles + " selected" && album.tiles >= 25 && album.tiles <= 35, `the curated album: ${album.count} (${album.tiles} on the wall)`);
  await page.click({ role: "button", name: "Paati's kitchen" });
  await wait(600);
  const kAlbum = await page.eval(() => document.querySelectorAll(".album .wall-tile").length);
  await page.click(".album .wall-btn", { wait: 900 });
  const view = await page.eval(() => ({ open: !!document.querySelector(".r-view"), tone: document.querySelector(".r-view")?.dataset.tone, count: document.querySelector(".r-view-count")?.textContent.replace(/\s+/g, " ").trim() }));
  await page.key("ArrowRight");
  await wait(400);
  await page.key("Escape");
  await wait(600);
  const back2 = await page.eval(() => document.activeElement?.classList.contains("wall-btn"));
  ok(kAlbum >= 2 && view.open && view.tone === "night" && new RegExp(`/ ${kAlbum}$`).test(view.count || "") && back2, `the album by theme: Paati's kitchen (${kAlbum}); a photograph opens whole and walks its set (${view.count}); Escape returns focus`);

  /* ------------------------------------------------ L. the visit remembers — and never gates */
  await page.send("Page.reload", { ignoreCache: false });
  await wait(2600);
  const kept = await page.eval(() => ({
    doors: document.querySelector(".tdoor")?.hasAttribute("data-open"),
    tray: document.querySelectorAll(".tray-flower").length,
    leaves: document.querySelector(".hw-count")?.textContent,
    lamp: document.querySelector('[data-atlas-step="shrines"] .lamplight')?.hasAttribute("data-lit"),
    stored: JSON.parse(sessionStorage.getItem("roots-atlas") || "{}").explored?.length,
  }));
  ok(kept.doors && kept.tray === 2 && kept.leaves === "3 gathered" && kept.lamp && kept.stored >= 10, `after a reload the visit is as you left it — doors open, flowers on the tray, leaves gathered, lamp lit (${JSON.stringify(kept)})`);

  await page.eval(() => document.getElementById("home-night").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(900);
  await page.click({ role: "button", name: "Clear the shelf" });
  await wait(300);
  await page.click({ role: "button", name: "Yes, clear the shelf" });
  await wait(900);
  const cleared = await page.eval(() => ({ shelf: document.querySelectorAll(".keep-shelf li").length, doors: document.querySelector(".tdoor")?.hasAttribute("data-open"), tray: document.querySelectorAll(".tray-flower").length }));
  ok(cleared.shelf === 0 && !cleared.doors && cleared.tray === 0, `clearing the shelf (after asking) closes everything again (${JSON.stringify(cleared)})`);

  /* ------------------------------------------------ M. Singapore, and the hand-on */
  await page.eval(() => document.querySelector('[data-atlas-step="singapore"]').scrollIntoView({ block: "start", behavior: "instant" }));
  await readStep("singapore", false);
  const sg = await atlas();
  ok(sg.mode === "split" && sg.place === "singapore" && sg.kinds.join(",") === "family,journey", `Singapore: the map opens out to where she grew up, the journey drawn (${sg.place}; ${sg.kinds.join(", ")})`);
  await page.shot("m1-singapore");
  await page.eval(() => document.querySelector(".b-next")?.scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(1500);
  const offEnd = await atlas();
  const next = await page.eval(() => [...document.querySelectorAll(".b-next a")].map((a) => a.getAttribute("href")));
  ok(offEnd.mode === "off" && next.join(" ") === "/story#path /story#career /lab/instruments#skills", `at the end the map steps away and the story hands on (${offEnd.mode}; ${next.join(" ")})`);
  const nb = await page.box(".b-next-main");
  await page.eval(() => {
    window.__vt = new Set();
    const record = () => {
      for (const animation of document.getAnimations()) {
        if (animation.effect?.pseudoElement?.startsWith("::view-transition") && animation.animationName) {
          window.__vt.add(animation.animationName);
        }
      }
    };
    document.querySelector(".b-next-main").addEventListener("click", () => {
      const until = performance.now() + 10000;
      const poll = () => {
        record();
        if (performance.now() < until && !window.__vt.has("thread-open")) requestAnimationFrame(poll);
      };
      requestAnimationFrame(poll);
    }, { capture: true, once: true });
  });
  await page.mouse.click(nb.x + nb.width / 2, nb.y + nb.height / 2);
  await page.waitFor("#path", 10000);
  const vtNames = await page.eval(async () => {
    const until = performance.now() + 10000;
    while (performance.now() < until && !window.__vt?.has("thread-open")) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return [...(window.__vt || [])];
  });
  await wait(1200);
  const home = await page.eval(() => {
    const el = document.getElementById("path");
    return { path: location.pathname, hash: location.hash, top: el?.getBoundingClientRect().top ?? 9999,
      inset: el ? parseFloat(getComputedStyle(el).scrollMarginTop) + parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) : 0,
      atlas: document.documentElement.dataset.atlas };
  });
  ok(vtNames.includes("thread-close") && vtNames.includes("thread-open") && home.path === "/story" && home.hash === "#path" && Math.abs(home.top - home.inset) < 30 && !home.atlas, `the hand-on folds into the thread and opens My story on /story (${vtNames.join(", ")}; ${home.path}${home.hash}, top ${home.top}px; the atlas gone)`);
  await page.eval(() => history.back());
  await wait(2600);
  const ret = await page.eval(() => location.pathname);
  ok(ret === "/roots", `Back returns to Roots (${ret})`);

  /* ------------------------------------------------ N. deep links and refresh */
  await page.goto("/roots#belonging", { idle: 400 });
  await wait(2200);
  const deep = await page.eval(() => {
    const el = document.getElementById("belonging");
    return { top: el.getBoundingClientRect().top,
      inset: parseFloat(getComputedStyle(el).scrollMarginTop) + parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
      mode: document.querySelector(".atlas").dataset.mode };
  });
  const rD = await rail();
  ok(Math.abs(deep.top - deep.inset) < 30 && rD.current === "#belonging" && deep.mode === "dock", `deep link /roots#belonging lands in the house, the map docked (top ${deep.top}px, ${deep.mode})`);
  await page.goto("/roots#woraiyur-step", { idle: 400 });
  await wait(2400);
  const deepW = await atlas();
  ok(deepW.mode === "split" && deepW.place === "woraiyur", `deep link to Woraiyur's step opens the map on Woraiyur (${deepW.mode}, ${deepW.place})`);

  /* ------------------------------------------------ O. a tablet and a phone: the journey both ways */
  for (const vp of [
    { name: "tablet", width: 820, height: 1180, dsf: 2, mobile: true },
    { name: "phone", width: 390, height: 844, dsf: 2, mobile: true },
  ]) {
    await page.setViewport(vp);
    await page.goto("/roots", { idle: 400 });
    await wait(1500);
    const fit = await page.eval(() => {
      const outer = document.querySelector(".roots");
      const clipped = (el) => {
        for (let a = el.parentElement; a && a !== document.body && a !== outer; a = a.parentElement) {
          const s = getComputedStyle(a);
          if (["hidden", "clip", "auto", "scroll"].includes(s.overflowX) && a.getBoundingClientRect().right <= innerWidth + 1) return true;
        }
        return false;
      };
      const past = [...document.querySelectorAll(".roots *")].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > innerWidth + 1 && getComputedStyle(el).position !== "fixed" && !el.closest(".atlas") && !clipped(el);
      });
      return { sw: document.documentElement.scrollWidth, w: innerWidth, past: past.map((el) => el.className.toString().slice(0, 40) || el.tagName).slice(0, 5) };
    });
    ok(fit.sw <= fit.w && fit.past.length === 0, `${vp.name}: nothing runs past ${vp.width}px (${fit.sw}px${fit.past.length ? `; ${fit.past.join(", ")}` : ""})`);
    for (const j of JOURNEY) {
      await readStep(j.step, true);
      const s = await atlas();
      ok(s.mode === (j.mode || "split") && s.place === j.place, `${vp.name}, scroll → map, ${j.step}: ${j.mode ? "the map steps aside" : s.place} (band ${s.box?.h}px tall at the top)`);
      if (vp.name === "phone" || j.step === "woraiyur" || j.step === "kumbakonam") await page.shot(`o-${vp.name}-${j.step}`);
    }
    for (const j of [...JOURNEY].reverse().slice(1)) {
      await readStep(j.step, true);
      const s = await atlas();
      ok(s.place === j.place, `${vp.name}, scroll back → map, ${j.step}: ${s.place}`);
    }
    const band = await atlas();
    ok(band.box.y <= 70 && band.box.w === vp.width && band.box.h < vp.height * 0.42, `${vp.name}: the map is a band across the top while the story reads below (${JSON.stringify(band.box)})`);
    // A tap on a pin moves the story, on touch too.
    await readStep("branches", true);
    const kb = await page.box('.at-pin[data-place="kumbakonam"]');
    if (kb) {
      await page.tap(kb.x + kb.width / 2, kb.y + kb.height / 2);
      await wait(2400);
    }
    const tapK = await page.eval(() => ({ place: document.querySelector(".atlas").dataset.place, top: Math.round(document.querySelector('[data-atlas-step="kumbakonam"]').getBoundingClientRect().top), band: Math.round(document.querySelector(".atlas").getBoundingClientRect().bottom) }));
    ok(kb && tapK.place === "kumbakonam" && tapK.top >= tapK.band - 30 && tapK.top < tapK.band + 120, `${vp.name}: tapping Kumbakonam on the map brings its story in just below the map (top ${tapK.top}px, map to ${tapK.band}px)`);
    await page.eval(() => document.getElementById("home-kitchen").scrollIntoView({ block: "start", behavior: "instant" }));
    await wait(1500);
    const dock = await atlas();
    // The porthole is the panel scaled into a circle: its on-screen size is the shorter side of the scaled box.
    ok(dock.mode === "dock" && Math.min(dock.box.w, dock.box.h) <= (vp.name === "phone" ? 80 : 120), `${vp.name}: in the house the map waits small in the corner (${JSON.stringify(dock.box)})`);
    for (const id of ROOMS) {
      await page.eval((id) => document.getElementById(`home-${id}`).scrollIntoView({ block: "start", behavior: "instant" }), id);
      await wait(900);
      await page.shot(`o-${vp.name}-room-${id}`);
    }
    await page.eval(() => document.querySelector(".r-globe").scrollIntoView({ block: "start", behavior: "instant" }));
    await page.eval(() => window.scrollBy({ top: 120, behavior: "instant" }));
    await wait(1600);
    const gm = await page.eval(() => {
      const t = document.querySelector(".r-globe-text").getBoundingClientRect();
      return { mode: document.querySelector(".atlas").dataset.mode, fits: t.left >= 0 && t.right <= innerWidth };
    });
    ok(gm.mode === "globe" && gm.fits, `${vp.name}: the Earth, and its words fit the screen (${JSON.stringify(gm)})`);
    await page.shot(`o-${vp.name}-globe`);
  }

  /* ------------------------------------------------ P. calm modes and the light theme */
  await page.setViewport({ width: 1440, height: 900, dsf: 1 });
  await page.media({ scheme: "dark", reduced: true });
  await page.goto("/roots", { idle: 400 });
  await wait(1400);
  await readStep("srirangam", false);
  await wait(200);
  const r1 = await atlas();
  await readStep("thanjavur", false);
  const r2 = await page.eval(() => document.querySelector(".at-svg").getAttribute("viewBox"));
  await wait(120);
  const r3 = await page.eval(() => document.querySelector(".at-svg").getAttribute("viewBox"));
  const calm = await page.eval(() => ({ flame: getComputedStyle(document.querySelector(".r-flame")).animationName, pending: document.querySelectorAll('.r-draw[data-draw="pending"]').length }));
  ok(r1.place === "srirangam" && r2 === r3 && calm.flame === "none" && calm.pending === 0, `reduced motion: the map cuts straight to each view (no glide: ${r2 === r3}), still flames, ornaments simply drawn`);
  await page.media({ scheme: "dark" });
  await page.goto("/roots", { idle: 300 });
  await page.eval(() => localStorage.setItem("experience-mode", "focus"));
  await page.goto("/roots", { idle: 400 });
  await wait(1400);
  const focus = await page.eval(() => getComputedStyle(document.querySelector(".at-pin[data-role=heart] .at-pin-mark"), "::after").animationName);
  ok(focus === "none", `Focus mode: the heart's ripple is still (${focus})`);
  await page.eval(() => localStorage.removeItem("experience-mode"));
  await page.media({ scheme: "light" });
  await page.goto("/roots", { idle: 400 });
  await wait(1200);
  const light = await page.eval(() => ({ become: getComputedStyle(document.querySelector(".b-become-body")).backgroundColor, night: getComputedStyle(document.querySelector(".aj-night")).backgroundImage.includes("gradient") }));
  ok(light.night && light.become === "rgb(5, 5, 7)", `light theme: the story keeps its own palette, and Singapore its night (${light.become})`);

  /* ------------------------------------------------ Q. the ways in */
  await page.media({ scheme: "dark" });
  await page.goto("/about", { idle: 300 });
  await wait(900);
  const about = await page.eval(() => ({ card: !!document.querySelector('.about-roots a[href="/roots"]'), text: document.querySelector(".about-roots")?.textContent || "", foot: !!document.querySelector('footer a[href="/roots"]') }));
  ok(about.card && about.foot && !SCRIPT.test(about.text), `About: a card leads to Roots, in English (${about.text.slice(0, 60)})`);

  errors.push(...page.errors);
  ok(errors.length === 0, `no console errors (${errors.length})${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`);
};
