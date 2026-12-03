// Performance, measured (9 Nov 2026) — Core Web Vitals and smoothness on the production build, for the homepage,
// /story (the parts the homepage held until 19 Nov) and /roots, on a desktop (no CPU throttling) and on a phone-sized viewport with the CPU slowed 4× (a mid-range phone,
// roughly). What it measures, and how:
//   LCP  — the last largest-contentful-paint entry before any input;
//   CLS  — layout shifts without recent input, grouped in session windows (1 s gap, 5 s cap), the largest window;
//   INP  — Event Timing: real clicks and taps (CDP input, so the browser treats them as the user's) on the page's
//          interactions; with fewer than 50 interactions INP is the slowest one;
//   long tasks — main-thread tasks over 50 ms during load (their time beyond 50 ms summed: a TBT-like figure);
//   bytes — every resource the load fetched (decoded body sizes), by type;
//   frames — rAF frame times while the page scrolls through its story.
// Limits, said plainly: the server is in-process (no network latency, no bandwidth limit), so LCP here is the
// render cost only — the bytes are reported so download time can be estimated separately; the GPU is Electron's
// in-process one in a hidden window, not a phone's. Targets: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
const OBSERVE = `(() => {
  const P = (window.__perf = { lcp: [], shifts: [], long: [], events: [], fcp: 0 });
  const po = (type, fn, opts = {}) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...opts }); } catch {} };
  po("largest-contentful-paint", (e) => P.lcp.push({ t: e.startTime, size: e.size, el: e.element ? (e.element.tagName + "." + String(e.element.className || "").split(" ")[0]).slice(0, 60) : "" }));
  po("layout-shift", (e) => { if (!e.hadRecentInput) P.shifts.push({ t: e.startTime, v: e.value, src: (e.sources || []).map((s) => s.node ? (s.node.tagName + "." + String(s.node.className || "").split(" ")[0]).slice(0, 50) : "").join(",") }); });
  po("longtask", (e) => P.long.push({ t: e.startTime, d: e.duration }));
  po("paint", (e) => { if (e.name === "first-contentful-paint") P.fcp = e.startTime; });
  po("event", (e) => { if (e.interactionId) P.events.push({ id: e.interactionId, name: e.name, d: e.duration, t: e.startTime, target: e.target ? (e.target.tagName + "." + String(e.target.className || "").split(" ")[0]).slice(0, 50) : "" }); }, { durationThreshold: 16 });
})();`;

module.exports = async (page, { ok, note, wait }) => {
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: OBSERVE });
  const read = () => page.eval(() => JSON.parse(JSON.stringify(window.__perf)));
  const cls = (shifts) => {
    let best = 0, cur = 0, start = 0, last = -1e9;
    for (const s of shifts) {
      if (s.t - last > 1000 || s.t - start > 5000) { cur = 0; start = s.t; }
      cur += s.v; last = s.t; best = Math.max(best, cur);
    }
    return best;
  };
  const bytes = () =>
    page.eval(() => {
      const by = {};
      let n = 0;
      for (const r of performance.getEntriesByType("resource")) {
        const k = r.initiatorType === "img" || /\.(jpe?g|png|webp|avif)/.test(r.name) ? "image" : r.initiatorType === "script" || /\.js(\?|$)/.test(r.name) ? "script" : /\.css/.test(r.name) ? "css" : /\.(woff2?|ttf)/.test(r.name) ? "font" : /\.(mp4|webm)/.test(r.name) ? "media" : "other";
        by[k] = (by[k] || 0) + (r.decodedBodySize || r.encodedBodySize || 0);
        n++;
      }
      const nav = performance.getEntriesByType("navigation")[0];
      by.html = nav ? nav.decodedBodySize || 0 : 0;
      return { by, n };
    });
  const kb = (b) => `${Math.round(b / 1024)} KB`;
  const report = {};

  const run = async (label, url, vp, cpu, interact) => {
    await page.setViewport(vp);
    await page.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    // A fresh visit: what was opened in the last run is kept for the visit (sessionStorage), by design.
    await page.goto("/robots.txt");
    await page.eval(() => sessionStorage.clear());
    await page.goto(url, { clear: true, idle: 1200 });
    await wait(3000);
    const load = await read();
    const lcp = load.lcp.length ? load.lcp[load.lcp.length - 1] : null;
    const tbt = load.long.filter((l) => l.t > load.fcp).reduce((s, l) => s + Math.max(0, l.d - 50), 0);
    const b = await bytes();
    const total = Object.values(b.by).reduce((s, v) => s + v, 0);
    // Interactions.
    const before = (await read()).events.length;
    if (interact) await interact();
    await wait(800);
    const after = await read();
    const ev = after.events.slice(before);
    const perInteraction = {};
    for (const e of ev) perInteraction[e.id] = Math.max(perInteraction[e.id] || 0, e.d);
    const durs = Object.values(perInteraction).sort((x, y) => y - x);
    const worst = ev.sort((x, y) => y.d - x.d)[0];
    const inp = durs[0] ?? null;
    const shiftsAll = cls(after.shifts);
    const r = {
      fcp: Math.round(load.fcp),
      lcp: lcp ? Math.round(lcp.t) : null,
      lcpEl: lcp?.el,
      cls: +shiftsAll.toFixed(4),
      tbt: Math.round(tbt),
      longTasks: load.long.length,
      bytes: Object.fromEntries(Object.entries(b.by).map(([k, v]) => [k, kb(v)])),
      total: kb(total),
      requests: b.n,
      interactions: durs.length,
      inp: inp !== null ? Math.round(inp) : null,
      inpOn: worst ? `${worst.name} on ${worst.target}` : null,
      p75: durs.length ? Math.round(durs[Math.floor(durs.length * 0.25)]) : null,
    };
    report[label] = r;
    note(`${label}: ${JSON.stringify(r)}`);
    if (after.shifts.length) note(`${label}: shifts — ${after.shifts.filter((s) => s.v > 0.001).slice(0, 6).map((s) => `${s.v.toFixed(4)} @${Math.round(s.t)}ms ${s.src}`).join(" · ") || "all tiny"}`);
    ok(r.lcp !== null && r.lcp <= 2500, `${label}: LCP ${r.lcp} ms (≤ 2500 ms; render only, no network latency) — ${r.lcpEl}`);
    ok(r.cls <= 0.1, `${label}: CLS ${r.cls} (≤ 0.1)`);
    if (interact) ok(r.inp !== null && r.inp <= 200, `${label}: INP ${r.inp} ms over ${r.interactions} interactions (≤ 200 ms) — slowest: ${r.inpOn}`);
    await page.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    return r;
  };

  const desktop = { width: 1440, height: 900 };
  const phone = { width: 390, height: 844, mobile: true, dsf: 3 };

  // Clicks a visitor would make on /roots, in story order (each scrolled to first, as a visitor would).
  const tryClick = async (q, w = 450) => {
    try {
      await page.click(q);
      await wait(w);
    } catch {
      note(`(not found: ${JSON.stringify(q)})`);
    }
  };
  const rootsClicks = async () => {
    await tryClick({ role: "button", name: "Light every place" }, 900);
    await tryClick({ role: "button", name: "Open the temple doors" }, 900);
    await tryClick({ role: "button", name: "Bloom the lotus" }, 900);
    await tryClick({ role: "radio", name: "Family" });
    await tryClick({ role: "radio", name: "All" });
    await tryClick({ role: "button", name: "Light the lamp" }, 900);
    await tryClick(".idli-btn", 900);
    await tryClick({ role: "button", name: "Bloom the hibiscus" }, 900);
    await tryClick({ role: "button", name: "Pick this leaf" });
    await tryClick({ role: "button", name: "Pick this leaf" });
    await tryClick(".room-flowers .fpick-btn:nth-child(2)");
    await tryClick({ role: "button", name: "Grind" });
    await tryClick(".sambar .bath-btn");
    await tryClick({ role: "button", name: "Lift the lid of the spice box" }, 900);
    await tryClick({ role: "button", name: "Serve everything" }, 900);
    await tryClick('.room[data-room="pooja"] .lamplight-btn', 900);
    await tryClick({ role: "button", name: "Ring the bell" });
  };
  // The homepage (19 Nov): the opening's own controls. The river's views moved with it to /story.
  const homeClicks = async () => {
    await tryClick({ role: "button", name: "Retrain" }, 900);
    await tryClick({ role: "button", name: "Scatter the name" }, 900);
  };
  const storyClicks = async () => {
    await tryClick({ role: "button", name: "Timeline view" }, 900);
    await tryClick({ role: "button", name: "List view" }, 900);
  };

  await run("/ desktop", "/", desktop, 1, homeClicks);
  await run("/story desktop", "/story", desktop, 1, storyClicks);
  await run("/roots desktop", "/roots", desktop, 1, rootsClicks);
  await run("/ phone, CPU ×4", "/", phone, 4, homeClicks);
  await run("/story phone, CPU ×4", "/story", phone, 4, storyClicks);
  await run("/roots phone, CPU ×4", "/roots", phone, 4, rootsClicks);

  // Smoothness while the story scrolls: the atlas journey and the house, at desktop size, unthrottled.
  await page.setViewport(desktop);
  await page.goto("/roots", { clear: true, idle: 1200 });
  await wait(1500);
  for (const [from, to, label] of [
    ["#woraiyur-step", "#beginnings", "the atlas journey (Woraiyur → Bangalore)"],
    ["#belonging", "#becoming", "the house, room by room"],
  ]) {
    const span = await page.eval((a, b) => [document.querySelector(a).getBoundingClientRect().top + scrollY, document.querySelector(b).getBoundingClientRect().top + scrollY], from, to);
    await page.eval((y) => window.scrollTo({ top: y, behavior: "instant" }), span[0]);
    await wait(1200);
    const ms = 6000;
    const f = await page.fps(ms, () =>
      page.eval(
        (y0, y1, ms) =>
          new Promise((res) => {
            const t0 = performance.now();
            const step = (now) => {
              const k = Math.min(1, (now - t0) / ms);
              window.scrollTo({ top: y0 + (y1 - y0) * k, behavior: "instant" });
              if (k < 1) requestAnimationFrame(step);
              else res();
            };
            requestAnimationFrame(step);
          }),
        span[0],
        span[1],
        ms - 200,
      ),
    );
    report[`scroll: ${label}`] = f;
    note(`scrolling ${label}: ${JSON.stringify(f)}`);
    ok(f.fps >= 50 && f.long <= Math.ceil(f.frames * 0.03), `scrolling ${label}: ${f.fps} fps, p95 frame ${f.p95} ms, ${f.long} long frames of ${f.frames} (≥ 50 fps; ≤ 3% over 34 ms)`);
  }
  require("fs").writeFileSync(require("path").join(page.OUT, "perf.json"), JSON.stringify(report, null, 2));
};
