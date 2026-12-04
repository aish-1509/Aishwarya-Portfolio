// The Living Career River (on /story since 19 Nov) — real-browser checks on the production build.
// Every input path must leave the cards, timeline, counter, read-out and live region agreeing.
module.exports = async (page, { ok, note, wait }) => {
  const T0 = Date.now();
  // The harness clears its error log on every navigation; keep them all.
  const allErrors = [];
  const goto0 = page.goto;
  page.goto = async (...a) => {
    allErrors.push(...page.errors);
    return goto0(...a);
  };
  // Every role and school: 13 roles and NTU, NPS, GIIS primary and GIIS kindergarten (8 Nov 2026).
  const CH = 17;
  const NEW = CH - 1; // the newest chapter's index
  const desktop = { width: 1440, height: 900, dsf: 1 };
  await page.setViewport(desktop);
  await page.media({ scheme: "dark" });
  await page.goto("/story", { clear: true, idle: 300 });
  await wait(1200);
  if (await page.count(".rv-stage")) {
    await page.click({ role: "button", name: "List view" }, { wait: 400 });
  }
  // The accessible list — every role and school, the ones that led to a project marked — with the river one click away.
  const list0 = await page.eval(() => ({ rows: document.querySelectorAll(".rv-calm .rv-calm-item").length, chips: [...document.querySelectorAll(".rv-calm-proj")].map((a) => a.getAttribute("href")), stage: !!document.querySelector(".rv-stage") }));
  ok(list0.rows === CH && list0.chips.length === 8 && list0.chips.every((h) => /^\/work\//.test(h)) && !list0.stage, `experience opens as a list: all ${CH}, projects marked and linked below (${list0.rows} rows, ${list0.chips.length} project links)`);
  const anchorsOk = await page.eval(async (hrefs) => (await Promise.all([...new Set(hrefs)].map(async h => (await fetch(h, { method: "HEAD" })).ok))).every(Boolean), list0.chips);
  ok(anchorsOk, "…every project link resolves to a case study");
  await page.eval(() => document.getElementById("career").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(500);
  await page.click({ role: "button", name: "Timeline view" }, { wait: 1500 });
  ok((await page.count(".rv-stage")) === 1, "Timeline view opens the river (and it's remembered for the visit)");
  /** Wait until the page has stopped scrolling — and the smooth-scroller says so (mid-ease, it puts native scrolls back). */
  const still = async () => {
    let last = -1;
    for (let i = 0; i < 40; i++) {
      const [y, easing] = await page.eval(() => [scrollY, document.documentElement.classList.contains("lenis-scrolling")]);
      if (Math.abs(y - last) < 0.5 && !easing) return;
      last = y;
      await wait(80);
    }
  };
  const toRiver = async () => {
    await still();
    await page.eval(() => {
      const s = document.querySelector(".rv-stage");
      window.scrollTo({ top: s.getBoundingClientRect().top + scrollY - 64, behavior: "instant" });
    });
    await wait(300);
    await still();
  };
  /** Click an element where it is now — without scrolling it into view first. */
  const clickAt = async (sel) => {
    const b = await page.eval((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel);
    await page.mouse.click(b.x, b.y);
  };
  await toRiver();

  /** Everything that names the selected chapter, read at once. */
  const state = () =>
    page.eval(() => {
      const card = document.querySelector(".rv-card[data-active]");
      const radio = document.querySelector('.rv-tl-hit[aria-checked="true"]');
      const live = document.querySelector(".rv-stage .sr-only[aria-live]")?.textContent || "";
      const counter = document.querySelector(".rv-count .sr-only")?.textContent || document.querySelector(".rv-count")?.getAttribute("aria-label") || "";
      const readout = document.querySelector(".rv-tl-detail-top b")?.textContent || "";
      const k = [...document.querySelectorAll(".rv-card")].indexOf(card);
      return {
        id: card?.dataset.chapter,
        k,
        title: card?.querySelector(".rv-card-title")?.textContent,
        org: card?.querySelector(".rv-card-org")?.textContent,
        radio: radio?.getAttribute("aria-label") || "",
        live,
        counter,
        readout,
      };
    });
  const synced = async (label) => {
    const s = await state();
    const n = s.k + 1;
    const good = s.id && s.counter === `Chapter ${n} of ${CH}` && s.live.includes(`Chapter ${n} of ${CH}`) && s.radio.includes(s.title) && s.readout === s.org;
    ok(good, `${label}: in sync — ${s.org} · ${s.counter}${good ? "" : ` | radio="${s.radio.slice(0, 60)}" live="${s.live.slice(-24)}" readout="${s.readout}"`}`);
    return s;
  };
  /** The active card sits where the layout says (no half-settled positions). */
  const settled = () =>
    page.eval(() => {
      const st = document.querySelector(".rv-stage").getBoundingClientRect();
      const c = document.querySelector(".rv-card[data-active]").getBoundingClientRect();
      return { dx: Math.round(c.left + c.width / 2 - (st.left + st.width / 2)), w: Math.round(c.width) };
    });

  /* ---------------------------------------------------- A. first view */
  let s = await synced("first view");
  ok(s.id === "apple", `first view: newest chapter (Apple) in focus (${s.id})`);
  ok(/Contract role/.test((await page.text(".rv-card[data-active]")) || ""), "first view: Apple's engagement reads 'Contract role'");
  const AGENCY = new RegExp(Buffer.from("VEVLc3lzdGVtcw==", "base64").toString(), "i"); // never written out, anywhere
  ok(!AGENCY.test(await page.eval(() => document.body.innerText)), "content: the staffing agency is named nowhere on the page");
  const kinds = await page.eval(() => [...document.querySelectorAll(".rv-tl-kind")].map((e) => e.textContent).join(","));
  ok(kinds === "Industry,Research,Leadership,Education", `timeline: one lane group per kind (${kinds})`);
  ok((await page.count(".rv-tl-line")) === CH && (await page.count(".rv-tl-hit")) === CH, `timeline: all ${CH} chapters drawn, each with a keyboard stop`);

  /* ------------------------------------------------- B. keyboard */
  await page.focus(".rv-stage");
  await page.key("ArrowLeft");
  await wait(900);
  s = await synced("ArrowLeft");
  ok(s.id === "augmentus", `ArrowLeft travels back one chapter (${s.id})`);
  for (let i = 0; i < 5; i++) {
    await page.key("ArrowLeft");
    await wait(35);
  }
  await wait(1300);
  s = await synced("5 rapid ArrowLefts");
  ok(s.k === NEW - 6, `rapid presses accumulate — ${NEW} → ${NEW - 1} → ${NEW - 6}, no lost or queued steps (k=${s.k})`);
  const st1 = await settled();
  ok(Math.abs(st1.dx) <= 1, `after rapid input the card settles exactly in place (offset ${st1.dx}px)`);
  await page.key("Home");
  await wait(1400);
  s = await synced("Home");
  ok(s.id === "giis-kindergarten", `Home → the oldest chapter (${s.id})`);
  await page.key("End");
  await wait(1500);
  s = await synced("End");
  ok(s.id === "apple", `End → the newest chapter (${s.id})`);

  /* ------------------------------------------------- C. drag */
  const stage = await page.box(".rv-stage");
  const gap = await page.eval(() => {
    const cs = [...document.querySelectorAll(".rv-card")];
    const a = cs[cs.length - 1].getBoundingClientRect();
    const b = cs[cs.length - 2].getBoundingClientRect();
    return Math.round(a.left + a.width / 2 - (b.left + b.width / 2));
  });
  note(`card spacing on screen: ${gap}px`);
  const y = stage.y + stage.height * 0.8;
  await page.mouse.move(stage.x + stage.width * 0.3, y);
  await page.mouse.press();
  await page.mouse.move(stage.x + stage.width * 0.3 + gap * 1.1, y, { steps: 30 }); // slow, ~0.5 s
  await wait(120);
  await page.mouse.release();
  await wait(1100);
  s = await synced("slow drag");
  ok(s.id === "augmentus", `a slow drag of one card's width moves exactly one chapter (${s.id})`);
  // A quick flick: short distance, high speed — momentum carries it further.
  await page.mouse.move(stage.x + stage.width * 0.3, y);
  await page.mouse.press();
  await page.mouse.move(stage.x + stage.width * 0.3 + gap * 0.55, y, { steps: 3 });
  await page.mouse.release();
  await wait(1400);
  s = await synced("flick");
  ok(s.k <= NEW - 3, `a flick carries momentum past its own distance (${NEW - 1} → ${s.k})`);
  const fl = await settled();
  ok(Math.abs(fl.dx) <= 1, `after a flick the card still settles exactly (offset ${fl.dx}px)`);
  // Past the end: drag the newest further toward the future — it stretches, then returns.
  await page.focus(".rv-stage");
  await page.key("End");
  await wait(1500);
  const rest = await settled();
  await page.mouse.move(stage.x + stage.width * 0.7, y);
  await page.mouse.press();
  await page.mouse.move(stage.x + stage.width * 0.7 - gap * 1.5, y, { steps: 20 });
  const stretched = await settled();
  await page.mouse.release();
  await wait(1300);
  const back = await settled();
  s = await synced("drag past the end");
  const give = rest.dx - stretched.dx;
  ok(s.id === "apple" && give > 20 && give < gap * 0.6, `rubber band past the newest: a ${(gap * 1.5).toFixed(0)}px pull gives ${give}px, then springs back (${s.id})`);
  ok(Math.abs(back.dx - rest.dx) <= 1, `…and rests exactly where it was (Δ ${back.dx - rest.dx}px)`);
  // A drag that ends on the Inspect button must not open the chapter.
  const ib = await page.eval(() => { const r = document.querySelector(".rv-card[data-active] .rv-inspect").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.mouse.move(ib.x - 120, ib.y);
  await page.mouse.press();
  await page.mouse.move(ib.x, ib.y, { steps: 10 });
  await page.mouse.release();
  await wait(1200);
  ok(!(await page.count(".ch-root")), "a drag released over 'Inspect the chapter' does not open it");
  await page.focus(".rv-stage");
  await page.key("End");
  await wait(1200);

  /* ------------------------------------------------- D. wheel */
  const wheel = async (dx, dy, n = 1, x = stage.x + stage.width / 2, yy = stage.y + stage.height / 2) => {
    for (let i = 0; i < n; i++) {
      await page.send("Input.dispatchMouseEvent", { type: "mouseWheel", x, y: yy, deltaX: dx, deltaY: dy });
      await wait(16);
    }
  };
  await wheel(-38, 0, 14); // two-finger swipe toward the past
  await wait(900);
  s = await synced("horizontal wheel");
  ok(s.k < NEW && s.k >= NEW - 4, `a trackpad swipe travels through time (${NEW} → ${s.k})`);
  const ws = await settled();
  ok(Math.abs(ws.dx) <= 1, `…and settles on a chapter (offset ${ws.dx}px)`);
  const sy0 = await page.eval(() => scrollY);
  const k0 = s.k;
  await wheel(0, 120, 4);
  await wait(900);
  const sy1 = await page.eval(() => scrollY);
  s = await state();
  ok(sy1 > sy0 && s.k === k0, `a vertical wheel over the gallery scrolls the page (Δ${sy1 - sy0}px) and leaves the chapter alone`);
  // A wheel that ends exactly on a half pixel (9.5 px) must still settle — else the smooth-scroller eases for
  // seconds and puts back every native scroll meanwhile (keys, Tab, the scrollbar).
  await still();
  await page.eval(() => window.scrollTo({ top: Math.round(scrollY), behavior: "instant" }));
  await wait(500);
  await wheel(0, 5, 1); // arrives as 10 (the input layer doubles it): 9.5 px
  await wait(1800);
  const half = await page.eval(() => {
    const easing = document.documentElement.classList.contains("lenis-scrolling");
    const y = scrollY;
    window.scrollTo({ top: y + 300, behavior: "instant" });
    return { easing, y };
  });
  await wait(400);
  const kept = await page.eval(() => scrollY);
  ok(!half.easing && Math.abs(kept - (half.y + 300)) < 2, `a wheel ending on a half pixel settles, and a native scroll after it stays put (still easing: ${half.easing}; ${Math.round(half.y)} + 300 → ${Math.round(kept)})`);
  await toRiver();

  /* ------------------------------------------------- E. timeline */
  await page.focus(".rv-stage");
  await page.key("End");
  await wait(1400);
  const hit = (id) =>
    page.eval((id) => {
      const card = [...document.querySelectorAll(".rv-card")].findIndex((c) => c.dataset.chapter === id);
      const r = document.querySelectorAll(".rv-tl-hit")[card].getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width };
    }, id);
  let h = await hit("nps");
  await page.mouse.click(h.x, h.y);
  await wait(1600);
  s = await synced("click a line");
  ok(s.id === "nps", `clicking a line on the timeline selects its chapter (${s.id})`);
  // Hover read-out
  h = await hit("panasonic");
  await page.mouse.move(h.x, h.y);
  await wait(150);
  const hv = await page.text(".rv-tl-hover");
  ok(/Panasonic/.test(hv || ""), `hovering a line names it and its dates (“${hv}”)`);
  await page.shot("t1-hover");
  // Scrub: press on NTU's line, sweep to Apple's, release.
  const a1 = await hit("ntu");
  const a2 = await hit("apple");
  await page.mouse.move(a1.x - a1.w * 0.4, a1.y);
  await page.mouse.press();
  const seen = new Set();
  for (let i = 1; i <= 24; i++) {
    await page.mouse.move(a1.x - a1.w * 0.4 + ((a2.x - (a1.x - a1.w * 0.4)) * i) / 24, a1.y + ((a2.y - a1.y) * i) / 24);
    await wait(28);
    if (i % 4 === 0) seen.add((await state()).id);
  }
  await page.mouse.release();
  await wait(1500);
  s = await synced("scrub");
  ok(s.id === "apple", `scrubbing commits the chapter under the pointer on release (${s.id})`);
  ok(seen.size >= 2, `while scrubbing, the gallery follows chapter by chapter (${[...seen].join(" → ")})`);
  // Escape during a scrub puts everything back.
  const before = (await state()).id;
  const b1 = await hit("dxc");
  await page.mouse.move(a2.x, a2.y);
  await page.mouse.press();
  await page.mouse.move(b1.x, b1.y, { steps: 12 });
  await wait(300);
  await page.key("Escape");
  await page.mouse.release();
  await wait(1500);
  s = await synced("scrub + Escape");
  ok(s.id === before, `Escape mid-scrub returns to where it started (${before} → ${s.id})`);

  /* ------------------------------------------------- F. the time lens */
  await page.focus(".rv-stage");
  await page.key("ArrowLeft");
  await wait(1100); // Augmentus: the dense end of time
  const widths = () => page.eval(() => [...document.querySelectorAll(".rv-tl-hit")].map((b) => Math.round(b.getBoundingClientRect().width)));
  const w0 = await widths();
  await clickAt(".rv-tl-toggle");
  await wait(1300);
  const w1 = await widths();
  const lensOn = await page.eval(() => ({ op: +getComputedStyle(document.querySelector(".rv-tl-lens")).opacity, label: document.querySelector(".rv-tl-lens-label").textContent, scale: document.querySelector(".rv-tl-scale").textContent }));
  ok(w1[0] < w0[0] && w1[12] > w0[12], `the lens magnifies the selected chapter's time (Augmentus ${w0[12]} → ${w1[12]}px) and compresses the rest (school ${w0[0]} → ${w1[0]}px)`);
  ok(lensOn.op > 0.95 && /×\d/.test(lensOn.label) && /Magnified/.test(lensOn.scale), `…and says so: band ${lensOn.label}, “${lensOn.scale}”`);
  await page.shot("t2-lens");
  await page.focus('.rv-tl-hit[aria-checked="true"]');
  await page.key("l");
  await wait(1300);
  const w2 = await widths();
  const maxDiff = Math.max(...w2.map((w, i) => Math.abs(w - w0[i])));
  ok(maxDiff <= 1, `L on the timeline toggles the lens off; every line returns to scale (max Δ ${maxDiff}px)`);
  // Keyboard on the timeline moves the selection and the focus together.
  await page.key("ArrowLeft");
  await wait(1100);
  s = await synced("timeline ←");
  const focused = await page.eval(() => document.activeElement?.getAttribute("aria-checked"));
  ok(s.id === "panasonic" && focused === "true", `← on the timeline steps back and focus follows the selected line (${s.id})`);

  /* ------------------------------------------------- G. the chapter canvas */
  await page.shot("g0-before");
  const cardRect = await page.eval(() => { const r = document.querySelector(".rv-card[data-active]").getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; });
  const ins = await page.eval(() => { const r = document.querySelector(".rv-card[data-active] .rv-inspect").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  const hist0 = await page.eval(() => history.length);
  // Read the sheet's clip frame by frame in the page, from the click itself — a sleep plus a round trip
  // samples wherever the harness's latency lands, not the morph's start.
  await page.eval(() => {
    window.__clips = [];
    document.addEventListener(
      "click",
      () => {
        const t0 = performance.now();
        const frame = () => {
          const sheet = document.querySelector(".ch-sheet");
          if (sheet) window.__clips.push([performance.now() - t0, getComputedStyle(sheet).clipPath]);
          if (performance.now() - t0 < 400) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      },
      { capture: true, once: true },
    );
  });
  await page.mouse.click(ins.x, ins.y);
  await wait(40);
  await page.shot("g1-open-40ms");
  await wait(400);
  const [at, early] = (await page.eval(() => window.__clips.find(([t, c]) => t >= 30 && /inset/.test(c)))) || [NaN, ""];
  const nums = (early.match(/[\d.]+px/g) || []).slice(0, 4).map(parseFloat);
  ok(nums.length === 4 && Math.abs(nums[0] - cardRect.t) < 40 && Math.abs(nums[3] - cardRect.l) < 60, `the canvas grows out of the card's own rectangle (clip at ${Math.round(at)} ms: top ${nums[0]?.toFixed(0)} vs card ${cardRect.t.toFixed(0)}, left ${nums[3]?.toFixed(0)} vs ${cardRect.l.toFixed(0)})`);
  await wait(1300);
  await page.shot("g2-open");
  const cv = await page.eval(() => ({
    url: location.search,
    path: location.pathname,
    clip: getComputedStyle(document.querySelector(".ch-sheet")).clipPath,
    focus: document.activeElement?.id,
    title: document.querySelector("#ch-title")?.textContent,
    inert: document.querySelector("main")?.hasAttribute("inert"),
    list: document.querySelectorAll(".ch-list li").length,
    facts: [...document.querySelectorAll(".ch-facts dd")].map((d) => d.textContent),
    dialog: document.querySelector('[role="dialog"][aria-modal="true"]') !== null,
    hist: history.length,
  }));
  ok(cv.path === "/story" && cv.url === "?chapter=panasonic" && cv.dialog, `Inspect opens the chapter as a dialog with its own URL (${cv.path}${cv.url})`);
  ok(/inset\(0px/.test(cv.clip) || cv.clip === "none", `…full-screen once it lands (${cv.clip})`);
  ok(cv.focus === "ch-title" && /Generative AI Engineer Intern/.test(cv.title || ""), `focus moves to the chapter's title (${cv.focus}: ${cv.title})`);
  ok(cv.inert, "the page behind is inert while a chapter is open");
  ok(cv.list >= 3 && cv.facts.includes("35%"), `Panasonic's verified contributions (${cv.list}) and results (${cv.facts.join(", ")}) are shown`);
  ok(cv.hist === hist0 + 1, "opening a chapter adds one history entry");
  // Tab stays inside.
  let outside = 0;
  for (let i = 0; i < 28; i++) {
    await page.key("Tab");
    if (!(await page.eval(() => !!document.activeElement?.closest(".ch-root")))) outside++;
  }
  ok(outside === 0, `Tab never leaves the open chapter (${outside} escapes in 28 presses)`);
  // → moves to the next chapter inside the canvas, replacing (not adding) history.
  await page.focus("#ch-title");
  await page.key("ArrowRight");
  await wait(900);
  const nx = await page.eval(() => ({ url: location.search, title: document.querySelector("#ch-title")?.textContent, hist: history.length, behind: document.querySelector(".rv-card[data-active]")?.dataset.chapter }));
  ok(nx.url === "?chapter=augmentus" && /Software Developer/.test(nx.title || "") && nx.hist === cv.hist, `→ inside the canvas moves to the next chapter in place (${nx.url}, history unchanged)`);
  ok(nx.behind === "augmentus", `…and the gallery behind follows, so closing lands there (${nx.behind})`);
  await page.shot("g3-next");
  // Escape closes, back into the card it now belongs to.
  await page.key("Escape");
  await wait(120);
  await page.shot("g4-closing");
  await wait(1100);
  const cl = await page.eval(() => ({ url: location.search, open: !!document.querySelector(".ch-root"), inert: document.querySelector("main")?.hasAttribute("inert"), focus: document.activeElement?.className, card: document.activeElement?.closest(".rv-card")?.dataset.chapter }));
  ok(cl.url === "" && !cl.open && !cl.inert, `Escape closes it and clears the URL (${JSON.stringify({ url: cl.url, open: cl.open })})`);
  ok(/rv-inspect/.test(cl.focus || "") && cl.card === "augmentus", `focus returns to the chapter's own Inspect button (${cl.card})`);
  s = await synced("after closing");
  // Back and Forward.
  const ins2 = await page.eval(() => { const r = document.querySelector(".rv-card[data-active] .rv-inspect").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.mouse.click(ins2.x, ins2.y);
  await wait(1200);
  await page.eval(() => history.back());
  await wait(1300);
  ok(!(await page.count(".ch-root")) && (await page.eval(() => location.search)) === "", "the browser's Back closes an open chapter");
  await page.eval(() => history.forward());
  await wait(1300);
  ok((await page.count(".ch-root")) === 1 && (await page.eval(() => location.search)) === "?chapter=augmentus", "…and Forward reopens it");
  await clickAt(".ch-back");
  await wait(1300);
  ok(!(await page.count(".ch-root")), "‘Back to the river’ closes it");

  /* ------------------------------------------------- H. deep link */
  await page.goto("/story?chapter=wkw", { idle: 300 });
  await wait(1600);
  const dl = await page.eval(() => ({ open: !!document.querySelector(".ch-root"), title: document.querySelector("#ch-title")?.textContent, veil: document.documentElement.hasAttribute("data-deeplink"), behind: document.querySelector(".rv-card[data-active]")?.dataset.chapter }));
  ok(dl.open && /Quantitative & Human-Centred Research/.test(dl.title || "") && !dl.veil, `a chapter URL opens straight into that chapter (${dl.title})`);
  ok(dl.behind === "wkw", `…with the river waiting behind it at the same chapter (${dl.behind})`);
  await page.shot("h1-deeplink");
  await page.key("Escape");
  await wait(1200);
  const dl2 = await page.eval(() => ({ url: location.search, top: Math.round(document.querySelector(".rv-stage").getBoundingClientRect().top) }));
  s = await synced("closing a deep link");
  ok(dl2.url === "" && s.id === "wkw" && dl2.top > -200 && dl2.top < 500, `closing a deep-linked chapter shows the river right there (stage top ${dl2.top}px)`);
  // Refresh keeps the place.
  await page.goto("/story", { idle: 300 });
  await wait(1200);
  s = await state();
  ok(s.id === "wkw", `refreshing returns the river to the chapter you were on (${s.id})`);

  /* ------------------------------------------------- I. resize */
  await toRiver();
  const geo = () => page.eval(() => {
    const st = document.querySelector(".rv-stage").getBoundingClientRect();
    const a = document.querySelector(".rv-card[data-active]");
    const c = a.getBoundingClientRect();
    return { id: a.dataset.chapter, vw: innerWidth, stage: [Math.round(st.left), Math.round(st.width)], card: [Math.round(c.left), Math.round(c.width)], tr: a.style.transform, n: document.querySelectorAll(".rv-stage").length };
  });
  note("before resize: " + JSON.stringify(await geo()));
  await page.setViewport({ width: 1100, height: 860, dsf: 1 });
  await wait(900);
  note("after resize: " + JSON.stringify(await geo()));
  const frames = () => page.eval(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 500) requestAnimationFrame(f); else res({ n, vis: document.visibilityState, focus: document.hasFocus() }); }; requestAnimationFrame(f); }));
  note("rAF in 500 ms after resize: " + JSON.stringify(await frames()));
  note("after resize + 500 ms: " + JSON.stringify(await geo()));
  await page.shot("i1-resized");
  const rz = await settled();
  ok(Math.abs(rz.dx) <= 1, `after a resize the chapter in focus stays centred (offset ${rz.dx}px, card ${rz.w}px)`);
  await page.setViewport(desktop);
  await wait(600);

  /* ------------------------------------------------- J. explore the journey */
  await toRiver();
  const sy2 = await page.eval(() => scrollY);
  await clickAt(".rv-nav-explore");
  await wait(900);
  const im = await page.eval(() => {
    const w = document.querySelector(".rv-world");
    const r = w.getBoundingClientRect();
    return { on: w.hasAttribute("data-immersive"), full: Math.round(r.width) === innerWidth && Math.round(r.height) === innerHeight, lens: document.querySelector(".rv-tl-toggle")?.getAttribute("aria-pressed") };
  });
  ok(im.on && im.full && im.lens === "true", `“Explore the journey” fills the screen with the same river, lens on (${JSON.stringify(im)})`);
  const k1 = (await state()).k;
  await page.key("ArrowLeft");
  await wait(1000);
  ok((await state()).k === k1 - 1, "arrow keys travel in the immersive view");
  await page.shot("j1-immersive");
  await page.key("Escape");
  await wait(700);
  const im2 = await page.eval(() => ({ on: document.querySelector(".rv-world").hasAttribute("data-immersive"), y: scrollY, lens: document.querySelector(".rv-tl-toggle")?.getAttribute("aria-pressed") }));
  ok(!im2.on && Math.abs(im2.y - sy2) < 4 && im2.lens === "false", `Escape leaves it instantly, at the same scroll position, lens as it was (Δy ${im2.y - sy2})`);

  /* ------------------------------------------------- K. frame timing */
  await toRiver();
  await page.focus(".rv-stage");
  const f1 = await page.fps(2200, async () => {
    for (let i = 0; i < 6; i++) {
      await page.key("ArrowLeft");
      await wait(300);
    }
  });
  note(`frames while travelling (6 chapters in 1.8 s): ${f1.fps} fps, p95 ${f1.p95} ms, max ${f1.max} ms, ${f1.long} long frames`);
  ok(f1.p95 <= 20, `travel stays smooth (p95 frame ${f1.p95} ms)`);
  const ins3 = await page.eval(() => { const r = document.querySelector(".rv-card[data-active] .rv-inspect").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  const f2 = await page.fps(1200, async () => {
    await page.mouse.click(ins3.x, ins3.y);
  });
  note(`frames while a chapter opens: ${f2.fps} fps, p95 ${f2.p95} ms, max ${f2.max} ms, ${f2.long} long frames`);
  ok(f2.p95 <= 24, `the card-to-chapter transition stays smooth (p95 frame ${f2.p95} ms)`);
  await page.key("Escape");
  await wait(1200);

  /* ------------------------------------------------- L. reduced motion */
  await page.media({ scheme: "dark", reduced: true });
  await page.goto("/story", { idle: 300 });
  await wait(1000);
  const rm = await page.eval(() => ({ calm: document.querySelectorAll(".rv-calm li").length, stage: !!document.querySelector(".rv-stage") }));
  ok(rm.calm === CH && !rm.stage, `reduced motion: a calm index of all ${CH} chapters, no moving gallery (${JSON.stringify(rm)})`);
  await page.click(".rv-calm-row", { wait: 250 });
  const rmo = await page.eval(() => ({ open: !!document.querySelector(".ch-root"), op: getComputedStyle(document.querySelector(".ch-root")).opacity, title: document.querySelector("#ch-title")?.textContent }));
  ok(rmo.open && rmo.op === "1", `…every chapter still opens, at once (${rmo.title})`);
  await page.shot("l1-calm-open");
  await page.key("Escape");
  await wait(400);
  ok(!(await page.count(".ch-root")), "…and closes with Escape");
  await page.media({ scheme: "dark", reduced: false });

  /* ------------------------------------------------- M. phone */
  await page.setViewport({ width: 390, height: 844, mobile: true, dsf: 2 });
  await page.goto("/story", { idle: 300 });
  await wait(1400);
  await page.eval(() => document.querySelector(".rv-stage").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(900);
  ok((await page.eval(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "phone: no horizontal overflow");
  const ph = await page.box(".rv-stage");
  const before2 = (await state()).k;
  await page.eval(() => {
    window.__log = [];
    const st = document.querySelector(".rv-stage");
    ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((t) => st.addEventListener(t, (e) => window.__log.push(t[7] + (e.pointerType || "?")[0] + Math.round(e.clientX)), { passive: true }));
  });
  note("phone stage: " + JSON.stringify(ph) + " vw=" + (await page.eval(() => innerWidth)));
  const swipe = async (x0, x1, yy) => {
    await page.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y: yy }] });
    for (let i = 1; i <= 10; i++) {
      await page.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 + ((x1 - x0) * i) / 10, y: yy }] });
      await wait(16);
    }
    await page.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  await swipe(ph.x + 60, ph.x + ph.width - 40, ph.y + ph.height * 0.55);
  await wait(1200);
  note("phone events: " + (await page.eval(() => window.__log.join(" "))));
  s = await synced("phone swipe");
  ok(s.k === before2 - 1, `phone: a swipe moves one chapter (${before2} → ${s.k})`);
  const link = await page.eval(() => { const r = document.querySelector(".rv-card[data-active] .rv-inspect").getBoundingClientRect(); return { x: r.x + 20, y: r.y + r.height / 2 }; });
  await swipe(link.x, link.x + 240, link.y);
  await wait(1200);
  const s2 = await state();
  ok(s2.k === s.k - 1 && !(await page.count(".ch-root")), `phone: a swipe that starts on a button still moves the gallery, and doesn't press it (${s.k} → ${s2.k})`);
  await page.shot("m1-phone");
  const pi = await page.eval(() => { const r = document.querySelector(".rv-card[data-active] .rv-inspect").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.tap(pi.x, pi.y);
  await wait(1300);
  ok((await page.count(".ch-root")) === 1, "phone: tapping Inspect opens the chapter");
  ok((await page.eval(() => document.querySelector(".ch-scroll").scrollWidth - innerWidth)) <= 0, "phone: the chapter has no horizontal overflow");
  await page.shot("m2-phone-chapter");
  await page.key("Escape");
  await wait(900);

  allErrors.push(...page.errors);
  if (allErrors.length) note("console: " + allErrors.join(" | ").slice(0, 1500));
  ok(allErrors.length === 0, `no console errors across every page load (${allErrors.length})`);
  note(`suite took ${((Date.now() - T0) / 1000).toFixed(0)} s`);
};
