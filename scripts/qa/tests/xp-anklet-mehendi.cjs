// The anklet memory (#anklet-memory) and the mehendi (#mehendi): every interaction — pointer, touch, keyboard,
// reduced motion — at 1440×900, 2560×1380 (her screen), 1280×720 and a phone (390×844, dsf 3); her exact words; the
// photograph only framed (never drawn over); no counting or praise; no horizontal overflow; no console errors.
//   scripts/qa/test.sh scripts/qa/tests/xp-anklet-mehendi.cjs [outDir]
module.exports = async (page, { ok, note, wait }) => {
  const errors = [];
  const LINES = ["Some of the most beautiful expressions of love are the quietest.", "Thatha tying my anklet.", "A small gesture. A memory I will always treasure."];
  const fresh = async (vp, { reduced = false } = {}) => {
    errors.push(...page.errors);
    await page.setViewport(vp);
    await page.media({ scheme: "light", reduced });
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 900 });
    await wait(600);
  };
  const toEl = async (sel, off = 0) => {
    if (sel === "#anklet-memory" || sel === "#mehendi") await page.revealScene(sel.slice(1));
    await page.eval((sel, off) => {
      const el = document.querySelector(sel);
      scrollTo(0, el.getBoundingClientRect().top + scrollY - off);
    }, sel, off);
    await wait(900);
  };
  const rect = (sel) => page.eval((sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; }, sel);
  const btn = (sel, re) => page.eval((sel, re) => { const b = [...document.querySelectorAll(sel)].find((x) => new RegExp(re).test((x.getAttribute("aria-label") || x.textContent || "").replace(/\s+/g, " ").trim())); if (!b) return null; b.scrollIntoView({ block: "center", behavior: "instant" }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, disabled: b.disabled }; }, sel, re);
  const clickBtn = async (sel, re, w = 300) => { const b = await btn(sel, re); if (!b) throw new Error("no button " + re); await wait(120); const b2 = await btn(sel, re); await page.mouse.click(b2.x, b2.y); await wait(w); return b2; };
  const overflow = () => page.eval(() => document.documentElement.scrollWidth - innerWidth);
  const film = () => page.eval(() => { const f = document.querySelector(".am-film"); if (!f) return null; return { phase: f.dataset.phase, motion: f.hasAttribute("data-motion"), lines: [...f.querySelectorAll(".am-film-line[data-on]")].map((l) => l.textContent), viewer: document.documentElement.hasAttribute("data-viewer"), focusIn: f.contains(document.activeElement), shots: f.querySelectorAll(".am-shot").length }; });
  const SCRIPT = /[஀-௿ಀ-೿]/;

  /* ---------------------------------------------------------- A. the anklet memory, at rest (1440) */
  await fresh({ width: 1440, height: 900 });
  const place = await page.eval(() => {
    const am = document.querySelector("#anklet-memory");
    const zone = am?.closest(".home-after");
    const ret = zone?.querySelector(".home-return");
    const night = document.querySelector("#home-night");
    const mh = document.querySelector("#mehendi");
    const split = night?.querySelector(".room-split-window");
    return {
      inAfter: !!zone && zone.getAttribute("data-atlas-zone") === "home",
      beforeReturn: !!(ret && am.compareDocumentPosition(ret) & Node.DOCUMENT_POSITION_FOLLOWING),
      mhInNight: !!(mh && night && night.contains(mh)),
      mhBeforeSplit: !!(mh && split && mh.compareDocumentPosition(split) & Node.DOCUMENT_POSITION_FOLLOWING),
    };
  });
  ok(place.inAfter && place.beforeReturn, `the anklet memory sits after the house, the map stepped aside, before "A return" (${JSON.stringify(place)})`);
  ok(place.mhInNight && place.mhBeforeSplit, "the mehendi sits in the night room, before the monsoon window");
  await toEl("#anklet-memory");
  const rest = await page.eval(() => {
    const s = document.querySelector("#anklet-memory");
    const img = s.querySelector(".am-frame img");
    return {
      title: s.querySelector("#am-title")?.textContent.trim(),
      anchor: s.querySelector(".am-anchor")?.tagName,
      popup: s.querySelector(".am-anchor")?.getAttribute("aria-haspopup"),
      loaded: !!img && img.complete && img.naturalWidth > 0,
      alt: img?.alt || "",
      provs: [...s.querySelectorAll(".prov-tag")].map((t) => t.dataset.prov + ":" + t.textContent.trim()),
      overlay: [...s.querySelectorAll(".am-frame > :not(img)")].length,
      text: s.innerText,
    };
  });
  ok(rest.title === "Thatha tying my anklet" && rest.anchor === "BUTTON" && rest.popup === "dialog", `at rest: her title, and the way in is a real button (${rest.title})`);
  ok(rest.loaded && /Thatha/.test(rest.alt), "the photograph loads, described");
  ok(rest.provs.includes("photo:Photograph") && rest.provs.includes("illustration:Illustration"), `provenance: the photograph says Photograph, the drawn anklet Illustration (${rest.provs.join(", ")})`);
  ok(rest.overlay === 0, "nothing is drawn over the photograph in the page");
  ok(!SCRIPT.test(rest.text) && !/Bengaluru/.test(rest.text) && !/\d+\s*%|points?\b|score/i.test(rest.text), "no Tamil or Kannada script, no Bengaluru, nothing counted");
  await page.shot("a-1440-rest");

  /* ---------------------------------------------------------- B. the film, by pointer */
  await clickBtn("#anklet-memory .am-anchor", "See the moment", 200);
  let f = await film();
  ok(f && f.viewer && f.focusIn && f.motion && f.shots === 1, `"See the moment" opens the film: the page recedes (data-viewer), focus moves into it, one layer moves (${JSON.stringify(f && { phase: f.phase, motion: f.motion })})`);
  const hidden = await page.eval(() => getComputedStyle(document.querySelector(".am-frame")).opacity);
  ok(hidden === "0", "the photograph lifts out of the page (its place in the page is empty while the film is up)");
  await wait(1900);
  f = await film();
  const wholeR = await rect(".am-shot");
  ok(f.phase === "whole" && f.lines.length === 0 && wholeR && Math.abs(wholeR.x + wholeR.w / 2 - 720) < 4, `first the whole photograph, in the middle, before any words (${f.phase}, centre ${wholeR && Math.round(wholeR.x + wholeR.w / 2)})`);
  await page.shot("b-film-whole");
  await wait(2600);
  f = await film();
  ok(f.phase === "moment", `then slowly in to his hands (${f.phase})`);
  const moving = await page.eval(() => document.getAnimations().filter((a) => a.effect?.target?.closest?.(".am-film")).map((a) => a.transitionProperty || a.animationName || "?"));
  ok(moving.length > 0 && moving.every((p) => /^(transform|opacity)$/.test(p)), `only transforms and opacities move in the film (${[...new Set(moving)].join(", ")})`);
  await wait(2800);
  const det = await page.eval(() => { const i = document.querySelector(".am-win-detail"); const w = +((i?.currentSrc || "").match(/[?&]w=(\d+)/) || [0, 0])[1]; return { w, loaded: !!i && i.complete && i.naturalWidth > 0 && w >= 1493, on: i && getComputedStyle(i).opacity, base: getComputedStyle(document.querySelector(".am-shot-img")).opacity, win: getComputedStyle(document.querySelector(".am-win")).opacity }; });
  ok(det.loaded && det.on === "1" && det.win === "1" && det.base === "0", `the close crop (cut from the original at full resolution) takes over; the rest of the photograph has dissolved (${JSON.stringify(det)})`);
  f = await film();
  ok(f.phase === "close" && f.lines.length >= 1 && f.lines[0] === LINES[0], `her first line, as the view drifts to the clasp (${f.phase}: ${f.lines.length})`);
  await wait(6200);
  f = await film();
  ok(f.lines.length === 3 && f.lines.every((l, i) => l === LINES[i]), `her three lines, exactly, one after another (${f.lines.length})`);
  await page.shot("b-film-still");
  const still1 = await page.eval(() => getComputedStyle(document.querySelector(".am-win-in")).transform);
  await wait(7000);
  const still2 = await page.eval(() => getComputedStyle(document.querySelector(".am-win-in")).transform);
  ok(still1 !== "none" && still2 !== "none", "the drift is a transform (scale) of the crop, nothing else");
  const settled = await page.eval(() => new Promise((res) => { const el = document.querySelector(".am-win-in"); const a = getComputedStyle(el).transform; setTimeout(() => res(a === getComputedStyle(el).transform), 900); }));
  ok(settled, "then it settles into stillness");
  await clickBtn(".am-film button", "The whole photograph", 2200);
  f = await film();
  const back = await rect(".am-shot");
  ok(f.phase === "whole" && back && back.h <= 900, `"The whole photograph" goes back to all of it (${f.phase})`);
  await clickBtn(".am-film button", "His hands, close", 3600);
  f = await film();
  ok(f.phase === "close" && f.lines.length === 3, `"His hands, close" returns to the gesture (${f.phase})`);
  await page.key("Escape");
  await wait(1500);
  const closed = await page.eval(() => ({ film: !!document.querySelector(".am-film"), viewer: document.documentElement.hasAttribute("data-viewer"), focus: document.activeElement?.classList.contains("am-anchor"), seen: document.querySelector("#anklet-memory").hasAttribute("data-seen"), label: document.querySelector(".am-anchor-label").textContent, frame: getComputedStyle(document.querySelector(".am-frame")).opacity, overflow: document.documentElement.style.overflow }));
  ok(!closed.film && !closed.viewer && closed.focus && closed.frame === "1" && closed.overflow !== "hidden", `Escape returns to the house: the photograph back in its place, focus on the button, the page scrolls again (${JSON.stringify(closed)})`);
  ok(closed.seen && /again/.test(closed.label), `the visit remembers it was seen ("${closed.label}"), and her last line stays beside the photograph`);
  const stored = await page.eval(() => JSON.parse(sessionStorage.getItem("roots-atlas") || "{}"));
  ok((stored.explored || []).includes("anklet-memory") && stored.opened?.["anklet-memory"], "it is kept on the memory shelf for the visit");

  /* ---------------------------------------------------------- C. the film, by keyboard */
  await page.focus(".am-anchor");
  await page.key(" ");
  await wait(700);
  f = await film();
  ok(f && f.focusIn, "the keyboard opens it from the button, focus inside");
  const tabs = [];
  for (let i = 0; i < 4; i++) {
    await page.key("Tab");
    await wait(80);
    tabs.push(await page.eval(() => (document.querySelector(".am-film")?.contains(document.activeElement) ? document.activeElement.textContent.trim().slice(0, 22) : "OUT")));
  }
  ok(!tabs.includes("OUT") && new Set(tabs).size === 2, `Tab stays inside the film (${tabs.join(" | ")})`);
  await page.key("Escape");
  await wait(1400);
  ok(await page.eval(() => !document.querySelector(".am-film") && document.activeElement?.classList.contains("am-anchor")), "Escape closes it again and focus returns");
  const dark = await page.eval(() => !!document.querySelector(".am-film"));
  await page.mouse.click(30, 30);
  await wait(300);
  ok(!dark, "nothing of the film is left behind");
  errors.push(...page.errors);
  page.errors.length = 0;

  /* ---------------------------------------------------------- D. the anklet, drawn (secondary) */
  await toEl(".am-drawn", 200);
  const art = await rect(".am-drawn-art");
  const beadAt = () => page.eval(() => [...document.querySelectorAll(".am-drawn-art circle")].slice(0, 6).map((c) => c.getAttribute("cx")).join(","));
  const b0 = await beadAt();
  await page.mouse.move(art.x + art.w * 0.3, art.y + art.h * 0.5);
  await page.mouse.press();
  await page.mouse.move(art.x + art.w * 0.65, art.y + art.h * 0.62, { steps: 8 });
  await page.mouse.release();
  await wait(200);
  const b1 = await beadAt();
  ok(b0 !== b1, "dragging turns the drawn anklet");
  await page.focus(".am-drawn-art");
  await page.key("ArrowRight");
  await page.key("ArrowDown");
  await wait(150);
  const b2 = await beadAt();
  ok(b2 !== b1, "the arrow keys turn and tilt it too");
  await clickBtn(".am-drawn button", "Turn it left", 900);
  ok((await beadAt()) !== b2, 'and so does the "Turn it left" button');
  await clickBtn(".am-drawn button", "Look at the clasp", 2400);
  const near = await page.eval(() => ({ on: document.querySelector(".am-drawn").hasAttribute("data-near"), t: getComputedStyle(document.querySelector(".am-drawn-zoom")).transform, pressed: [...document.querySelectorAll(".am-drawn-btn")].find((b) => b.hasAttribute("aria-pressed"))?.getAttribute("aria-pressed") }));
  ok(near.on && /matrix\(3/.test(near.t) && near.pressed === "true", `"Look at the clasp" turns the clasp to the front and brings it close (${near.t})`);
  await page.shot("d-clasp", { clip: await page.eval(() => { const r = document.querySelector(".am-drawn").getBoundingClientRect(); return { x: r.left, y: Math.max(0, r.top), width: r.width, height: Math.min(r.height, innerHeight - Math.max(0, r.top)) }; }) });
  await clickBtn(".am-drawn button", "The whole anklet", 900);
  ok(!(await page.eval(() => document.querySelector(".am-drawn").hasAttribute("data-near"))), '"The whole anklet" steps back');
  const weight = await page.eval(() => { const a = document.querySelector(".am-drawn-art").getBoundingClientRect(); const p = document.querySelector(".am-frame").getBoundingClientRect(); return (a.width * a.height) / (p.width * p.height); });
  ok(weight < 0.45, `the drawn anklet stays secondary to the photograph (${(weight * 100).toFixed(0)}% of its area)`);
  ok(await page.eval(() => getComputedStyle(document.querySelector(".am-drawn-art")).touchAction === "none"), "on a touch screen it turns without scrolling the page (touch-action: none on the drawing only)");

  /* ---------------------------------------------------------- E. reduced motion: a calm crossfade, no pan */
  await fresh({ width: 1440, height: 900 }, { reduced: true });
  await toEl("#anklet-memory");
  await clickBtn("#anklet-memory .am-anchor", "See the moment", 300);
  f = await film();
  const rm = await page.eval(() => [...document.querySelectorAll(".am-film .am-shot")].map((s) => ({ t: getComputedStyle(s).transitionProperty, tf: s.style.transform })));
  ok(f && !f.motion && f.shots === 2 && rm.every((s) => !/transform|all/.test(s.t)), `with motion reduced: two still layers, nothing travels (${rm.map((s) => s.t).join(" / ")})`);
  const tf0 = rm.map((s) => s.tf).join("|");
  await wait(3600);
  const rm2 = await page.eval(() => ({ phase: document.querySelector(".am-film").dataset.phase, a: getComputedStyle(document.querySelector(".am-shot-a")).opacity, b: getComputedStyle(document.querySelector(".am-shot-b")).opacity, tf: [...document.querySelectorAll(".am-film .am-shot")].map((s) => s.style.transform).join("|") }));
  ok(rm2.phase === "moment" && rm2.a === "0" && rm2.b === "1" && rm2.tf === tf0, `then a crossfade from the whole photograph to the crop (${JSON.stringify({ a: rm2.a, b: rm2.b })})`);
  await wait(4200);
  f = await film();
  ok(f.lines.length === 3, "her lines come, without movement");
  await page.shot("e-reduced");
  await page.key("Escape");
  await wait(900);
  ok(await page.eval(() => !document.querySelector(".am-film")), "and Escape still returns");
  await page.media({ scheme: "light", reduced: false });

  /* ---------------------------------------------------------- F. the mehendi, by pointer and keyboard (1440) */
  await fresh({ width: 1440, height: 900 });
  await toEl("#mehendi", 150);
  const mh = () => page.eval(() => {
    const s = document.querySelector("#mehendi");
    const svg = s.querySelector(".mh-svg");
    return {
      stage: svg.dataset.stage,
      bare: svg.hasAttribute("data-bare"),
      level: svg.dataset.level,
      user: s.querySelectorAll('.mh-all path.mh-b[data-i^="1000"]').length,
      auto: s.querySelectorAll(".mh-all path.mh-b[data-auto]").length,
      status: s.querySelector(".xp-status")?.textContent || "",
      cone: s.querySelector(".mh-cone")?.getAttribute("transform"),
      tf: getComputedStyle(svg).transform,
      tone: s.querySelector(".mh-tone[aria-checked=true]")?.getAttribute("aria-label"),
    };
  });
  const tones = await page.eval(() => [...document.querySelectorAll("#mehendi .mh-tone")].map((t) => ({ l: t.getAttribute("aria-label"), on: t.getAttribute("aria-checked") === "true" })));
  ok(tones.length === 5 && tones.filter((t) => t.on).length === 1 && !tones.some((t) => /default|normal|regular/i.test(t.l)), `five skin tones up front, one chosen at random for this visit, none called the default (${tones.map((t) => t.l + (t.on ? "*" : "")).join(", ")})`);
  const pats = await page.eval(() => [...document.querySelectorAll("#mehendi .mh-pat")].map((p) => p.textContent.trim()));
  ok(pats.length === 8 && ["Fine floral", "Paisley", "Vine", "Finger caps", "Mandala", "Dot flowers", "Small motif", "Full hand"].every((p) => pats.includes(p)), `eight designs (${pats.join(", ")})`);
  await clickBtn("#mehendi .mh-tone", "^Light", 300);
  let m = await mh();
  ok(m.tone === "Light" && (await page.eval(() => /light skin tone/.test(document.querySelector(".mh-svg").getAttribute("aria-label")))), "choosing a tone changes the hand");
  await clickBtn("#mehendi .mh-pat", "Dot flowers", 400);
  const guide = await page.eval(() => ({ on: document.querySelector(".mh-guide").hasAttribute("data-on"), n: document.querySelectorAll(".mh-guide path").length }));
  ok(guide.on && guide.n > 40, `the design's guide lies faintly on the hand (${guide.n} lines)`);
  const bd = await rect(".mh-board");
  const cone0 = (await mh()).cone;
  await page.mouse.move(bd.x + bd.w * 0.4, bd.y + bd.h * 0.62);
  await page.mouse.press();
  for (let i = 1; i <= 14; i++) await page.mouse.move(bd.x + bd.w * (0.4 + i * 0.016), bd.y + bd.h * (0.62 + Math.sin(i / 2.5) * 0.02), { steps: 2 });
  const coneMid = (await mh()).cone;
  await page.mouse.release();
  await wait(300);
  m = await mh();
  ok(m.user === 1 && m.stage === "1", `a stroke drawn with the pointer stays on the hand, and the step moves to Draw (${m.user} stroke, stage ${m.stage})`);
  ok(cone0 !== coneMid && /translate/.test(coneMid || ""), "the cone follows the pointer as it draws");
  const layers = await page.eval(() => ["mh-sh-p", "mh-b", "mh-bd", "mh-hl-p"].map((c) => document.querySelectorAll(`.mh-all path.${c}[data-i^="1000"]`).length).join(","));
  ok(layers === "1,1,1,1", `the line is raised paste: a soft shadow, the dark body, its rounded core and a wet highlight (${layers})`);
  ok(await page.eval(() => /url\(#mh-clip\)/.test(document.querySelector(".mh-ink").getAttribute("clip-path"))), "the paste is held to the hand (clipped to its outline)");
  await clickBtn("#mehendi .xp-btn", "^Undo$", 300);
  ok((await mh()).user === 0, "Undo takes the stroke away");
  await page.focus({ role: "button", name: "Fill it in for me" });
  await page.key(" ");
  await wait(900);
  m = await mh();
  const c1 = m.cone;
  await wait(500);
  const m2 = await mh();
  ok(/drawing the design/.test(m.status) && c1 !== m2.cone, `"Fill it in for me" (from the keyboard) draws the design progressively, the cone moving along it (${m.status})`);
  await clickBtn("#mehendi .xp-btn", "Finish it now", 600);
  m = await mh();
  ok(m.auto > 40 && m.stage === "1", `"Finish it now" completes it (${m.auto} lines of paste)`);
  await page.shot("f-1440-paste");
  await clickBtn("#mehendi .xp-btn", "^Let it dry$", 4600);
  const dry = await page.eval(() => ({ stage: document.querySelector(".mh-svg").dataset.stage, dry: getComputedStyle(document.querySelector(".mh-all .mh-dry")).opacity, hl: getComputedStyle(document.querySelector(".mh-all .mh-hl")).opacity, crack: getComputedStyle(document.querySelector(".mh-all .mh-crack")).opacity }));
  ok(dry.stage === "2" && dry.dry === "1" && dry.hl === "0" && +dry.crack > 0.9, `let it dry: matte, the shine gone, fine cracks (${JSON.stringify(dry)})`);
  m = await mh();
  ok(/few seconds/.test(m.status), "and it says plainly that the time is compressed");
  await page.shot("f-1440-dry");
  await clickBtn("#mehendi .xp-btn", "Scrape it off", 400);
  await page.mouse.move(bd.x + bd.w * 0.3, bd.y + bd.h * 0.6);
  await page.mouse.press();
  await page.mouse.move(bd.x + bd.w * 0.7, bd.y + bd.h * 0.64, { steps: 10 });
  await page.mouse.release();
  await wait(1300);
  const scr = await page.eval(() => ({ mask: document.querySelectorAll("#mh-scrape g path[d]:not([d=''])").length, stain: getComputedStyle(document.querySelector(".mh-all .mh-stain")).opacity, masked: document.querySelector(".mh-all").getAttribute("mask") }));
  ok(scr.mask >= 1 && +scr.stain > 0.9 && /mh-scrape/.test(scr.masked || ""), `drag across the hand to scrape the dried paste away — the stain shows where it was (${JSON.stringify(scr)})`);
  await page.shot("f-1440-scraped");
  await clickBtn("#mehendi .xp-btn", "Scrape the rest away", 1800);
  m = await mh();
  const pasteOp = await page.eval(() => getComputedStyle(document.querySelector(".mh-all .mh-paste")).opacity);
  ok(m.bare && m.stage === "3" && pasteOp === "0" && /bright orange/.test(m.status), `all of it away: the stain, bright orange at first (${m.status})`);
  await wait(6400);
  m = await mh();
  ok(m.level === "2" && /darkest/.test(m.status) && !/\d/.test(m.status), `it deepens over the "days" (compressed) towards its darkest, with no promise of a colour (${m.status})`);
  await page.shot("f-1440-stain");
  await clickBtn("#mehendi .mh-stain-pick .xp-btn", "Just scraped off", 300);
  ok((await mh()).level === "0", "any moment of it can be chosen again");
  await clickBtn("#mehendi .mh-zoom-view", "^The palm$", 1100);
  m = await mh();
  ok(/matrix\(2\.6/.test(m.tf), `look closer: the palm, at 2.6× — a transform of the drawing (${m.tf.slice(0, 30)})`);
  await page.shot("f-1440-zoom");
  const t0 = m.tf;
  await page.mouse.move(bd.x + bd.w * 0.5, bd.y + bd.h * 0.5);
  await page.mouse.press();
  await page.mouse.move(bd.x + bd.w * 0.62, bd.y + bd.h * 0.42, { steps: 6 });
  await page.mouse.release();
  await wait(200);
  const t1 = (await mh()).tf;
  await page.focus(".mh-board");
  await page.key("ArrowLeft");
  await wait(900);
  const t2 = (await mh()).tf;
  ok(t0 !== t1 && t1 !== t2, "drag, or the arrow keys, move around the hand");
  await clickBtn("#mehendi .mh-zoom-view", "The whole hand", 900);
  ok((await mh()).tf === "none", '"The whole hand" steps back');
  await clickBtn("#mehendi .xp-btn", "Start again", 400);
  m = await mh();
  ok(m.stage === "0" && m.auto === 0 && m.user === 0 && !m.bare, "Start again clears the hand");
  const panelText = await page.eval(() => [...document.querySelectorAll("#mehendi .xp-panel :is(.xp-head, .mh-pick, .xp-status, .xp-note, .xp-btns)")].map((e) => e.innerText).join(" "));
  ok(!/\d|%|well done|great|perfect|score|points?/i.test(panelText) && !SCRIPT.test(panelText), "no numbers, praise or scores — and no Tamil or Kannada script");
  const steps = await page.eval(() => [...document.querySelectorAll("#mehendi .xp-step")].map((b) => b.textContent.replace(/^\S+/, "").trim()));
  ok(steps.join("|") === "Choose|Draw|Let it dry|The stain|Look closer", `the steps: ${steps.join(" → ")}`);

  /* the gallery: her photographs */
  await toEl(".mh-gal", 150);
  const gal = await page.eval(() => ({ frames: document.querySelectorAll(".mh-gal-frame").length, imgs: [...document.querySelectorAll(".mh-gal-frame img")].map((i) => ({ ok: i.complete && i.naturalWidth > 0, alt: !!i.alt })), prov: document.querySelector(".mh-gal .prov-tag")?.textContent }));
  ok(gal.frames === 3 && gal.imgs.every((i) => i.ok && i.alt) && gal.prov === "Photograph", `her three mehendi photographs, loaded and described, labelled Photograph (${gal.frames})`);
  const ph = await rect(".mh-gal-frame .mh-gal-photo");
  await page.mouse.move(ph.x + ph.w * 0.5, ph.y + ph.h * 0.5);
  await page.mouse.move(ph.x + ph.w * 0.55, ph.y + ph.h * 0.45, { steps: 3 });
  await wait(250);
  ok(await page.eval(() => !!document.querySelector(".mh-lens")), "a lens looks into the linework under the pointer");
  await clickBtn(".mh-gal button", "See it whole", 900);
  const view = await page.eval(() => ({ open: !!document.querySelector(".r-view"), cap: document.querySelector(".r-view-cap")?.textContent }));
  await page.key("Escape");
  await wait(700);
  const back2 = await page.eval(() => document.activeElement?.classList.contains("mh-gal-open"));
  ok(view.open && /Mehendi/.test(view.cap || "") && back2, `"See it whole" opens the photograph whole in the house's viewer; Escape returns (${view.cap})`);
  errors.push(...page.errors);
  page.errors.length = 0;

  /* ---------------------------------------------------------- G. every size: filled, nothing past the edge */
  for (const vp of [
    { name: "2560", width: 2560, height: 1380, dsf: 1 },
    { name: "1440", width: 1440, height: 900, dsf: 1 },
    { name: "1280", width: 1280, height: 720, dsf: 1 },
    { name: "phone", width: 390, height: 844, dsf: 3, mobile: true },
  ]) {
    await fresh(vp);
    const W = vp.width;
    ok((await overflow()) <= 0, `${vp.name}: nothing runs past the edge of the screen`);
    await toEl("#anklet-memory");
    const L = await page.eval(() => {
      const r = (s) => { const e = document.querySelector(s).getBoundingClientRect(); return { x: e.left, y: e.top, r: e.right, b: e.bottom, w: e.width, h: e.height }; };
      return { words: r(".am-words"), photo: r(".am-frame"), drawn: r(".am-drawn"), sec: r("#anklet-memory") };
    });
    await page.shot(`g-${vp.name}-anklet`);
    if (vp.name === "phone") {
      ok(L.words.b <= L.photo.y && L.photo.b <= L.drawn.y + 1 && L.photo.w <= W && L.photo.h <= vp.height * 0.8, `phone: the words, then the photograph (${Math.round(L.photo.w)}×${Math.round(L.photo.h)}), then the drawing`);
    } else {
      const span = (Math.max(L.drawn.r, L.photo.r) - Math.min(L.words.x, L.photo.x)) / W;
      ok(L.words.r <= L.photo.x && L.photo.r <= L.drawn.x + 1 && L.photo.h >= vp.height * (vp.name === "1280" ? 0.62 : 0.7) && L.photo.b <= vp.height, `${vp.name}: the photograph at the height of the screen (${Math.round(L.photo.h)}px), her words and the drawing either side, together ${Math.round(span * 100)}% of the width`);
      ok(span >= (W >= 2000 ? 0.7 : 0.8), `${vp.name}: the composition fills the width (${Math.round(span * 100)}%)`);
    }
    await toEl("#mehendi", vp.name === "phone" ? 120 : 150);
    const M = await page.eval(() => {
      const r = (s) => { const e = document.querySelector(s)?.getBoundingClientRect(); return e ? { x: e.left, y: e.top, r: e.right, b: e.bottom, w: e.width, h: e.height } : null; };
      const frames = [...document.querySelectorAll(".mh-gal-frame")].map((f) => { const e = f.getBoundingClientRect(); return { x: e.left, y: e.top, vis: getComputedStyle(f).visibility }; });
      return { sec: r("#mehendi"), head: r("#mehendi .xp-head"), board: r(".mh-board"), panel: r(".mh-panel-b"), gal: r(".mh-gal"), frames };
    });
    await page.shot(`g-${vp.name}-mehendi`);
    if (vp.name === "2560") {
      ok(M.gal.x >= M.board.r && M.board.x >= M.head.r && M.gal.r >= W * 0.78 && M.head.x <= W * 0.12, `2560: the panel, the hand, her photographs — three columns across the width (${Math.round(M.head.x)}–${Math.round(M.gal.r)}px)`);
      ok(M.board.h >= vp.height * 0.7, `2560: the hand at the height of the screen (${Math.round(M.board.h)}px)`);
    } else if (vp.name === "phone") {
      ok(M.head.b <= M.board.y && M.board.b <= M.panel.y && M.panel.b <= M.gal.y && M.board.w <= W, "phone: the title, the hand, everything to do, then her photographs");
    } else {
      const row = M.frames.every((f) => Math.abs(f.y - M.frames[0].y) < 2 && f.vis === "visible");
      ok(row && M.gal.y >= M.board.b && M.gal.w >= (M.sec.w - 120), `${vp.name}: the panel beside the hand, her three photographs side by side across the width beneath`);
    }
    ok((await overflow()) <= 0, `${vp.name}: still nothing past the edge`);

    if (vp.name === "phone") {
      /* touch: draw on the hand without the page scrolling; open and close the film by tap */
      await toEl("#mehendi", 80);
      const b = await page.eval(() => { const e = document.querySelector(".mh-board").getBoundingClientRect(); return { x: e.left, y: e.top, w: e.width, h: e.height }; });
      const y0 = await page.eval(() => scrollY);
      const pts = Array.from({ length: 12 }, (_, i) => ({ x: b.x + b.w * (0.36 + i * 0.022), y: b.y + b.h * (0.6 + Math.sin(i / 2) * 0.03) }));
      await page.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [pts[0]] });
      for (const p of pts.slice(1)) {
        await page.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [p] });
        await wait(16);
      }
      await page.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await wait(400);
      const t = await page.eval(() => ({ n: document.querySelectorAll('.mh-all path.mh-b[data-i^="1000"]').length, y: scrollY }));
      ok(t.n === 1 && Math.abs(t.y - y0) < 2, `phone: a finger draws on the hand and the page stays still (${t.n} stroke, scrolled ${Math.round(t.y - y0)}px)`);
      await page.shot("g-phone-drawn");
      await toEl("#anklet-memory");
      const a = await btn("#anklet-memory .am-anchor", "See the moment");
      await page.tap(a.x, a.y);
      await wait(4200);
      f = await film();
      ok(f && /whole|moment|close/.test(f.phase), `phone: a tap on "See the moment" opens the film (${f && f.phase})`);
      await wait(9000);
      await page.shot("g-phone-film");
      const c = await btn(".am-film button", "Back to the house");
      await page.tap(c.x, c.y);
      await wait(1500);
      ok(await page.eval(() => !document.querySelector(".am-film")), "phone: a tap on Back to the house returns");
    }
  }

  errors.push(...page.errors);
  const real = errors.filter((e) => !/favicon/.test(e));
  ok(real.length === 0, `no console errors or hydration warnings (${real.length})${real.length ? ": " + real.slice(0, 3).join(" | ") : ""}`);
};
