// The work + In numbers on /story (the homepage's until 19 Nov) — the live covers and the drawn figures, on the production build.
module.exports = async (page, { ok, note, wait }) => {
  const allErrors = [];
  const goto0 = page.goto;
  page.goto = async (...a) => {
    allErrors.push(...page.errors);
    return goto0(...a);
  };
  const still = async () => {
    for (let i = 0; i < 40; i++) {
      const [y1, easing] = await page.eval(() => [scrollY, document.documentElement.classList.contains("lenis-scrolling")]);
      await wait(80);
      const y2 = await page.eval(() => scrollY);
      if (Math.abs(y2 - y1) < 0.5 && !easing) return;
    }
  };
  const toGrid = async () => {
    await page.eval(() => {
      const g = document.querySelector(".num-grid");
      window.scrollTo({ top: g.getBoundingClientRect().top + scrollY - 120, behavior: "instant" });
    });
    await still();
  };
  await page.setViewport({ width: 1440, height: 900, dsf: 1 });
  await page.media({ scheme: "dark" });
  await page.goto("/story", { clear: true, idle: 300 });
  await wait(1200);

  /* ---------------------------------------------------------------- In numbers: the figures, drawn */
  const cards = () =>
    page.eval(() =>
      [...document.querySelectorAll(".num-card")].map((a) => {
        const v = a.querySelector(".num-viz");
        return {
          href: a.getAttribute("href"),
          value: a.querySelector(".metric-value")?.textContent,
          kind: v?.dataset.kind,
          state: v ? ["still", "wait", "play", "live"].filter((s) => v.hasAttribute(`data-${s}`)).join("+") : "",
          kin: a.hasAttribute("data-kin"),
          dim: a.hasAttribute("data-dim"),
        };
      }),
    );
  let cs = await cards();
  const expect = {
    "35%": ["reduce", "/work/llm-evaluation-panasonic"],
    "99.8%": ["misreads", "/work/production-ocr"],
    "60%": ["reduce", "/work/dxc-qa-automation"],
    "32K–128K": ["range", "/work/llm-evaluation-panasonic"],
    "577": ["folds", "/work/aapred"],
    "50%": ["reduce", "/work/production-ocr"],
    "30%": ["tickets", "/work/dxc-qa-automation"],
    "N = 3,148": ["people", "/work/human-centred-food-research"],
  };
  const mapped = cs.every((c) => expect[c.value] && expect[c.value][0] === c.kind && expect[c.value][1] === c.href);
  ok(cs.length === 8 && mapped, `in numbers: 8 figures, each drawn its own way and opening the project it came from (${cs.map((c) => `${c.value}→${c.kind}`).join(", ")})`);
  ok(cs.every((c) => c.state === "wait"), `…waiting until they're seen (${[...new Set(cs.map((c) => c.state))].join(", ")})`);
  await toGrid();
  await wait(2600);
  cs = await cards();
  ok(cs.every((c) => /play/.test(c.state)), `…and played in once on screen (${[...new Set(cs.map((c) => c.state))].join(", ")})`);

  // The pictures are the numbers: bar lengths, dot counts, the one misread, the span.
  const truth = await page.eval(() => {
    const byValue = (v) => [...document.querySelectorAll(".num-card")].find((a) => a.querySelector(".metric-value")?.textContent === v);
    const share = (v) => {
      const c = byValue(v);
      const bar = c.querySelector(".v-bar-1").getBoundingClientRect().width;
      const row = c.querySelector(".v-bar-0").getBoundingClientRect().width;
      return Math.round((bar / row) * 1000) / 1000;
    };
    const range = byValue("32K–128K").querySelector(".v-range").getBoundingClientRect();
    const span = byValue("32K–128K").querySelector(".v-span").getBoundingClientRect();
    return {
      gpu: share("35%"),
      qa: share("60%"),
      insp: share("50%"),
      cells: byValue("99.8%").querySelectorAll(".v-cell").length,
      miss: byValue("99.8%").querySelectorAll(".v-miss").length,
      folds: byValue("577").querySelectorAll(".v-fold").length,
      complexes: byValue("577").querySelectorAll(".v-fold circle").length,
      tickets: byValue("30%").querySelectorAll(".v-ticket").length,
      gone: byValue("30%").querySelectorAll(".v-ticket[data-gone]").length,
      dots: byValue("N = 3,148").querySelectorAll(".v-dot").length,
      spanFrom: Math.round(((span.left - range.left) / range.width) * 100),
      spanTo: Math.round(((span.right - range.left) / range.width) * 100),
    };
  });
  ok(Math.abs(truth.gpu - 0.65) < 0.02 && Math.abs(truth.qa - 0.4) < 0.02 && Math.abs(truth.insp - 0.5) < 0.02, `…each cut drawn to its size: after = ${truth.gpu} (35% less), ${truth.qa} (60% less), ${truth.insp} (50% less) of before`);
  ok(truth.cells === 499 && truth.miss === 1, `…99.8%: 500 characters, one misread (${truth.cells} + ${truth.miss})`);
  ok(truth.folds === 10 && truth.complexes === 577, `…577 complexes in 10 folds (${truth.complexes} in ${truth.folds})`);
  ok(truth.tickets === 10 && truth.gone === 3, `…30% fewer tickets: 3 of 10 gone (${truth.gone}/${truth.tickets})`);
  ok(truth.dots === 315, `…N = 3,148 at ten a dot: ${truth.dots} dots`);
  ok(truth.spanFrom === 25 && truth.spanTo === 100, `…32K–128K on a 0–128K axis: from ${truth.spanFrom}% to ${truth.spanTo}%`);
  const g = await page.eval(() => {
    const r = [...document.querySelectorAll(".num-card")][1].querySelector(".num-viz").getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  });
  await page.frames();
  await page.shot("n1-played");
  // Drawn, in its project's colour (the saved frame shows it; a pixel read this far down the page has proved
  // unreliable in this harness, so the check is on what the browser paints from: computed style).
  const drawn = await page.eval(() => {
    const card = [...document.querySelectorAll(".num-card")][1];
    const want = getComputedStyle(card).getPropertyValue("--c").trim();
    const probe = document.createElement("span");
    probe.style.color = want;
    document.body.append(probe);
    const rgb = getComputedStyle(probe).color;
    probe.remove();
    const cells = [...card.querySelectorAll(".v-cell")];
    return { all: cells.length, full: cells.filter((c) => +getComputedStyle(c).opacity > 0.75 && getComputedStyle(c).fill === rgb).length };
  });
  ok(drawn.full === drawn.all && drawn.all === 499, `…drawn: every character in the project's colour at full strength once read (${drawn.full}/${drawn.all})`);
  ok(
    await page.eval(() => [...document.querySelectorAll(".num-card .metric-value")].every((v) => v.getBoundingClientRect().height < parseFloat(getComputedStyle(v).fontSize) * 1.4)),
    "…every value on one line (32K–128K included)",
  );

  // Pointing at a figure lights every figure from the same project, and the rest recede.
  const c0 = await page.eval(() => { const r = document.querySelector(".num-card").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.mouse.move(c0.x, c0.y, { steps: 6 });
  await wait(900);
  cs = await cards();
  const kin = cs.filter((c) => c.kin).map((c) => c.value);
  const dim = cs.filter((c) => c.dim).length;
  const hot = await page.eval(() => document.querySelector(".num-grid").dataset.hot);
  ok(kin.join(",") === "35%,32K–128K" && dim === 6 && hot === "llm-evaluation-panasonic", `hover: the project's figures light together (${kin.join(" + ")}), the other ${dim} recede, the light moves behind them`);
  await page.shot("n2-hover");
  await page.mouse.move(5, 5);
  await wait(600);
  cs = await cards();
  ok(cs.every((c) => !c.kin && !c.dim), "…and all come back when the pointer leaves");
  // Keyboard: focus does the same.
  await page.focus('.num-card[href="/work/production-ocr"]');
  await wait(500);
  cs = await cards();
  ok(cs.filter((c) => c.kin).map((c) => c.value).join(",") === "99.8%,50%", `keyboard: focusing a figure lights its project's (${cs.filter((c) => c.kin).map((c) => c.value).join(" + ")})`);
  await page.eval(() => document.activeElement?.blur());
  await toGrid();
  const c1 = await page.eval(() => { const r = document.querySelector(".num-card").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.mouse.click(c1.x, c1.y);
  let path = "";
  for (let i = 0; i < 30 && !/\/work\//.test(path); i++) {
    await wait(150);
    path = await page.eval(() => location.pathname).catch(() => "");
  }
  ok(/\/work\/llm-evaluation-panasonic$/.test(path), `…and a figure opens its case study (${path})`);
  await page.goto("/story", { idle: 300 });
  await wait(1000);

  /* ------------------------------------------------------------------- The work: the live covers */
  const cover = (slug) =>
    page.eval((slug) => {
      const host = document.querySelector(`a.project-card[href="/work/${slug}"] .brand-cover`);
      const r = host.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height, live: host.hasAttribute("data-live"), layer: !!host.querySelector(".cover-life"), beamHidden: getComputedStyle(host.querySelector(".cover-beam") || host).display === "none" };
    }, slug);
  const toCard = async (slug) => {
    await page.eval((id) => { const a = document.getElementById(id); window.scrollTo({ top: a.getBoundingClientRect().top + scrollY - 70, behavior: "instant" }); }, `project-${slug}`);
    await still();
    await wait(700);
  };
  const live = [];
  for (const slug of ["aapred", "llm-evaluation-panasonic", "production-ocr"]) live.push(await cover(slug));
  ok(live.every((c) => c.live && c.layer), "covers: all three featured covers are alive");

  // OCR: the beam follows the pointer.
  await toCard("production-ocr");
  let oc = await cover("production-ocr");
  ok(oc.beamHidden, "…the OCR drawing's own beam gives way to the live one");
  const beamX = () => page.eval(() => { const b = document.querySelector('a.project-card[href="/work/production-ocr"] .cover-life .life-beam').getBoundingClientRect(); return b.x + b.width / 2; });
  await page.mouse.move(oc.x + oc.w * 0.22, oc.y + oc.h * 0.47, { steps: 8 });
  await wait(900);
  const bx1 = await beamX();
  await page.mouse.move(oc.x + oc.w * 0.74, oc.y + oc.h * 0.47, { steps: 8 });
  await wait(900);
  const bx2 = await beamX();
  ok(Math.abs(bx1 - (oc.x + oc.w * 0.22)) < 30 && Math.abs(bx2 - (oc.x + oc.w * 0.74)) < 30, `…the scan beam follows the pointer (${Math.round(bx1 - oc.x)} → ${Math.round(bx2 - oc.x)}px; pointer at ${Math.round(oc.w * 0.22)} → ${Math.round(oc.w * 0.74)})`);
  const read = await page.eval(() => [...document.querySelectorAll('a.project-card[href="/work/production-ocr"] .cover-life rect[stroke-opacity]')].map((r) => +r.getAttribute("stroke-opacity")).filter((v) => v > 0.5).length);
  ok(read >= 3, `…and boxes the characters it has read (${read} lit)`);
  await page.shot("c1-ocr");

  // LLM evaluation: the needle points where the pointer is.
  await toCard("llm-evaluation-panasonic");
  const lc = await cover("llm-evaluation-panasonic");
  const aim = { x: lc.x + lc.w * 0.85, y: lc.y + lc.h * 0.2 };
  await page.mouse.move(aim.x, aim.y, { steps: 8 });
  await wait(1000);
  const ang = await page.eval((aim) => {
    const line = document.querySelector('a.project-card[href="/work/llm-evaluation-panasonic"] .cover-life line:last-of-type');
    const svg = line.ownerSVGElement.getBoundingClientRect();
    const s = Math.max(svg.width / 800, svg.height / 500);
    const ox = svg.x + (svg.width - 800 * s) / 2;
    const oy = svg.y + (svg.height - 500 * s) / 2;
    const n = Math.atan2(+line.getAttribute("y2") - 250, +line.getAttribute("x2") - 400);
    const p = Math.atan2((aim.y - oy) / s - 250, (aim.x - ox) / s - 400);
    return Math.round((Math.abs(Math.atan2(Math.sin(n - p), Math.cos(n - p))) * 180) / Math.PI);
  }, aim);
  ok(ang < 8, `…the reading needle turns to the pointer (off by ${ang}°)`);
  await page.shot("c2-llm");

  // AAPred: edges near the pointer light up; messages travel.
  await toCard("aapred");
  const ac = await cover("aapred");
  await page.mouse.move(ac.x + ac.w * 0.42, ac.y + ac.h * 0.45, { steps: 8 });
  await wait(900);
  const ag = await page.eval(() => {
    const layer = document.querySelector('a.project-card[href="/work/aapred"] .cover-life');
    const ops = [...layer.querySelectorAll("line")].map((l) => +l.getAttribute("stroke-opacity"));
    const pos = () => [...layer.querySelectorAll("g > g")].map((g) => g.getAttribute("transform")).join("|");
    return { lit: ops.filter((o) => o > 0.4).length, dark: ops.filter((o) => o < 0.1).length, p0: pos() };
  });
  await wait(300);
  const p1 = await page.eval(() => [...document.querySelectorAll('a.project-card[href="/work/aapred"] .cover-life g > g')].map((g) => g.getAttribute("transform")).join("|"));
  ok(ag.lit >= 2 && ag.dark >= 2 && p1 !== ag.p0, `…AAPred's graph lights the edges near the pointer (${ag.lit} lit, ${ag.dark} at rest) and passes messages along them`);
  await page.shot("c3-aapred");
  await page.mouse.move(5, 5);

  // More work: the preview is alive too.
  await page.eval(() => { const r = document.querySelector(".windex"); window.scrollTo({ top: r.getBoundingClientRect().top + scrollY - 120, behavior: "instant" }); });
  await still();
  await wait(500);
  const row = await page.eval(() => { const r = document.querySelectorAll(".windex-row")[1].getBoundingClientRect(); return { x: r.x + r.width * 0.45, y: r.y + r.height / 2 }; });
  await page.mouse.move(row.x, row.y, { steps: 6 });
  await wait(1200);
  ok(await page.eval(() => !!document.querySelector(".windex-preview-card .cover-life")), "more work: the preview card's drawing is alive");
  await page.shot("c4-index");
  await page.mouse.move(5, 5);

  /* -------------------------------------------------------------------------------- Calm and phone */
  await page.media({ scheme: "dark", reduced: true });
  await page.goto("/story", { idle: 300 });
  await wait(900);
  await toGrid();
  await wait(500);
  cs = await cards();
  const calmCovers = await page.eval(() => ({ layers: document.querySelectorAll(".cover-life").length, beam: getComputedStyle(document.querySelector('a.project-card[href="/work/production-ocr"] .cover-beam')).display }));
  const calmBar = await page.eval(() => { const c = document.querySelector(".num-card"); return Math.round((c.querySelector(".v-bar-1").getBoundingClientRect().width / c.querySelector(".v-bar-0").getBoundingClientRect().width) * 100); });
  ok(cs.every((c) => c.state === "still") && calmBar === 65 && calmCovers.layers === 0 && calmCovers.beam !== "none", `reduced motion: the figures rest on their final pictures (35% bar at ${calmBar}%), the covers are the still drawings (${calmCovers.layers} live layers, beam ${calmCovers.beam})`);
  await page.shot("r1-calm");
  await page.media({ scheme: "dark", reduced: false });

  await page.setViewport({ width: 390, height: 844, dsf: 2, mobile: true });
  await page.goto("/story", { idle: 300 });
  await wait(1200);
  await toGrid();
  await wait(2400);
  const ph = await page.eval(() => ({ cols: getComputedStyle(document.querySelector(".num-grid")).gridTemplateColumns.split(" ").length, over: document.documentElement.scrollWidth - innerWidth, played: [...document.querySelectorAll(".num-viz")].filter((v) => v.hasAttribute("data-play")).length }));
  ok(ph.cols === 1 && ph.over <= 0 && ph.played >= 1, `phone: one column, no horizontal overflow, figures play as they arrive (${ph.played} so far)`);
  await page.shot("p1-phone");

  allErrors.push(...page.errors);
  if (allErrors.length) note("console: " + allErrors.join(" | ").slice(0, 1500));
  ok(allErrors.length === 0, `no console errors (${allErrors.length})`);
};
