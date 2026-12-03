import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE || "http://localhost:3100";
const OUT = "/tmp/shots";
fs.mkdirSync(OUT, { recursive: true });

const PAGES = [
  ["home", "/"],
  ["about", "/about"],
  ["work", "/work"],
  ["aapred", "/work/aapred"],
  ["ocr", "/work/production-ocr"],
  ["experience", "/experience"],
  ["contact", "/contact"],
  ["notfound", "/this-does-not-exist"],
];

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

// What to capture: [scheme, viewport, pageKeys("all" or list)]
const MATRIX = [
  ["light", "desktop", "all"],
  ["light", "mobile", "all"],
  ["dark", "desktop", ["home", "work", "aapred", "contact"]],
  ["dark", "mobile", ["home"]],
];

const browser = await chromium.launch({ channel: "chrome" });
const problems = [];

for (const [scheme, vpName, which] of MATRIX) {
  const context = await browser.newContext({
    viewport: VIEWPORTS[vpName],
    colorScheme: scheme,
    reducedMotion: "reduce", // reliable full-page reveal + verifies a11y fallback
    deviceScaleFactor: 2,
  });

  const pages = which === "all" ? PAGES : PAGES.filter(([k]) => which.includes(k));

  for (const [key, path] of pages) {
    const page = await context.newPage();
    const errors = [];
    page.on("console", (m) => {
      const expected404 = key === "notfound" && m.location().url === BASE + path && m.text().includes("404");
      if (m.type() === "error" && !expected404) errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));

    const resp = await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);

    // Audits
    const h1Count = await page.locator("h1").count();
    const title = await page.title();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    const status = resp?.status();

    if (errors.length) problems.push(`[console] ${key}/${scheme}/${vpName}: ${errors.join(" | ")}`);
    if (overflow > 1) problems.push(`[overflow] ${key}/${scheme}/${vpName}: +${overflow}px horizontal`);
    if (key !== "notfound" && status !== 200) problems.push(`[status] ${key}: ${status}`);
    if (key === "notfound" && status !== 404) problems.push(`[status] notfound: ${status} (expected 404)`);
    if (h1Count !== 1) problems.push(`[h1] ${key}/${scheme}/${vpName}: ${h1Count} h1 elements`);

    const file = `${OUT}/${key}-${scheme}-${vpName}.png`;
    await page.screenshot({ path: file, fullPage: true });
    console.log(`shot ${file}  status=${status} h1=${h1Count} overflow=${overflow} errs=${errors.length} title="${title}"`);
    await page.close();
  }
  await context.close();
}

await browser.close();

console.log("\n==== AUDIT ====");
if (problems.length === 0) console.log("No console errors, no horizontal overflow, statuses & h1 counts OK.");
else problems.forEach((p) => console.log("✗ " + p));

if (problems.length) process.exitCode = 1;
