// The opening — real-browser checks on the production build (1440×900 unless noted).
// The name is a model (name-model.ts): its points are checked on screen, by the ink where the letters are
// and the absence of ink where they aren't.
module.exports = async (page, { ok, note, wait }) => {
  const allErrors = [];
  const goto0 = page.goto;
  page.goto = async (...a) => {
    allErrors.push(...page.errors);
    return goto0(...a);
  };
  const AGENCY = new RegExp(Buffer.from("VEVLc3lzdGVtcw==", "base64").toString(), "i"); // never written out, anywhere
  const rect = (sel) => page.eval((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);
  const center = async (sel) => { const r = await rect(sel); return { x: r.l + r.w / 2, y: r.t + r.h / 2 }; };
  const state = () => page.eval(() => { const o = document.querySelector(".op"); const s = document.querySelector(".op-signal"); return { gl: o.dataset.gl ?? null, id: o.dataset.identity, sig: s ? s.dataset.state : null, text: s ? [...s.querySelector(".op-sig-status").childNodes].map((n) => n.textContent.trim()).filter(Boolean).join(" ").replace(/\s+/g, " ") : "", say: document.querySelector(".op-say > p[data-on]")?.textContent.replace(/\s+/g, " ").trim() ?? "", live: document.querySelector(".op-copy .sr-only[aria-live]")?.textContent ?? "" }; });
  // Where the name is: each line's letters (the trimmed line box: cap → baseline, across the word), and the gap
  // under line one past its last letter (an "a" — no descender), which no point of the name may sit in.
  const zones = () => page.eval(() => {
    const box = (l, w) => ({ x: w.left, y: l.top, width: w.width, height: l.height });
    const l1 = document.querySelector(".op-l1").getBoundingClientRect();
    const w1 = document.querySelector(".op-l1 .op-w").getBoundingClientRect();
    const l2 = document.querySelector(".op-l2").getBoundingClientRect();
    const w2 = document.querySelector(".op-l2 .op-w").getBoundingClientRect();
    const n = parseFloat(getComputedStyle(document.querySelector(".op-name")).fontSize);
    const inset = (b, f) => ({ x: b.x + b.width * f, y: b.y + b.height * f, width: b.width * (1 - 2 * f), height: b.height * (1 - 2 * f) });
    return { one: inset(box(l1, w1), 0.06), two: inset(box(l2, w2), 0.06), gap: { x: w1.right - w1.width * 0.11, y: l1.bottom + n * 0.04, width: w1.width * 0.09, height: n * 0.09 }, n };
  });
  const ink = async (r, dark) => (await page.pixels(r)).ink(dark ? (l) => l > 0.3 : (l) => l < 0.62);
  const nameInk = async (dark) => {
    const z = await zones();
    return { one: await ink(z.one, dark), two: await ink(z.two, dark), gap: await ink(z.gap, dark) };
  };
  const fmt = (o) => Object.entries(o).map(([k, v]) => `${k} ${typeof v === "number" ? v.toFixed(3) : v}`).join(", ");
  const until = async (fn, ms = 6000, step = 120) => {
    const t0 = Date.now();
    let v = await fn();
    while (!v && Date.now() - t0 < ms) {
      await wait(step);
      v = await fn();
    }
    return v;
  };

  await page.setViewport({ width: 1440, height: 900, dsf: 1 });
  await page.media({ scheme: "light" });

  /* ------------------------------------------------- arrival: a first visit */
  await page.goto("/", { clear: true, idle: 0 });
  const early = await page.eval(() => {
    const cta = document.querySelector(".op-cta");
    const r = cta.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { theme: document.documentElement.dataset.theme, mode: document.documentElement.dataset.mode, intro: document.documentElement.getAttribute("data-intro"), ctaHit: !!hit && cta.contains(hit) };
  });
  ok(early.theme === "light" && early.mode === "explore", `init scripts set theme + mode before paint (${early.theme}, ${early.mode})`);
  ok(early.ctaHit, "first visit: the way in is clickable while the arrival plays");
  const arriving = await until(async () => { const s = await state(); return s.gl === "on" && s.sig === "live" ? s : null; }, 3000, 50);
  ok(!!arriving && /^Training/.test(arriving.text) && /loss/.test(arriving.text), `first visit: the name trains itself in, the loss shown live (“${arriving?.text ?? "never live"}”)`);
  await page.shot("a1-arriving");
  const formed = await until(async () => { const s = await state(); return s.sig === "done" ? s : null; }, 6000);
  ok(!!formed && /^Converged in \d+\.\d s · \d+ steps/.test(formed.text), `…and converges (“${formed?.text ?? "never"}”)`);
  const letters = await page.eval(() => getComputedStyle(document.querySelector(".op-l1 .op-w")).opacity);
  ok(letters === "0", `the points are the name now — the letters step back (opacity ${letters})`);
  const ink0 = await nameInk(false);
  ok(ink0.one > 0.12 && ink0.two > 0.12 && ink0.gap < 0.012, `the points sit exactly on the letters, both lines, nothing in the gap (${fmt(ink0)})`);
  // The formed name, pixel by pixel — to tell a disturbance from a settled return.
  const zForm = await zones();
  const frame0 = await page.pixels(zForm.one);
  const changed = async () => {
    const f = await page.pixels(zForm.one);
    let n = 0;
    for (let i = 0; i < f.lum.length; i++) if (Math.abs(f.lum[i] - frame0.lum[i]) > 0.25) n++;
    return n / f.lum.length;
  };
  await page.shot("a2-formed");
  await wait(3400);
  const idle = await state();
  ok(idle.sig === "idle" && /Your name is a model/.test(idle.text), `at rest the instrument line invites (“${idle.text}”)`);
  const sigBox = await rect(".op-signal");
  const nameBox = await rect(".op-l1");
  ok(sigBox.b <= nameBox.t - 8, `the instrument line never touches the name (${Math.round(nameBox.t - sigBox.b)} px clear)`);

  /* ------------------------------------------------------------- identity */
  const id = await page.eval(() => {
    const h1 = document.querySelector(".op-name");
    return { text: h1.innerText.replace(/\s+/g, " ").trim(), font: parseFloat(getComputedStyle(h1).fontSize), count: document.querySelectorAll("h1").length };
  });
  ok(id.text === "Aishwarya Anand" && id.count === 1, `the name is still the page's one h1, as text (“${id.text}”)`);
  ok(id.font >= 150, `…and monumental at 1440×900 (${id.font.toFixed(0)} px)`);
  const covered = await page.eval(() => {
    let bad = 0;
    document.querySelectorAll(".op-w").forEach((w) => {
      const r = w.getBoundingClientRect();
      for (const fx of [0.15, 0.5, 0.85]) {
        const el = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * 0.55);
        if (!el || !el.closest(".op-name")) bad++;
      }
    });
    return bad;
  });
  ok(covered === 0, `nothing sits on top of the name (${covered} of 6 probes covered)`);
  const plate = await page.eval(() => {
    const img = document.querySelector(".op-photo");
    const p = document.querySelector(".op-plate").getBoundingClientRect();
    const l2 = document.querySelector(".op-l2").getBoundingClientRect();
    const w2 = document.querySelector(".op-l2 .op-w").getBoundingClientRect();
    // The source the browser chose (its w= width) must cover the plate at this screen's density — the real photograph,
    // sharp at its size, not the blur placeholder. (naturalWidth is density-corrected, so it follows the sizes slot.)
    const src = Number((decodeURIComponent(img.currentSrc).match(/[?&]w=(\d+)/) || [])[1] || 0);
    const need = Math.round(p.width * devicePixelRatio);
    return { ok: img.complete && img.naturalWidth > 0 && src >= need, w: src, need, alt: img.alt, dTop: Math.round(p.top - l2.top), gap: Math.round(p.left - w2.right) };
  });
  ok(plate.ok && /Aishwarya Anand smiling/.test(plate.alt), `the portrait is the real photograph, loaded (${plate.w} px source for a ${plate.need} px plate), described (${plate.alt.slice(0, 40)}…)`);
  ok(plate.gap > 10, `the portrait has its own column to the right of the name (gap ${plate.gap}px)`);
  const face = await page.eval(() => {
    const p = document.querySelector(".op-plate").getBoundingClientRect();
    const f = { l: p.left, r: p.right, t: p.top + p.height * 0.08, b: p.top + p.height * 0.6 };
    const hits = [];
    document.querySelectorAll(".op-l, .op-statement, .op-say, .op-actions, .op-index, .op-now-wrap, .op-signal, .op-cue, .op-caption").forEach((n) => {
      const r = n.classList.contains("op-l") ? (() => { const w = n.querySelector(".op-w").getBoundingClientRect(); const l = n.getBoundingClientRect(); return { left: w.left, right: w.right, top: l.top, bottom: l.bottom, width: w.width }; })() : n.getBoundingClientRect();
      if (r.width && r.right > f.l && r.left < f.r && r.bottom > f.t && r.top < f.b) hits.push(n.className.split(" ")[0]);
    });
    return hits;
  });
  ok(face.length === 0, `no text ever overlaps her face (${face.join(", ") || "none"})`);
  const overlaps = await page.eval(() => {
    const letters = (s) => { const l = document.querySelector(s).getBoundingClientRect(); const w = document.querySelector(s + " .op-w").getBoundingClientRect(); return { left: w.left, right: w.right, top: l.top, bottom: l.bottom, width: w.width }; };
    const R = [["line 1", letters(".op-l1")], ["line 2", letters(".op-l2")], ...[".op-plate", ".op-statement", ".op-say", ".op-actions", ".op-index", ".op-now-wrap", ".op-signal", ".op-cue", ".op-caption"].map((s) => [s, document.querySelector(s)?.getBoundingClientRect()])].filter(([, r]) => r && r.width);
    const out = [];
    for (let i = 0; i < R.length; i++)
      for (let j = i + 1; j < R.length; j++) {
        const [a, ra] = R[i];
        const [b, rb] = R[j];
        if ((a === ".op-index" && b === ".op-now-wrap") || (b === ".op-index" && a === ".op-now-wrap")) continue;
        if (Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left) > 2 && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 2) out.push(`${a}×${b}`);
      }
    return out;
  });
  ok(overlaps.length === 0, `no two parts of the composition collide (${overlaps.join(", ") || "none"})`);
  const under = await page.eval(() => [...document.querySelectorAll(".op p, .op em, .op h1 span")].filter((n) => getComputedStyle(n).textDecorationLine.includes("underline")).length);
  ok(under === 0, `no underlined fragments in the copy (${under})`);
  const ctas = await page.eval(() => [...document.querySelectorAll(".op-cta")].map((a) => [a.textContent.trim(), a.getAttribute("href")]));
  ok(ctas.length === 1 && ctas[0][0] === "Explore the work" && ctas[0][1] === "#work", `one primary way in — and it stays on the page: ${JSON.stringify(ctas)}`);
  ok(!AGENCY.test(await page.eval(() => document.body.innerText)), "the staffing agency is named nowhere on the page");

  /* ------------------------------------------------- the model: the visitor */
  const z = await zones();
  const spot = { x: z.one.x + z.one.width * 0.3, y: z.one.y + z.one.height * 0.5 };
  const around = { x: spot.x - 22, y: spot.y - 22, width: 44, height: 44 };
  await page.mouse.move(1420, 880, { steps: 3 });
  await wait(900);
  const inkRest = await ink(around, false);
  await page.mouse.move(spot.x, spot.y, { steps: 10 });
  await wait(700);
  const inkHover = await ink(around, false);
  ok(inkHover < inkRest * 0.5, `the points part around the pointer (ink under it ${inkRest.toFixed(3)} → ${inkHover.toFixed(3)})`);
  const hoverSig = await state();
  ok(hoverSig.sig === "idle", `…which is not a disturbance: the readout stays at rest (${hoverSig.sig})`);
  await page.shot("b1-hover");
  await page.mouse.press();
  await wait(800);
  ok((await page.count(".op[data-pressing]")) === 1, "press-and-hold grabs the model (a vortex)");
  const held = await state();
  ok(held.sig === "live" && /Training/.test(held.text), `…and the readout goes live (“${held.text}”)`);
  await page.shot("b2-vortex");
  await page.mouse.move(spot.x + 260, spot.y + 30, { steps: 10 });
  await page.mouse.release();
  await wait(140);
  await page.shot("b3-fling");
  const flung = await changed();
  // As much of the screen as before: 8% of line one when the name was 180 px tall (19 Nov: it spans the screen now,
  // so line one is larger and the same throw is a smaller share of it).
  const flingMin = 0.08 * Math.min(1, (180 / z.n) ** 2);
  ok(flung > flingMin, `letting go flings the points (${(flung * 100).toFixed(1)}% of line one changed; at least ${(flingMin * 100).toFixed(1)}% — 8% of a 180 px name's line one)`);
  await page.mouse.move(1420, 880, { steps: 4 });
  const back = await until(async () => { const s = await state(); return s.sig === "done" || s.sig === "idle" ? s : null; }, 7000);
  ok(!!back, `…and it trains itself back (“${back?.text ?? "still training"}”)`);
  await wait(400);
  const ink1 = await nameInk(false);
  const rest = await changed();
  ok(ink1.one > ink0.one * 0.9 && ink1.gap < 0.012 && rest < 0.02, `…to exactly where it was (${(rest * 100).toFixed(2)}% of pixels differ; ${fmt(ink1)})`);
  const selected = await page.eval(() => window.getSelection().toString());
  ok(selected === "", `pressing and dragging the name moves points, never selects text (“${selected.slice(0, 20)}”)`);

  /* -------------------------------------------------- retraining as a role */
  const roles = ["eval", "ds", "research", "llm", "sw", "name"];
  const labels = { eval: "AI/ML Evaluation Engineer", ds: "Data Scientist", research: "AI/LLM Researcher", llm: "LLM Evaluation", sw: "Software Developer", name: "Aishwarya Anand" };
  const seenIds = [];
  for (let k = 0; k < roles.length; k++) {
    const z1 = await zones();
    await page.mouse.click(z1.one.x + z1.one.width * 0.25, z1.one.y + z1.one.height * 0.5);
    await wait(260);
    const s = await state();
    seenIds.push(s.id);
    if (k === 0) {
      ok(s.id === "eval" && /^Retraining → AI\/ML Evaluation Engineer/.test(s.text), `clicking the name retrains it as the first role (“${s.text}”)`);
      const evidence = await page.eval(() => document.querySelector(".op-say > p[data-on] .op-say-link")?.getAttribute("href"));
      ok(/in a contract role/.test(s.say) && /Use the evaluation lab/.test(s.say) && evidence === "/lab/instruments#proof", `…its verified line takes the sentence's place, with its evidence (“${s.say.slice(0, 60)}…” → ${evidence})`);
      ok(s.live === "The name now reads: AI/ML Evaluation Engineer.", `…announced politely (“${s.live}”)`);
      ok((await page.count('.op-role[data-current][href="/lab/instruments#proof"]')) === 1, "…and the index marks that role");
      await wait(240);
      await page.shot("c1-retraining");
    }
    const done = await until(async () => { const t = await state(); return t.sig === "done" ? t : null; }, 5000);
    if (k === 0) ok(!!done && done.text.startsWith(`${labels.eval} — converged in`), `…and converges on it (“${done?.text ?? "never"}”)`);
    await page.mouse.move(1420, 880, { steps: 3 });
    await wait(260);
    if (k === 0) {
      const inkEval = await nameInk(false);
      // Relative to the name's own ink there (0.1 against the name's 0.216 when the name was 180 px; the larger name's
      // points sit less densely, and the role may take its shorter wording, larger — "AI/ML" over "Evaluation.").
      ok(inkEval.one > ink0.one * 0.45, `the role is drawn where the name was (line-one ink ${inkEval.one.toFixed(3)}, the name's ${ink0.one.toFixed(3)})`);
    }
    await page.shot(`c2-${roles[k]}`);
  }
  ok(JSON.stringify(seenIds) === JSON.stringify(roles), `each click retrains it as the next role, then her name again (${seenIds.join(" → ")})`);
  const sayCopy = await page.eval(() => [...document.querySelectorAll(".op-say-id")].map((p) => p.textContent));
  ok(sayCopy.length === 5 && sayCopy.every((t) => !AGENCY.test(t)) && /Panasonic/.test(sayCopy[0]) && /Singapore Food Study/.test(sayCopy[1]) && /AAPred/.test(sayCopy[2]) && /LLaMA 3\.1 vs Qwen2/.test(sayCopy[3]) && /Augmentus Robotics/.test(sayCopy[4]), "every role's line is from the verified record");
  // The keyboard way: Retrain and Scatter, which stay put while the readout changes.
  await page.focus({ role: "button", name: "Retrain the name as AI/ML Evaluation Engineer" });
  await page.key(" ");
  await wait(400);
  const kb = await page.eval(() => ({ id: document.querySelector(".op").dataset.identity, focus: document.activeElement?.getAttribute("aria-label") }));
  ok(kb.id === "eval" && /^Retrain the name as Data Scientist$/.test(kb.focus || ""), `Retrain works from the keyboard, focus stays on it (${kb.id}; “${kb.focus}”)`);
  await page.key(" ");
  await wait(300);
  ok((await state()).id === "ds", "…and again (Data Scientist)");
  for (let i = 0; i < 4; i++) {
    await page.key(" ");
    await wait(60);
  }
  await wait(2600);
  ok((await state()).id === "name", "rapid retrains settle cleanly back on her name");
  await page.click({ role: "button", name: "Scatter the name" }, { wait: 250 });
  const sc = await state();
  ok(sc.sig === "live" && /Training/.test(sc.text), `Scatter throws the name apart, and it trains back (“${sc.text}”)`);
  await page.shot("c3-scatter");
  await until(async () => (await state()).sig !== "live", 7000);
  // A drag released over a link never navigates.
  const url0 = await page.eval(() => location.href);
  const cta = await center(".op-cta");
  const z2 = await zones();
  await page.mouse.move(z2.two.x + z2.two.width * 0.5, z2.two.y + z2.two.height * 0.5);
  await page.mouse.press();
  await page.mouse.move(cta.x, cta.y, { steps: 12 });
  await page.mouse.release();
  await wait(700);
  ok((await page.eval(() => location.href)) === url0, "a drag released over a link does not navigate");
  await page.mouse.move(1420, 880, { steps: 3 });
  await until(async () => (await state()).sig !== "live", 7000);

  /* ------------------------------------------------------------- index */
  const roleLinks = await page.eval(() => [...document.querySelectorAll(".op-role")].map((a) => a.getAttribute("href")));
  ok(JSON.stringify(roleLinks) === JSON.stringify(["/lab/instruments#proof", "/work/human-centred-food-research", "/work/aapred"]), `each role links to its evidence (${roleLinks.join(", ")})`);
  const r2 = await center(".op-roles li:nth-child(2) .op-role");
  await page.mouse.move(r2.x, r2.y, { steps: 4 });
  await wait(200);
  // A narrow index reads the hovered role's line out in one slot; the desktop strip (19 Nov) shows each role's way to
  // its evidence under it instead, and the line is read out with the role (aria-describedby).
  const line = await page.eval(() => {
    const a = document.querySelector(".op-roles li:nth-child(2) .op-role");
    const said = document.getElementById(a.getAttribute("aria-describedby") || "")?.textContent || "";
    const slot = document.querySelector(".op-role-line");
    if (slot && getComputedStyle(slot).display !== "none") return { text: slot.innerText, said };
    const go = a.querySelector(".op-role-go");
    const r = go?.getBoundingClientRect();
    return { text: go && getComputedStyle(go).display !== "none" && r.width > 0 && r.height > 0 ? go.innerText : "", said, strip: true };
  });
  ok(/Singapore Food Study/.test(line.said) && (line.strip ? /Food research case study/.test(line.text) : /Singapore Food Study/.test(line.text)), `each role reads out its verified line (“${line.said.slice(0, 60)}…”)${line.strip ? ` and shows the way to its evidence (“${line.text}”)` : ""}`);
  const now = await page.text(".op-now");
  ok(/Apple/.test(now) && /Contract role/.test(now), `now: Apple, stated as a contract role (${now.replace(/\s+/g, " ")})`);

  /* ------------------------------------------------------------- field */
  const fieldInfo = await page.eval(() => {
    const c = document.querySelector(".op-field");
    if (!c) return null;
    const g = c.getContext("2d");
    const op = document.querySelector(".op").getBoundingClientRect();
    const dpr = c.width / c.clientWidth;
    const alphaAt = (x, y, r = 3) => {
      const d = g.getImageData(Math.round((x - op.left - r) * dpr), Math.round((y - op.top - r) * dpr), Math.round(2 * r * dpr), Math.round(2 * r * dpr)).data;
      let s = 0;
      for (let i = 3; i < d.length; i += 4) s += d[i];
      return s;
    };
    let onName = 0;
    document.querySelectorAll(".op-l").forEach((l) => {
      const r = l.getBoundingClientRect();
      const w = l.querySelector(".op-w").getBoundingClientRect();
      for (const fx of [0.2, 0.5, 0.8]) onName += alphaAt(w.left + w.width * fx, r.top + r.height * 0.5, 6);
    });
    return { w: c.clientWidth, h: c.clientHeight, onName };
  });
  ok(!!fieldInfo && fieldInfo.w === 1440, `the lattice covers the opening (${fieldInfo && fieldInfo.w}×${fieldInfo && fieldInfo.h})`);
  ok(fieldInfo && fieldInfo.onName === 0, `…and never draws on the letters (alpha on the name: ${fieldInfo && fieldInfo.onName})`);
  const sum = (x, y) => page.eval((x, y) => {
    const c = document.querySelector(".op-field");
    const g = c.getContext("2d");
    const op = document.querySelector(".op").getBoundingClientRect();
    const dpr = c.width / c.clientWidth;
    const d = g.getImageData(Math.round((x - op.left - 90) * dpr), Math.round((y - op.top - 90) * dpr), Math.round(180 * dpr), Math.round(180 * dpr)).data;
    let s = 0;
    for (let i = 3; i < d.length; i += 4) s += d[i];
    return s;
  }, x, y);
  const open = { x: 1080, y: 760 };
  await page.mouse.move(60, 880, { steps: 3 });
  await wait(700);
  const before = await sum(open.x, open.y);
  await page.mouse.move(open.x, open.y, { steps: 8 });
  await wait(500);
  const after = await sum(open.x, open.y);
  ok(after > before * 1.25, `the lattice lights and bends around the pointer (local light ${before} → ${after})`);
  await page.mouse.press();
  await page.mouse.move(open.x - 160, open.y + 40, { steps: 6 });
  await page.mouse.release();
  await wait(100);
  const sel = await page.eval(() => window.getSelection().toString());
  ok(sel === "", `a drag across open space moves points, not a text selection (“${sel.slice(0, 30)}”)`);

  /* ---------------------------------------------------------- parallax */
  const t0 = await page.eval(() => ({ name: getComputedStyle(document.querySelector(".op-name")).transform, plate: getComputedStyle(document.querySelector(".op-plate-frame")).transform }));
  await page.mouse.move(1380, 860, { steps: 10 });
  await wait(900);
  const t1 = await page.eval(() => ({ name: getComputedStyle(document.querySelector(".op-name")).transform, plate: getComputedStyle(document.querySelector(".op-plate-frame")).transform, px: getComputedStyle(document.querySelector(".op")).getPropertyValue("--px") }));
  const m = (t1.plate.match(/matrix\(([^)]+)\)/) || [])[1]?.split(",").map(Number) || [1, 0, 0, 1, 0, 0];
  ok(t1.name === "none" && t0.name === "none", "the name never moves with the pointer");
  ok(Math.abs(m[4]) > 0.5 && Math.abs(m[4]) <= 6 && Math.abs(m[5]) <= 6, `the portrait answers with depth, a few pixels only (${m[4].toFixed(1)}, ${m[5].toFixed(1)} px; --px ${t1.px})`);
  await page.shot("h1-rest-light");

  /* --------------------------------------------------------- scrolling */
  await page.scrollTo(360);
  await wait(900);
  const scr = await page.eval(() => ({ op: +getComputedStyle(document.querySelector(".op-copy")).opacity, sp: +getComputedStyle(document.querySelector(".op")).getPropertyValue("--sp"), h: document.querySelector(".op").offsetHeight }));
  const lanes = await ink({ x: 80, y: scr.h - 360 - 68, width: 1280, height: 44 }, false);
  ok(lanes > 0.08, `scrolling away, the name streams down into the river's lanes (ink along the foot: ${lanes.toFixed(3)})`);
  await page.shot("d1-stream");
  await page.scrollTo(0);
  await wait(1900);
  const sc0 = await page.eval(() => +getComputedStyle(document.querySelector(".op-copy")).opacity);
  ok(scr.sp > 0.25 && scr.op < 0.6 && sc0 > 0.99, `scrolling lifts the opening away and back, exactly (copy opacity ${scr.op.toFixed(2)} at --sp ${scr.sp.toFixed(2)}, then ${sc0.toFixed(2)})`);
  const ink2 = await nameInk(false);
  ok(ink2.one > ink0.one * 0.9 && ink2.gap < 0.012, `…and the name gathers back into place (${fmt(ink2)})`);
  const cueText = await page.text(".op-cue");
  await page.click(".op-cue", { wait: 1500 });
  const ovTop = await page.eval(() => ({ path: location.pathname, top: Math.round(document.getElementById("overview").getBoundingClientRect().top) }));
  ok(/everything at a glance/i.test(cueText) && ovTop.path === "/" && Math.abs(ovTop.top) < 120, `the cue goes on to everything at a glance (“${cueText.replace(/\s+/g, " ").trim()}” → #overview top at ${ovTop.top}px)`);
  await page.scrollTo(0);
  await wait(600);

  /* ------------------------------------------------------- the way in */
  await page.click(".op-cta", { wait: 1500 });
  const workTop = await page.eval(() => ({ path: location.pathname, top: Math.round(document.getElementById("work").getBoundingClientRect().top) }));
  ok(workTop.path === "/" && Math.abs(workTop.top) < 120, `“Explore the work” scrolls down to the work, on the same page (${JSON.stringify(workTop)})`);
  await page.click({ role: "link", name: "Work", exact: true }, { wait: 1500 });
  const navOn = await page.eval(() => ({ path: location.pathname, cur: document.querySelector('.nv-link[aria-current="page"]')?.textContent, pill: !!document.querySelector(".nv-active") }));
  ok(navOn.path === "/work" && navOn.cur === "Work" && navOn.pill, `the navigation opens Work and marks where you are (${navOn.cur})`);
  await page.eval(() => history.back());
  const backHome = await until(() => page.eval(() => location.pathname === "/" && !!document.getElementById("work") && (document.querySelector(".op") ? true : false)), 4000);
  const backVisible = await page.eval(() => { const w = document.getElementById("work"); return !!w && w.getBoundingClientRect().height > 0; });
  ok(!!backHome && backVisible, `Back returns to the homepage — even after a same-page jump (#work) put a hash in its entry (${await page.eval(() => location.href.replace(location.origin, ""))})`);
  await wait(1200);
  await page.scrollTo(0);
  await wait(800);
  await page.click(".op-quiet", { wait: 1600 });
  const aboutPath = await until(async () => { const p = await page.eval(() => location.pathname); return p === "/about" ? p : null; }, 2500);
  ok(aboutPath === "/about", `“About me” opens About (${aboutPath ?? (await page.eval(() => location.pathname))})`);
  await page.goto("/", { idle: 300 });
  await wait(900);
  const ret = await page.eval(() => ({ intro: document.documentElement.getAttribute("data-intro"), gl: document.querySelector(".op").dataset.gl, sig: document.querySelector(".op-signal")?.dataset.state }));
  ok(ret.intro === "seen" && ret.gl === "on" && ret.sig === "idle", `returning in the same session: the name is simply there, no arrival replayed (${JSON.stringify(ret)})`);
  const ink3 = await nameInk(false);
  ok(ink3.one > 0.12 && ink3.gap < 0.012, `…already formed, in place (${fmt(ink3)})`);
  ok((await page.attr(".op-now", "href")) === "/story#now", "“Now” links to the Now part of the story");
  await page.click(".op-now", { wait: 1400 });
  const nowAt = await until(async () => { const v = await page.eval(() => ({ path: location.pathname, top: document.getElementById("now") ? Math.round(document.getElementById("now").getBoundingClientRect().top) : null })); return v.path === "/story" && v.top !== null && Math.abs(v.top) < 120 ? v : null; }, 3000);
  const nowSeen = nowAt || (await page.eval(() => ({ path: location.pathname, top: document.getElementById("now") ? Math.round(document.getElementById("now").getBoundingClientRect().top) : null })));
  ok(!!nowAt, `“Now” takes you to the Now part of the story (${nowSeen.path}, #now top at ${nowSeen.top}px)`);
  await page.goto("/", { idle: 300 });
  await wait(900);
  await page.scrollTo(0);
  await wait(800);

  /* --------------------------------------------------------------- nav */
  const theme0 = await page.eval(() => document.documentElement.dataset.theme);
  await page.click({ role: "button", name: "Switch to dark theme" }, { wait: 1100 });
  const theme1 = await page.eval(() => document.documentElement.dataset.theme);
  ok(theme0 === "light" && theme1 === "dark", `the theme switch works (${theme0} → ${theme1})`);
  await page.scrollTo(0);
  await page.mouse.move(1420, 880, { steps: 2 });
  await wait(900);
  const inkDark = await nameInk(true);
  ok(inkDark.one > 0.12 && inkDark.gap < 0.012, `on the night theme the points turn to light, in place (${fmt(inkDark)})`);
  await page.shot("h2-rest-dark");
  await page.click({ role: "switch", name: "Focus" }, { wait: 900 });
  const fm = await page.eval(() => ({ mode: document.documentElement.dataset.mode, on: document.querySelector('[role="switch"]')?.getAttribute("aria-checked"), field: !!document.querySelector(".op-field"), model: !!document.querySelector(".op-model"), letters: getComputedStyle(document.querySelector(".op-l1 .op-w")).opacity }));
  ok(fm.mode === "focus" && fm.on === "true" && !fm.field && !fm.model && fm.letters === "1", `Focus switch: effects off, the name as crisp letters, the page intact (${JSON.stringify(fm)})`);
  await page.shot("h3-focus-dark");
  await page.click({ role: "switch", name: "Focus" }, { wait: 1200 });
  const back2 = await page.eval(() => ({ mode: document.documentElement.dataset.mode, gl: document.querySelector(".op").dataset.gl, field: !!document.querySelector(".op-field") }));
  ok(back2.mode === "explore" && back2.gl === "on" && back2.field, `…and back on, the model with it (${JSON.stringify(back2)})`);
  await page.click({ role: "button", name: "Search the site" }, { wait: 600 });
  ok((await page.count(".palette")) === 1, "Search opens the command palette");
  await page.key("Escape");
  await wait(900);
  ok((await page.count(".palette")) === 0, "…and Escape closes it");
  await page.click({ role: "button", name: "Switch to light theme" }, { wait: 900 });

  /* -------------------------------------------------- frame timing */
  await page.scrollTo(0);
  await wait(500);
  const fps = await page.fps(1600, async () => {
    for (let i = 0; i <= 24; i++) {
      await page.mouse.move(200 + i * 45, 200 + Math.sin(i / 3) * 220 + 200);
      await wait(50);
    }
  });
  note(`frames while the pointer sweeps the name: ${fps.fps} fps, p95 ${fps.p95} ms, max ${fps.max} ms, ${fps.long} long`);
  ok(fps.p95 <= 20, `pointer interaction stays smooth (p95 ${fps.p95} ms)`);
  const z3 = await zones();
  const fpsHeld = await page.fps(1400, async () => {
    await page.mouse.move(z3.one.x + 200, z3.one.y + 40);
    await page.mouse.press();
    for (let i = 0; i <= 16; i++) {
      await page.mouse.move(z3.one.x + 200 + i * 22, z3.one.y + 40 + Math.sin(i / 2) * 30);
      await wait(60);
    }
    await page.mouse.release();
  });
  note(`frames while dragging the model: ${fpsHeld.fps} fps, p95 ${fpsHeld.p95} ms, max ${fpsHeld.max} ms`);
  ok(fpsHeld.p95 <= 22, `dragging the model stays smooth (p95 ${fpsHeld.p95} ms)`);
  await page.mouse.move(1420, 880, { steps: 2 });
  await wait(3000);

  /* ------------------------------------------------- every size, both themes */
  const sizes = [[1920, 1080], [1440, 900], [1366, 768], [1024, 768], [768, 1024], [390, 844], [375, 667]];
  for (const [w, h] of sizes) {
    const mobile = w < 720;
    await page.setViewport({ width: w, height: h, mobile, dsf: mobile ? 2 : 1 });
    for (const theme of ["light", "dark"]) {
      await page.eval((t) => localStorage.setItem("theme", t), theme);
      await page.goto("/", { idle: 200 });
      await wait(900);
      const v = await page.eval(() => {
        const r = (s) => document.querySelector(s)?.getBoundingClientRect();
        const l1 = r(".op-l1 .op-w");
        const l2 = r(".op-l2 .op-w");
        const p = r(".op-plate");
        const f = { l: p.left, r: p.right, t: p.top + p.height * 0.08, b: p.top + p.height * 0.6 };
        let faceHit = 0;
        document.querySelectorAll(".op-statement, .op-say, .op-actions, .op-cue, .op-caption, .op-signal").forEach((n) => {
          const b = n.getBoundingClientRect();
          if (b.width && b.right > f.l && b.left < f.r && b.bottom > f.t && b.top < f.b) faceHit++;
        });
        const sig = r(".op-signal");
        const cap1 = r(".op-l1");
        const cta = r(".op-cta");
        return { over: document.documentElement.scrollWidth - innerWidth, inX: l1.left >= 0 && l1.right <= innerWidth + 0.5 && l2.left >= 0 && l2.right <= innerWidth + 0.5, font: parseFloat(getComputedStyle(document.querySelector(".op-name")).fontSize), faceHit, sigClear: Math.round(cap1.top - sig.bottom), sigIn: sig.left >= 0 && sig.right <= innerWidth + 0.5, ctaBottom: Math.round(cta.bottom), vh: innerHeight, theme: document.documentElement.dataset.theme, gl: document.querySelector(".op").dataset.gl };
      });
      const k = await nameInk(theme === "dark");
      const laptop = w >= 1024 && h <= 1080 && w >= h;
      ok(v.over <= 0 && v.inX && v.faceHit === 0 && v.font >= 60 && (!laptop || v.ctaBottom <= v.vh) && v.theme === theme && v.gl === "on", `${w}×${h} ${theme}: no overflow, name whole (${v.font.toFixed(0)} px), face clear${laptop ? `, way in on the first screen (${v.ctaBottom}/${v.vh})` : ""}`);
      ok(k.one > 0.1 && k.two > 0.1 && k.gap < 0.015, `${w}×${h} ${theme}: the points sit on the letters (${fmt(k)})`);
      ok(v.sigClear >= 4 && v.sigIn, `${w}×${h} ${theme}: the instrument line sits clear above the name (${v.sigClear} px)`);
      await page.shot(`v-${w}x${h}-${theme}`);
      if (theme === "light" && (w === 390 || w === 1024)) {
        // A role at this size: it must fit the slots, whole.
        const zz = await zones();
        const at = [zz.one.x + zz.one.width * 0.3, zz.one.y + zz.one.height * 0.5];
        if (mobile) await page.tap(...at);
        else await page.mouse.click(...at);
        await until(async () => (await state()).sig === "done", 5000);
        const s = await state();
        const over = await page.eval(() => document.documentElement.scrollWidth - innerWidth);
        ok(s.id === "eval" && over <= 0, `${w}×${h}: a ${mobile ? "tap" : "click"} retrains the name as a role that fits (${s.id}, overflow ${over}px)`);
        await page.shot(`v-${w}x${h}-eval`);
      }
    }
  }

  /* ---------------------------------------------------------- phone menu */
  await page.setViewport({ width: 390, height: 844, mobile: true, dsf: 2 });
  await page.eval(() => localStorage.setItem("theme", "light"));
  await page.goto("/", { idle: 200 });
  await wait(600);
  await page.tap(...Object.values(await center(".nv-menu")));
  await wait(600);
  const menu = await page.eval(() => ({ open: !!document.querySelector('.nv-sheet[role="dialog"]'), focus: document.activeElement?.textContent?.trim(), links: document.querySelectorAll(".nv-sheet-link").length }));
  ok(menu.open && menu.links === 4 && /Close/.test(menu.focus || ""), `phone: Menu opens a full-screen index, focus on Close (${JSON.stringify(menu)})`);
  await page.shot("p1-menu");
  await page.key("Escape");
  await wait(500);
  ok(!(await page.count(".nv-sheet")) && /Menu/.test(await page.eval(() => document.activeElement?.textContent || "")), "phone: Escape closes it and focus returns to Menu");

  /* -------------------------------------------------------- calm modes */
  await page.setViewport({ width: 1440, height: 900, dsf: 1 });
  await page.media({ scheme: "light", reduced: true });
  await page.goto("/", { clear: true, idle: 200 });
  await wait(500);
  const rm = await page.eval(() => ({ anim: getComputedStyle(document.querySelector(".op-l1 .op-w")).animationName, field: !!document.querySelector(".op-field"), model: !!document.querySelector(".op-model"), letters: getComputedStyle(document.querySelector(".op-l1 .op-w")).opacity }));
  ok(rm.anim === "none" && !rm.field && !rm.model && rm.letters === "1", `reduced motion: no arrival, no points, the name simply there as letters (${JSON.stringify(rm)})`);
  await page.shot("q-reduced");
  await page.media({ scheme: "light", reduced: false });
  await page.eval(() => localStorage.setItem("experience-mode", "focus"));
  await page.goto("/", { clear: false, idle: 200 });
  await wait(300);
  const fo = await page.eval(() => ({ mode: document.documentElement.dataset.mode, model: !!document.querySelector(".op-model"), letters: getComputedStyle(document.querySelector(".op-l1 .op-w")).opacity }));
  await wait(1500);
  const fo2 = await page.eval(() => getComputedStyle(document.querySelector(".op-l1 .op-w")).opacity);
  ok(fo.mode === "focus" && !fo.model && fo2 === "1", `Focus mode from the first paint: the letters arrive as type, no model (${JSON.stringify(fo)}, then ${fo2})`);
  await page.eval(() => localStorage.removeItem("experience-mode"));

  allErrors.push(...page.errors);
  if (allErrors.length) note("console: " + allErrors.join(" | ").slice(0, 1200));
  ok(allErrors.length === 0, `no console errors across every page load (${allErrors.length})`);
};
