// The ginger, sukku and clove tea (xp/GingerTea.tsx) and its cup at the monsoon window (home/Window.tsx), on the
// production build. Where it sits (Paati's kitchen, after the cards, before the banana-leaf meal) and what it says
// (Illustration, no Tamil or Kannada script, not a family recipe); every step by pointer — tins opened by click,
// the pestle dragged round the mortar, the pan's handle lifted to strain — and the camera framing each step; the
// cup remembered across a reload; the cup at the window lifted by pointer and by keyboard, the scene warming, the
// shutters left alone; every step again by keyboard alone (no milk, jaggery off the boil, the tilt slider); on a
// phone by touch (the drags don't scroll the page); reduced motion (every step at its end state, the strain at
// once); four screen sizes filled without overflow; the memory shelf's labels; and no console errors.
const SCRIPT = /[\u0B80-\u0BFF\u0C80-\u0CFF]/; // Tamil, Kannada (written as escapes, so this file carries neither)
const DESK = { width: 1440, height: 900, dsf: 1, mobile: false };
const PHONE = { width: 390, height: 844, dsf: 3, mobile: true };

module.exports = async (page, { ok, wait }) => {
  const errs = [];
  const fresh = async (vp) => {
    errs.push(...page.errors);
    await page.setViewport(vp);
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto("/roots", { clear: true, idle: 1200 });
  };
  const toTea = async () => {
    await page.revealScene("ginger-tea");
    await page.eval(() => document.getElementById("ginger-tea").scrollIntoView({ block: "start", behavior: "instant" }));
    await wait(1100);
  };
  const st = () => page.eval(() => ({ ...document.querySelector(".tea-stage").dataset }));
  const until = async (pred, ms = 9000) => {
    const t0 = Date.now();
    let v = await st();
    while (!pred(v) && Date.now() - t0 < ms) {
      await wait(120);
      v = await st();
    }
    return v;
  };
  const find = (re) =>
    page.eval((re) => {
      const b = [...document.querySelectorAll("#ginger-tea button, #ginger-tea a.xp-btn")].find((x) => new RegExp(re).test(x.textContent.trim()));
      if (!b) return null;
      b.scrollIntoView({ block: "nearest", behavior: "instant" });
      const r = b.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, disabled: b.disabled, pressed: b.getAttribute("aria-pressed") };
    }, re);
  const press = async (re, how = "mouse") => {
    const b = await find(re);
    if (!b || b.disabled) return false;
    if (how === "tap") await page.tap(b.x, b.y);
    else await page.mouse.click(b.x, b.y);
    await wait(80);
    return true;
  };
  const keyed = async (re) => {
    const found = await page.eval((re) => {
      const b = [...document.querySelectorAll("#ginger-tea button")].find((x) => new RegExp(re).test(x.textContent.trim()));
      b?.focus();
      return !!b && document.activeElement === b && !b.disabled;
    }, re);
    if (found) await page.key(" ");
    await wait(80);
    return found;
  };
  const box = (sel) =>
    page.eval((sel) => {
      const e = document.querySelector(sel);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    }, sel);
  // Is the thing drawn inside the stage (after the camera has moved)?
  const framed = (sel) =>
    page.eval((sel) => {
      const s = document.querySelector(".tea-stage").getBoundingClientRect();
      const r = document.querySelector(sel).getBoundingClientRect();
      return r.left >= s.left - 2 && r.right <= s.right + 2 && r.top >= s.top - 2 && r.bottom <= s.bottom + 2 && r.width > s.width * 0.05;
    }, sel);
  const liquor = () => page.eval(() => getComputedStyle(document.querySelector(".tea-pan .tea-liquid")).fill);
  const overflow = () => page.eval(() => document.documentElement.scrollWidth - innerWidth);

  /* ------------------------------------------------ A. where it is, and what it says */
  await fresh(DESK);
  await page.revealScene("ginger-tea");
  const place = await page.eval(() => {
    const t = document.getElementById("ginger-tea");
    const k = document.getElementById("home-kitchen");
    const grid = k?.querySelector(".room-grid");
    const leaf = document.getElementById("banana-leaf");
    const after = (a, b) => !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    return { inKitchen: !!t && k.contains(t), afterGrid: after(grid, t), beforeLeaf: after(t, leaf), prov: t?.querySelector(".prov-tag")?.textContent?.trim(), text: t?.textContent || "", title: t?.querySelector(".xp-title")?.textContent };
  });
  ok(place.inKitchen && place.afterGrid && place.beforeLeaf, `in Paati's kitchen, after the room's cards and before the banana-leaf meal (${JSON.stringify({ k: place.inKitchen, g: place.afterGrid, l: place.beforeLeaf })})`);
  ok(/illustration/i.test(place.prov || "") && /not a family recipe/i.test(place.text) && !SCRIPT.test(place.text) && /sukku/i.test(place.title || ""), `marked Illustration, says it is not a family recipe, romanized words only (${place.prov}; “${place.title}”)`);

  /* ------------------------------------------------ B. by pointer, step by step (1440 × 900) */
  await toTea();
  ok((await st()).stage === "0" && !(await page.eval(() => !!document.querySelector(".tea-stage[data-calm]"))), "the tea starts at Choose, in full motion");
  // Open a tin by clicking it on the counter: pepper goes in, and its close look appears.
  const tin = await box('.tea-jar[data-ing="pepper"]');
  await page.mouse.click(tin.x + tin.w / 2, tin.y + tin.h * 0.62);
  await wait(900);
  const opened = await page.eval(() => ({ open: document.querySelector('.tea-jar[data-ing="pepper"]').hasAttribute("data-open"), card: document.querySelector(".tea-inspect")?.textContent || "" }));
  const chip = await find("^Black pepper$");
  ok(opened.open && chip.pressed === "true" && /peppercorn/i.test(opened.card), `clicking the pepper tin opens it (its lid set down), adds it, and shows a close look (“${opened.card.slice(0, 60)}”)`);
  await page.shot("tea-1440-choose");
  await page.mouse.click(tin.x + tin.w / 2, tin.y + tin.h * 0.62);
  await wait(500);
  ok((await find("^Black pepper$")).pressed === "false" && !(await page.eval(() => document.querySelector('.tea-jar[data-ing="pepper"]').hasAttribute("data-open"))), "clicking it again leaves the pepper out, the tin closed");
  const water = await liquor();
  await press("^Begin");
  let v = await until((s) => s.stage === "1");
  await wait(1700);
  ok(v.stage === "1" && (await framed(".tea-mortar")), "Begin: the camera comes in on the mortar, the whole of it in frame");
  // Drag the pestle round the mortar until everything is crushed.
  const m = await box(".tea-hit-mortar");
  const pestle0 = await page.eval(() => document.querySelector(".tea-pestle").getAttribute("transform"));
  const cx = m.x + m.w * 0.48;
  const cy = m.y + m.h * 0.6;
  await page.mouse.move(cx + m.w * 0.3, cy);
  await page.mouse.press();
  let mid = null;
  for (let k = 0; k < 7; k++) {
    for (let a = 0; a <= 360; a += 24) await page.mouse.move(cx + Math.cos((a * Math.PI) / 180) * m.w * 0.3, cy + Math.sin((a * Math.PI) / 180) * m.h * 0.14);
    if (k === 1) {
      mid = await page.eval(() => ({ crush: +document.querySelector(".tea-stage").dataset.crush, pestle: document.querySelector(".tea-pestle").getAttribute("transform"), split: document.querySelectorAll(".tea-mortar-in circle").length }));
      await page.shot("tea-1440-crushing");
    }
    if (+(await st()).crush >= 1) break;
  }
  await page.mouse.release();
  v = await until((s) => s.stage === "2", 6000);
  ok(mid && mid.crush > 0.15 && mid.pestle !== pestle0 && v.gathered !== undefined && v.stage === "2", `dragging the pestle round the mortar crushes the spices (${mid?.crush} after two turns; the pestle follows the hand), gathers them into the small bowl and moves on to the pan`);
  await wait(1700);
  ok(await framed(".tea-pan"), "Boil: the camera frames the pan on the stove");
  await press("Pour in the water");
  await wait(900);
  const pouring = await page.eval(() => +getComputedStyle(document.querySelector(".tea-stream-water")).opacity);
  await page.shot("tea-1440-water");
  v = await until((s) => s.water === "2", 4000);
  await press("Light the stove");
  v = await until((s) => s.boil === "2", 5000);
  await page.shot("tea-1440-boiling");
  const bubbling = await page.eval(() => [...document.querySelectorAll(".tea-bub")].filter((b) => getComputedStyle(b).animationName !== "none").length);
  ok(pouring > 0.5 && v.flame === "2" && v.boil === "2" && bubbling > 10, `the water pours from the sombu (stream ${pouring}), the stove lights and the water comes to a rolling boil (${bubbling} bubbles moving)`);
  v = await until((s) => s.stage === "3", 5000);
  await press("Tip in the spices");
  v = await until((s) => s.stage === "4", 9000);
  const gold = await liquor();
  ok(v.spices === "2" && v.steep !== undefined && gold !== water, `the spices tip in from the small bowl and the water steeps gold (${water} → ${gold})`);
  await press("Add the tea leaves");
  v = await until((s) => s.tea === "2", 4000);
  const dark = await liquor();
  await press("Pour in the milk");
  await wait(1200);
  await page.shot("tea-1440-milk");
  v = await until((s) => s.milk === "2", 4000);
  await press("Add sugar");
  v = await until((s) => s.rise === "1", 5000);
  const froth = await page.eval(() => +getComputedStyle(document.querySelector(".tea-froth")).opacity);
  v = await until((s) => s.stage === "5", 8000);
  const caramel = await liquor();
  ok(dark !== gold && caramel !== dark && froth > 0.5 && v.stage === "5", `tea leaves turn it dark (${dark}), the milk to caramel (${caramel}); it rises once (froth ${froth}) and goes on to Strain`);
  await wait(1800);
  ok((await framed(".tea-tumbler-lift")) && (await page.eval(() => document.querySelector(".tea-strainer").hasAttribute("data-in"))), "Strain: the pan is carried to the tumbler, the strainer set on it, both in frame");
  // Lift the pan's handle and hold it there until the pan is empty.
  const h = await box(".tea-hit-pan");
  const sx = h.x + h.w * 0.25;
  const sy = h.y + h.h * 0.72;
  await page.mouse.move(sx, sy);
  await page.mouse.press();
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(sx + i * 2, sy - i * 16);
    await wait(30);
  }
  let streamSeen = 0;
  for (let t = 0; t < 50; t++) {
    await page.mouse.move(sx + 24 + (t % 2), sy - 192 - (t % 3));
    await wait(120);
    if (t === 8) {
      streamSeen = await page.eval(() => +getComputedStyle(document.querySelector(".tea-stream-strain")).opacity);
      await page.shot("tea-1440-pouring");
    }
    if ((await st()).poured !== undefined) break;
  }
  await page.mouse.release();
  v = await until((s) => s.stage === "6", 5000);
  const flags = await page.eval(() => JSON.parse(sessionStorage.getItem("roots-atlas")).opened);
  ok(streamSeen > 0.5 && v.poured !== undefined && v.stage === "6" && flags["tea-poured"] && flags["tea-milk"] === true, `lifting the handle tilts the pan and the tea streams through the strainer (stream ${streamSeen}); emptied, it is the cup's step, remembered for the window (${JSON.stringify({ poured: flags["tea-poured"], milk: flags["tea-milk"] })})`);
  await wait(1700);
  const cup = await page.eval(() => ({ op: +document.querySelector(".tea-tumbler-lift g[opacity]")?.getAttribute("opacity"), steam: +getComputedStyle(document.querySelector(".tea-steam-cup")).opacity, status: document.querySelector("#ginger-tea .xp-status").textContent }));
  ok((await framed(".tea-tumbler-lift")) && cup.op === 1 && cup.steam > 0.5 && /window/.test(cup.status), `the cup: full, steaming, in frame (“${cup.status.slice(0, 70)}…”)`);
  await page.shot("tea-1440-cup");
  await press("^Lift the cup");
  await wait(900);
  const lifted = await page.eval(() => ({ l: document.querySelector(".tea-tumbler").hasAttribute("data-lifted"), t: getComputedStyle(document.querySelector(".tea-tumbler-lift")).transform }));
  await press("^Set it down");
  await wait(300);
  ok(lifted.l && lifted.t !== "none" && !(await page.eval(() => document.querySelector(".tea-tumbler").hasAttribute("data-lifted"))), "the cup lifts a little, and is set down again");
  ok((await overflow()) <= 0, "no sideways overflow");

  /* ------------------------------------------------ C. remembered, and waiting at the window */
  errs.push(...page.errors);
  await page.goto("/roots", { idle: 1200 });
  await toTea();
  v = await until((s) => s.stage === "6", 4000);
  const back = await page.eval(() => document.querySelector("#ginger-tea .xp-status").textContent);
  ok(v.stage === "6" && v.poured !== undefined && /from earlier/.test(back), `after a reload the cup made this visit is still there (“${back.slice(0, 50)}”)`);
  await page.eval(() => document.querySelector(".window-monsoon").scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(1500);
  const w0 = await page.eval(() => ({ made: document.querySelector(".rwin-tea")?.hasAttribute("data-made"), colour: document.querySelector(".rwin-tea-lift ellipse:nth-of-type(2)")?.getAttribute("fill"), open: document.querySelector(".window-monsoon").hasAttribute("data-open"), note: document.querySelector(".rwin-tea-note")?.textContent }));
  ok(w0.made && w0.colour === "#b97b45" && /kitchen/.test(w0.note || ""), `the cup from the kitchen waits on the window sill, milky as it was made (${w0.colour}; “${w0.note}”)`);
  const c0 = await box(".rwin-tea-cup rect");
  await page.mouse.click(c0.x + c0.w / 2, c0.y + c0.h * 0.75);
  await wait(1800);
  const w1 = await page.eval(() => ({ tea: document.querySelector(".window-monsoon").hasAttribute("data-tea"), open: document.querySelector(".window-monsoon").hasAttribute("data-open"), lamp: document.querySelector('.room[data-room="night"]').hasAttribute("data-amb-lamp"), glow: +getComputedStyle(document.querySelector(".rwin-tea-glow")).opacity, btn: document.querySelector(".rwin-tea-btn").getAttribute("aria-pressed") }));
  ok(w1.tea && w1.open === w0.open && w1.lamp && w1.glow > 0.8 && w1.btn === "true", `clicking the cup lifts it and the scene warms — a lamp's glow round it and in the room — without touching the shutters (${JSON.stringify(w1)})`);
  await page.shot("tea-window-lifted", { clip: await page.eval(() => { const r = document.querySelector(".window-monsoon").getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }) });
  await page.focus(".rwin-tea-btn");
  await page.key(" ");
  await wait(600);
  ok(!(await page.eval(() => document.querySelector(".window-monsoon").hasAttribute("data-tea"))), "from the keyboard, its button sets the cup down again");
  const shelf = await page.eval(() => [...document.querySelectorAll(".keep-thing-name")].map((n) => n.textContent));
  ok(shelf.includes("Ginger, sukku and clove tea") && shelf.includes("Tea at the rainy window"), `the memory shelf keeps the tea and the tea at the window (${shelf.filter((n) => /tea/i.test(n)).join("; ")})`);

  /* ------------------------------------------------ D. by keyboard alone: no milk, jaggery, the tilt slider */
  await fresh(DESK);
  await toTea();
  await keyed("^Milk$");
  await keyed("^Jaggery$");
  await keyed("^Cinnamon$");
  const kc = await page.eval(() => ["Milk", "Jaggery", "Cinnamon"].map((n) => [...document.querySelectorAll("#ginger-tea .tea-chip")].find((b) => b.textContent.trim() === n)?.getAttribute("aria-pressed")));
  ok(kc.join() === "false,true,true", `the choices are buttons: milk off, jaggery and cinnamon on (${kc.join()})`);
  await keyed("^Begin");
  await until((s) => s.stage === "1");
  for (let i = 0; i < 4; i++) {
    await keyed("^Crush$");
    await wait(900);
  }
  v = await until((s) => s.stage === "2", 6000);
  ok(v.stage === "2" && v.crush === "1", "Crush, pressed four times, turns the pestle round the bowl until it's done");
  await keyed("Pour in the water");
  await until((s) => s.water === "2", 4000);
  await keyed("Light the stove");
  await until((s) => s.stage === "3", 7000);
  await keyed("Tip in the spices");
  await until((s) => s.stage === "4", 9000);
  await keyed("Add the tea leaves");
  v = await until((s) => s.rise === "2", 8000);
  const jagWait = await page.eval(() => [...document.querySelectorAll("#ginger-tea button")].find((b) => /jaggery/i.test(b.textContent))?.disabled);
  ok(v.rise === "2" && v.milk === "0" && jagWait === false, "without milk it rises once after the tea leaves; the jaggery waits until the flame is down");
  await keyed("Grate in the jaggery");
  v = await until((s) => s.stage === "5", 6000);
  ok(v.stage === "5" && v.sweet === "2" && v.flame === "0", "the jaggery is grated in off the boil, and it goes on to Strain");
  await page.focus("#ginger-tea .tea-range");
  for (let i = 0; i < 14; i++) await page.key("ArrowRight");
  v = await until((s) => s.poured !== undefined, 9000);
  v = await until((s) => s.stage === "6", 4000);
  const kflags = await page.eval(() => JSON.parse(sessionStorage.getItem("roots-atlas")).opened);
  ok(v.stage === "6" && kflags["tea-milk"] === false && kflags["tea-jaggery"] === true, `the tilt slider, by arrow keys, tips the pan until it's strained (remembered: no milk, jaggery)`);
  await keyed("^Lift the cup");
  ok((await st()).lifted !== undefined, "the cup lifts from the keyboard");
  await page.eval(() => document.querySelector(".window-monsoon").scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(900);
  const dark2 = await page.eval(() => document.querySelector(".rwin-tea-lift ellipse:nth-of-type(2)")?.getAttribute("fill"));
  ok(dark2 === "#5e230d", `at the window the cup is the dark jaggery tea that was made (${dark2})`);

  /* ------------------------------------------------ E. on a phone, by touch: the drags hold the page still */
  await fresh(PHONE);
  await toTea();
  const touch = (type, x, y) => page.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  await press("^Begin", "tap");
  await until((s) => s.stage === "1");
  await wait(1700);
  await page.eval(() => document.querySelector(".tea-stage").scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(400);
  const pm = await box(".tea-hit-mortar");
  const y0 = await page.eval(() => scrollY);
  const px = pm.x + pm.w * 0.48;
  const py = pm.y + pm.h * 0.6;
  await touch("touchStart", px + pm.w * 0.3, py);
  for (let k = 0; k < 8 && (await st()).crush !== "1"; k++) {
    for (let a = 0; a <= 360; a += 30) {
      await touch("touchMove", px + Math.cos((a * Math.PI) / 180) * pm.w * 0.3, py + Math.sin((a * Math.PI) / 180) * pm.h * 0.14);
      await wait(12);
    }
  }
  await touch("touchEnd");
  const y1 = await page.eval(() => scrollY);
  v = await until((s) => s.stage === "2", 6000);
  ok(v.stage === "2" && Math.abs(y1 - y0) < 2, `a finger dragged round the mortar crushes the spices and the page does not scroll under it (scroll ${y0} → ${y1})`);
  await press("Pour in the water", "tap");
  await until((s) => s.water === "2", 4000);
  await press("Light the stove", "tap");
  await until((s) => s.stage === "3", 7000);
  await press("Tip in the spices", "tap");
  await until((s) => s.stage === "4", 9000);
  await press("Add the tea leaves", "tap");
  await until((s) => s.tea === "2", 4000);
  await press("Pour in the milk", "tap");
  await until((s) => s.milk === "2", 4000);
  await press("Add sugar", "tap");
  v = await until((s) => s.stage === "5", 9000);
  await wait(1700);
  await page.eval(() => document.querySelector(".tea-stage").scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(400);
  const ph = await box(".tea-hit-pan");
  const qx = ph.x + ph.w * 0.25;
  const qy = ph.y + ph.h * 0.75;
  const z0 = await page.eval(() => scrollY);
  await touch("touchStart", qx, qy);
  for (let i = 1; i <= 10; i++) {
    await touch("touchMove", qx + i, qy - i * 9);
    await wait(30);
  }
  for (let t = 0; t < 50 && (await st()).poured === undefined; t++) {
    await touch("touchMove", qx + 10 + (t % 2), qy - 90 - (t % 3));
    await wait(120);
  }
  await touch("touchEnd");
  const z1 = await page.eval(() => scrollY);
  v = await until((s) => s.stage === "6", 5000);
  ok(v.stage === "6" && Math.abs(z1 - z0) < 2, `a finger lifting the pan's handle strains the tea, the page held still (scroll ${z0} → ${z1})`);
  await wait(1500);
  await page.shot("tea-phone-cup");
  ok((await overflow()) <= 0, "phone: no sideways overflow");

  /* ------------------------------------------------ F. reduced motion: every step at its end state */
  await page.media({ reduced: true });
  await fresh(DESK);
  await toTea();
  const calm = await page.eval(() => ({ calm: document.querySelector(".tea-stage").hasAttribute("data-calm"), anim: getComputedStyle(document.querySelector(".tea-wisp")).animationName, cam: getComputedStyle(document.querySelector(".tea-cam")).transitionDuration }));
  ok(calm.calm && calm.anim === "none" && /^0s/.test(calm.cam), `reduced motion: nothing animates, the camera cuts (${JSON.stringify(calm)})`);
  await press("^Begin");
  for (let i = 0; i < 4; i++) await press("^Crush$");
  await until((s) => s.stage === "2", 3000);
  await press("Pour in the water");
  await until((s) => s.water === "2", 2000);
  await press("Light the stove");
  await until((s) => s.stage === "3", 2000);
  await press("Tip in the spices");
  await until((s) => s.stage === "4", 2000);
  await press("Add the tea leaves");
  await until((s) => s.tea === "2", 2000);
  await press("Pour in the milk");
  await until((s) => s.milk === "2", 2000);
  await press("Add sugar");
  v = await until((s) => s.stage === "5", 3000);
  await press("Pour it all");
  v = await until((s) => s.stage === "6", 3000);
  ok(v.stage === "6" && v.poured !== undefined, "reduced motion: the whole cup made in a few seconds, Pour it all straining at once");
  await page.shot("tea-reduced-cup");
  await page.media({ reduced: false });

  /* ------------------------------------------------ G. four sizes: filled, in view, no overflow */
  for (const vp of [
    { name: "2560", width: 2560, height: 1380, dsf: 1, mobile: false },
    { name: "1440", ...DESK },
    { name: "1280", width: 1280, height: 720, dsf: 1, mobile: false },
    { name: "phone", ...PHONE },
  ]) {
    await fresh(vp);
    await toTea();
    const g = await page.eval(() => {
      const sec = document.getElementById("ginger-tea").getBoundingClientRect();
      const s = document.querySelector(".tea-stage").getBoundingClientRect();
      const day = document.querySelector(".day")?.getBoundingClientRect().bottom || 0;
      const steps = document.querySelector("#ginger-tea .xp-steps").getBoundingClientRect();
      return { secW: Math.round(sec.width), vw: innerWidth, sw: Math.round(s.width), sh: Math.round(s.height), top: Math.round(s.top), day: Math.round(day), stepsBottom: Math.round(steps.bottom), vh: innerHeight, over: document.documentElement.scrollWidth - innerWidth };
    });
    const fills = g.sw >= g.secW * 0.9 && g.secW >= g.vw * (vp.mobile ? 0.8 : 0.84);
    const inView = g.top >= g.day - 2 && (vp.mobile || g.stepsBottom <= g.vh);
    ok(fills && inView && g.over <= 0, `${vp.name}: the stage fills the width (${g.sw}×${g.sh} of a ${g.vw}-wide screen), below the day bar, the steps in view, no overflow (${JSON.stringify(g)})`);
    await page.shot(`tea-${vp.name}-size`);
  }

  errs.push(...page.errors);
  const bad = errs.filter((e) => !/favicon/i.test(e));
  ok(bad.length === 0, `no console errors or hydration warnings (${bad.length})${bad.length ? ": " + bad.slice(0, 3).join(" | ") : ""}`);
};
