# Motion Specification

Motion here is grounded in **Emil Kowalski's animation philosophy**
(`emilkowalski/skills`) and Apple's *Designing Fluid Interfaces*. The guiding rules:

1. **Cheapest tool that works.** CSS for predetermined/entrance motion; Motion (springs,
   `useScroll`) only for gesture-driven and scroll-linked motion.
2. **`transform` and `opacity` only** — compositor-friendly, no layout thrash.
3. **Interruptible & reversible.** Scroll-linked motion is bound to scroll position, so it
   reverses perfectly and can't "keep playing" after the user changes direction.
4. **Feedback on press**, continuous during interaction, never artificial latency.
5. **Reduced motion ships with every animation**, as a gentler equivalent — never nothing.
6. **Default springs are critically damped** (no bounce); bounce is reserved for momentum.

## Spring presets (`src/lib/motion.ts`)

Mapping Apple's damping/response to Motion's `bounce`/`duration`:

| Preset | Config | Use |
|---|---|---|
| `springDefault` | `spring, bounce 0, duration 0.5` | Default UI transitions (critically damped) |
| `springSoft` | `spring, bounce 0, duration 0.7` | Larger surfaces, mobile-menu items |
| `springMomentum` | `spring, bounce 0.22, duration 0.5` | **Only** where a gesture carried momentum |

## Easing curves (`globals.css`)

Built-in CSS easings are too weak; these are used instead:

```
--ease-out:      cubic-bezier(0.23, 1, 0.32, 1)     /* entrances/exits */
--ease-in-out:   cubic-bezier(0.77, 0, 0.175, 1)    /* on-screen movement */
--ease-emphasis: cubic-bezier(0.16, 1, 0.3, 1)      /* hero */
```

`ease-in` is never used on UI (it delays the moment the user is watching).

## Per-interaction specification

| Interaction | Tool | Properties | Timing | Reduced-motion |
|---|---|---|---|---|
| **Opening arrival** (letters, copy) | CSS `@keyframes op-rise` / `op-fade` (`hero.css`), once per session (`data-intro="seen"` set pre-paint) | opacity + translateY(0.34em) + clip-path on each word; copy opacity + translateY(14px) | 1.05s / 0.9s `cubic-bezier(0.16,1,0.3,1)`, one timeline via each element's `--d` (name 80 ms → copy 560–760 ms → cue 1 s) | `animation: none; opacity: 1` |
| **Opening arrival** (the points) | the name model (below) | a turning cloud gathers into the letters, released left to right | sweep 760 ms; the cloud turns for 1.86 s; ≈1.5–2 s to converge | no model (crisp letters) |
| **Scroll reveals** (`Reveal.tsx`) | CSS transition + IntersectionObserver | opacity + translateY(18px) | 0.65s `--ease-out` | left visible (no hidden state) |
| **Nav bar** | CSS transition | background-color, border | 300ms | unaffected (colour only) |
| **Nav active pill** | Motion `layoutId` | transform | `springDefault` | n/a |
| **Mobile menu** | Motion `AnimatePresence` + stagger | opacity; items translateY | 0.2s fade; items `springSoft` | items don't translate |
| **Research tabs** | Motion `AnimatePresence mode="wait"` | opacity + translateY(8px) | 0.25s `--ease-out` | `initial={false}`, opacity only |
| **Career narrative** | Motion `useScroll` + `useTransform` | opacity + y (beats), `pathLength` + rotate (visual) | scroll-linked | renders a **static readable list** instead |
| **Button press** | CSS `:active` | `scale(0.97)` | 140ms `--ease-out` | unaffected |
| **Card hover** | CSS (pointer-gated) | cover `scale(1.035)`, arrow translate | 0.4–0.6s `--ease-out` | n/a (hover) |
| **Opening portrait plate** | CSS `op-plate` / `op-settle` / `op-draw` | clip-path inset(100% → 0) on the frame; the photo scale(1.09 → 1); crop marks stroke-dashoffset | 1.25s / 1.8s from 320 ms; marks 1.1s from 950 ms | `animation: none` |
| **Logo marquee** | CSS `@keyframes marquee` | `translateX(-50%)` of a doubled set | 44s / 50s linear, rows opposite | static centred wrap; duplicate set hidden |
| **Manifesto (scroll-lit)** | Motion `useScroll` + `useTransform` | per-word opacity 0.14 → 1 | scroll-linked | static paragraph (server / no JS too) |
| **The Path — logo orbit** | Motion `useScroll` → CSS custom property `--s` | opacity; tiles fly out from the core via `transform` | scroll-linked, per chapter | static list with each chapter's logos |
| **Eclipse ("06 — Now")** | Motion `useScroll` + `useTransform` | image `scale(1.24 → 1)`, black veil opacity 0.9 → 0.1, copy opacity + y | scroll-linked, pinned with `position: sticky` | the same frame, lit and static |
| **Cover plate hover** | CSS (pointer-gated) | logo plate `translateY(-5px) scale(1.035)` | 0.6s `--ease-out` | n/a (hover) |
| **Apple tile hover** | CSS (pointer-gated) | artwork `scale(1.04)` | 0.8s `--ease-out` | n/a (hover) |

### The marquee is the only continuous animation

It animates `transform` only (compositor thread, no JS, no layout), pauses on hover and on
keyboard focus inside it, and stops entirely under reduced motion — becoming a static grid of
a single set (the duplicate that makes the loop seamless is `aria-hidden` and removed). Spacing
lives on each item rather than `gap`, so `-50%` is exactly one set and the loop never jumps.

### One upgrade path for every scroll-linked scene

Manifesto, The Path and the eclipse all use `useEnhancedMotion()` (`src/lib/useEnhancedMotion.ts`):
`useSyncExternalStore` returns `false` on the server and during hydration, so the static
version always renders first and matches; the scroll-linked version mounts only after
hydration and only without reduced motion. The animated stages are `aria-hidden` and
mirrored by screen-reader text, so the content is identical with or without motion.

### Why reveals and the hero are CSS, not Motion

Framer/Motion's `initial={{opacity:0}}` is written into SSR HTML, so **without JS the
content would stay invisible**. Instead:

- The **opening's letters** arrive with a pure CSS keyframe — runs with JS disabled, collapses
  to an instant appear under reduced motion. In Explore mode the letters wait for the points
  (their reveal is delayed 2.4 s) and only show themselves if the points never come; once the
  model is live they step back to `opacity: 0` and stay the page's real h1.
- **Reveals** attach `data-animate` only on the client *after* mount; SSR/no-JS renders
  fully visible. Elements already in view at load are never hidden (no flash, nothing
  animates that's already on screen). Only below-the-fold elements get the hidden state +
  an IntersectionObserver that reveals on scroll.

### The scroll-linked narrative (the signature piece)

- Bound to scroll position via `useScroll({ offset: ["start start","end end"] })`, so it is
  inherently **reversible and interruptible** — scrolling back smoothly rewinds it. No fixed
  durations, no scroll-hijacking (it uses `position: sticky`, so the user is never trapped).
- Beats cross-fade with symmetric opacity/translate ranges; a central SVG "assembles" via
  `pathLength`, the chapter number crossfades inside the core, and each chapter's real
  logos fly out from the core onto the fourth ring (a scroll-driven `--s` multiplies each
  tile's unit vector by `39cqw`, so the orbit scales with its container — no measuring).
- **Progressive enhancement:** initial render (server + first client render) is a static,
  fully-readable list; it upgrades to the scroll-linked stage after hydration (via
  `useEnhancedMotion`) only when `prefers-reduced-motion` is not set — avoiding any
  hydration mismatch and guaranteeing the timeline is understandable without animation.
- The section heading is visible in both versions; the animated stage is `aria-hidden` and
  paired with a screen-reader copy of every chapter.

Verified in `scripts/interactions.mjs`: the first beat fades `0.66 → 0.00` as you scroll and
a later beat becomes visible — proving the reversible scroll binding works.

## Lumen — the particle engine (`src/lib/particles.ts`)

One engine behind the career lens, the phone lens, leadership, the contact page's name and the finale (the opening's name has its own model — next section).
Canvas 2D, typed arrays; additive light (`lighter`) on dark surfaces, normal blending with deeper
"ink" colours on light ones (`ParticleCanvas` reads the surface and follows the theme).

| Behaviour | Trigger | Physics (per frame, dt-normalised to 60 fps) |
|---|---|---|
| Rest | — | spring to target `k = 0.05`, damping `0.82^dt`; the loop **sleeps** once mean speed < 0.035 px/frame for 260 ms |
| Part | pointer within `repelRadius` (60–110 px) | push `(1 − d/R)² × 3.4–3.6` away from the pointer |
| Gather | press held ≥ 140 ms | pulled to a ring of radius `0.22 × attractRadius` and turned around it (a vortex); the spring weakens by up to 92 % near the pointer |
| Transform | tap/click (< 280 ms, < 8 px travel) or a control | new targets paired with particles by horizontal rank, released on a left-to-right sweep (300–900 ms spread) |
| Burst | tap in Leadership, the "signal" easter egg | radial impulse, then the spring returns everything |
| Dust | particles the composition doesn't need | faint, slow current; never keeps the loop awake |

Checked in Node with stubbed DOM (`/tmp/aa-checks/particles-check.ts`): convergence to 0.000 px,
no NaN, a vortex with an empty eye while held, full recovery after release and after burst+morph,
~0.3 ms/frame physics at 4,200 particles.

## The name as a model (`src/components/hero/name-model.ts`)

The opening's name is thousands of WebGL points (16k desktop · 11k tablet · 5.2k phone; ×0.6 on modest
devices) pulled home by **gradient descent with momentum** on `L = ½‖x − target‖²`:
`v ← μ(v − η∇L)`, `x ← x + v`, η 0.055, μ 0.84, dt-normalised to 60 fps. Targets are sampled from the
real HTML name — same font, size, tracking and baselines, measured on the line (not the word, which may be
mid-arrival), drawn glyph by glyph offscreen (`compose.ts`) — so the points sit exactly on the letters.

| Behaviour | Trigger | Physics |
|---|---|---|
| Part | pointer within R = clamp(0.075 W, 64, 130) px | push `(1 − d/R)² × 3.4` away |
| Wake | pointer brushing past faster than 1.2 px/frame | 5 % of its velocity, falling off over 1.26 R |
| Vortex | press held ≥ 170 ms | pulled to a ring at 0.22 × 2R and turned; the spin rises from 1.9 to 3.4 over 1.4 s of holding; the spring weakens by up to 92 % near the pointer |
| Fling | release after a hold | outward impulse 2.5 + 9 × min(1, held / 1.4 s) within 2.3 R, with 35 % of the spin |
| Smear | drag | 32 % of the pointer's velocity |
| Retrain | click/tap (< 280 ms, < 10 px) on the letters, or **Retrain** | the next role's targets, paired by reading-order rank; released outward from the click over 640 ms (+ ≤ 130 ms jitter); a 4.5 kick within 170 px |
| Scatter | **Scatter**, the "signal" easter egg | radial impulse 13 × (0.4–1.3) from the name's centre |
| Portrait | always | points flow out of the plate through its nearest side (never the ones whose home is beside it) |
| Stream | scroll past 30 % of the opening | every point to the six lanes at the foot (where the lattice folds), sweep 380 ms; back above 18 %: home, sweep 420 ms; alpha falls to 0.35 |
| Heat | always | each point mixes toward the error colour by its own distance from home ÷ 46 px, scaled by how hard the model is training (rest 0.32 → 1) — hot while far, cooling as it converges |

**The readout tells the truth.** The loss shown is the mean squared distance from home (px²) over the
name's points (the hole a resting pointer makes is excluded); "settled" is loss < 0.03; "Converged in N s"
is written once it has stayed settled for 420 ms (the model may already be asleep, so a timer decides),
and the line returns to rest 3.2 s later. Steps are frames — one gradient step each.

**It sleeps.** The loop stops 400 ms after the points are settled and still (kinetic energy < 2·10⁻⁴), wakes
on any input, and pauses offscreen and in hidden tabs.

**The lattice around it** (`field.ts`, Canvas 2D): a grid of faint points (26 px; 22 px on phones) that keeps
clear of the letters — wherever the model has written them, easing to a new role's shape over ~0.5 s — and of
the copy and the portrait. Near the pointer it bends away (lens R 170 px, 15 px) and brightens; dragged, it
smears and springs back; on scroll its rows fold into the same six lanes the name streams into
(smoothstep of (p − 0.06) / 0.62). Points are batched into 14 brightness levels per frame; it sleeps when still.

## The intelligence map (`src/components/sections/constellation.ts`)

The same hand-built 3D layout as before (domain hubs on a sphere, each domain's skills around its hub, the
case studies at the core; canvas 2D, no WebGL), with a new camera and light.

| Behaviour | Trigger | Motion |
|---|---|---|
| Turn | drag (touch: sideways; vertical swipes scroll the page) | follows the pointer exactly (0.0058 rad/px yaw, 0.0046 pitch); on release a restrained glide, velocity capped at 0.08 rad/frame, decaying 0.9/frame |
| Zoom | pinch, ⌘/Ctrl-wheel (each step capped), + −, double-click on empty space | toward the pointer (the point under it stays put), eased 0.84/frame, 0.7–3.2× |
| Pan | Shift-drag, two fingers | 1:1 |
| Focus | select (click, the console, the trail, the list, ⌘K) | yaw/pitch ease to bring the node to the front, zoom to 1.3 (domain) · 1.55 (skill) · 1.25 (case study); a double-click goes 1.35× closer |
| Filter | a domain chip | the camera turns to face the domain's hub (zoom 1.15); the rest of the network recedes to 14 % |
| Ripple | a new selection | light runs from the node along each of its real edges (520 ms), then on from each neighbour, softer (from 400 ms, 560 ms); arriving light flashes the node it reaches |
| Trace | the console's button | the selection's path walked in order: skill → its domain, then each case study (staggered 160 ms); domain → skills → case studies; case study → skills → domains (700 ms each) |
| Breathing | a held selection | now and then a soft light travels each lit pathway (every 2.6 s, offset per edge) |
| Proximity | the pointer near nodes | halos and nearby lines brighten within 170 px (quadratic falloff) |
| Parallax | the pointer over the stage | ≤ 0.07 rad yaw / 0.045 pitch, eased — depth, never disorientation |
| Shimmer | always | each node's light varies ±8 % on its own clock (no two in sync) |
| Drift | nothing selected or filtered, no pointer, 3.5 s idle | 0.0006 rad/frame |
| Intro | first view of the session | hubs (600 ms), skills out of their hubs (820 ms, 50 ms per domain), case studies out of the centre (900 ms from 360 ms), links (700 ms from 480 ms) |

Emphasis and edge light ease toward their targets (0.8/frame), so hover, selection and filter changes never
jump. Labels are placed by priority (selection, hover, hubs, case studies, lit skills, then skills as you come
closer) and never overlap each other or a node. The loop runs only while the map is on screen.

## The Living Career River (homepage, `src/components/river/`)

**One value moves everything.** `pos` — the fractional chapter index, 0 = oldest — is the only state that
animates. Card depth, the tether, the playhead, the light on each timeline line and the ambient colour are
all *posed* from it once per frame (painters registered with the store, run on Motion's frame loop after
its updates — never through React). The committed chapter is `round(pos)`, so the cards, timeline radio,
counter, read-out and live region cannot disagree (asserted after every input path in `river.cjs`).

| Input | What it does to `pos` | Settle |
|---|---|---|
| Drag (mouse / pen / touch) | follows 1:1 after a 6 px direction lock; past either end it stretches (asymptotic, ≤ 0.55 card) | momentum: target = round(pos + v × 0.24 s), at most 4 chapters per flick; spring with the release velocity |
| Trackpad / shift-wheel | horizontal deltas move it 1:1 (vertical wheel is left to the page) | after 110 ms of quiet, or when the swipe's momentum has decayed (3 small, shrinking deltas) — the decaying tail is then ignored, so it never creeps |
| ←/→, Older/Newer | one chapter; rapid presses **accumulate** onto the last target instead of repeating | spring `210 / 29` (critically damped), retargeted from the current position and velocity — nothing queues |
| Timeline tap | the nearest line to the pointer (2-D distance, so 1-month lines are still easy to hit) | same spring |
| Timeline scrub | the gallery follows chapter by chapter on a softer spring (`130 / 23`) — once per chapter change, not per pixel | release commits; Escape returns to where the scrub began |

**Card pose** (`cardPose`): for distance `d`, x = d × gap (first neighbour), then 0.5 × gap per further card;
z = −200 px × min(|d|, 3); rotateY = clamp(d, ±1.25) × 7.5° (outer edges turn away); a dark veil
0.3 × |d| stands in for depth of field (no animated blur). Detail fades in over the last ~0.6 chapter of
travel (opacity + 12 px rise), so content reveals progressively and reverses exactly. The focus slides toward
the ends (≤ 0.42 gap, never closer than 18 px to the stage edge) so the newest chapter isn't beside an empty stage.

**The tether** is one cubic path from the card's lower edge (as near its moment as the card reaches) down onto
the timeline; its dashes advance with `pos` — they move only when you do.

**Time lens:** the scale is piecewise linear with breaks at the lens window (18 months around the selected
chapter, or its latest stretch), blended from proportional by `lensAmt` (spring `150 / 26`); blending two
monotonic maps keeps order and overlaps intact. The window glides (spring `120 / 24`) only when the selected
chapter changes, never mid-scrub. Inverse is exact (pointer → month).

**Inspect the chapter** (`ChapterCanvas`): a clone of the card (its first frame is the card exactly) sits in a
clip window that grows from the card's rectangle to the screen (spring, visualDuration 0.62 s, no bounce);
logo, kicker, title and organisation FLIP from the card to their page positions with their line measure
matched in em, so the words wrap identically in flight; the rest of the page rises in (0.5 s, 45 ms stagger
from 0.2 s); neighbours recede (z −260, opacity −65 %). Closing reverses into whichever chapter's card is
current, measured where things are *now* (scrolled or mid-flight). Interrupting either direction starts the
other from the committed current values (Motion's `stop()` commits). Moving between chapters inside the canvas
slides the page (0.42 s) and morphs the atmosphere colours (`@property` transitions, 0.9 s).

**The motif gives way as you read** (8 Nov 2026): each chapter's canvas motif is its opening scene. The page's
scroll position sets `--ch-read` (0 at the top → 1 half a screen down) and the motif's opacity falls from 0.85
to ~0.1 with it, so the scene never competes with the words scrolling over it (it once floated NPS's grade
tiles beside the real IGCSE card). Scrolling back up brings it back.

**The school chapters** (kindergarten, GIIS primary, NPS): two motifs in the GIIS swirl's five colours —
*blocks* (a small tower of toy blocks, K1 and K2 at its foot, breathing while idle; a block hops when the
pointer arrives on it, carrying what's stacked on it — gravity 0.42, one damped bounce) and *swirl* (five arms
turning slowly, with one point of light per activity on her record — counted, not typed — travelling outward;
the pointer quickens the turn ×2.6 and lights the points it passes). NPS's grade-tile motif now holds eleven
tiles (6 + 5). On the page: the IGCSE tiles flip in (0.6 s, 50 ms stagger), the GIIS count bars grow from their
baseline (0.9 s), and the role cards rise in when a filter is chosen (0.4 s). Calm modes: all still.

**Micro-interactions:** press feedback `scale(0.965)` 160 ms on every control; counter numerals roll
(0.55 s); one ring of light on the timeline when a chapter lands (0.9 s, once); the read-out's text rises in
(0.28 s); the Inspect button leans ≤ a few px toward a fine pointer (Magnetic, strength 0.16); the card in
focus tilts ≤ 5°/7° with a sheen that follows the pointer (spring `170 / 20`).

**List first; calm, low power, no JS:** everyone arrives at the list (every role and school, newest first);
the river is its **Timeline view**, one click away and remembered for the visit (sessionStorage). Reduced
motion and Focus mode have the list only and open chapters with no transition; low-powered devices (≤ 4 cores,
≤ 4 GB, Save-Data) skip the canvas motif and the tilt; without JavaScript each row links to its chapter on
`/experience`. The server renders the list, so nothing shifts on arrival — except for a visitor who chose the
timeline earlier in the visit, whose list becomes the river once the page is interactive.

## Experience — the career universe

- **Arrangements** (Time orbit · Technology constellation · Type clusters · Story path): every node
  springs (`stiffness 120, damping 20, mass 0.9`) to its new place, staggered 18 ms; the first view is
  a 30 ms-staggered "big bang" from the centre. Positions live in the store, so opening and closing a
  chapter never re-lays the universe.
- **Orbit drag:** horizontal drag turns the rings (1.4π per stage width); release carries momentum
  (0.35 s of velocity) and springs (`46/16`) to the **nearest rotation where no two node footprints
  overlap** for the current stage size (`cleanRotation`). Also on load and resize.
- **Lens:** hover/focus morphs the particle name (sweep 420 ms) after 70 ms of pointer quiet; opening
  a chapter re-forms the particles into its headline figure; closing rebuilds the name.
- **Chapter:** the company mark is a shared element (`layoutId`) from node to chapter header and back;
  content fades/rises 400 ms. Focus moves to the chapter heading and returns to the node.
- **Connections:** a chapter's verified links draw in (pathLength, 550 ms) on hover/focus.
- **Time:** the scrubber handle springs (`380/34`); in the orbit a comet springs (`160/22`) to the month.
- **Compare:** two circles spring apart from the centre into a Venn (`bounce 0.25, 0.9 s`).
- **Leadership:** the same particles re-form into each role's counted composition (sweep 600 ms).
- **Education:** layers separate with scroll (8 → 58 px), hover (+20) and vertical drag; the selected
  layer lifts 34 px (spring `220/20`).
- **Apple "Now":** pointer light/tilt/sheen follow a spring (`140/22`); the artwork opens with a
  1.8 s clip-path "eclipse" when it first enters view.

## Case studies — exploded architecture

Layers start assembled (gap 24) and come apart (to 75) with a spring (`70/14`) when the diagram enters
view; vertical drag and the "Separation" slider set the gap directly. Wires connected to the focused
part flow (dash offset, 0.9 s loop). Focus mode / reduced motion: open and still, no flow.

## Roots (`/roots`)

Slow and small, like lamp-light. The opening's words rise in once (1.1 s, 140 ms apart, CSS — no JavaScript
needed); its photograph moves 16% slower than the page and scales 1.04 → 1.12 as it scrolls away, while a
night veil rises to 65%; a fine pointer brings a 480 px radial of lamp-light where it rests (0.9 s fade).
Kolam, the gopuram outline and the emblems **ink in** when they scroll into view (stroke-dashoffset 1 → 0 over
2.2 s, then their dots and flames fade in, 55 ms apart) — `Draw`, which like `Reveal` leaves anything on screen
at load untouched. Flames flicker (2.4–2.6 s, a little squash and lean, origin at the wick), glows breathe
(3.4–3.6 s), stars twinkle (4.2 s, staggered). Photos scale 1.045 on hover (1.2 s). The viewer fades in
(0.35 s) and its photo settles from 0.975 (0.45 s). Calm modes: none of it — every line drawn, every flame still.

**The golden thread** (Bangalore chapters, 8 Nov). One line through the story, drawn by the scroll and undrawn
as you scroll back — Motion `useScroll` per stretch, a spring (140/30/0.4) on top, `pathLength` 0 → 1, a small
light riding its tip. Every stretch starts where the last ended (two strands down the middle on wide screens;
along the left edge at ≤ 760 px). Paths are authored in a 0–100 box and scaled to the real pixel size (exact
lengths, constant stroke). **The beginning:** a 155 vh hold with a sticky stage; from the moment it rises into
view the strands draw (progress 0.04 → 0.56), the light ignites (0.52 → 0.62, scale 0.15 → 1), one ring widens
and fades (0.56 → 0.74), the words rise (0.57, 0.60), and the single thread goes on (0.86 → 0.98) — all of it
reversible. **The garland** strings itself (the thread, scroll-drawn), its beads pop in 110 ms apart.
**The map** opens out from South India to Singapore as it crosses the screen (viewBox eased, cubic in-out),
then the Bangalore–Singapore line reaches across. **The timeline's axis** draws left to right and the rows
are revealed with it (clip). **The rail** follows the scroll (progress fill) and on phones steps aside while you
scroll down, back after 700 ms still. **The hand-on** ("thread" view transition): the line draws out from the
link in 0.26 s; the page folds onto it (clip-path from the visible screen to a zero-height line, 480 ms,
cubic-bezier(0.7, 0, 0.3, 1)); the next page opens out of the same line (820 ms after a 300 ms hold,
cubic-bezier(0.16, 1, 0.3, 1)); the navigation stays put above both; the line fades 1.25 s after arrival.
Calm modes: every line drawn, the beginning simply there, no fold (reduced motion clamps every view transition
to 0 s).

**The Living Atlas** (9 Nov). One map, never replaced, moving between four modes — out of the way, the globe
(full screen, clipped to its own section), beside the story (right 46%, or a 36svh band across a phone), and
docked in a corner through the house. The panel's geometry eases between modes (0.9 s, `--r-ease`); its map
never reloads. **The camera** tweens a centre and a span (700 ms + 240 ms per e-fold of zoom, capped at 2 s, cubic
in-out): the zoom travels in log space while the point being zoomed toward slides steadily across the screen, so
the dive from the Earth into Woraiyur keeps Woraiyur in view the whole way. Interruptible: a new step starts from
wherever the camera is. **Lines** draw in by de Casteljau (each frame eases 7% toward drawn or withdrawn), so
non-scaling strokes stay crisp; **pins** fade (0.45 s) as the story reveals their places and hide again if you
scroll back before them; **medallions** fade (0.5 s); close in, a 1 km survey grid, distance rings and the heart's
lamp-light fade up. **The globe:** holding it lights the places in her order over 2.6 s (a short press lights them
all); the displayed light eases toward the held value (8% a frame), the globe leaning in from the whole Earth to
South India and back out to take in Singapore; the arcs draw as their places light. **The house:** a sun crosses
the day bar with the reading (a moon after dusk). Doors swing on their hinges (1.8 s, a ring wobbles); petals
open from the outer ring (1.2–1.3 s, staggered 90 ms by ring); steam and smoke rise in soft wisps (3.6–5.2 s,
fading, never opaque); the bell swings and its clapper counter-swings (1.8 s); lids lift (0.9–1 s); silk unfolds
from its fold (1.2 s) with a sheen; the jewellery box lid tips back (1.2 s); a poori puffs (1.4 s) and turns
gold; the kolam line follows a finger, or draws itself in 3.2 s; the album's leaves turn on the spine; rain
falls at an angle with depth. Calm modes (reduced motion, Focus): the camera cuts straight to each view, lines
and pins simply appear, every sequence lands on its end state at once, the rain is a still frame — and every
control still works.

## Calm modes

Focus mode and `prefers-reduced-motion` swap every particle surface for real text (the typographic
name, the career list), stop motifs and wire flow, open the exploded diagrams and education stack, and
keep every control working — filters, time, compare, chapter details.

## Accessibility media queries (`globals.css`)

- `prefers-reduced-motion: reduce` — reveals/hero collapse to opacity-only or instant; the
  scroll-cue stops; all animations clamped.
- `prefers-reduced-transparency: reduce` — `.glass` nav becomes solid, blur removed.
- `prefers-contrast: more` — muted text and hairlines strengthened.
