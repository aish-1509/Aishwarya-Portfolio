// The school years — GIIS kindergarten, GIIS primary and NPS International — on the production build (8 Nov 2026).
// Every school in the list with its own logo; each chapter page carrying its whole record and every logo; the
// counts drawn from the record; My story, the timeline (both on /story since 19 Nov), /experience and /about all starting from kindergarten.
module.exports = async (page, { ok, note, wait }) => {
  const errors = [];
  const goto0 = page.goto;
  page.goto = async (...a) => {
    errors.push(...page.errors);
    return goto0(...a);
  };
  await page.setViewport({ width: 1440, height: 900, dsf: 1 });
  await page.media({ scheme: "dark" });
  await page.goto("/story", { clear: true, idle: 300 });
  await wait(1200);

  /* ---------------------------------------------- A. the Experience list */
  await page.eval(() => document.getElementById("career").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(400);
  await page.eval(() => document.querySelector(".rv-calm-item:last-child").scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(1600);
  const list = await page.eval(() =>
    [...document.querySelectorAll(".rv-calm-item")].map((li) => {
      const img = li.querySelector(".rv-calm-logo img");
      return {
        org: li.querySelector(".rv-calm-org")?.textContent,
        title: li.querySelector(".rv-calm-title")?.textContent,
        years: li.querySelector(".rv-calm-years")?.textContent,
        src: decodeURIComponent(img?.getAttribute("src") || ""),
        loaded: !!img && img.complete && img.naturalWidth > 0,
      };
    }),
  );
  const [nps, primary, kg] = list.slice(-3);
  ok(list.length === 16, `the list has every role and school (${list.length})`);
  ok(
    nps?.org === "NPS International School, Singapore" && primary?.title === "Primary School · Grades 1–6" && kg?.title === "Kindergarten 1 & 2",
    `the schools close the list, oldest last: ${list.slice(-4).map((r) => r.title).join(" · ")}`,
  );
  ok(primary?.org === "Global Indian International School, Singapore" && kg?.org === primary?.org, `both GIIS rows name the school (${primary?.org})`);
  ok(kg?.years === "2007–09" && primary?.years === "2009–15" && nps?.years === "2015–22", `years: ${kg?.years} · ${primary?.years} · ${nps?.years}`);
  ok(/giis-mark/.test(primary?.src) && /giis-mark/.test(kg?.src) && /nps-flame/.test(nps?.src), "each school row carries its own mark (GIIS swirl, NPS flame)");
  ok([nps, primary, kg].every((r) => r?.loaded), "…and every one of those logos has loaded");
  await page.shot("a1-list-schools");

  /* ---------------------------------------------- B. the chapter pages */
  // Opened from the timeline, so each page has its motif (from the list a chapter opens calm, without one).
  await page.eval(() => sessionStorage.setItem("river-view", "timeline"));
  const open = async (id) => {
    await page.goto(`/story?chapter=${id}`, { idle: 300 });
    await wait(1800);
  };
  const read = () =>
    page.eval(() => {
      const r = document.querySelector(".ch-root");
      if (!r) return null;
      const q = (s) => r.querySelector(s);
      const c = q(".ch-motif canvas");
      let motifInk = -1;
      if (c && c.width) {
        const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        let all = 0;
        for (let i = 3; i < d.length; i += 4 * 9) {
          all++;
          if (d[i] > 24) n++;
        }
        motifInk = n / all;
      }
      return {
        id: r.dataset.chapter,
        title: q("#ch-title")?.textContent,
        org: q(".ch-org")?.textContent,
        kicker: q(".ch-kicker")?.textContent,
        figure: q(".ch-figure-n")?.textContent,
        glance: q(".ch-glance")?.textContent,
        marks: [...r.querySelectorAll(".ch-mark")].map((m) => {
          const img = m.querySelector("img");
          const b = m.querySelector(".ch-mark-plate").getBoundingClientRect();
          return { name: m.querySelector(".ch-mark-name")?.textContent, src: decodeURIComponent(img?.getAttribute("src") || ""), w: Math.round(b.width), h: Math.round(b.height) };
        }),
        groups: [...r.querySelectorAll(".ch-group")].map((g) => ({
          label: g.querySelector(".ch-group-label")?.textContent,
          n: Number(g.querySelector(".ch-group-n")?.textContent),
          items: g.querySelectorAll(".ch-group-items li").length,
          bar: g.querySelector(".ch-group-fill") ? g.querySelector(".ch-group-fill").getBoundingClientRect().width : null,
        })),
        total: q(".ch-groups-total b")?.textContent,
        roles: r.querySelectorAll(".ch-role").length,
        grades: [...r.querySelectorAll(".ch-grades li")].map((l) => l.textContent),
        levels: [...r.querySelectorAll(".ch-level")].map((l) => `${l.querySelector(".ch-level-k")?.textContent}:${l.querySelectorAll("li").length}`),
        note: q(".ch-note")?.textContent || "",
        next: q(".ch-pager-next")?.textContent || "",
        recordSkills: [...r.querySelectorAll(".ch-skill-group")].find((g) => /As my record/.test(g.textContent))?.querySelectorAll("li").length ?? 0,
        motif: q(".ch-motif")?.dataset.motif,
        motifInk,
        scrollW: q(".ch-scroll").scrollWidth,
        clientW: q(".ch-scroll").clientWidth,
      };
    });
  /** Bring the logos into view (they load lazily inside the scroller) and report how many have loaded. */
  const marksLoaded = async () => {
    await page.eval(() => document.querySelector(".ch-marks")?.scrollIntoView({ block: "center", behavior: "instant" }));
    await wait(1500);
    return page.eval(() => [...document.querySelectorAll(".ch-mark img")].filter((i) => i.complete && i.naturalWidth > 0).length);
  };

  // Kindergarten
  await open("giis-kindergarten");
  let c = await read();
  ok(c?.title === "Kindergarten 1 & 2" && c.org === "Global Indian International School, Singapore", `kindergarten: its own chapter (${c?.title} · ${c?.org})`);
  ok(/Education · 2007 – 2009/.test(c?.kicker || "") && /dated to the year/.test(c?.glance || "") && /Chapter1of16/.test((c?.glance || "").replace(/\s+/g, "")), `kindergarten: dated to the year, chapter 1 of 16 (${c?.kicker})`);
  ok(c?.figure === "K1 · K2", `kindergarten: its figure (${c?.figure})`);
  ok(c?.marks.length === 5 && c.marks.every((m) => m.w > 60 && m.h > 60), `kindergarten: all five logos — ${c?.marks.map((m) => m.name).join(" · ")}`);
  ok(
    ["giis.", "giis-stacked", "giis-mark", "gsg", "gsf"].every((k) => c.marks.some((m) => m.src.includes(k))),
    "…the GIIS lockup, the stacked lockup, the swirl, Global Schools Group and Global Schools Foundation",
  );
  ok(/listed once — under Primary/.test(c?.note || ""), "kindergarten: says where its activities are (the record covers all eight years together)");
  ok(/Then Grade 1, at the same school/.test(c?.next || "") && /Global Indian International School/.test(c?.next || ""), `kindergarten → primary (${c?.next.replace(/\s+/g, " ").trim()})`);
  ok(c?.motif === "blocks" && c.motifInk > 0.01, `kindergarten: its blocks are drawn (${((c?.motifInk ?? 0) * 100).toFixed(1)}% of the canvas)`);
  await page.shot("b1-kindergarten");
  ok((await marksLoaded()) === 5, "kindergarten: every logo loads");
  await page.shot("b2-kindergarten-logos");

  // Primary
  await open("giis-primary");
  c = await read();
  ok(c?.title === "Primary School · Grades 1–6" && c.figure === "A+", `primary: ${c?.title} · ${c?.figure}`);
  const sum = c?.groups.reduce((n, g) => n + g.items, 0);
  ok(c?.groups.length === 9 && sum === 61 && c.total === "61", `primary: 9 groups, ${sum} items, "${c?.total} on the record"`);
  ok(c?.groups.every((g) => g.n === g.items), "primary: every group's count is its own items, counted");
  const maxN = Math.max(...(c?.groups ?? []).map((g) => g.n));
  const maxBar = Math.max(...(c?.groups ?? []).map((g) => g.bar ?? 0));
  const prop = (c?.groups ?? []).every((g) => Math.abs((g.bar ?? 0) / maxBar - g.n / maxN) < 0.03);
  ok(prop && c.groups.find((g) => g.n === maxN).label === "Sport & martial arts", `primary: each bar's length is its count (the longest: ${c?.groups.find((g) => g.n === maxN)?.label})`);
  ok(c?.marks.length === 5 && c.recordSkills === 1, `primary: five logos, and "Communication" as her record lists it (${c?.recordSkills})`);
  ok(/Then NPS International/.test(c?.next || ""), "primary → NPS");
  ok(c?.motif === "swirl" && c.motifInk > 0.01, `primary: the swirl is drawn (${((c?.motifInk ?? 0) * 100).toFixed(1)}%)`);
  await page.shot("b3-primary");
  await page.eval(() => document.querySelector(".ch-groups")?.scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(1200);
  await page.shot("b4-primary-groups");

  // NPS
  await open("nps");
  c = await read();
  ok(c?.figure === "8 A*" && /8 A\* · 3 A/.test(await page.text(".ch-facts")), `NPS: 8 A* — the figure and the record (${c?.figure})`);
  ok(c?.grades.length === 11 && c.grades.filter((g) => g === "A*").length === 8, `NPS: 11 IGCSE grades, 8 of them A* (${c?.grades.join(" ")})`);
  ok(c?.levels.join(",") === "Higher Level:3,Standard Level:3", `NPS: the IB at each level (${c?.levels.join(", ")})`);
  ok(c?.roles === 13, `NPS: every role (${c?.roles})`);
  const filt = async (sel) => {
    await page.click(`.ch-filter ${sel}`, { wait: 450 });
    return page.count(".ch-role");
  };
  const founded = await filt('button[data-kind="Founded"]');
  const took = await filt('button[data-kind="Took part"]');
  const all = await filt("button:first-child");
  ok(founded === 3 && took === 2 && all === 13, `NPS: the filters show one kind at a time (founded ${founded}, took part ${took}, all ${all})`);
  ok(c?.groups.length === 2 && c.groups.every((g) => g.bar === null), `NPS: two groups of everything else, listed without bars (${c?.groups.map((g) => `${g.label} ${g.n}`).join(", ")})`);
  ok(c?.marks.length === 2 && c.recordSkills === 2, `NPS: both NPS logos, and Communication and Python as her record lists them`);
  ok(/Then NTU — Computer Science, with the MOE Tuition Grant/.test(c?.next || ""), "NPS → NTU, and why");
  ok(c?.motif === "school" && c.motifInk > 0.01, "NPS: the grade tiles are drawn");
  await page.shot("b5-nps");
  await page.eval(() => document.querySelector(".ch-roles")?.scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(1000);
  await page.shot("b6-nps-roles");
  ok((await marksLoaded()) === 2, "NPS: both logos load");

  // Nothing pans sideways, on a laptop or a phone.
  ok(c?.scrollW <= c?.clientW, `NPS page fits its width at 1440 (${c?.scrollW} ≤ ${c?.clientW})`);
  await page.setViewport({ width: 390, height: 844, dsf: 2, mobile: true });
  for (const id of ["giis-kindergarten", "giis-primary", "nps"]) {
    await open(id);
    const w = await page.eval(() => {
      const s = document.querySelector(".ch-scroll");
      const over = [...document.querySelectorAll(".ch-page *")].filter((el) => el.getBoundingClientRect().right > innerWidth + 1).length;
      return { sw: s.scrollWidth, cw: s.clientWidth, over };
    });
    ok(w.sw <= w.cw && w.over === 0, `phone: ${id} fits 390px (${w.sw} ≤ ${w.cw}, ${w.over} elements past the edge)`);
  }
  await page.eval(() => document.querySelector(".ch-marks")?.scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(1200);
  await page.shot("b7-phone-nps-logos");
  await page.setViewport({ width: 1440, height: 900, dsf: 1 });

  /* ---------------------------------------------- C. My story + the timeline */
  await page.eval(() => sessionStorage.setItem("river-view", "list"));
  await page.goto("/story", { idle: 300 });
  await wait(1200);
  const story = await page.eval(() => ({
    said: document.querySelector("#path ol.sr-only")?.textContent || "",
    giis: document.querySelectorAll('#path .orbit img[src*="giis-mark"]').length,
  }));
  ok(/The schools that shaped me/.test(story.said) && /GIIS/.test(story.said) && /8 A\*/.test(story.said), "My story: Foundations starts with the schools");
  ok(story.giis >= 1, "My story: the GIIS swirl orbits in Foundations");
  // The Foundations beat on stage: its four logos out on the orbit.
  await page.eval(() => {
    const st = document.querySelector("#path .sticky")?.parentElement;
    if (st) window.scrollTo({ top: st.getBoundingClientRect().top + scrollY + 0.07 * (st.offsetHeight - innerHeight), behavior: "instant" });
  });
  await wait(2200);
  const orbit = await page.eval(() =>
    [...document.querySelectorAll("#path .orbit .orbit-tile")]
      .filter((t) => +getComputedStyle(t.parentElement).opacity > 0.6)
      .map((t) => t.querySelector(".orbit-label")?.textContent),
  );
  ok(orbit.join(",") === "GIIS,NPS International,NTU,NTU CCDS", `My story: Foundations orbits GIIS, NPS, NTU and CCDS (${orbit.join(", ")})`);
  await page.shot("c1-story-foundations");
  await page.eval(() => sessionStorage.setItem("river-view", "timeline"));
  await page.goto("/story", { idle: 300 });
  await wait(1500);
  const tl = await page.eval(() => ({
    first: document.querySelector('.rv-card[data-k="0"]')?.dataset.chapter,
    year0: document.querySelector(".rv-tl-year text")?.textContent,
  }));
  ok(tl.first === "giis-kindergarten" && tl.year0 === "2007", `timeline: it begins with kindergarten, in ${tl.year0} (${tl.first})`);
  await page.eval(() => document.getElementById("career").scrollIntoView({ block: "start", behavior: "instant" }));
  await wait(1200);
  await page.shot("c2-timeline");
  await page.focus(".rv-stage");
  await page.key("Home");
  await wait(1600);
  await page.shot("c3-timeline-kindergarten");
  await page.eval(() => sessionStorage.setItem("river-view", "list"));

  /* ---------------------------------------------- D. /experience */
  await page.goto("/experience", { idle: 300 });
  await wait(1500);
  const rings = await page.eval(() => [...document.querySelectorAll(".u-ring-label")].map((e) => e.textContent));
  ok(rings.includes("2007–15"), `the orbit's school ring is labelled with its span (${rings.join(", ")})`);
  await page.eval(() => document.querySelector(".u-stage, [data-arrangement]")?.scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(1400);
  await page.shot("d0-experience-orbit");
  await page.click('[data-arrange="story"]', { wait: 1600 });
  const pos = await page.eval(() => [...document.querySelectorAll(".u-node")].map((n) => { const b = n.getBoundingClientRect(); return [Math.round(b.left + b.width / 2), Math.round(b.top + b.height / 2)]; }));
  const distinct = new Set(pos.map((p) => p.join(","))).size;
  ok(pos.length === 16 && distinct === 16 && pos.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y)), `story arrangement: all ${pos.length} chapters placed, none on top of another (${distinct} places)`);
  await page.click('[data-arrange="clusters"]', { wait: 1600 });
  const edu = await page.eval(() => {
    const ids = ["ntu", "nps", "giis-primary", "giis-kindergarten"];
    const boxes = ids.map((id) => document.querySelector(`.u-node[data-id="${id}"], .u-node[data-chapter="${id}"]`)?.getBoundingClientRect()).filter(Boolean);
    let overlaps = 0;
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) overlaps++;
    }
    return { found: boxes.length, overlaps };
  });
  note(`clusters: education nodes found ${edu.found}, overlapping pairs ${edu.overlaps}`);
  if (edu.found === 4) ok(edu.overlaps === 0, "clusters: the four schools sit two by two, clear of each other");
  const slabs = await page.eval(() => [...document.querySelectorAll(".edu-slab .edu-face")].map((e) => e.textContent));
  ok(slabs.length === 6 && slabs[4] === "Primary · GIIS" && slabs[5] === "Kindergarten · GIIS", `education stack: six layers, kindergarten at the foot (${slabs.join(" / ")})`);
  await page.eval(() => document.querySelector(".edu").scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(900);
  // Pick a layer the way a visitor does: where it shows. The pointer rests on the stack first (it spreads apart on hover).
  const stageBox = await page.box(".edu-stage");
  await page.mouse.move(stageBox.x + stageBox.width * 0.5, stageBox.y + stageBox.height * 0.5, { steps: 6 });
  await wait(900);
  const visibleAt = (id) =>
    page.eval((id) => {
      const el = document.getElementById(`edu-tab-${id}`);
      const b = el.getBoundingClientRect();
      for (let gy = 0.04; gy < 1; gy += 0.04)
        for (let gx = 0.04; gx < 1; gx += 0.04) {
          const x = b.left + b.width * gx;
          const y = b.top + b.height * gy;
          const hit = document.elementFromPoint(x, y);
          if (hit && (hit === el || el.contains(hit))) return { x, y };
        }
      return null;
    }, id);
  const layerIds = ["fyp", "degree", "ib", "igcse", "primary", "kindergarten"];
  const reach = [];
  for (const id of layerIds) reach.push((await visibleAt(id)) ? id : `(${id} hidden)`);
  ok(reach.every((r) => !r.startsWith("(")), `education stack: every layer shows somewhere it can be clicked (${reach.join(", ")})`);
  const pickLayer = async (id) => {
    const pt = await visibleAt(id);
    if (!pt) return false;
    await page.mouse.click(pt.x, pt.y);
    await wait(1300);
    return true;
  };
  await pickLayer("primary");
  const pr = await page.eval(() => ({ text: document.querySelector(".edu-panel")?.textContent || "", logos: [...document.querySelectorAll(".edu-panel .edu-marks img")].map((i) => decodeURIComponent(i.getAttribute("src") || "")) }));
  ok(/61 studios, sports, arts and clubs/.test(pr.text) && pr.logos.length === 3 && /giis/.test(pr.logos[0]) && /gsg/.test(pr.logos[1]) && /gsf/.test(pr.logos[2]), `education: the primary layer — 61 on the record, with the GIIS, GSG and GSF logos (${pr.logos.length})`);
  await page.shot("d1-edu-primary");
  await pickLayer("ib");
  const ibt = (await page.text(".edu-panel")) || "";
  ok(/Six subjects, three at Higher Level/.test(ibt), "education: the IB layer counts its Higher Level subjects (three)");
  await pickLayer("kindergarten");
  ok(/Kindergarten 1 and 2 \(Nursery and LKG\)/.test((await page.text(".edu-panel")) || ""), "education: the kindergarten layer");
  await page.shot("d2-edu-kindergarten");

  /* ---------------------------------------------- E. /about */
  await page.goto("/about", { idle: 300 });
  await wait(1200);
  const ab = await page.eval(() => ({
    steps: [...document.querySelectorAll(".lpath-step h3")].map((h) => h.textContent),
    strip: [...document.querySelectorAll("img")].map((i) => decodeURIComponent(i.getAttribute("src") || "")).filter((s) => /giis-mark|gsg|gsf/.test(s)).length,
    head: [...document.querySelectorAll("h2")].map((h) => h.textContent).find((t) => /kindergarten/i.test(t)) || "",
  }));
  ok(ab.steps.length === 4 && ab.steps[0] === "Global Indian International School", `about: the learning path starts at GIIS (${ab.steps.join(" → ")})`);
  ok(/From kindergarten to an A-graded thesis/.test(ab.head), "about: its heading says so");
  ok(ab.strip >= 4, `about: GIIS, Global Schools Group and Global Schools Foundation among the logos (${ab.strip} images)`);
  await page.eval(() => document.querySelector(".lpath")?.scrollIntoView({ block: "center", behavior: "instant" }));
  await wait(1400);
  await page.shot("e1-about-path");

  errors.push(...page.errors);
  ok(errors.length === 0, `no console errors (${errors.length})${errors.length ? ": " + errors.slice(0, 3).join(" | ") : ""}`);
};
