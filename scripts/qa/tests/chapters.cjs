// The story's chapters (/story since 19 Nov: they were the homepage's) + case-study demo + experience + finale, on the production build.
module.exports = async (page, { ok, note, wait }) => {
  await page.setViewport({ width: 1440, height: 900, dsf: 1 });
  await page.media({ scheme: "light" });
  await page.goto("/story", { clear: true, idle: 300 });
  await page.eval(() => sessionStorage.setItem("river-view", "timeline"));
  await page.goto("/story", { idle: 300 });
  await wait(1500);
  // My story: six chapters, arriving at Now — Apple, its mark at the core, the rings in the six colours.
  const rail = await page.eval(() => [...document.querySelectorAll(".path-rail-item")].map((li) => li.textContent.trim()));
  const said = await page.eval(() => document.querySelector("#path ol.sr-only")?.textContent || "");
  ok(rail.length === 6 && /^06\s*Now$/.test(rail[5]) && /AI\/ML evaluation and data science at Apple\./.test(said) && /contract role/i.test(said), `story: six chapters, the last is Now — Apple (${rail.join(" · ")})`);
  const storyAt = async (p) => {
    await page.eval((p) => {
      const st = document.querySelector("#path .sticky").parentElement;
      window.scrollTo({ top: st.getBoundingClientRect().top + scrollY + p * (st.offsetHeight - innerHeight), behavior: "instant" });
    }, p);
    await wait(1700);
    return page.eval(() => {
      const o = document.querySelector(".orbit").getBoundingClientRect();
      const m = document.querySelector(".orbit-now-mark")?.getBoundingClientRect();
      return { x: o.x, y: o.y, w: o.width, mark: +getComputedStyle(document.querySelector(".orbit-now")).opacity, mw: m?.width ?? 0, mh: m?.height ?? 0 };
    });
  };
  const mid = await storyAt(0.5);
  const end = await storyAt(0.97);
  const cx = end.x + end.w / 2;
  const cy = end.y + end.w / 2;
  const core = await page.pixels({ x: cx - end.w * 0.08, y: cy - end.w * 0.08, width: end.w * 0.16, height: end.w * 0.16 });
  const outer = await page.pixels({ x: cx + end.w * (206 / 400) - 8, y: cy - 8, width: 16, height: 16 });
  const markInk = core.ink((l) => l > 0.3);
  const white = core.ink((l) => l > 0.9);
  ok(mid.mark < 0.05 && end.mark > 0.9 && markInk > 0.35 && white < 0.03 && outer.ink((l) => l > 0.25) > 0.08, `story: Apple's mark arrives only at Now (opacity ${mid.mark.toFixed(2)} mid-story → ${end.mark.toFixed(2)}), drawn bare at the core (${(markInk * 100).toFixed(0)}% colour, ${(white * 100).toFixed(1)}% white — no tile), the outer ring drawn (${(outer.ink((l) => l > 0.25) * 100).toFixed(0)}%)`);
  // It fits: a modest share of the orbit, inside the innermost ring with room to spare (it once rendered at half the orbit).
  const share = end.mw / end.w;
  const ring = end.w * ((2 * 76) / 400);
  ok(share > 0.14 && share < 0.24 && end.mh < ring * 0.8, `story: the mark fits inside the innermost ring (${(share * 100).toFixed(0)}% of the orbit; ${Math.round(end.mh)}px tall in a ${Math.round(ring)}px ring)`);
  await page.shot("story-now");
  await page.media({ scheme: "light", reduced: true });
  await page.goto("/story", { idle: 300 });
  await wait(900);
  const calmStory = await page.eval(() => [...document.querySelectorAll("#path ol:not(.sr-only) > li")].map((li) => li.querySelector(".eyebrow")?.textContent.trim()));
  ok(calmStory.length === 6 && calmStory[5] === "06 — Now", `story, reduced motion: all six chapters, in order, ending at Now (${calmStory.join(" · ")})`);
  await page.media({ scheme: "light", reduced: false });
  await page.goto("/story", { idle: 300 });
  await wait(1500);
  // Career river (the full suite is river.cjs; this is the smoke check)
  await page.eval(() => document.getElementById("career").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(1100);
  const card = () => page.eval(() => document.querySelector(".rv-card[data-active]")?.innerText || "");
  const hud0 = await card();
  ok(/AI\/ML Evaluation Engineer & Data Scientist/.test(hud0) && /Contract role/.test(hud0), "career: Apple leads, engagement stated");
  const title = () => page.eval(() => document.querySelector(".rv-card[data-active] .rv-card-title")?.textContent);
  const t0 = await title();
  await page.focus(".rv-stage");
  await page.key("ArrowLeft");
  await wait(900);
  const t1 = await title();
  ok(t1 && t1 !== t0, `career: the left arrow goes back in time (${t0} → ${t1})`);
  const st = await page.box(".rv-stage");
  await page.mouse.move(st.x + st.width * 0.25, st.y + st.height * 0.8);
  await page.mouse.press();
  await page.mouse.move(st.x + st.width * 0.7, st.y + st.height * 0.8, { steps: 14 });
  await page.mouse.release();
  await wait(1100);
  const t2 = await title();
  ok(t2 !== t1, `career: dragging travels (${t1} → ${t2})`);
  ok((await page.count(".rv-tl-line")) === 16, "career: the river draws every chapter");
  await page.shot("career-river");
  await page.goto("/lab/instruments", { idle: 300 });
  // Proof lab
  await page.eval(() => document.getElementById("proof").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(1000);
  note("controls in #proof: " + JSON.stringify(await page.eval(() => [...document.querySelectorAll("#proof [role=slider]")].map((e) => `${e.tagName}:${e.getAttribute("aria-label")}:${e.getBoundingClientRect().width}x${e.getBoundingClientRect().height}`))));
  const k0 = await page.attr({ role: "slider", name: "Context length" }, "aria-valuenow");
  try { await page.focus({ role: "slider", name: "Context length" }); } catch (e) { note("focus dial failed: " + e.message); }
  await page.key("ArrowRight");
  await page.key("ArrowRight");
  await wait(400);
  const k1 = await page.attr({ role: "slider", name: "Context length" }, "aria-valuenow");
  ok(k0 !== k1, `lab: the context dial turns (${k0} → ${k1})`);
  await page.click({ role: "radio", name: "Latency", exact: true }, { wait: 400 });
  await page.click({ role: "radio", name: "P50 / P95 / P99", exact: true }, { wait: 800 });
  await page.shot("lab-latency");
  try { await page.focus({ role: "slider", name: "Depth into the model" }); } catch (e) { note("focus depth failed: " + e.message); }
  for (let k = 0; k < 3; k++) { await page.key("ArrowRight"); await wait(400); }
  await wait(800);
  const grouped = await page.find({ role: "switch", name: "Grouped by PDB identity" });
  ok(!!grouped, "lab: the descent reaches the evaluation level");
  if (grouped) await page.click({ role: "switch", name: "Grouped by PDB identity" }, { wait: 900 });
  await page.shot("lab-dive");
  const meter = (await page.eval(() => document.querySelector("[aria-label$='go to the through-line']")?.getAttribute("aria-label"))) || "";
  ok(/^[3-5] of 5/.test(meter), `lab: using the instruments uncovers principles (${meter.split(" — ")[0]})`);
  await page.eval(() => document.getElementById("through-line").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(900);
  const lit = await page.count(".tl-label[data-on], .tl-label[data-lit], [data-thread-on]");
  note(`through-line elements lit (selector guess): ${lit}`);
  if (await page.find(".tl-reveal")) await page.click(".tl-reveal", { wait: 1100 });
  await page.shot("through-line");
  ok(/Define success|define success/i.test((await page.text("#through-line")) || ""), "through-line: principles read out after discovery");
  // Defect lab
  await page.goto("/work/production-ocr", { idle: 300 });
  await wait(1200);
  await page.eval(() => document.querySelector(".dl")?.scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(700);
  await page.click({ role: "button", name: "Smudge", exact: true }, { wait: 300 });
  const chId = await page.eval(() => { const c = [...document.querySelectorAll('.dl-char[tabindex="0"]')][1]; if (!c) return null; c.setAttribute("data-qa", "ch1"); return "ch1"; });
  if (chId) await page.click('[data-qa="ch1"]', { wait: 800 });
  ok((await page.count('.dl-char[data-defect="smudge"]')) === 1, "defect lab: a selected defect lands on the chosen character");
  await page.shot("defect");
  await page.click({ role: "button", name: "Clean label" }, { wait: 500 });
  ok((await page.count(".dl-char[data-defect]")) === 0, "defect lab: Clean label resets it");
  // Experience: leadership + education
  await page.goto("/experience", { idle: 300 });
  await wait(1500);
  await page.eval(() => document.querySelector(".lead")?.scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(1200);
  const tab = await page.find({ role: "tab", name: "Founder, Erudite Assist" });
  if (tab) await page.click({ role: "tab", name: "Founder, Erudite Assist" }, { wait: 1500 });
  ok(/300\+ hours/.test((await page.text(".lead-panel")) || ""), "leadership: choosing a role re-forms the light and its story");
  await page.shot("lead");
  await page.eval(() => document.querySelector(".edu")?.scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(1200);
  // Six layers overlap: lift IGCSE where it shows, as a visitor would (its centre sits under the layers above).
  const at = await page.eval(() => {
    const el = document.getElementById("edu-tab-igcse");
    const b = el.getBoundingClientRect();
    for (let gy = 0.04; gy < 1; gy += 0.04)
      for (let gx = 0.04; gx < 1; gx += 0.04) {
        const hit = document.elementFromPoint(b.left + b.width * gx, b.top + b.height * gy);
        if (hit && (hit === el || el.contains(hit))) return { x: b.left + b.width * gx, y: b.top + b.height * gy };
      }
    return null;
  });
  if (at) {
    await page.mouse.click(at.x, at.y);
    await wait(1200);
  }
  const grades = await page.count(".edu-grades li");
  ok(grades === 11 && /8 A\* and 3 A/.test((await page.text(".edu-panel")) || ""), `education: lifting IGCSE shows the 11 grades (${grades})`);
  await page.shot("edu");
  // Finale
  await page.goto("/contact", { idle: 300 });
  await wait(2500);
  const fc = await page.box(".finale-canvas");
  if (fc) {
    await page.mouse.click(fc.x + fc.width / 2, fc.y + fc.height / 2);
    await wait(1500);
    await page.mouse.click(fc.x + fc.width / 2, fc.y + fc.height / 2);
    await wait(2200);
  }
  const hrefs = await page.eval(() => [...document.querySelectorAll(".finale-node")].map((e) => e.getAttribute("href")));
  ok(hrefs.length === 3 && hrefs.some((h) => h.includes("linkedin.com")) && hrefs.some((h) => h.startsWith("mailto:")) && hrefs.some((h) => h.includes("github.com")), `finale: two taps form the network of real links (${hrefs.length})`);
  await page.shot("finale");
  if (page.errors.length) note("errors: " + page.errors.join(" | ").slice(0, 800));
};
