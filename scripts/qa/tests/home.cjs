// The homepage (19 Nov 2026) — the opening, everything at a glance, contact — on the production build.
// The opening fills the first screen with the way in on it; the overview's tiles are all there, each opening its part
// of /story, its case study or /roots; the cue lands on the overview; the navigation names the part you're in (n/3).
// At 1830×1044 and 2560×1440 (her screen) in both themes, and on a 390×844 phone. The whole story's parts are
// checked where they live now, on /story (river, chapters, schools, map, numbers…); hero.cjs checks the opening.
module.exports = async (page, { ok, note, wait }) => {
  const allErrors = [];
  const goto0 = page.goto;
  page.goto = async (...a) => {
    allErrors.push(...page.errors);
    return goto0(...a);
  };
  const until = async (fn, ms = 4000, step = 120) => {
    const t0 = Date.now();
    let v = await fn();
    while (!v && Date.now() - t0 < ms) {
      await wait(step);
      v = await fn();
    }
    return v;
  };
  /** Wait until the page has stopped scrolling — and the smooth-scroller says so (mid-ease, it puts native scrolls back). */
  const still = async () => {
    let last = -1;
    for (let i = 0; i < 50; i++) {
      const [y, easing] = await page.eval(() => [scrollY, document.documentElement.classList.contains("lenis-scrolling")]);
      if (Math.abs(y - last) < 0.5 && !easing) return;
      last = y;
      await wait(100);
    }
  };
  // Every tile, and where it must go.
  const SLUGS = ["aapred", "llm-evaluation-panasonic", "production-ocr", "climate-risk-dashboard", "dxc-qa-automation", "lisa-sales-ai", "human-centred-food-research"];
  const LINKS = { "ov-now": "/story#now", "ov-roots": "/roots", "ov-story": "/story#chapter-rings", "ov-career": "/story#career", "ov-lab": "/lab", "ov-map": "/lab/instruments#skills" };
  const indicator = () => page.eval(() => (document.querySelector(".nv-section")?.textContent || "").replace(/\s+/g, " ").trim());
  const indicatorShown = () => page.eval(() => { const e = document.querySelector(".nv-section"); return !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0; });

  const SIZES = [
    { width: 1830, height: 1044, dsf: 1, themes: ["light", "dark"] },
    { width: 2560, height: 1440, dsf: 1, themes: ["light", "dark"] },
    { width: 390, height: 844, dsf: 2, mobile: true, themes: ["light"] },
  ];
  for (const { themes, ...vp } of SIZES) {
    const desk = !vp.mobile;
    await page.setViewport(vp);
    for (const theme of themes) {
      const tag = `${vp.width}×${vp.height} ${theme}`;
      const file = `${vp.width}-${theme}`;
      await page.media({ scheme: theme });
      await page.goto("/robots.txt");
      await page.eval((t) => { sessionStorage.clear(); localStorage.setItem("theme", t); }, theme);
      await page.goto("/", { idle: 400 });
      await wait(2400); // the arrival, then the name formed

      /* ------------------------------------------------------------ the opening, the first screen */
      const first = await page.eval(() => {
        const op = document.querySelector(".op").getBoundingClientRect();
        const cta = document.querySelector(".op-cta").getBoundingClientRect();
        return { theme: document.documentElement.dataset.theme, h: Math.round(op.height), top: Math.round(op.top), vh: innerHeight, ctaBottom: Math.round(cta.bottom), ctaTop: Math.round(cta.top), over: document.documentElement.scrollWidth - innerWidth };
      });
      ok(first.theme === theme, `${tag}: the theme is ${first.theme}`);
      if (desk) ok(first.top === 0 && Math.abs(first.h - first.vh) <= 1, `${tag}: the opening fills the first screen (${first.h}px of ${first.vh}px)`);
      ok(first.ctaTop >= 0 && first.ctaBottom <= first.vh, `${tag}: “Explore the work” is on the first screen (its foot at ${first.ctaBottom}/${first.vh}px)`);
      ok(first.over <= 0, `${tag}: no horizontal overflow at the top (${first.over}px)`);
      if (desk) {
        await until(async () => /^Hello/.test(await indicator()), 2000);
        const hi = await indicator();
        ok(/^Hello\s*1\/3$/.test(hi), `${tag}: the navigation reads “${hi}” over the opening`);
      }
      await page.shot(`${file}-a-opening`);

      /* ------------------------------------------------------------ the overview: every tile, where it goes */
      const tiles = await page.eval(() =>
        [...document.querySelectorAll("#overview .ov-tile")].map((a) => ({
          cls: [...a.classList].find((c) => /^ov-(now|roots|story|career|proj|lab|map)$/.test(c)),
          href: a.getAttribute("href"),
          id: a.id || null,
          tag: a.tagName,
        })),
      );
      const kinds = tiles.map((t) => t.cls).join(",");
      ok(kinds === "ov-now,ov-roots,ov-story,ov-career,ov-proj,ov-proj,ov-proj,ov-proj,ov-proj,ov-proj,ov-proj,ov-lab,ov-map", `${tag}: the overview — now, roots, my story, experience, the seven projects, the Proof lab, the map (${tiles.length} tiles)`);
      const wrong = tiles.filter((t) => t.tag !== "A" || (t.cls === "ov-proj" ? !/^\/work\/[a-z0-9-]+$/.test(t.href || "") : t.href !== LINKS[t.cls])).map((t) => `${t.cls}→${t.href}`);
      const projs = tiles.filter((t) => t.cls === "ov-proj");
      ok(wrong.length === 0, `${tag}: every tile is a link to its place (${wrong.join(", ") || tiles.filter((t) => t.cls !== "ov-proj").map((t) => `${t.cls.slice(3)}→${t.href}`).join(", ")})`);
      ok(JSON.stringify(projs.map((t) => t.href.slice(6)).sort()) === JSON.stringify([...SLUGS].sort()), `${tag}: the seven project tiles open the seven case studies (${projs.map((t) => t.href.slice(6)).join(", ")})`);
      ok(projs[0]?.id === "work" && tiles.filter((t) => t.id === "work").length === 1 && projs[0].href === "/work/aapred", `${tag}: the first project tile is #work — where “Explore the work” lands (${projs[0]?.href})`);
      // Each tile, scrolled to as a visitor would: on screen, fully drawn, nothing over it.
      const seen = [];
      for (let i = 0; i < tiles.length; i++) {
        const v = await page.eval(async (i) => {
          const a = document.querySelectorAll("#overview .ov-tile")[i];
          a.scrollIntoView({ block: "center", behavior: "instant" });
          await new Promise((r) => setTimeout(r, 450));
          const r = a.getBoundingClientRect();
          let op = 1;
          for (let e = a; e && e !== document.body; e = e.parentElement) op *= +getComputedStyle(e).opacity;
          const probes = [[0.5, 0.5], [0.2, 0.25], [0.8, 0.75]].map(([fx, fy]) => document.elementFromPoint(r.left + r.width * fx, Math.min(innerHeight - 2, r.top + r.height * fy)));
          return {
            w: Math.round(r.width),
            h: Math.round(r.height),
            inX: r.left >= -0.5 && r.right <= innerWidth + 0.5,
            op: +op.toFixed(2),
            vis: getComputedStyle(a).visibility,
            hit: probes.filter((el) => el && a.contains(el)).length,
            text: a.innerText.replace(/\s+/g, " ").trim().length,
          };
        }, i);
        if (!(v.w > 120 && v.h > 120 && v.inX && v.op > 0.95 && v.vis === "visible" && v.hit === 3 && v.text > 4)) seen.push(`${tiles[i].cls}${tiles[i].cls === "ov-proj" ? ":" + tiles[i].href.slice(6) : ""} ${JSON.stringify(v)}`);
        if (i === 0 || i === 3 || i === 4 || i === 11) await page.shot(`${file}-b-tile-${i}-${tiles[i].cls.slice(3)}`);
      }
      ok(seen.length === 0, `${tag}: every tile is on screen when you reach it — whole, opaque, nothing on top of it${seen.length ? ` — not: ${seen.join(" | ")}` : ""}`);
      const over = await page.eval(() => document.documentElement.scrollWidth - innerWidth);
      ok(over <= 0, `${tag}: no horizontal overflow anywhere on the page (${over}px)`);

      /* ------------------------------------------------------------ the navigation over the overview */
      await page.eval(() => document.getElementById("overview").scrollIntoView({ block: "start", behavior: "instant" }));
      await wait(900);
      if (desk) {
        await until(async () => /^At a glance/.test(await indicator()), 2500);
        const at = await indicator();
        ok((await indicatorShown()) && /^At a glance\s*2\/3$/.test(at), `${tag}: over the overview the navigation reads “${at}”`);
      } else note(`${tag}: the navigation's part indicator is hidden below 1100px by design (globals.css)`);
      await page.shot(`${file}-c-overview`);
      await page.eval(() => document.querySelector(".ov-career").scrollIntoView({ block: "start", behavior: "instant" }));
      await page.eval(() => window.scrollBy(0, -80));
      await wait(700);
      await page.shot(`${file}-d-overview-career`);
      await page.eval(() => document.getElementById("work").scrollIntoView({ block: "start", behavior: "instant" }));
      await page.eval(() => window.scrollBy(0, -80));
      await wait(900);
      await page.shot(`${file}-e-overview-work`);
      await page.eval(() => document.querySelector(".ov-lab").scrollIntoView({ block: "center", behavior: "instant" }));
      await wait(700);
      await page.shot(`${file}-f-overview-lab`);

      /* ------------------------------------------------------------ the cue */
      await page.scrollTo(0);
      await wait(900);
      const cue = await page.eval(() => ({ href: document.querySelector(".op-cue").getAttribute("href"), text: document.querySelector(".op-cue").innerText.replace(/\s+/g, " ").trim() }));
      const tap = async (sel) => {
        await still();
        const b = await page.box(sel, { scroll: true });
        await wait(300);
        await still();
        const r = await page.eval((id) => { const e = document.querySelector(`[data-qa="${id}"]`).getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 }; }, b.id);
        if (vp.mobile) await page.tap(r.x, r.y);
        else await page.mouse.click(r.x, r.y);
      };
      await tap(".op-cue");
      await wait(400);
      await still();
      const ovSeen = await page.eval(() => ({ path: location.pathname, hash: location.hash, top: Math.round(document.getElementById("overview").getBoundingClientRect().top) }));
      ok(cue.href === "#overview" && /^Everything at a glance · now, roots, the work/.test(cue.text) && ovSeen.path === "/" && ovSeen.top >= -10 && ovSeen.top < 140, `${tag}: the cue (“${cue.text}”) lands on the overview, near the top (${ovSeen.path}${ovSeen.hash}, top ${ovSeen.top}px once still)`);
      await page.shot(`${file}-g-after-cue`);

      /* ------------------------------------------------------------ a project tile → its case study */
      await tap('#overview .ov-proj[href="/work/aapred"]');
      const aap = await until(async () => {
        const v = await page.eval(() => ({ path: location.pathname, h1: document.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim() || "" }));
        return v.path === "/work/aapred" && /AAPred/.test(v.h1) ? v : null;
      }, 6000);
      ok(!!aap, `${tag}: the AAPred tile opens its case study (${JSON.stringify(aap || (await page.eval(() => location.pathname)))})`);
      await wait(600);
      await page.shot(`${file}-h-aapred`);

      /* ------------------------------------------------------------ the Experience tile → /story#career */
      await page.goto("/", { idle: 300 });
      await wait(900);
      await tap("#overview .ov-career");
      const car = await until(async () => {
        const v = await page.eval(() => ({ path: location.pathname, hash: location.hash, top: document.getElementById("career") ? Math.round(document.getElementById("career").getBoundingClientRect().top) : null }));
        return v.path === "/story" && v.top !== null && v.top >= -10 && v.top < 140 ? v : null;
      }, 6000);
      // And it stays there once the page above it has settled (the story's tall parts, its pictures).
      await wait(1500);
      await still();
      const carLater = await page.eval(() => ({ path: location.pathname, hash: location.hash, top: document.getElementById("career") ? Math.round(document.getElementById("career").getBoundingClientRect().top) : null }));
      ok(!!car && carLater.top >= -10 && carLater.top < 140, `${tag}: the Experience tile opens /story at Experience, near the top (${carLater.path}${carLater.hash}, #career top ${car ? car.top : "never near"} → ${carLater.top}px)`);
      if (desk) {
        await until(async () => /^Experience/.test(await indicator()), 2500);
        const ex = await indicator();
        ok(/^Experience\s*3\/7$/.test(ex), `${tag}: on /story the navigation reads “${ex}” at Experience`);
      }
      await page.shot(`${file}-i-story-career`);
    }
  }

  /* ------------------------------------------------------------ /story: its parts, and ⌘K's way there */
  await page.setViewport({ width: 1830, height: 1044, dsf: 1 });
  await page.media({ scheme: "light" });
  await page.eval(() => localStorage.setItem("theme", "light"));
  await page.goto("/story", { idle: 400 });
  await wait(1200);
  const parts = [];
  for (const id of ["roots", "now", "career", "work", "proof", "skills", "contact"]) {
    // The part's middle (or a point well inside a tall one) on the band the indicator reads (45–50% down).
    await page.eval((id) => { const e = document.getElementById(id); window.scrollTo({ top: e.getBoundingClientRect().top + scrollY + Math.min(e.offsetHeight * 0.5, innerHeight * 0.4) - innerHeight * 0.47, behavior: "instant" }); }, id);
    await wait(900);
    parts.push(await indicator());
  }
  const want = ["My story 1/7", "Now 2/7", "Experience 3/7", "The work 4/7", "Proof lab 5/7", "Intelligence map 6/7", "Contact 7/7"];
  const norm = parts.map((p) => p.replace(/(\D)(\d+\/\d+)$/, "$1 $2").replace(/\s+/g, " "));
  ok(JSON.stringify(norm) === JSON.stringify(want), `/story: the navigation names each part in turn (${norm.join(" · ")})`);
  await page.goto("/", { idle: 300 });
  await wait(600);
  await page.click({ role: "button", name: "Search the site" }, { wait: 500 });
  await page.type("My story");
  await wait(300);
  const firstHit = await page.eval(() => document.querySelector(".palette-item")?.textContent?.replace(/\s+/g, " ").trim() || "");
  await page.key("Enter");
  const st = await until(async () => { const p = await page.eval(() => location.pathname + location.hash); return p === "/story" ? p : null; }, 5000);
  ok(/My story/.test(firstHit) && st === "/story", `⌘K: “My story” opens /story, from its top (“${firstHit.slice(0, 50)}” → ${st || (await page.eval(() => location.pathname + location.hash))})`);

  allErrors.push(...page.errors);
  if (allErrors.length) note("console: " + allErrors.join(" | ").slice(0, 1200));
  ok(allErrors.length === 0, `no console errors (${allErrors.length})`);
};
