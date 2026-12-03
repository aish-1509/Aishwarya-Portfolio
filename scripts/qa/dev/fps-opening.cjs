// Dev: frame times while the pointer sweeps the name at large sizes (the name's points scale with its size).
module.exports = async (page, { ok, wait }) => {
  for (const [w, h] of [[2560, 1440], [1830, 1044]]) {
    await page.setViewport({ width: w, height: h });
    await page.goto("/", { clear: true, idle: 3800 });
    const r = await page.eval(() => { const b = document.querySelector(".op-l1 .op-w").getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });
    await page.eval(() => { window.__ft = []; let last = performance.now(); const tick = (t) => { window.__ft.push(t - last); last = t; if (window.__ft.length < 400) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    for (let i = 0; i <= 40; i++) await page.mouse.move(r.x + (r.w * i) / 40, r.y + r.h * (0.3 + 0.4 * Math.sin(i / 4)), { steps: 2 });
    await page.mouse.press(); for (let i = 0; i <= 20; i++) await page.mouse.move(r.x + r.w * (1 - i / 20), r.y + r.h * 0.6, { steps: 2 }); await page.mouse.release();
    await wait(800);
    const ft = (await page.eval(() => window.__ft.slice(5))).sort((a, b) => a - b);
    const p95 = ft[Math.floor(ft.length * 0.95)], med = ft[Math.floor(ft.length / 2)];
    const pts = await page.eval(() => document.querySelector(".op-signal")?.textContent || "");
    ok(p95 <= 22, `${w}×${h}: sweeping and dragging the name — median ${med.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms (${ft.length} frames) · ${pts.trim().slice(0, 50)}`);
  }
};
