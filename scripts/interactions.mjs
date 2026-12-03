import { chromium } from "playwright";

const BASE = process.env.BASE || "http://localhost:3100";
const browser = await chromium.launch({ channel: "chrome" });
const pass = [];
const fail = [];
const ok = (c, m) => (c ? pass : fail).push(m);

// ---- 1. Research tabs: click + keyboard ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });

  const tabs = p.getByRole("tab");
  const seq = tabs.nth(0);
  const struct = tabs.nth(1);
  await seq.scrollIntoViewIfNeeded();
  ok((await seq.getAttribute("aria-selected")) === "true", "research: first tab selected by default");

  await struct.click();
  await p.waitForTimeout(350);
  ok((await struct.getAttribute("aria-selected")) === "true", "research: clicking Structure selects it");
  const panelText = await p.locator("#aapred-detail").innerText();
  ok(/GatedGCN|arranged in space/i.test(panelText), "research: detail panel updates to Structure content");

  // keyboard: ArrowRight from Structure -> Physicochemistry
  await struct.focus();
  await p.keyboard.press("ArrowRight");
  await p.waitForTimeout(300);
  ok((await tabs.nth(2).getAttribute("aria-selected")) === "true", "research: ArrowRight moves selection");
  const panel2 = await p.locator("#aapred-detail").innerText();
  ok(/AAindex|chemistry the other branches/i.test(panel2), "research: keyboard updates panel to Physicochemistry");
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
  ok(await dialog.getByRole("link", { name: "Work" }).isVisible(), "mobile menu: shows nav links");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  ok((await p.getByRole("dialog").count()) === 0, "mobile menu: Escape closes it");
  await ctx.close();
}

// ---- 4. Scroll-linked narrative (reversible, enhanced) ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  const p = await ctx.newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(300);

  const beatOpacity = async (text) =>
    p.locator(`text=${text}`).first().evaluate((el) => {
      const host = el.closest("div.absolute") || el; // the motion wrapper carrying opacity
      return parseFloat(getComputedStyle(host).opacity || "1");
    }).catch(() => -1);

  // find the narrative's sticky stage
  const sticky = p.locator("section.inverse div.sticky");
  ok((await sticky.count()) >= 1, "narrative: enhanced scroll-linked mode active (sticky stage present)");

  // Scroll to a given progress through the stage (its scroll range = height − viewport).
  const scrollToProgress = (t) =>
    p.evaluate((t) => {
      const stage = document.querySelector("section.inverse div.sticky").parentElement;
      const top = stage.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + (stage.offsetHeight - window.innerHeight) * t);
    }, t);

  const FIRST = "a computer-science degree built around AI.";
  await scrollToProgress(0.1);
  await p.waitForTimeout(500);
  const earlyFirst = await beatOpacity(FIRST);

  await scrollToProgress(0.88);
  await p.waitForTimeout(500);
  const lateFirst = await beatOpacity(FIRST);
  const lateLast = await beatOpacity("Keeping people in the frame.");

  ok(earlyFirst > 0.5, `narrative: first beat visible early (opacity ${earlyFirst.toFixed(2)})`);
  ok(lateFirst < earlyFirst, `narrative: first beat fades as you scroll (${earlyFirst.toFixed(2)} -> ${lateFirst.toFixed(2)})`);
  ok(lateLast > 0.4, `narrative: a later beat becomes visible deeper in (opacity ${lateLast.toFixed(2)})`);
  await ctx.close();
}

await browser.close();

console.log("\n==== INTERACTION TESTS ====");
pass.forEach((m) => console.log("✓ " + m));
fail.forEach((m) => console.log("✗ " + m));
console.log(`\n${pass.length} passed, ${fail.length} failed`);
process.exit(fail.length ? 1 : 0);
