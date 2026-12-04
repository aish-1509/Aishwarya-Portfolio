# Aishwarya Anand — Portfolio

A cinematic, editorial portfolio for **Aishwarya Anand** — AI/ML Evaluation Engineer,
data scientist and AI researcher. Apple-inspired craft (original identity; not affiliated
with Apple), built as a fast, accessible, statically-rendered site.

[Visit the live portfolio](https://aishwarya-portfolio-tau.vercel.app)

## Stack

- **Next.js 16** (App Router, Turbopack) · **React 19** · **TypeScript** (strict)
- **Tailwind CSS v4** (CSS-first `@theme`) + a token system in `src/app/globals.css`
- **Motion** (`motion/react`) for scroll-linked + gesture motion only
- **lucide-react** icons + original SVG brand marks and cover illustrations
- **Playwright** (dev-only) for screenshot + interaction testing

## Getting started

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
npm run lint       # eslint
npx tsc --noEmit   # typecheck
```

## Project structure

```
src/
  app/                      # routes (App Router)
    page.tsx                # recruiter introduction, résumé and featured work
    story/ roots/ roots/photos/ about/ work/ work/[slug]/ experience/ contact/
    resume/ research/ lab/   # printable recruiter view, research records, browser experiments
    not-found.tsx  sitemap.ts  robots.ts  opengraph-image.tsx (portrait share card)
    layout.tsx  globals.css  # root layout + design tokens
  assets/images/            # processed photos, logos and artwork (see docs/IMAGE_MANIFEST.md)
  components/
    layout/   # Nav, Footer, PageHeader
    sections/ # Hero, LogoMarquee, Manifesto, SelectedWork, ResearchShowcase, Impact,
              # Foundations, Narrative, ContactCTA
    river/    # The Living Career River (Story): store (one source of truth), time (scales, lanes,
              # lens), Gallery, Timeline, ChapterCanvas, CareerRiver — styles in src/app/river.css
    projects/ # ProjectCard
    motion/   # Reveal (progressive-enhancement scroll reveal)
    theme/    # ThemeProvider (+ no-FOUC init script)
    ui/       # LogoTile, CompanyLogo, BrandCover, Cover (generative SVG), SectionHeader, BrandIcons, Year
  content/    # profile.ts, projects.ts, experience.ts, logos.ts, media.ts  ← all copy + imagery
  lib/        # motion.ts (spring presets), useEnhancedMotion.ts, site.ts (SEO + feature switches), format.ts
docs/         # DESIGN_SYSTEM, MOTION_SPECIFICATION, DESIGN_REFERENCES, IMAGE_MANIFEST, QA_REPORT
scripts/      # shots.mjs (screenshots + smoke audit), interactions.mjs (interaction tests)
images/       # raw image drop folder — git-ignored; the site uses src/assets/images
```

## Editing content

Professional records and project evidence live in `src/content/`. For example:

- `profile.ts` — name, taglines, bio, manifesto, education (NTU + NPS), skills, languages,
  impact metrics (each with its org's logo), narrative chapters (each with its logos), links
- `career.ts` and `study-records.ts` — shared role, dates, research protocols and measured outcomes.
- `aapred-folds.json` — original fold-level research results.
- `independent-work.ts` — independently shareable projects.
- `public-excerpts.ts` — cited passages used for browser-local portfolio search.
- `projects.ts` — the seven case studies (problem → contribution → approach → evaluation →
  results → limitations). Cover motif per slug is mapped in `components/ui/Cover.tsx`; the
  logo on each cover in `components/ui/BrandCover.tsx`.
- `experience.ts` — the career timeline, split into work and leadership (the Apple entry is
  intentionally employer/title/location/dates only).
- `logos.ts` — every organisation, its real logo (`art`) and the marquee rows.
- `media.ts` — portrait and organisation artwork. The Apple contract uses the six-colour logo on employer tiles and the Apple eclipse artwork on Story and Experience.
- The public résumé is served at `/Aishwarya-Anand-Resume.pdf`. It preserves the applicant's supplied résumé, with personal phone information removed and the Apple description limited to the public summary.

## Testing

Run `npm test` with Node 22.13 or later for the notebook and retrieval tests. With the production server running, point the browser suites at its URL.

```bash
BASE=http://localhost:3100 node scripts/shots.mjs         # full-page screenshots to /tmp/shots + audit
BASE=http://localhost:3100 npm run test:browser          # recruiter, keyboard and notebook journeys
```

Inside the Claude Code sandbox (no ports), use the in-process harness instead — `scripts/qa/README.md`;
`scripts/qa/tests/river.cjs` is the career river's full suite.

The default browser is system Chrome. The notebook suite also accepts `ENGINE=webkit`. The earlier QA report in `docs/` records the original site baseline.

## Production deployment

The `main` branch of `aish-1509/Aishwarya-Portfolio` deploys to Vercel using the Next.js preset.
The production build runs the unit suite and lint before compiling Next.js.
The production domain in `src/lib/site.ts` drives canonical URLs, the sitemap and link previews.
Set `NEXT_PUBLIC_SITE_URL` if the production domain changes.

## Design & accessibility

- Light-primary identity with a cohesive dark theme (OS-aware, persisted toggle).
- Single-accent colour system; system typeface (SF Pro on Apple hardware — no fonts bundled).
- WCAG-minded: skip link, semantic landmarks, visible focus, ARIA tablist for the research
  diagram, reduced-motion / reduced-transparency / contrast support, no horizontal overflow.

See `docs/` for the full design system, motion spec, reference audit, content verification,
and QA report.

---

Designed & built from scratch. Apple-inspired — **not affiliated with, sponsored, or
endorsed by Apple.**
