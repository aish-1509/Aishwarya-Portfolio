import { chromium } from "playwright";

const BASE = process.env.BASE || "http://localhost:3100";
const browser = await chromium.launch({ channel: "chrome" });
const pass = [];
const fail = [];
const ok = (c, m) => (c ? pass : fail).push(m);

// Recruiter entry points and the architecture's keyboard and plain-text views.
{
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto(BASE);
  const cv = p.getByRole("link", { name: "Download résumé" });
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

// ---- 2. Theme toggle + persistence ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  const p = await ctx.newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  const start = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
  ok(start === "light", "theme: starts light under colorScheme=light");
  await p.getByRole("button", { name: /switch to .* theme/i }).first().click();
  await p.waitForTimeout(200);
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
