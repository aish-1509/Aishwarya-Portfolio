// A small in-process browser harness: Electron + its built-in DevTools protocol
// (webContents.debugger), so no debugging port is needed inside the sandbox.
// Usage: PROD=1 Electron scripts/qa/run.cjs <test.cjs> [outDir]
const { app, BrowserWindow } = require("electron");
const fs = require("fs");
const path = require("path");

app.commandLine.appendSwitch("no-sandbox");
// A writable profile (the default one is outside the sandbox; storage calls would stall).
// One profile per copy of the project, so two copies can be tested at once.
const PROJECT_NAME = path.basename(path.resolve(__dirname, "../.."));
const PROFILE = process.env.QA_PROFILE || (PROJECT_NAME === "aishwarya-portfolio" ? "/tmp/aa-e/profile" : `/tmp/aa-e/profile-${PROJECT_NAME}`);
fs.mkdirSync(PROFILE, { recursive: true });
app.setPath("userData", PROFILE);
app.setPath("sessionData", PROFILE);
app.commandLine.appendSwitch("in-process-gpu");
app.commandLine.appendSwitch("enable-features", "NetworkServiceInProcess,NetworkServiceInProcess2");
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
// A hidden window must still render at full rate (no occlusion / background throttling).
app.commandLine.appendSwitch("disable-renderer-backgrounding");
app.commandLine.appendSwitch("disable-backgrounding-occluded-windows");
app.commandLine.appendSwitch("disable-background-timer-throttling");
app.commandLine.appendSwitch("disable-features", "CalculateNativeWinOcclusion,IntensiveWakeUpThrottling");
// All traffic goes through the session's proxy (as curl does) — loopback included.
const PROXY = process.env.HTTP_PROXY || process.env.http_proxy;
if (PROXY) {
  app.commandLine.appendSwitch("proxy-server", PROXY);
  app.commandLine.appendSwitch("proxy-bypass-list", "<-loopback>");
}

const testFile = path.resolve(process.argv[2] || "");
const OUT = path.resolve(process.argv[3] || path.join("/tmp/aa-e/out", path.basename(testFile, ".cjs")));
fs.mkdirSync(OUT, { recursive: true });
let BASE = process.env.BASE || "http://localhost:3000";
let dbgLog = () => {};

process.on("unhandledRejection", (e) => {
  console.log("UNHANDLED", e && e.stack ? e.stack : String(e));
});

app.whenReady().then(async () => {
  let server = null;
  if (process.env.PROD) {
    const t0 = Date.now();
    server = await require(require("path").join(__dirname, "serve.cjs")).startServer();
    BASE = server.base;
    console.log(`· in-process production server ready in ${Date.now() - t0} ms at ${BASE}`);
  }
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    show: false,
    paintWhenInitiallyHidden: true,
    webPreferences: { backgroundThrottling: false, contextIsolation: true },
  });
  const wc = win.webContents;
  wc.on("render-process-gone", (_e, d) => console.log("RENDERER GONE", JSON.stringify(d)));
  wc.on("did-fail-load", (_e, code, desc, url) => console.log("FAIL LOAD", code, desc, url));
  dbgLog = (m) => process.env.DEBUG && console.log("[dbg]", m);
  await win.loadURL("about:blank");
  const dbg = wc.debugger;
  dbg.attach("1.3");
  const send = (m, p = {}) => { dbgLog(m); return dbg.sendCommand(m, p); };
  const errors = [];
  let inflight = 0;
  let lastNet = Date.now();
  let loadFired = false;
  dbg.on("message", (_e, method, params) => {
    if (method === "Runtime.exceptionThrown") {
      const d = params.exceptionDetails || {};
      errors.push("EXC " + (d.exception?.description || d.text || "").slice(0, 400) + ` @ ${d.url || "?"}:${d.lineNumber}:${d.columnNumber}`);
    }
    if (method === "Runtime.consoleAPICalled" && params.type === "error")
      errors.push("ERR " + params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 400));
    if (method === "Log.entryAdded" && params.entry.level === "error" && !/favicon|ERR_ABORTED|webpack-hmr|_next\/webpack/.test(params.entry.url || "")) errors.push("LOG " + (params.entry.text || "").slice(0, 300) + " " + (params.entry.url || ""));
    if (method === "Network.requestWillBeSent") {
      inflight++;
      lastNet = Date.now();
    }
    if (method === "Network.loadingFinished" || method === "Network.loadingFailed") {
      inflight = Math.max(0, inflight - 1);
      lastNet = Date.now();
    }
    if (method === "Page.loadEventFired") loadFired = true;
  });
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Log.enable");
  await send("Network.enable");
  await send("Performance.enable");
  // A hidden window loses focus and Chromium then throttles its frames after a resize; keep the page "focused".
  await send("Emulation.setFocusEmulationEnabled", { enabled: true }).catch(() => {});

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let vp = { width: 1440, height: 900, dsf: 2, mobile: false };

  const page = {
    BASE,
    OUT,
    errors,
    wait,
    send,
    async setViewport(v) {
      vp = { dsf: 2, mobile: false, ...v };
      win.setContentSize(vp.width, vp.height);
      await send("Emulation.setDeviceMetricsOverride", { width: vp.width, height: vp.height, deviceScaleFactor: vp.dsf, mobile: vp.mobile });
      await send("Emulation.setTouchEmulationEnabled", vp.mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
      await page.frames(); // let frame delivery recover before anything is measured
      if (vp.mobile) await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" });
      else await send("Emulation.setUserAgentOverride", { userAgent: wc.getUserAgent() });
    },
    async revealScene(id) {
      // A direct anchor can first point to a server-rendered preview. Approach it like a visitor.
      const limit = Date.now() + 10000;
      while (Date.now() < limit) {
        const ready = await page.eval((id) => {
          const scene = document.getElementById(id);
          scene?.scrollIntoView({ behavior: "instant", block: "center" });
          return !!scene && !scene.classList.contains("memory-preview");
        }, id);
        if (ready) return;
        await wait(100);
      }
      throw new Error("Scene did not load: " + id);
    },
    async media({ scheme = "light", reduced = false } = {}) {
      await send("Emulation.setEmulatedMedia", {
        features: [
          { name: "prefers-color-scheme", value: scheme },
          { name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" },
        ],
      });
    },
    /** Wait until the page is producing frames at a normal rate again (≥ 24 in 400 ms, up to ~6 s). */
    async frames() {
      for (let i = 0; i < 15; i++) {
        const n = await Promise.race([
          page
            .eval(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 400) requestAnimationFrame(f); else res(n); }; requestAnimationFrame(f); }))
            .catch(() => 0),
          wait(1200).then(() => -1), // scripts disabled (no-JS checks): nothing to wait for
        ]);
        if (n === -1) return 0;
        if (n >= 24) return n;
      }
      return 0;
    },
    async goto(url, { idle = 600, timeout = 60000, clear = false } = {}) {
      const full = url.startsWith("http") ? url : BASE + url;
      if (clear) {
        await send("Page.navigate", { url: BASE + "/robots.txt" });
        await wait(400);
        await page.eval(() => {
          try {
            localStorage.clear();
          } catch {}
        });
      }
      loadFired = false;
      errors.length = 0;
      const t0 = Date.now();
      await send("Page.navigate", { url: full });
      while (!loadFired && Date.now() - t0 < timeout) await wait(50);
      // network idle: nothing in flight for `idle` ms
      while (Date.now() - t0 < timeout && (inflight > 0 || Date.now() - lastNet < idle)) await wait(50);
      await page.frames();
      return Date.now() - t0;
    },
    async eval(fn, ...args) {
      const expression = typeof fn === "function" ? `(${fn.toString()})(...${JSON.stringify(args)})` : fn;
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error("eval: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    },
    async shot(name, opts = {}) {
      // Electron's capturePage: CDP's Page.captureScreenshot stalls frame production on WebGL pages.
      const rect = opts.clip ? { x: Math.round(opts.clip.x), y: Math.round(opts.clip.y), width: Math.round(opts.clip.width), height: Math.round(opts.clip.height) } : undefined;
      const img = await wc.capturePage(rect);
      const file = path.join(OUT, name.endsWith(".png") ? name : name + ".png");
      fs.writeFileSync(file, img.toPNG());
      return file;
    },
    async raw(opts = {}) {
      const c = opts.clip;
      const img = await wc.capturePage(c ? { x: Math.round(c.x), y: Math.round(c.y), width: Math.round(c.width), height: Math.round(c.height) } : undefined);
      return img.toPNG().toString("base64");
    },
    // What's on screen in a CSS-px rect, as luminance (0–1) — for "is there ink here?" checks on canvas/WebGL content.
    // ink(pred) = the share of pixels the predicate accepts.
    async pixels(clip) {
      const r = { x: Math.round(clip.x), y: Math.round(clip.y), width: Math.max(1, Math.round(clip.width)), height: Math.max(1, Math.round(clip.height)) };
      const img = await wc.capturePage(r);
      const size = img.getSize();
      const buf = img.toBitmap(); // BGRA, device pixels
      const s = Math.sqrt(buf.length / 4 / Math.max(1, size.width * size.height));
      const w = Math.round(size.width * s);
      const h = Math.round(size.height * s);
      const lum = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) lum[i] = (0.0722 * buf[i * 4] + 0.7152 * buf[i * 4 + 1] + 0.2126 * buf[i * 4 + 2]) / 255;
      return {
        w,
        h,
        lum,
        ink(pred) {
          let n = 0;
          for (let i = 0; i < lum.length; i++) if (pred(lum[i])) n++;
          return n / Math.max(1, lum.length);
        },
      };
    },
    mouse: {
      x: 0,
      y: 0,
      down: false,
      async move(x, y, { steps = 1 } = {}) {
        const sx = this.x;
        const sy = this.y;
        for (let i = 1; i <= steps; i++) {
          const nx = sx + ((x - sx) * i) / steps;
          const ny = sy + ((y - sy) * i) / steps;
          await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: nx, y: ny, button: this.down ? "left" : "none", buttons: this.down ? 1 : 0 });
          if (steps > 1) await wait(16);
        }
        this.x = x;
        this.y = y;
      },
      async press() {
        this.down = true;
        await send("Input.dispatchMouseEvent", { type: "mousePressed", x: this.x, y: this.y, button: "left", buttons: 1, clickCount: 1 });
      },
      async release() {
        this.down = false;
        await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: this.x, y: this.y, button: "left", buttons: 0, clickCount: 1 });
      },
      async click(x, y) {
        await this.move(x, y);
        await this.press();
        await wait(40);
        await this.release();
      },
    },
    async tap(x, y) {
      await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      await wait(60);
      await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    },
    async key(k, mods = 0) {
      const map = { ArrowRight: 39, ArrowLeft: 37, ArrowUp: 38, ArrowDown: 40, Enter: 13, Escape: 27, Tab: 9, Home: 36, End: 35, " ": 32, k: 75 };
      const code = k.length === 1 ? (k === " " ? "Space" : "Key" + k.toUpperCase()) : k;
      const base = { key: k, code, windowsVirtualKeyCode: map[k] || (k.length === 1 ? k.toUpperCase().charCodeAt(0) : 0), modifiers: mods };
      await send("Input.dispatchKeyEvent", { type: k.length === 1 && !mods ? "keyDown" : "rawKeyDown", ...base, ...(k.length === 1 && !mods ? { text: k } : {}) });
      await send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
    },
    async type(text) {
      await send("Input.insertText", { text });
    },
    /** Find an element by CSS, or by role+name ({role, name, exact}); returns a handle id (data-qa). */
    async find(q) {
      return page.eval((q) => {
        const vis = (el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
        };
        const nameOf = (el) => {
          if (el.getAttribute("aria-label")) return el.getAttribute("aria-label");
          const lb = el.getAttribute("aria-labelledby");
          if (lb) return lb.split(" ").map((id) => document.getElementById(id)?.textContent || "").join(" ");
          return el.textContent || el.value || "";
        };
        let list;
        if (typeof q === "string") list = [...document.querySelectorAll(q)];
        else {
          const sel = {
            button: "button, [role=button]",
            link: "a[href]",
            radio: "[role=radio], input[type=radio]",
            slider: "[role=slider], input[type=range]",
            switch: "[role=switch]",
            tab: "[role=tab]",
            dialog: "[role=dialog], dialog[open]",
          }[q.role] || `[role=${q.role}]`;
          const want = (q.name || "").replace(/\s+/g, " ").trim().toLowerCase();
          list = [...document.querySelectorAll(sel)].filter((el) => {
            if (el.matches("button, [role=button]") && q.role !== "button" && !el.matches(`[role=${q.role}]`)) return false;
            const n = nameOf(el).replace(/\s+/g, " ").trim().toLowerCase();
            if (!want) return true;
            if (q.regex) return new RegExp(q.name, "i").test(nameOf(el).replace(/\s+/g, " ").trim());
            return q.exact ? n === want : n.includes(want);
          });
        }
        const el = list.find(vis) || list[0];
        if (!el) return null;
        const id = "qa" + Math.random().toString(36).slice(2, 8);
        el.setAttribute("data-qa", id);
        return id;
      }, q);
    },
    /** Poll for an element (things mount as they scroll into view). */
    async waitFor(q, timeout = 4000) {
      const t0 = Date.now();
      let id = await page.find(q);
      while (!id && Date.now() - t0 < timeout) {
        await wait(100);
        id = await page.find(q);
      }
      return id;
    },
    async box(q, { scroll = false } = {}) {
      const id = await page.waitFor(q, 2500);
      if (!id) return null;
      return page.eval(
        (id, scroll) => {
          const el = document.querySelector(`[data-qa="${id}"]`);
          if (scroll) el.scrollIntoView({ block: "center", behavior: "instant" });
          const r = el.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height, id };
        },
        id,
        scroll,
      );
    },
    async click(q, { wait: w = 0 } = {}) {
      const b = await page.box(q, { scroll: true });
      if (!b) throw new Error("click: not found " + JSON.stringify(q));
      await wait(250);
      const b2 = await page.eval((id) => {
        const r = document.querySelector(`[data-qa="${id}"]`).getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      }, b.id);
      await page.mouse.click(b2.x + b2.width / 2, b2.y + b2.height / 2);
      if (w) await wait(w);
      return b2;
    },
    async focus(q) {
      const id = await page.waitFor(q, 2500);
      if (!id) throw new Error("focus: not found " + JSON.stringify(q));
      await page.eval((id) => document.querySelector(`[data-qa="${id}"]`).focus(), id);
      return id;
    },
    async attr(q, name) {
      const id = await page.find(q);
      if (!id) return null;
      return page.eval((id, name) => document.querySelector(`[data-qa="${id}"]`).getAttribute(name), id, name);
    },
    async text(q) {
      const id = await page.find(q);
      if (!id) return null;
      return page.eval((id) => document.querySelector(`[data-qa="${id}"]`).innerText, id);
    },
    async count(sel) {
      return page.eval((sel) => document.querySelectorAll(sel).length, sel);
    },
    async scrollTo(y) {
      await page.eval((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
    },
    /** Frame-time sampling for `ms`: returns fps, p95 frame time, long frames. */
    async fps(ms = 1500, during) {
      const p = page.eval((ms) => {
        return new Promise((res) => {
          const t = [];
          let last = performance.now();
          const t0 = last;
          const f = (now) => {
            t.push(now - last);
            last = now;
            if (now - t0 < ms) requestAnimationFrame(f);
            else {
              t.shift();
              const s = [...t].sort((a, b) => a - b);
              res({ frames: t.length, fps: Math.round((t.length * 1000) / (now - t0)), p95: +s[Math.floor(s.length * 0.95)]?.toFixed(1), max: +s[s.length - 1]?.toFixed(1), long: t.filter((x) => x > 34).length });
            }
          };
          requestAnimationFrame(f);
        });
      }, ms);
      if (during) await during();
      return p;
    },
  };

  const results = { pass: [], fail: [], notes: [] };
  const ok = (c, m) => {
    (c ? results.pass : results.fail).push(m);
    console.log((c ? "✓ " : "✗ ") + m);
  };
  const note = (m) => {
    results.notes.push(m);
    console.log("· " + m);
  };
  await page.setViewport({ width: 1440, height: 900 });
  // Hide the Next dev indicator in screenshots.
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='nextjs-portal{display:none!important}';document.head.appendChild(s)})`,
  });
  try {
    const test = require(testFile);
    await test(page, { ok, note, wait, fs, path });
  } catch (e) {
    console.log("TEST CRASH", e.stack || String(e));
    results.fail.push("CRASH " + String(e.message || e));
  }
  if (server) results.notes.push(`server: ${server.stats.requests} requests, ${(server.stats.bytes / 1e6).toFixed(1)} MB, errors: ${server.stats.errors.join(" | ") || "none"}`);
  fs.writeFileSync(path.join(OUT, "results.json"), JSON.stringify(results, null, 2));
  console.log(`\n==== ${results.pass.length} passed, ${results.fail.length} failed ====`);
  app.exit(0);
});
