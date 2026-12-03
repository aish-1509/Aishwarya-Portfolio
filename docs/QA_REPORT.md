# QA Report

Results of actually building, running and testing the site. Nothing here is claimed without
being run.

## Environment

- Next.js **16.4.3** (App Router, Turbopack, Cache Components), React **19.3**,
  TypeScript **5** (strict), Tailwind **v4**, Motion **14.9**, Node **22.22**.
- Tested with **Playwright 1.64** driving the **system Google Chrome** (`channel: "chrome"`)
  — Playwright's own browser binaries were intentionally not downloaded in this environment;
  Chrome provides a Chromium-engine run. WebKit/Firefox engines were therefore not exercised
  (see Limitations).

## Build

`npm run build` → **success**. 18 routes generated; all content pages are static
(`○`), case studies are statically pre-rendered per slug, plus `sitemap.xml`, `robots.txt`,
and a generated `opengraph-image`. `tsc --noEmit` and ESLint pass clean.

## Automated checks (`scripts/shots.mjs`)

Across every route × {light, dark} × {desktop 1440, mobile 390}:

| Check | Result |
|---|---|
| HTTP status (incl. 404 route) | ✅ all correct (200s; `/nope` → 404) |
| Exactly one `<h1>` per page | ✅ all pages |
| Horizontal overflow (mobile + desktop) | ✅ **0px** on every page |
| Console errors | ✅ none (only the expected 404 resource log on the not-found page) |
| Page `<title>` per route | ✅ unique, templated |

## Interaction tests (`scripts/interactions.mjs`) — 16/16 passed

- Research diagram: default tab selected; click selects a tab and updates the detail panel;
  **ArrowLeft/Right keyboard** moves selection and updates the panel. (Proper ARIA `tablist`.)
- Theme: starts light under OS‑light; toggle → dark; **persisted to localStorage**; survives reload.
- Mobile menu: opens as a `dialog`, shows nav links, **Escape closes** it (focus restored).
- Scroll‑linked narrative: enhanced sticky stage active; first beat fades **0.66 → 0.00** as
  you scroll and a later beat becomes visible — confirming the motion is scroll‑bound and reversible.

## Design / implementation audit (issues found → fixed → re‑tested)

| # | Issue | Principle | Action | Status |
|---|---|---|---|---|
| 1 | Mobile menu overlay was transparent — hero bled through behind the links | Craft / wayfinding (don't confuse) | `backdrop-filter` on `<header>` made it a containing block, clipping the fixed overlay to the 52px bar. Moved the filter onto an inner bar; overlay now fills the viewport. | ✅ Fixed, re‑screenshotted (dialog = 390×844, opaque) |
| 2 | Build failed: `new Date()` during prerender (Cache Components) | Correctness / performance | Copyright year → client `Year` component (hydration‑safe); sitemap uses a static date | ✅ Fixed, builds |
| 3 | `lucide-react` 1.66 no longer exports `Github`/`Linkedin` | Build correctness | Added original brand‑mark SVG components | ✅ Fixed |
| 4 | CSS custom properties in inline styles under strict TS | Correctness | Typed helper / `as CSSProperties` cast | ✅ Fixed, `tsc` clean |
| 5 | Hydration mismatch: Motion wrote `initial={{opacity:0}}` into SSR HTML for the research tab panel | Correctness | `<AnimatePresence initial={false}>` — no enter animation on the first/SSR render | ✅ Fixed |
| 6 | "Target ref not hydrated": `useScroll` ran in the narrative even when its container (enhanced branch) wasn't rendered | Correctness | Moved `useScroll` + container ref into a `ScrollStage` child that only mounts client-side when enhanced | ✅ Fixed |

> **Testing-gap note:** issues 5–6 only occur with motion enabled. The first screenshot
> pass captured with `reducedMotion: "reduce"` (to reliably reveal content), which skips
> those code paths, so they were missed until the site was opened in a normal browser. The
> suite now also runs a **no-reduced-motion console/pageerror sweep** across every route in
> light and dark — currently **0 errors** (only the expected 404 log on the not-found page).

Items evaluated and kept as‑is: centred reading column on case studies (deliberate editorial
choice); project cover SVGs are abstract/deterministic (intended, labelled conceptual).

## Accessibility

- Semantic landmarks (`header`/`main`/`footer`/`nav`), skip link, one `h1` per page, ordered
  headings, `aria-current` on active nav.
- Research diagram is a real `tablist`/`tab`/`tabpanel` with roving `tabIndex`, arrow‑key
  support, and a **full text equivalent** for each representation.
- Mobile menu is a labelled `role="dialog"` with scroll‑lock, Escape‑to‑close, and
  focus move/restore.
- Visible `:focus-visible` rings; hover effects gated to fine pointers.
- `prefers-reduced-motion` / `-reduced-transparency` / `-contrast` all handled; the narrative
  has a static, fully‑readable fallback; decorative SVG is `aria-hidden`.
- No horizontal overflow at 390px; layout uses rem/relative units (usable at 200% zoom).

## Performance notes

- Fully static/prerendered; minimal client JS (Motion is used only where needed; reveals and
  the hero are CSS). Animations are `transform`/`opacity` only. No background render loops,
  no heavyweight canvas/WebGL, no web fonts to download.
- Core Web Vitals were **not** measured here (no Lighthouse/field data run in this
  environment) — targets in the brief remain targets, not measured results.

## Limitations / not done

- Only the Chromium engine (system Chrome) was exercised; **WebKit/Firefox not tested**.
- No Lighthouse/Core‑Web‑Vitals measurement; no real‑device testing.
- `opengraph-image` renders at build but the social preview wasn't validated against a live crawler.
- Items in `CONTENT_VERIFICATION.md` (email/GitHub/LinkedIn URL, domain, GEPBind status)
  await confirmation before public deploy.
