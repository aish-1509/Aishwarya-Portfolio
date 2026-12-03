# Design References

The three mandated repositories and the official Apple guidance were studied before and
during implementation. Reference material was read from local clones (kept outside the
production bundle — none of their code or licensed assets are shipped). This document records
**what was adopted and where it is applied**, and how conflicts were resolved.

## Repositories studied

### 1. `dickwu/apple-design-skill`
Apple HIG references + design-review framework. **Adopted:**
- The eight design principles (Purpose, Agency, Responsibility, Familiarity, Flexibility,
  Simplicity, Craft, Delight) as the vocabulary for review → informs restraint, wayfinding
  (clear nav + "next project"), direct/specific labels ("Work", "Experience", not "Home").
- Visual-hierarchy and spacing discipline, translucent-material guidance → the `.glass` nav.

### 2. `emilkowalski/skills` — chiefly `skills/apple-design/SKILL.md` and `skills/animate/SKILL.md`
The primary source for **motion**. **Adopted:**
- Critically-damped default springs; bounce reserved for momentum (`src/lib/motion.ts`).
- `transform`/`opacity` only; strong custom easing curves over weak built-ins.
- Feedback on press (`.btn:active` scale); reduced-motion ships with every animation.
- Interruptible, reversible motion → the scroll-linked narrative is bound to scroll position.
- Optical typography: size-specific tracking (tight display, neutral body); system font first.
- "Cheapest tool that works" → CSS for reveals/hero, Motion only for scroll + gestures.

### 3. `rukkiecodes/claude-apple-design-system`
Mobile-oriented visual system; principles **adapted to the web** (not copied as mobile
screens). **Adopted:**
- Single-accent colour model (one blue; status colours never decorative).
- Semantic colour tokens; `primaryOnDark` sky-blue for links on dark surfaces.
- Depth = surface colour + hairline + scrim, **no shadow system**.
- Surface rhythm (alternating canvas / parchment / dark tiles) as the section divider.
- Pill radius for actions; 1px hairlines; the parchment `#f5f5f7` off-white.

### Official Apple sources (authoritative where community interpretations conflict)
`developer.apple.com/design`, the Human Interface Guidelines, `/design/resources`,
`/fonts`, `/accessibility`. Used for: treating HIG as *inspiration* for the web (not a web
spec), the system-font/SF-Pro licensing boundary, and WCAG-aligned accessibility targets.

## Skill-name collision

Both `dickwu/apple-design-skill` and `emilkowalski/skills` contain an `apple-design` skill.
They were read from separate clone locations and never merged; motion guidance was taken from
Emil's, HIG/principles guidance from dickwu's.

## Conflicts resolved (by accessibility, usability, performance, official guidance)

| Tension | Resolution |
|---|---|
| Rich entrance animations vs. "works without JS" | Hero + reveals implemented in **CSS**, visible without JS; Motion reserved for scroll/gesture. |
| Translucent glass everywhere (aesthetic) vs. legibility/performance | Translucency limited to the nav bar; `prefers-reduced-transparency` makes it solid. |
| Mobile reference patterns vs. web | Adapted principles (tokens, rhythm, radius), not screens; built responsive web layouts. |
| Pinned full-screen scroll scenes vs. "don't trap mobile users" | One scroll-linked section using `position: sticky` (never scroll-hijack); static fallback. |
| Count-up metric animations (common) vs. reference restraint | Metrics shown as static values — no count-up (explicitly avoided). |

## Where principles landed (map)

| Principle / rule | File(s) |
|---|---|
| Single-accent tokens, surface rhythm, no-shadow depth | `src/app/globals.css` |
| Optical type scale, size-specific tracking | `src/app/globals.css` (`.t-*`) |
| Spring presets, easing | `src/lib/motion.ts`, `globals.css` |
| Interruptible scroll storytelling | `src/components/sections/Narrative.tsx` |
| Progressive-enhancement reveals | `src/components/motion/Reveal.tsx` |
| Translucent material nav | `src/components/layout/Nav.tsx` |
| Reduced motion / transparency / contrast | `src/app/globals.css` |
| Original SVG illustration (no stock) + real logo plates | `src/components/ui/Cover.tsx`, `BrandCover.tsx` |
| Apple-style storytelling: scroll-lit text, pinned scenes, bento, logo marquee | `Manifesto.tsx`, `Narrative.tsx`, `EclipseScene.tsx`, `Foundations.tsx`, `LogoMarquee.tsx` |

> Not affiliated with, sponsored, or endorsed by Apple. No Apple source code or fonts are
> used; SF Pro is rendered only via the OS system-font stack on Apple hardware, and no font
> files are bundled. Apple's logo and event artwork appear only because Aishwarya supplied
> them for her own portfolio, all behind one switch (`site.features.appleArtwork`) — see
> `CONTENT_VERIFICATION.md` for the trademark note to review before deploying.
