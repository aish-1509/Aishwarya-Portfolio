import { chromium } from "playwright";

const BASE = process.env.BASE || "http://localhost:3100";
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
const pass = [];
const fail = [];
const ok = (c, m) => (c ? pass : fail).push(m);

// Recruiter entry points and the architecture's keyboard and plain-text views.
{
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto(BASE);
  const cv = p.getByRole("link", { name: "Download résumé", exact: true });
  const response = await ctx.request.get(new URL(await cv.getAttribute("href"), BASE).href);
  ok(response.ok() && (await response.body()).subarray(0, 5).toString() === "%PDF-", "résumé link serves a PDF");
  for (const name of ["GitHub", "LinkedIn", "Email me"]) {
    ok(await p.locator(".hero-shell").getByRole("link", { name, exact: true }).isVisible(), name + " visible from home");
  }
  await p.goto(BASE + "/work/llm-evaluation-panasonic");
  const tabs = p.getByRole("tablist", { name: "Architecture" }).getByRole("tab");
  await tabs.first().focus();
  await p.keyboard.press("ArrowRight");
  await p.waitForFunction(() => document.querySelectorAll('[role="tab"][aria-selected="true"]')[0] === document.activeElement);
  ok(await tabs.nth(1).getAttribute("aria-selected") === "true", "keyboard selects the next architecture");
  await p.getByText("Read the architecture as text", { exact: true }).click();
  ok(await p.locator("details[open] li").count() > 0, "architecture components have a readable description");
  await ctx.close();
}

// Cursor-only input must move the letters even on a browser without WebGL.
{
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await p.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === "webgl" && this.classList.contains("op-model")) return null;
      return getContext.call(this, type, ...args);
    };
  });
  await p.goto(BASE);
  ok(await p.locator(".op-model").count() === 0, "reduced motion starts with a static name");
  await p.getByRole("button", { name: "Animate name", exact: true }).click();
  await p.locator('.op[data-gl="on"]').waitFor();
  const position = await p.locator(".op-model").evaluate(canvas => {
    const ctx = canvas.getContext("2d");
    const scale = canvas.width / canvas.clientWidth;
    const name = document.querySelector(".op-l1 .op-w").getBoundingClientRect();
    const box = canvas.getBoundingClientRect();
    const x = Math.round((name.left - box.left + name.width * 0.4) * scale);
    const y = Math.round((name.top - box.top + name.height * 0.5) * scale);
    const scan = ctx.getImageData(x, y, 240, 1).data;
    const dot = scan.findIndex((value, i) => i % 4 === 3 && value > 120);
    if (dot === -1) throw new Error("No coloured name particles found");
    return { x: x + Math.floor(dot / 4), y, scale, left: box.left, top: box.top };
  });
  const ink = () => p.locator(".op-model").evaluate((canvas, { x, y }) => {
    const pixels = canvas.getContext("2d").getImageData(x - 6, y - 6, 12, 12).data;
    return pixels.reduce((sum, value, i) => sum + (i % 4 === 3 ? value : 0), 0);
  }, position);
  const before = await ink();
  await p.mouse.move(position.left + position.x / position.scale, position.top + position.y / position.scale);
  await p.waitForTimeout(450);
  ok((await ink()) < before * 0.5, "hover parts the name dots with no click and no WebGL");
  await p.getByRole("button", { name: "Pause name animation" }).click();
  await p.locator(".op-model").waitFor({ state: "detached" });
  ok(await p.locator(".op-name").isVisible(), "pausing restores the readable name");
  await p.close();
}

// ---- 2. Theme toggle + persistence ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  const p = await ctx.newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  const start = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
  ok(start === "light", "theme: starts light under colorScheme=light");
  await p.getByRole("button", { name: /switch to .* theme/i }).first().click();
  await p.waitForFunction(() => document.documentElement.getAttribute("data-theme") === "dark");
  const after = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
  const stored = await p.evaluate(() => localStorage.getItem("theme"));
  ok(after === "dark", "theme: toggle switches to dark");
  ok(stored === "dark", "theme: preference persisted to localStorage");
  await p.reload({ waitUntil: "networkidle" });
  const persisted = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
  ok(persisted === "dark", "theme: preference survives reload");
  await ctx.close();
}

// ---- 3. Mobile menu ----
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.getByRole("button", { name: /open menu/i }).click();
  await p.waitForTimeout(300);
  const dialog = p.getByRole("dialog");
  ok(await dialog.isVisible(), "mobile menu: opens as dialog");
  ok(await dialog.getByRole("link", { name: /Work/ }).isVisible(), "mobile menu: shows nav links");
  await p.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });
  ok((await p.getByRole("dialog").count()) === 0, "mobile menu: Escape closes it");
  await ctx.close();
}

// Plain text on Story remains available with JavaScript disabled.
{
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const p = await ctx.newPage();
  await p.goto(BASE + "/story");
  ok(await p.locator("#path ol > li").count() >= 6, "career chapters rendered without JavaScript");
  await ctx.close();
}

// Visitors who prefer reduced motion can still choose the scroll-driven story.
{
  const p = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 844, height: 390 } });
  await p.goto(BASE + "/story#chapter-rings");
  await p.getByRole("button", { name: "Show chapter rings" }).click();
  const stage = p.locator("#chapter-view .sticky");
  await stage.waitFor();
  for (const chapter of [0, 1, 2, 3, 4, 5, 2]) {
    await stage.evaluate((el, i) => {
      const track = el.parentElement;
      const top = window.scrollY + track.getBoundingClientRect().top;
      window.scrollTo(0, top + ((i + 0.5) / 6) * (track.offsetHeight - window.innerHeight));
    }, chapter);
    await p.waitForFunction(i => {
      const copy = document.querySelector(".path-copy")?.children[i];
      const orbit = document.querySelector(".orbit")?.getBoundingClientRect();
      const mark = document.querySelector(".orbit-now");
      return copy && Number(getComputedStyle(copy).opacity) > 0.95 &&
        orbit && orbit.top >= 0 && orbit.bottom <= innerHeight &&
        mark && (i === 5 ? Number(getComputedStyle(mark).opacity) > 0.95 : Number(getComputedStyle(mark).opacity) < 0.05);
    }, chapter);
  }
  ok(true, "opted-in rings stay pinned through six chapters, arrive at Apple and reverse on scroll");
  await p.getByRole("button", { name: "Read chapters as text" }).click();
  ok(await stage.count() === 0 && await p.locator("#chapter-view ol > li").count() === 6, "chapter rings switch back to all six readable chapters");
  await p.close();
}

// A closing Motion layer must keep its active chapter until its exit completes.
{
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const exceptions = [];
  p.on("pageerror", (error) => exceptions.push(error.message));
  await p.goto(BASE + "/experience#chapter-apple");
  const chapter = p.locator("article.chapter");
  await chapter.waitFor();
  await p.keyboard.press("Escape");
  await chapter.waitFor({ state: "detached" });
  ok(exceptions.length === 0, "Apple chapter closes without a render error");
  await p.close();
}

await browser.close();

console.log("\n==== INTERACTION TESTS ====");
pass.forEach((m) => console.log("✓ " + m));
fail.forEach((m) => console.log("✗ " + m));
console.log(`\n${pass.length} passed, ${fail.length} failed`);
process.exit(fail.length ? 1 : 0);
