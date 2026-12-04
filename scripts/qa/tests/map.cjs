// The intelligence map (on /lab/instruments since 19 Nov) — real-browser checks on the production build (1440×900 unless noted).
module.exports = async (page, { ok, note, wait }) => {
  const allErrors = [];
  const goto0 = page.goto;
  page.goto = async (...a) => {
    allErrors.push(...page.errors);
    return goto0(...a);
  };
  const pt = (id) =>
    page.eval((id) => {
      const c = document.querySelector(".uni-canvas");
      const p = c && c.uniPoint && c.uniPoint(id);
      if (!p) return null;
      const r = c.getBoundingClientRect();
      return { x: r.left + p.x, y: r.top + p.y };
    }, id);
  const dist = async (a, b) => {
    const p = await pt(a);
    const q = await pt(b);
    return Math.hypot(p.x - q.x, p.y - q.y);
  };
  const panel = () => page.eval(() => ({ title: document.querySelector(".uni-panel .uni-title")?.textContent ?? "", eyebrow: document.querySelector(".uni-panel .uni-eyebrow")?.textContent ?? "", trail: [...document.querySelectorAll(".uni-trail button:not(.uni-trail-x)")].map((b) => b.textContent) }));
  const until = async (fn, ms = 3000, step = 80) => {
    const t0 = Date.now();
    let v = await fn();
    while (!v && Date.now() - t0 < ms) {
      await wait(step);
      v = await fn();
    }
    return v;
  };
  // Sections above settle after load (the river, the lab): measure, scroll, then correct once more.
  const toStage = async (top = 160) => {
    for (let k = 0; k < 2; k++) {
      await wait(k ? 350 : 500);
      const y = await page.eval(() => Math.round(document.querySelector(".uni-stage").getBoundingClientRect().top + scrollY));
      await page.scrollTo(Math.max(0, y - top));
    }
    await wait(400);
  };
  const eng = () => page.eval(() => document.querySelector(".uni-canvas").uniState());
  const ink = async (r) => (await page.pixels(r)).ink((l) => l > 0.35);

  await page.setViewport({ width: 1440, height: 900, dsf: 1 });
  await page.media({ scheme: "dark" });
  await page.goto("/lab/instruments", { clear: true, idle: 200 });
  await toStage();
  await wait(1800);

  /* ------------------------------------------------------------- the stage */
  const base = await page.eval(() => {
    const c = document.querySelector(".uni-canvas");
    return { canvas: !!c, cursor: c?.getAttribute("data-cursor"), filters: [...document.querySelectorAll(".uni-filter")].map((b) => b.textContent.trim()), stats: [...document.querySelectorAll(".uni-panel .uni-stats dd")].map((d) => d.textContent.trim()) };
  });
  ok(base.canvas && base.cursor === null, `the map renders, with no "Drag" bubble on it (data-cursor: ${base.cursor})`);
  ok(base.filters.length === 8 && base.filters[0] === "All domains", `all seven domains as filters, plus All (${base.filters.length})`);
  ok(JSON.stringify(base.stats) === JSON.stringify(["49", "7", "7"]), `the console counts the real data: 49 skills, 7 domains, 7 case studies (${base.stats.join(" · ")})`);
  const stage = await page.box(".uni-stage");
  const lit = await ink({ x: stage.x + 40, y: stage.y + 40, width: stage.width - 80, height: stage.height - 120 });
  ok(lit > 0.002, `the constellation glows (${(lit * 100).toFixed(2)}% of the stage is light)`);
  const hint0 = await page.count(".uni-hint");
  ok(hint0 === 1, "first visit: a small hint says how to begin");
  await page.shot("s1-rest");

  /* ----------------------------------------------------------- hover, select */
  const p1 = await pt("s:llm-eval");
  await page.mouse.move(p1.x, p1.y, { steps: 6 });
  const p1b = await pt("s:llm-eval");
  await page.mouse.move(p1b.x, p1b.y);
  const tip = await until(() => page.eval(() => { const t = document.querySelector(".uni-tip"); return t && t.hasAttribute("data-show") ? t.innerText.replace(/\s+/g, " ") : null; }), 1500);
  ok(!!tip && /LLM evaluation/.test(tip) && /AI evaluation/i.test(tip) && /Used in 1 case study/.test(tip), `hovering a skill shows its glass card: name, domain, where it was used (“${tip}”)`);
  const tipBox = await page.box(".uni-tip");
  ok(tipBox && tipBox.x >= stage.x && tipBox.x + tipBox.width <= stage.x + stage.width + 1, "…kept inside the stage");
  await page.shot("s2-hover");
  const p1c = await pt("s:llm-eval");
  await page.mouse.click(p1c.x, p1c.y);
  await wait(500);
  const s1 = await panel();
  ok(s1.title === "LLM evaluation" && /AI evaluation/.test(s1.eyebrow) && s1.trail.length === 1, `selecting it: the console turns to it, the path begins (${JSON.stringify(s1)})`);
  const where = await page.eval(() => [...document.querySelectorAll(".uni-panel .uni-row-t")].map((n) => n.textContent));
  ok(where.includes("LLM Evaluation") && where.includes("Panasonic R&D Center Singapore"), `…where it was actually used: the case study and the role (${where.join(", ")})`);
  ok((await page.count(".uni-hint")) === 0, "the hint leaves at the first real interaction");
  await wait(900);
  const centred = await pt("s:llm-eval");
  ok(Math.abs(centred.x - (stage.x + stage.width / 2)) < 90 && Math.abs(centred.y - (stage.y + stage.height / 2)) < 90, `…and the camera eases it to the centre (${Math.round(centred.x - stage.x)}, ${Math.round(centred.y - stage.y)} in a ${Math.round(stage.width)}×${Math.round(stage.height)} stage)`);
  await page.mouse.move(stage.x + 30, stage.y + stage.height - 30);
  await wait(400);
  ok((await panel()).title === "LLM evaluation", "the selection stays when the pointer leaves");
  await page.shot("s3-selected");

  /* -------------------------------------------------------- trace + trail */
  await page.click({ role: "button", name: "Trace connections" }, { wait: 0 });
  await toStage();
  const traceFps = await page.fps(900);
  note(`frames during a trace: ${traceFps.fps} fps, p95 ${traceFps.p95} ms`);
  await page.shot("s4-trace");
  await page.click(".uni-panel .uni-row button", { wait: 600 });
  const s2 = await panel();
  ok(s2.title === "LLM Evaluation" && s2.trail.length === 2, `a case study from the console: the map and the path follow (${JSON.stringify(s2)})`);
  const skillsOfCase = await page.eval(() => [...document.querySelectorAll(".uni-panel .uni-chips")][1]?.querySelectorAll(".uni-chip").length ?? 0);
  ok(skillsOfCase >= 10, `…with every skill it drew on (${skillsOfCase})`);
  await page.click(".uni-trail button", { wait: 600 });
  const s3 = await panel();
  ok(s3.title === "LLM evaluation" && s3.trail.length === 1, `the path takes you back (${JSON.stringify(s3.trail)})`);
  await page.click({ role: "button", name: "Clear the selection and the path" }, { wait: 700 });
  const s4 = await panel();
  ok(s4.eyebrow === "How to read it" && s4.trail.length === 0, "clear: back to the overview and the guide");

  /* ---------------------------------------------------------------- filters */
  await toStage();
  await page.click({ role: "button", name: "Computer vision", exact: true }, { wait: 900 });
  const f1 = await page.eval(() => ({ pressed: document.querySelector('.uni-filter[aria-pressed="true"]')?.textContent.trim() }));
  const s5 = await panel();
  ok(f1.pressed === "Computer vision" && s5.title === "Computer vision", `a domain filter turns the map and the console to it (${f1.pressed} · ${s5.title})`);
  await page.shot("s5-filter");
  await page.click({ role: "button", name: "All domains", exact: true }, { wait: 800 });
  ok((await page.eval(() => document.querySelector('.uni-filter[aria-pressed="true"]')?.textContent.trim())) === "All domains" && (await panel()).eyebrow === "How to read it", "All domains restores everything");

  /* ------------------------------------------------------------------ zoom */
  await toStage();
  await wait(1200);
  const d0 = await dist("d:eval", "d:eng");
  await page.click({ role: "button", name: "Zoom in" }, { wait: 0 });
  await page.click({ role: "button", name: "Zoom in" }, { wait: 900 });
  const d1 = await dist("d:eval", "d:eng");
  ok(d1 > d0 * 1.35, `zoom in: the constellation grows smoothly (${Math.round(d0)} → ${Math.round(d1)} px between two hubs)`);
  await page.click({ role: "button", name: "Reset to the overview" }, { wait: 1200 });
  const d2 = await dist("d:eval", "d:eng");
  ok(Math.abs(d2 - d0) / d0 < 0.25, `reset: back to the composed overview (${Math.round(d2)} px)`);
  const wheel = (ctrl) =>
    page.eval((ctrl) => {
      const c = document.querySelector(".uni-canvas");
      const r = c.getBoundingClientRect();
      c.dispatchEvent(new WheelEvent("wheel", { deltaY: -30, ctrlKey: ctrl, clientX: r.left + r.width * 0.3, clientY: r.top + r.height * 0.4, bubbles: true, cancelable: true }));
    }, ctrl);
  const zA = (await eng()).zoom;
  await wheel(false);
  await wait(200);
  const zB = (await eng()).zoom;
  for (let i = 0; i < 4; i++) await wheel(true);
  await wait(900);
  const zC = (await eng()).zoom;
  ok(zB === zA && zC > zA * 1.4 && zC < 3.3, `a plain wheel leaves the map alone (the page scrolls); a pinch or ⌘/Ctrl-wheel zooms it, in measured steps (${zA} → ${zB} → ${zC.toFixed(2)})`);
  await page.click({ role: "button", name: "Reset to the overview" }, { wait: 1200 });

  /* ------------------------------------------------------------------ drag */
  const a0 = await pt("d:lead");
  const from = { x: stage.x + 60, y: stage.y + 70 };
  const fpsDrag = await page.fps(1200, async () => {
    await page.mouse.move(from.x, from.y);
    await page.mouse.press();
    for (let i = 1; i <= 16; i++) {
      await page.mouse.move(from.x + i * 22, from.y + Math.sin(i / 3) * 18);
      await wait(30);
    }
    await page.mouse.release();
  });
  note(`frames while dragging the constellation: ${fpsDrag.fps} fps, p95 ${fpsDrag.p95} ms, max ${fpsDrag.max} ms`);
  const a1 = await pt("d:lead");
  ok(Math.hypot(a1.x - a0.x, a1.y - a0.y) > 30, `a drag turns the whole constellation (a hub moved ${Math.round(Math.hypot(a1.x - a0.x, a1.y - a0.y))} px)`);
  ok((await panel()).eyebrow === "How to read it", "…and a drag is never a selection");
  ok(fpsDrag.p95 <= 22, `dragging stays smooth (p95 ${fpsDrag.p95} ms)`);
  await wait(1200);

  /* --------------------------------------------------------- double-click */
  await page.click({ role: "button", name: "Reset to the overview" }, { wait: 1200 });
  const hub = await pt("d:ml");
  await page.eval(
    (x, y) => {
      const c = document.querySelector(".uni-canvas");
      for (const t of ["pointerdown", "pointerup"]) c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerType: "mouse", pointerId: 1, isPrimary: true }));
      c.dispatchEvent(new MouseEvent("dblclick", { clientX: x, clientY: y, bubbles: true }));
    },
    hub.x,
    hub.y,
  );
  await wait(1300);
  const dv = await eng();
  ok((await panel()).title === "Machine learning" && dv.sel === "d:ml" && dv.zoom > 1.3 * 1.2, `double-click flies into a neighbourhood: selected, and closer than a click (zoom ${dv.zoom.toFixed(2)})`);

  /* -------------------------------------------------------------- keyboard */
  await page.eval(() => document.querySelector(".uni-canvas").focus());
  await page.key("Escape");
  await wait(800);
  ok((await panel()).eyebrow === "How to read it" && (await eng()).sel === null, "Escape on the map clears the selection");
  await page.key("0");
  await wait(1200);
  const k0 = await dist("d:eval", "d:eng");
  await page.key("=");
  await wait(900);
  const k1 = await dist("d:eval", "d:eng");
  ok(k1 > k0 * 1.1, `keyboard: + zooms (${Math.round(k0)} → ${Math.round(k1)} px), 0 returns to the overview`);
  await page.key("0");
  await wait(1000);

  /* ------------------------------------------------------------- expanded */
  await page.click({ role: "button", name: "Expand the map" }, { wait: 900 });
  const ex = await page.eval(() => {
    const s = document.querySelector(".uni-stage").getBoundingClientRect();
    const p = document.querySelector(".uni-side").getBoundingClientRect();
    const f = document.querySelector(".uni-filters").getBoundingClientRect();
    return { stage: [Math.round(s.left), Math.round(s.top), Math.round(s.width), Math.round(s.height)], panelRight: Math.round(p.right), panelTop: Math.round(p.top), filtersTop: Math.round(f.top), lock: document.documentElement.style.overflow, vw: innerWidth, vh: innerHeight };
  });
  ok(ex.stage[0] <= 14 && ex.stage[1] <= 14 && ex.stage[2] >= ex.vw - 30 && ex.stage[3] >= ex.vh - 30 && ex.lock === "hidden", `expand: the same map fills the screen, the page is still (${ex.stage.join("×")})`);
  ok(ex.panelRight <= ex.vw - 20 && ex.filtersTop < 60, `…the console floats over it and the filters stay to hand (panel right ${ex.panelRight}, filters at ${ex.filtersTop}px)`);
  await page.shot("s6-expanded");
  await page.key("Escape");
  await wait(700);
  const back = await page.eval(() => ({ fixed: getComputedStyle(document.querySelector(".uni-stage")).position, focus: document.activeElement?.getAttribute("aria-label"), lock: document.documentElement.style.overflow }));
  ok(back.fixed !== "fixed" && back.focus === "Expand the map" && back.lock === "", `Escape brings it back, focus to the button (${JSON.stringify(back)})`);

  /* ------------------------------------------------------------ list view */
  await page.click({ role: "button", name: "List view" }, { wait: 600 });
  const list = await page.eval(() => ({ sections: document.querySelectorAll(".uni-list section").length, rows: document.querySelectorAll(".uni-list-row").length }));
  ok(list.sections === 7 && list.rows === 49, `list view: every domain and every skill (${list.sections} · ${list.rows})`);
  await page.click({ role: "button", name: "PyTorch", exact: true }, { wait: 500 });
  ok((await panel()).title === "PyTorch", "…and choosing from it drives the same console");
  await page.click({ role: "button", name: "Map view" }, { wait: 900 });

  /* ----------------------------------------------------------------- ⌘K */
  await page.click({ role: "button", name: "Search the site" }, { wait: 500 });
  await page.type("graph neural");
  await wait(300);
  const hit = await page.eval(() => [...document.querySelectorAll(".palette-item")].map((n) => n.textContent)[0]);
  await page.key("Enter");
  await wait(1600);
  ok(/Graph neural networks/.test(hit || "") && (await panel()).title === "Graph neural networks", `⌘K finds a skill and opens it on the map (“${hit}”)`);
  // From any other page, ⌘K hands the skill on to the map — on /lab/instruments since 19 Nov (it was the homepage's).
  await page.goto("/", { idle: 200 });
  await page.click({ role: "button", name: "Search the site" }, { wait: 500 });
  await page.type("PyTorch");
  await wait(300);
  await page.key("Enter");
  const handed = await until(async () => {
    const v = await page.eval(() => ({ path: location.pathname, hash: location.hash, title: document.querySelector(".uni-panel .uni-title")?.textContent ?? "" }));
    return v.path === "/lab/instruments" && v.title === "PyTorch" ? v : null;
  }, 6000, 150);
  ok(!!handed, `⌘K from the homepage opens the skill on the map, on /lab/instruments (${JSON.stringify(handed || (await page.eval(() => location.pathname + location.hash)))})`);

  /* ------------------------------------------------------- sticky filters */
  await toStage(70);
  await wait(400);
  const sticky = await page.eval(() => {
    const f = document.querySelector(".uni-filters");
    const fr = f.getBoundingClientRect();
    const st = document.querySelector(".uni-stage").getBoundingClientRect();
    const t = document.querySelector(".uni-panel .uni-title").getBoundingClientRect();
    const at = document.elementFromPoint(t.left + 10, t.top + t.height / 2);
    return { stuck: f.hasAttribute("data-stuck"), top: Math.round(fr.top), withinStage: fr.right <= st.right + 1, panelClear: !!at && !!at.closest(".uni-panel") };
  });
  ok(sticky.stuck && sticky.top < 90 && sticky.withinStage && sticky.panelClear, `scrolled to the map, the filters float under the navigation — over the map's column only (${JSON.stringify(sticky)})`);
  await page.shot("s7-sticky");

  /* -------------------------------------------------------- hint memory */
  await page.goto("/lab/instruments", { idle: 200 });
  await toStage();
  await wait(700);
  ok((await page.count(".uni-hint")) === 0, "the hint doesn't come back once you've used the map");

  /* ----------------------------------------------------------------- phone */
  await page.setViewport({ width: 390, height: 844, mobile: true, dsf: 2 });
  await page.goto("/lab/instruments", { idle: 200 });
  await toStage(120);
  await wait(1500);
  const node = await pt("p:aapred");
  await page.tap(node.x, node.y);
  await wait(600);
  const ph = await page.eval(() => ({ card: document.querySelector(".uni-inspect .uni-inspect-t")?.textContent, over: document.documentElement.scrollWidth - innerWidth }));
  ok(ph.card === "AAPred" && ph.over <= 0, `phone: a tap selects; a card on the map says what (“${ph.card}”), no overflow (${ph.over})`);
  await page.shot("s8-phone");
  await page.click({ role: "button", name: "Details" }, { wait: 900 });
  const inView = await page.eval(() => { const r = document.querySelector(".uni-panel").getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > 0; });
  ok(inView && (await panel()).title === "AAPred", "…Details brings the console into view");

  /* ------------------------------------------------------------------ calm */
  await page.setViewport({ width: 1440, height: 900, dsf: 1 });
  await page.media({ scheme: "dark", reduced: true });
  await page.goto("/lab/instruments", { idle: 200 });
  const rm = await page.eval(() => ({ canvas: !!document.querySelector(".uni-canvas"), rows: document.querySelectorAll(".uni-list-row").length }));
  ok(!rm.canvas && rm.rows === 49, `reduced motion: the list, complete, no animated map (${JSON.stringify(rm)})`);
  await page.media({ scheme: "dark", reduced: false });

  allErrors.push(...page.errors);
  if (allErrors.length) note("console: " + allErrors.join(" | ").slice(0, 1200));
  ok(allErrors.length === 0, `no console errors (${allErrors.length})`);
};
