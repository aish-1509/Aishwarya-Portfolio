# Design System

The visual language for Aishwarya Anand's portfolio. It is an **original, personal
identity** inspired by Apple's editorial craft — not a clone of Apple's site, and not
affiliated with Apple. The source of truth is `src/app/globals.css` (tokens + component
classes). This document explains the decisions.

## Creative direction

**Aishwarya Anand — Engineering intelligence. Designing trust.**

Premium, calm, editorial, precise. Massive whitespace, large display typography, a single
restrained accent, and motion that serves meaning. The identity is **light-primary**;
dark is used (a) as a user-selectable theme and (b) as deliberate dramatic sections.

## Colour — single accent

A single-accent system (adopted from `rukkiecodes/claude-apple-design-system`): **one blue
carries every interactive element**; everything else is text, surface, or hairline. Status
colours are not used decoratively. Tokens are runtime CSS variables so the theme can switch
live.

Two expressions (7 Nov): **editorial ivory** by day, **cinematic night** after dark.

| Token | Light (ivory) | Dark (night) | Role |
|---|---|---|---|
| `--bg` | `#f4f1ea` | `#050507` | Dominant canvas |
| `--bg-2` | `#ebe6db` | `#0f1116` | Alternating tiles, filled fields |
| `--bg-3` | `#f8f6f0` | `#171b24` | Near-paper / raised ghost surface |
| `--bg-raised`, `--bg-card` | `#fbfaf6` | `#12141a`, `#14171e` | Cards on the ground |
| `--fg` | `#141414` | `#f5f5f7` | Text — ink, never pure black |
| `--fg-muted` | `#5e5a53` | `#a1a1a6` | Secondary copy (warm graphite by day) |
| `--fg-faint` | `#8a857c` | `#6e6e73` | Captions, fine print |
| `--hairline` / `-soft` | `#d8d2c5` / `#e5dfd3` | `rgba(255,255,255,.14)` / `.08` | Borders, separators |
| `--accent` | `#0066cc` | `#2997ff` | **The only interactive colour** |
| `--accent-strong` | `#0071e3` | `#2997ff` | Focus ring / selected |

Links on dark surfaces use `--accent` = sky-blue (`#2997ff`) because Action Blue
(`#0066cc`) disappears on black — a rule taken directly from the reference palette.

**Always-dark sections** use the `.inverse` class, which re-declares the full dark token
set locally, so a dramatic dark section is legible in *both* global themes.

### Spectrum — decorative only

The supplied imagery shares one DNA: the six-colour Apple rainbow, the layered glass logo
and the fifty-years scribble are all a spectrum. Two decorative tokens carry it, **never on
anything interactive** (blue still owns interaction):

| Token | Value | Use |
|---|---|---|
| `--spectrum` | green → yellow → orange → red → purple → blue | Hairline rules (`.spectrum-rule`), the hero portrait halo, the share card bar |
| `--glow-text` | blue → violet → magenta → amber, darker stops in light mode | `.text-glow` on one large display word ("intelligence.") — every stop ≥ 3:1 on its page for large text; drops to plain `--fg` under `prefers-contrast: more` / forced colours |
| `--bg-card` | `#ffffff` / `#1d1d1f` | Bento cards — white on parchment in light, lifted grey on near-black in dark |

### The career river (homepage) — dark, lit by one chapter at a time

`src/app/river.css`. Ground: deep cinematic black `#050507` (now the shared ground of every `.inverse` dark
chapter, so Career → Proof lab is one surface), near-black `#0B0D12`, graphite `#171B24`, off-white `#F5F5F7`,
silver `#A0A5B2`. The only colour is the chapter in focus: its accent tints the room (two cross-faded light
layers), the card's metal edge, the tether and its line on the timeline. Kinds keep their four colours on the
lanes. Materials: smoked-glass cards (layered gradients + a gradient hairline bevel, brightest top-left, no
backdrop blur — nothing behind them to blur); real blur only on the one floating read-out; a static grain.
Shadows are pre-blurred gradients whose opacity follows depth — never animated `box-shadow`.

**Shared type between card and canvas:** kicker, title and organisation use the same weight, tracking and
leading (in em) on both, so the card-to-canvas flight is a pure translate + scale with identical line breaks.
The canvas title: `clamp(2.3rem, 5.4vw, 4.8rem)`, 650, −0.026em, line-height 1.1; headline figures
`clamp(3.2rem, 8.6vw, 7rem)`, 700, −0.05em, white fading into the chapter's accent.

**Timeline:** lanes by kind (Industry, Research, Leadership, Education), every line drawn to scale; lines
dated only to the year are feathered at both ends and their read-out says "dated to the year". Below them the
*river*: a band as wide, month by month, as the number of chapters running at once (data, not decoration).

### Career colour (Experience)

Three small, meaningful palettes — never decoration for its own sake:

- **Kinds** (rings and labels): Industry `#5b9bff` · Research `#2fd0c4` · Leadership `#d77cff` · Education `#ffb340`.
- **Domains** (filters, skill chips, constellation anchors): from `src/content/skills.ts` — AI evaluation,
  Machine learning, Deep learning research, Computer vision, Data & human research, Software engineering,
  Leadership & communication.
- **Chapter identities** (lens, motif, chapter wash): one three-colour palette per chapter in
  `src/content/career.ts`; only one is on screen at a time. Apple is monochrome silver.

The career sections are dark (luminous chapters); Leadership and Education follow the theme so the page
alternates spectacle and stillness.

## Depth — no shadow system

Depth comes from **surface-colour change + 1px hairlines + a scrim**, not shadows (adopted
from the reference token system). The single sanctioned shadow (`--shadow-product`) is
reserved for imagery: the hero portrait, project-cover logo plates and the orbit tiles in
The Path. Sections are divided by alternating `--bg` ↔ `--bg-2` ↔ `.inverse`, not borders.

## Typography — system font, optical scale

Legal, license-free **system stack** (`-apple-system, BlinkMacSystemFont, "Segoe UI", …`) —
on Apple hardware this renders as SF Pro, giving the authentic look with zero font
licensing. No SF Pro files are downloaded, self-hosted, or redistributed.

Weight ladder is **400 / 600 / 700** (500 avoided). Fluid sizing via `clamp()`. Tracking is
**size-specific** — tight negative tracking on display sizes, near-zero on body (Apple's
optical-typography rule, from `emilkowalski/skills`):

| Class | Size (clamp) | Line-height | Tracking | Use |
|---|---|---|---|---|
| `.op-name` | `--n`: clamp(4.5 rem, min(12.2vw, 19.6svh), 13.5 rem); tablet min(14.4vw, 16.5svh); phone 18.2vw | lines trimmed cap → baseline | −0.052em | The name, on two lines (`hero.css`) — every gap, the portrait plate and the copy are measured from `--n` |
| `.t-hero` | 2.9 → 7 rem | 0.98 | −0.035em | Large display headings elsewhere |
| `.t-display` | 2.1 → 4.25 rem | 1.04 | −0.028em | Section headlines |
| `.t-title` | 1.7 → 2.75 rem | 1.08 | −0.022em | Project / sub headlines |
| `.t-headline` | 1.25 → 1.6 rem | 1.2 | −0.012em | Card / block headings |
| `.t-lead` | 1.2 → 1.65 rem | 1.42 | −0.012em | Lead paragraphs (muted) |
| body | 17px | 1.5 | 0 | Default reading pace |
| `.eyebrow` | 0.78 rem | — | +0.1em uppercase | Section kicker (accent) |

`text-wrap: balance` on headings, `pretty` on paragraphs. Readable at 200% zoom (sizes in
rem, layout in relative units).

## Spacing & layout

- Content widths: `--w-read` 720px (reading), `--w-content` 1120px, `--w-wide` 1440px.
- Gutter: `clamp(20px, 5vw, 44px)` — content never touches the edge, including mobile.
- Section rhythm: `.section` = `clamp(4.5rem, 11vw, 9.5rem)` vertical; `.section-tight` smaller.
- Containers: `.container-read` / `.container` / `.container-wide`.

## The opening (homepage, `src/app/hero.css`)

One composition, two layers. **Human:** the name, monumental, on two lines with the portrait plate set into
it; one statement ("Engineering *intelligence.* Designing *trust.*" — emphasis is a serif italic, never an
underline), one sentence, one way in (an engineered pill whose edge light follows the pointer) and a quiet
"About me". On desktop a right-hand index lists the three roles (each to its evidence) and "Now". **Machine:**
the name is a model — points that are the letters (ink halftone on ivory, points of light at night), each role
in its own light (teal, amber, violet, rose, green; `--op-id` echoes it in the UI: the instrument line's dot
and loss curve, the evidence link, the index marker). Errors glow amber at night and vermilion by day, and
cool as the model converges. Around it a lattice of faint points keeps clear of the letters, the copy and the
face. The instrument line — invitation, live readout, **Retrain** · **Scatter** — sits above the name and
never takes layout space.

## The intelligence map (`src/app/universe.css`)

A constellation in a dark optical-glass stage. **Light** is the hierarchy: domain hubs are large, glowing
cores in their domain's colour; skills are small luminous points; case studies are silver instruments (a
bright core and fine rings). Nothing is sized by importance or proficiency — size says only what kind of node
it is. **Glass** is layered light, not blanket blur: the stage has a top specular, a vignette and a lit
gradient edge; the console is a translucent dark panel whose edge and reflection take the selection's colour;
filters are glass chips with a glowing dot (lit in their domain's colour when active, one floating bar under
the navigation once scrolled); the hover card, the hint and the controls are the only things with real blur,
because they float over the map.

## Components

- **Buttons** (`.btn` + `.btn-primary` / `.btn-outline` / `.btn-ghost`): pill radius,
  press feedback `scale(0.97)` at 140ms (feedback on press, per the motion spec). Hover
  effects gated to `(hover: hover) and (pointer: fine)`.
- **Chips** (`.chip`): pill, `--bg-2` fill, hairline border — for tech/skill tags.
- **Hairlines** (`.hairline`): the 1px divider. Cards use a 1px hairline border, never a shadow.
- **Covers** (`BrandCover.tsx`): the original generative SVG motif (`Cover.tsx` — molecular
  graph, percentile arcs, OCR scan, contours, matrix, flow, scatter) with the organisation's
  real logo floating on a plate at its centre. The motif stays abstract and is labelled
  conceptual; the logo identifies whose work it was. Decorative (`aria-hidden`).
- **Logo tiles** (`LogoTile.tsx`, `CompanyLogo.tsx`): every organisation renders its real
  mark on a tile whose background is sampled from the artwork, so the edge disappears. Width
  follows the mark's aspect ratio up to `maxAspect` × height — square marks stay square,
  wordmarks become pills. White tiles get an inner hairline so they never dissolve into a
  white page. Orgs without artwork (or Apple with the switch off) fall back to the original
  colour-coded monogram.
- **Bento cards** (`.bento-card`): 26px radius, `--bg-card`, hairline border; logo areas
  keep their artwork's own background in both themes.

## Imagery

All imagery is registered once in `src/content/media.ts`; `docs/IMAGE_MANIFEST.md` maps every
original to its asset and every place it appears.

- **Portrait** — the opening's LCP image (preloaded, blur-up), unaltered, presented as a lit
  editorial plate set into the name: "Aishwarya" above it, "Anand." meeting its top edge
  (beside it on desktop and tablet, below it on phones), print crop marks and a figure caption
  ("Fig. 01 — Aishwarya Anand, Singapore"). The wall light and a narrow edge light follow the
  pointer; the photograph itself only moves a few pixels in depth. Reused on About (it morphs
  there through the "hero-portrait" view transition), Contact and the contact finale.
- **Logos** — 16 marks across the marquee, project covers, The Path orbit, Impact, Foundations
  and the Experience/About timelines (see Logo tiles above).
- **Apple artwork** — the "06 — Now" eclipse (art-directed: landscape frame for wide
  viewports, portrait frame for tall ones) and the "Apple at 50" timeline. Gated by
  `site.features.appleArtwork` — see `CONTENT_VERIFICATION.md`.

## Accessibility (baked into tokens)

- Focus: 2px `--accent-strong` outline with offset on `:focus-visible`.
- `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast` all handled
  in `globals.css` (see `MOTION_SPECIFICATION.md` and `QA_REPORT.md`).
- Contrast: `--fg`/`--fg-muted` on `--bg`/`--bg-2` meet WCAG AA for body text; a skip link,
  semantic landmarks, and visible focus ship site-wide.

## Roots — the heritage world (`/roots`; `src/app/roots/*.css`)

Written down on 9 Nov 2026 from what the page already does (it had grown without an entry here). One rule over
all of it: **the heritage palette and the portfolio's night are one system** — the story starts in temple dusk
and sandalwood, warms into Bangalore's morning, and cools, in *Becoming*, into the portfolio's own `#050507`,
grid and glass, so the hand-on to `/#path` changes nothing but the subject.

**Typography.** Words of the story in `--r-serif` (Iowan Old Style → Palatino → New York → Georgia: system
fonts, nothing to download); interface (buttons, chips, kickers, map labels' small caps, the provenance tags) in
the site's sans. One scale, used everywhere on the page:

| Role | Rule | Size |
|---|---|---|
| Page title (hero) | `.r-hero-title` | clamp(2.6rem, 5.6vw, 5.8rem) |
| Chapter / step title | `.aj-title`, `.room-title`, `.r-h2` | clamp(2rem → 3.3rem), weight 500, line-height 1.05 |
| Lead / body | `.aj-line`, `.room-text`, `.b-lead` | clamp(1.05rem → 1.22rem), line-height 1.6–1.66, max 54–56ch |
| Kicker (place · chapter) | `.r-kicker`, `.room-time` | 0.74–0.78rem, 650, tracking 0.22–0.24em, uppercase, gold or accent |
| Card title / note | `.bath-title` / `.bath-note` | 1.16rem serif 600 / 0.96rem serif italic |
| Interface label | buttons, chips, `.prov-tag` | 0.6–0.92rem sans 600–700 |
| Dates and figures | `.at-card-coord`, the timeline | tabular numerals |

Rhythm (fixed 9 Nov — the type rules had reset it): under a step title 24 px, between paragraphs 12 px, before a
picture 30 px; rooms keep their own grid gap (14–22 px).

**Colour.** Tokens on `.roots`: night `--r-night`, deep maroon `--r-maroon`/`-2`, temple vermilion
`--r-vermilion`, kumkum `--r-kumkum`, turmeric `--r-turmeric`, antique gold `--r-gold`/`--r-gold-hi`, bronze
`--r-bronze`, warm ivory `--r-ivory`, lamp `--r-lamp`, peacock `--r-peacock`, sandalwood `--r-sandal`/
`--r-sandalwood`, temple stone `--r-stone`/`-2`, hibiscus `--r-hibiscus`, jasmine `--r-jasmine`; Bangalore's
`--b-ivory`, `--b-paper`, `--b-terracotta`/`-2`, garden `--b-green`/`--b-leaf`, brass `--b-brass`/`-hi`, wood
`--b-wood`, ink `--b-ink`/`-2`. Rooms take their hour's light as a gradient between two of these (`--from`,
`--to`), so the seams between sections are gradients, never edges. Lines on the map each have a kind and a colour
(temple tradition ice-blue dotted, maternal branch rose, heritage landscape bronze dashed, family life gold, the
one journey white-gold dashed).

**Materials — drawn, and photographed, deliberately apart.** Photographs (hers) hang on the walls and in plates
with captions; touchable things are drawn (SVG) on glass cards, and every card says which it is
(`Prov.tsx`: *Illustration* — a tradition, drawn; *Remembered* — drawn from her memory of the house;
*Photograph* — hers), with the key once at the door of the house. Drawn materials share one recipe: a
three-to-five-stop linear gradient for the body (wood `#6a3b18 → #331b0b` with a grain pattern; brass
`#ffe6a6 → #c99636 → #6e4c15`; steel `#5f646c → #fff → #5f646c`, brushed; stone with a turbulence grain;
silk with a zari border), a highlight stroke at ~45% white along the lit edge, a soft contact shadow beneath;
food matte (radial gradients, no gloss), steam and smoke blurred paths, water as ellipses and ripples. Brass is
never glass; food is never translucent.

**Glass — for the interface only.** Cards, the map's caption, the globe's words, the rail and the day bar:
translucent fill (`--card-bg`), `backdrop-filter: blur(10–16px) saturate(1.15–1.3)`, a 1 px gold-tinted inner
line, a 1 px light top edge, one long soft shadow. Nothing drawn as a traditional object uses it.

**Light — one language.** Each room is lit by its hour (dawn gold at the door, green late morning in the garden,
warm afternoon, dusk, lamplight, candlelight). What the visitor does changes it, through one mechanism
(`Ambience.tsx`): a lit lamp pools warm light round itself and the cards nearest it catch it by distance
(`--warm`, 0–1); opened shutters or temple doors let a fall of light in; a lifted lid leaves haze; saambraani's
smoke drifts; the monsoon window cools the room; the garden's light is dappled and moves while it's on screen.
All of it sits behind the glass, never over the words, and stops in the calm modes.

**Interaction language.** Anything that responds glows faintly on hover and has a visible focus ring. Click/tap
answers at once; drag (stirring, grinding, the ladle, the globe's hold) always has a button beside it; hold shows
its progress (the globe's lines light in order); every sequence lands on a composed end state and can be undone
or done again ("Again", "Close", "Put the lid back", "Clear the leaf"); a result that waits elsewhere in the house
says where with a small link (leaves → the stone, flowers → the tray, sambar and rasam → the leaf). Nothing is
locked behind anything; the visit is remembered (sessionStorage) and can be cleared from the memory shelf.

**Motion.** One easing, `--r-ease: cubic-bezier(0.23, 1, 0.32, 1)`; 0.25–0.4 s for controls, 0.9 s for the
map's moves between modes, 1.4–1.6 s for light arriving. The map's modes (Earth, beside the story, porthole) are
transforms, scale, opacity and a clip on one fixed box — never a change of its position or size, so nothing on
the page shifts (CLS over a full read: 1.11 → 0.03). Direct manipulation follows the pointer frame by frame;
cinematic moves (the dive from the Earth into Woraiyur, the shrink into the porthole) are eased and interruptible.

**Large displays (9 Nov).** The root size grows above 1680 px (`globals.css`: 1.25× at 2560, ≤1.375×), so sizes in
rem scale with the screen; `/roots` sizes its containers, gutters, cards and arches in rem or vw (`roots/wide.css`)
and never assumes a 1440-wide page. Rule for new work: no `(100vw − 1440px)` insets, no px caps on content widths —
use rem, vw or ch; check 2560 as well as 1440 (`scripts/qa/tests/wide.cjs`).
