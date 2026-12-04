import { chromium, webkit, firefox } from "playwright";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://localhost:3100";
const engine = process.env.ENGINE || "chrome";
const b = await (
  engine === "webkit" ? webkit : engine === "firefox" ? firefox : chromium
).launch(
  engine === "chrome"
    ? { channel: process.env.BROWSER_CHANNEL || "chrome" }
    : {},
);
const failures = [],
  passes = [];
async function journey(name, fn) {
  const p = await b.newPage({
    viewport: { width: 820, height: 1180 },
    reducedMotion: "reduce",
    acceptDownloads: true,
  });
  p.setDefaultTimeout(9000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  try {
    await fn(p);
    assert.deepEqual(errors, []);
    passes.push(name);
  } catch (e) {
    failures.push([name, String(e)]);
  } finally {
    await p.close();
  }
}
try {
  await journey("recruiter and PDF", async (p) => {
    await p.goto(base + "/resume");
    const a = p.getByRole("link", { name: "Download résumé", exact: true });
    const pdf = await p.request.get(
      new URL(await a.getAttribute("href"), base).href,
    );
    assert.equal((await pdf.body()).subarray(0, 4).toString(), "%PDF");
    assert.match(
      await p.locator("#experience").innerText(),
      /Sep 2026 – Present/,
    );
    assert.match(
      await p.locator("#education").innerText(),
      /MOE Tuition Grant/,
    );
  });
  await journey("phone employment dates fit the screen", async (p) => {
    await p.setViewportSize({ width: 375, height: 812 });
    await p.goto(base + "/experience");
    const dates = p.locator(".now-facts dd").last();
    assert.match(await dates.innerText(), /September 2026 – Present/);
    const box = await dates.boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= 375);
  });
  await journey("career project links and bookmarked sections", async (p) => {
    await p.goto(base + "/story");
    const projects = p.locator("li[id^='project-'] a");
    assert.equal(await projects.count(), 7);
    const href = await projects.first().getAttribute("href");
    await projects.first().click();
    await p.waitForURL(base + href);
  });
  await journey("kitchen drawings load from their bookmarked stations", async (p) => {
    for (const [hash, selector] of [["banana-leaf", ".meal-leaf"], ["butta", ".xp-butta"]]) {
      await p.goto(base + "/roots#" + hash);
      await p.locator(selector).waitFor();
    }
  });
  await journey("kolam closes, resets and tolerates an early animation frame", async (p) => {
    await p.goto(base + "/roots#home-door");
    const kolam = p.locator(".kolam");
    await kolam.getByRole("button", { name: "Show finished pattern" }).click();
    assert.equal(await kolam.getAttribute("data-done"), "true");
    await kolam.getByRole("button", { name: "Start again" }).click();
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.evaluate(() => {
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = callback => {
        window.requestAnimationFrame = raf;
        return raf(() => callback(performance.now() - 120));
      };
      Array.from(document.querySelectorAll(".kolam button")).find(button => button.textContent === "Draw it for me").click();
    });
    await p.locator(".kolam[data-done]").waitFor();
    await kolam.getByRole("button", { name: "Start again" }).click();
    assert.equal(await kolam.getAttribute("data-done"), null);
  });
  await journey("Roots sound responds to the pointer and persists", async (p) => {
    await p.goto(base + "/roots");
    const sound = p.locator(".r-rail-sound");
    await sound.click();
    await p.waitForFunction(() => localStorage.getItem("roots-atlas-audio") === "on");
    assert.equal(await sound.getAttribute("aria-pressed"), "true");
    await sound.click();
    await p.waitForFunction(() => localStorage.getItem("roots-atlas-audio") === "off");
  });
  await journey("family film and altar drawing load on demand", async (p) => {
    await p.goto(base + "/roots");
    const video = p.locator(".aloe-video");
    assert.equal(await video.getAttribute("preload"), "none");
    assert.equal(await p.evaluate(() => performance.getEntriesByType("resource").some(r => /aloe\.(webm|mp4)/.test(r.name))), false);
    assert.equal(await p.locator(".alk-altar-art").count(), 0);
    await p.locator("#alankaram-altar").scrollIntoViewIfNeeded();
    await p.locator(".alk-altar-stage").scrollIntoViewIfNeeded();
    await p.locator(".alk-altar-art").waitFor({ state: "attached" });
    await video.scrollIntoViewIfNeeded();
    await video.evaluate(async el => { await el.play(); el.pause(); });
    assert.ok(await video.evaluate(el => el.readyState >= 2));
  });
  await journey("cross-project filtering", async (p) => {
    await p.goto(base + "/work");
    await p.getByRole("button", { name: "LLM", exact: true }).click();
    assert.equal(await p.locator(".nb-finder li").count(), 3);
    await p.locator(".nb-finder").getByRole("link", { name: "AI answer evaluation API" }).click();
    await p.getByText("Inspect two scoring failures").click();
    await p.getByText(/produce a score of 0.8889/).waitFor();
    await p.goto(base + "/work");
    await p
      .getByRole("button", { name: "Computer vision", exact: true })
      .first()
      .click();
    assert.match(
      await p.locator(".nb-finder").innerText(),
      /point-cloud processing/,
    );
  });
  for (const id of [
    "evaluation",
    "retrieval",
    "attention",
    "splits",
    "vision",
    "point-cloud",
  ])
    await journey("compute " + id, async (p) => {
      await p.goto(base + "/lab/" + id);
      const out = p.locator(".nb-output");
      const initial = await out.innerText();
      if (id === "retrieval" || id === "splits") {
        await p
          .locator(".nb-controls select")
          .selectOption(id === "splits" ? "1" : "2");
      } else {
        const slider = p.getByRole("slider");
        await p.waitForFunction(() => !document.querySelector('input[type="range"]').disabled);
        await slider.focus();
        await p.keyboard.press("End");
      }
      await p.waitForFunction(
        (v) => document.querySelector(".nb-output").innerText !== v,
        initial,
      );
      await p.getByRole("button", { name: "Reset experiment" }).click();
      await p.waitForFunction(
        (v) => document.querySelector(".nb-output").innerText === v,
        initial,
      );
    });
  await journey("assistant citations and abstention", async (p) => {
    await p.goto(base + "/lab#ask");
    const input = p.getByLabel("Your question");
    await input.fill("What did you evaluate at Panasonic?");
    await p.getByRole("button", { name: "Find an answer" }).click();
    await p.getByRole("link", { name: "Source · LLM evaluation" }).waitFor();
    await input.fill("private phone number");
    await p.getByRole("button", { name: "Find an answer" }).click();
    await p.getByText(/couldn’t match that question/).waitFor();
  });
  await journey("NASA sample and equivalent values", async (p) => {
    await p.goto(base + "/work/climate-risk-dashboard#explore");
    await p.getByLabel("Location", { exact: true }).selectOption("1");
    await p.getByLabel("Year", { exact: true }).selectOption("2023");
    await p.getByText("Read the monthly values").click();
    assert.equal(await p.locator("#explore tbody tr").count(), 12);
    assert.match(await p.locator("#explore").innerText(), /2023-12/);
  });
  await journey("boundary cases, validation and CSV", async (p) => {
    await p.goto(base + "/work/dxc-qa-automation#explore");
    await p.getByRole("button", { name: "Generate matrix" }).click();
    assert.equal(await p.locator("#explore tbody tr").count(), 4);
    const csv = await p
      .getByRole("link", { name: "Export CSV" })
      .getAttribute("href");
    assert.match(decodeURIComponent(csv), /R1,T4,9,Reject/);
    await p
      .getByLabel("Requirement", { exact: true })
      .fill("between 8 and 2 seats");
    await p.getByRole("button", { name: "Generate matrix" }).click();
    await p.getByText(/upper bound must/).waitFor();
  });
  await journey("food interval recalculates", async (p) => {
    await p.goto(base + "/work/human-centred-food-research#explore");
    await p.getByLabel("Message arm").selectOption("1");
    await p.getByText(/8 of 12 yes/).waitFor();
  });
  await journey("sales brief review resets for a new source", async (p) => {
    await p.goto(base + "/work/lisa-sales-ai#explore");
    await p.getByRole("button", { name: "Approve sourced brief" }).click();
    await p.getByLabel("Target market").selectOption("Logistics");
    await p.getByRole("button", { name: "Approve sourced brief" }).waitFor();
    assert.match(await p.locator("#explore blockquote").innerText(), /L1/);
  });
  await journey("photo collection reaches originals", async (p) => {
    await p.goto(base + "/roots/photos");
    const n = await p.locator("main figure").count();
    assert.ok(n >= 125);
    const a = p.locator("main figure a").first();
    assert.equal(
      (
        await p.request.get(new URL(await a.getAttribute("href"), base).href)
      ).status(),
      200,
    );
  });
  await journey(
    "legacy story anchor leads to original instruments",
    async (p) => {
      await p.goto(base + "/story#skills");
      await p.locator("#skills a").click();
      await p.waitForURL("**/lab/instruments#skills");
      await p.locator("#skills-title").waitFor();
    },
  );
} finally {
  await b.close();
}
console.log(JSON.stringify({ engine, passes, failures }, null, 2));
process.exitCode = failures.length ? 1 : 0;
