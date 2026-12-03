# Implementation matrix — the heritage world and its place in the portfolio (9 Nov 2026)

Every feature in her integration brief, against what is actually on the site. **Status** is one of:
**Tested** (implemented, and checked by an automated test on the production build in a real Chromium —
Electron 45 — and/or looked at in rendered screenshots); **Not fully verified** (implemented, but some part has
not been checked); **Partial** (part of what was asked exists); **Not built**. "Tested" never means Safari or a
real phone: neither has been checked in this session (see the end).

Test suites (`scripts/qa/tests/`): **roots** (122 checks), **journeys** (30, new — the brief's journeys A–F),
**laptop** (16, new — 1280×720 and 1366×768), **perf** (14, new — LCP, CLS, INP, frame times), and the rest of
the site's suites as regression (hero 116, river 82, schools 52, map 39, numbers 25, chapters 17, content 9,
work 8, tour 8).

## The ten signature experiences

| # | Experience | Where | Status | What it does (input → response) | Why it belongs in her story | Outstanding | Tests |
|---|---|---|---|---|---|---|---|
| 1 | Illuminate the Earth | `/roots` after the palm leaves — `GlobeSection`, `atlas/Globe.tsx` | Tested | Press and hold the Earth: her places light in the order she tells them (Woraiyur first, Srirangam and Thiruvanaikaval, Kumbakonam and Thanjavur, Bangalore, Singapore) while each line of her text lights beside it; a short click or the "Light every place" button (keyboard) lights all; "Begin in Woraiyur" → the map dives in from the Earth to Woraiyur | Opens the atlas on the whole of her geography, the heart first | Coordinates are from general reference (≈0.01°, about a kilometre), not checked against a survey source. Names at globe scale now stack clear of each other (fixed 9 Nov) | roots (hold, click, keyboard, phone, tablet); journeys F (Space); transition frames reviewed |
| 2 | Open the temple doors | Kamalavalli Nachiyar Kovil step — `home/TempleDoors.tsx` | Tested | Click/tap/Space: two carved teak leaves with brass studs swing back on their hinges, warm light in the gap, the temple's own rajagopuram behind (her permitted photograph, from outside); close again. The step's light changes as they open (new) | Woraiyur's own temple, the one that anchors the family | Hinge motion is CSS 3D rotation with a shade layer — judged in stills only, not in motion on Safari. No sanctum shown or imagined (by design) | roots; journeys B (doors open, light falls into the step), F (keyboard) |
| 3 | Bloom the lotus | Same step — `home/Bloom.tsx` | Tested | Tap: 18 petals in three rings part outer → inner, each hinged at its base, light passing over; tap again to close; rests open | "Kamala means lotus — and the lotus is in her name" | The closed bud is a simple cone shape — the weakest drawing of the set | roots; journeys E (tap), F (keyboard) |
| 4 | Bloom the hibiscus | Thatha's garden — `home/Bloom.tsx` | Tested | Tap: five petals unroll from a twisted bud, the stamen last; reversible | Thatha's garden's hibiscus (her photographs of it hang beside it) | — | roots; journeys B, D (still open on return) |
| 5 | Thatha's garden | `#home-garden` | Tested | One row: the hibiscus, a hibiscus branch whose leaves you pick into a steel bowl (moved here from the wash room, 9 Nov), flowers for the pooja dropping into a cane basket (new); her ten garden photographs below; light dappled through leaves, moving while the room is on screen (new) | "Thatha's garden, and its flowers for pooja"; hibiscus leaves for the hair wash | — | roots; journeys B, D |
| 6 | The hibiscus hair wash | `#home-wash` — `home/HairWash.tsx` | Tested | The leaves picked in the garden are the ones on the grinding stone (a handful if none were — nothing is gated), with a link back to the garden; drag the stone roller (or press Grind) and the leaves shrink into a spreading green paste; then her own photographs: the leaves picked that morning, the wash ground by the afternoon; "Again" (new) | Her memory: hibiscus leaves for homemade hair washes | The paste is a displaced, growing ellipse, not a photographic texture. Drag-to-grind not tested by touch (the button is) | roots (garden's 3 leaves on the stone); journeys B (2 leaves), F (keyboard) |
| 7 | Paati's kitchen | `#home-kitchen` | Tested | Her spice box photographed from above: lift the lid and each cup names itself; the tempering in four steps; sambar stirred by dragging round the pot (or Stir); Paati's rasam — lift the ladle and it pours back; Paati's dal khichdi (lid, ghee); dal and jeera rice; a poori into the oil, puffed, lifted; omapodi pressed into hot oil; a lifted lid leaves steam in the room (new) | Paati's cooking — her memory; rasam, dal khichdi and dal with jeera rice are named as Paati's | Drawn vector style throughout (a deliberate illustration system, now labelled); not photoreal | roots (every step); journeys B |
| 8 | Traditional cooking → the meal | Kitchen → `#banana-leaf` | Tested | Idli (door), sambar, rasam, dal/khichdi, omapodi, poori, and the banana-leaf meal (eight dishes, one at a time or all, cleared). New: the sambar once stirred and the rasam once ladled arrive on the leaf by themselves, still steaming, with "Served on the banana leaf ↓" in the kitchen; the leaf's own buttons keep the last word | Kitchen → table | Only sambar and rasam carry over (the other leaf dishes have no kitchen step) | roots (leaf before/after the rasam); journeys B |
| 9 | Pooja and household objects | `#home-pooja` (and the shrines' lamp in Woraiyur) | Partial | The tall brass lamp: wicks catch one by one, then the room warms around it and the nearest cards catch the light by distance (new — measured: the air above the cards from luminance 0.085 to 0.188); the brass bell swings; the vibhuti box's lid lifts; the flowers picked in the garden are on the tray | The family's pooja room (her photographs) | **No incense in the pooja room.** Saambraani (with its smoke) is in the wash room, where her memory places it ("after bathing"); incense was not added to the pooja room without her saying so | roots (pixels, warmth by distance); journeys B, F |
| 10 | One family-memory world | `#belonging` | Tested | Eight rooms in the day's order under a day bar; the map waits as a porthole of South India with Bangalore lit (now a round porthole, out of the room's way); what is done in one room shows in another (leaves → stone, flowers → basket → tray, sambar/rasam → leaf); the family album (approved photographs, swipe or arrows); the memory shelf (what was touched, clearable); "Back to the map — Woraiyur" | Paati and Thatha's Bangalore home — Belonging | — | roots; journeys B, D, E |

## The story and its transitions

| Transition (brief, Phase 8) | How it carries over | Status | Tests |
|---|---|---|---|
| Earth → Woraiyur | The map dives from the Earth's view to Woraiyur in one move (zoom in log space, Woraiyur kept in view); the Earth recedes into the map as it fades (new) | Tested | transition frames (0–2.2 s) reviewed; roots |
| Woraiyur → Srirangam | The camera closes on the island; the temple-tradition line draws between the two; the story says it is tradition, not family history | Tested | roots; journeys A |
| Woraiyur → Kumbakonam | "The family's branches": the maternal line (rose) draws east to Kumbakonam; the caption names it "Maternal branch" | Tested | roots; journeys A |
| Kumbakonam → Thanjavur | The delta view keeps both; Thanjavur is "Heritage landscape", never a family birthplace; the 34 km between them stated | Tested | roots; journeys A |
| Family heritage → Bangalore | The thread leaves the lamp in two strands; the map opens to South India with the family-life line Woraiyur → Bangalore | Tested | roots |
| Bangalore → the birth | The strands gather into one point of light over Bangalore; the map shrinks into its porthole (now a transform — see CLS) | Tested | roots; transition frames reviewed |
| Bangalore map → the home | The porthole stays; the day bar takes over | Tested | roots; journeys B |
| Garden → hair wash | The leaves picked are on the stone; a link goes there | Tested (new) | roots; journeys B |
| Garden → pooja | The flowers picked are in the basket, then on the tray; a link goes there | Tested | roots; journeys B, D |
| Kitchen → dining | Sambar and rasam arrive on the leaf, steaming; a link goes there | Tested (new) | roots; journeys B |
| Bangalore → Singapore | The camera opens out until Singapore comes in; the one journey line ("about 2006") draws | Tested | roots; journeys C |
| Personal → professional | The page folds into a line of light at the link; My story opens out of it; the palette has already cooled into the portfolio's night | Tested | roots; journeys C |
| Backward, all of the above | Scroll back undoes each step; Back from the portfolio returns to the story with everything done still done | Tested | roots (every step back, 3 sizes); journeys D |

## The rest of the brief

| Requirement | Status | Notes |
|---|---|---|
| Homepage → roots (Journey A: "find the ancestral heritage section") | Tested | My story's first line, now a clear gold-threaded pill (44 px), plus footer, About card, ⌘K. **Not in the top navigation** — a decision for her (see the release report) |
| One state for the whole world (Phase 4) | Tested | `atlas/state.tsx`: step, place, camera, lens, mode; opened/closed objects, flowers, leaves, exploration, sound — kept for the visit, never gating; cleared from the memory shelf |
| Environmental reactivity (Phase 6) | Tested | `home/Ambience.tsx`. Asserted by tests: the pooja lamp (in pixels, and the cards' warmth by distance), the temple doors' light, the idli's steam, saambraani's smoke, the monsoon window's cooler light, the garden's moving dapple. Built the same way but not asserted on their own: the morning shutters' light, the khichdi's and the coffee's steam, the Woraiyur shrines' lamp |
| One interaction language (Phase 7) | Tested | Provenance on every card (*Illustration* / *Remembered* / *Photograph*, with a key — asserted on all 33 cards); focus rings (asserted on six signature controls); drag always has a button; "Again" on the bath paste and hair wash (new). Not reversible on its own: picked leaves (only "clear" on the memory shelf) |
| Unified design system (Phase 2) | Not fully verified | Now written down (`docs/DESIGN_SYSTEM.md`, "Roots"); palette completed with named sandalwood, stone, hibiscus and jasmine tokens; step rhythm fixed. Not every hard-coded colour in the SVG drawings uses a token |
| Liquid glass (Phase 11) | Not fully verified | Interface surfaces only (cards, caption, globe words, rail, day bar); never on objects. Reviewed in screenshots; no test of its own |
| Responsive (Phase 12) | Tested | 1440×900, 1366×768 and 1280×720 (new: the Earth's card no longer runs off a short screen), 1024/768 tablet, 390 phone; no horizontal overflow; tap to bloom, tap the map, swipe the album (journeys E) |
| Performance (Phase 13) | Tested, with limits | See the table below; measured in-process (no network latency) |
| Accessibility (keyboard, reduced motion) | Tested | Journeys F; roots calm modes. **Not tested:** VoiceOver or any screen reader; a full colour-contrast audit (only pressed buttons were measured) |
| Cultural, biographical and privacy accuracy (Phase 14) | Tested where testable | See `docs/CONTENT_VERIFICATION.md`. No Tamil/Kannada script (scanned in page, data and every built chunk); year of birth only; no addresses; family photographs only with recorded consent. **Pending her:** source/credit for the two downloaded Kamalavalli photographs; temple facts are her wording, not independently checked; Variyur and the paternal grandmother's place stay off the page until verified |
| Rivers on the map (the Kaveri) | Not built | The story says "an island in the Kaveri", but no accurate open river data could be reached from the sandbox: the only river package available (OpenStreetMap-derived) is blocky at the scales used and breaks the island at Srirangam. Not hand-drawn, since the atlas promises real geography |
| Safari, real iPhone/Android | Not checked | Her dev server was not running during the session; nothing has been looked at in Safari |

## Performance, measured (perf suite, 9 Nov)

In-process production server (so no network latency or bandwidth limit — LCP here is render cost only);
Electron's in-process GPU in a hidden window. Phone = 390×844 at DPR 3 with the CPU slowed 4×.

Final build, final run (an earlier run on the same code, for the range, in brackets):

| | LCP | CLS | INP (interactions) | Long-task time over 50 ms |
|---|---|---|---|---|
| `/` desktop | 512 ms | 0.0007 | 88 ms (3) [64] | 0 ms |
| `/roots` desktop | 144 ms | 0.0012 | 88 ms (17) [88] | 0 ms [30] |
| `/` phone, CPU ×4 | 620 ms [648] | 0.0001 | 88 ms (3) [56] | 183 ms [211] |
| `/roots` phone, CPU ×4 | 72 ms [116] | 0.0019 | 112 ms (17) [96] | 136 ms [150] |

- **CLS over one full read of `/roots`, before → after:** desktop **1.11 → 0.031**, phone **0.247 → 0.014**. The map panel
  had animated its position and size between modes; it is now one fixed box drawn into each mode by transform.
- **INP:** the homepage's "Timeline view" switch measured 232 ms to its next paint at 4× CPU; wrapped in a
  transition, the homepage's slowest interaction is now 56–88 ms.
- **Frames while scrolling `/roots`:** 0 frames over 34 ms in either run, through the atlas journey (360–660
  frames) and the house (359–713). The rate itself was 60 fps in one run and 110–119 in the other — the hidden
  test window's refresh rate varies — so read it as "no dropped frames", not as a frame rate a device would get.
- **Weight:** `/roots` HTML 1.52 MB → 1.16 MB raw, 199 → 172 KB gzip (blur placeholders dropped from ~270 lazy
  wall photos). JavaScript for `/roots`: 419 KB gzip in 18 files, of which the page's own chunk is 113 KB — every
  room's code is hydrated on load. **Recommended next:** defer the house's code until it is near.
