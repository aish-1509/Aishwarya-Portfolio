# Browser QA harness (runs inside a locked-down sandbox)

A real Chromium (Electron) driven through its **in-process** DevTools protocol — no debugging port —
against the **production build served in-process** (Next's request handler + its request/response
mocks behind `protocol.handle`) — no TCP or Unix socket. Built for an environment where opening any
port is denied.

- `build.sh` — `next build --webpack`, plus the Tailwind layers compiled separately (`tw-build.cjs`),
  because Tailwind runs as a Turbopack loader in this project and Turbopack can't build inside the sandbox.
  The test server injects that CSS; the real build (`npm run build`) needs none of this.
- `run.cjs` — the harness (navigation, real mouse/keyboard/touch input, screenshots via Electron's
  `capturePage`, frame-time sampling). `serve.cjs` — the in-process production server.
- `tests/*.cjs` — hero (the opening: the name as a model — arrival, the points on the letters by pixels,
  part/vortex/fling/re-form, retrain through every role, keyboard, scroll stream, themes, 7 sizes, calm
  modes, phone, Back after a same-page jump), **river** (the career river: every input path, sync, lens, scrub, the chapter canvas, URL/Back/
  Forward/deep link/refresh, focus, inert, Tab trap, resize, immersive, frame timing, reduced motion, phone
  touch), chapters (home chapters smoke), work (exhibition), content (restored items), tour (every page,
  viewport by viewport), map (the intelligence map: every gesture, the console, Trace, filters, expand,
  list view, ⌘K, phone, calm modes), numbers (The work's live covers — the OCR beam and the LLM needle follow the
  pointer, AAPred's graph lights and passes messages — and In numbers: each picture checked against its figure,
  same-project highlighting by pointer and keyboard, links, calm modes, phone), **schools** (the school years: every school in the
  list with its own logo, each chapter page's whole record and every logo, counts checked against the record, the role
  filters, motifs, phone widths, My story, the timeline from 2007, /experience's six-layer stack, /about), **roots** (/roots, the Living Atlas forward and back: her words and nothing private — no Tamil or Kannada script, no
  full birth date and no unverified place in the page, its data or any built chunk; the family details closed in
  their detail views; the globe lit by holding it and from the keyboard; every journey step, scroll → map, down and
  back up, on a desktop, a tablet and a phone; one atlas and one SVG all the way through (never replaced); map →
  story by click and by tap; the lens; the caption's distances and detail views; the map never sliding inside its
  frame; the temple doors, lotus and lamp; the house — eight rooms in order, the day bar, and every interaction
  (kolam, coffee, idlis, the window, the hibiscus and its flowers on the pooja tray, the hair wash, bathing,
  saambraani, the spice box, tempering, sambar, rasam, khichdi, jeera rice, poori, omapodi, the banana leaf, butta,
  masala puri, the bakery case, silk, jewels, bell, vibhuti, the monsoon window, the album, the memory shelf and
  clearing it); every photograph loading and described; the visit remembered across a reload; sound off by
  default; Singapore, the hand-on's fold and Back; deep links; calm modes; light theme; the ways in). `page.pixels(rect)` reads what's on screen as luminance, for canvas and
  WebGL content (`.ink(pred)` = the share of pixels matching).
  **journeys** (9 Nov: the brief's six journeys end to end — from the homepage into the roots; the interactive
  world in order and back to the map; Bangalore → Singapore → the portfolio; Back from the portfolio with the visit
  intact; touch on a phone — tap to bloom, tap the map, swipe the album; keyboard only, then reduced motion),
  **laptop** (1280×720 and 1366×768: the Earth's card fits, the map's caption leaves the map clear, the porthole
  clear of the rail), **perf** (LCP, CLS in session windows, INP from real clicks via Event Timing, long tasks,
  bytes, scroll frame times — desktop, and a phone at 4× CPU; the server is in-process, so no network latency).
  **wide** (1920, 2560 — her screen — and 3008: the page fills the width, the Earth beside its words and in frame,
  the lit names apart, no overflow).
  **home** (19 Nov: the homepage became the opening, everything at a glance and contact; the story's parts moved to
  /story, where river, chapters, schools, map, numbers and work now test them — at 1830, 2560 in both themes and a
  phone: the opening fills the first screen, every overview tile there and linked to its place, the cue, the n/3
  part indicator, a project tile and the Experience tile followed, ⌘K's My story).
- `sheet.py` — contact sheets of screenshots.

Run (paths assume Electron at `/tmp/aa-browser/node_modules/electron`):

    ./scripts/qa/build.sh
    PROD=1 /tmp/aa-browser/node_modules/electron/dist/Electron.app/Contents/MacOS/Electron scripts/qa/run.cjs scripts/qa/tests/hero.cjs

If `/tmp` was cleared (e.g. after a restart), Electron's download is still cached in
`~/Library/Caches/electron/`: `npm install electron@45.1.0` in `/tmp/aa-browser`, then unzip the cached
`electron-v45.1.0-darwin-arm64.zip` into `node_modules/electron/dist` and write `Electron.app/Contents/MacOS/Electron`
to `node_modules/electron/path.txt` (its own install step tries the network and fails in the sandbox).

Lessons it encodes: CDP focus emulation (a hidden window otherwise loses focus and Chromium drops it to a few
frames per second after a resize — everything frame-driven looks broken), `page.frames()` waits for healthy
frame delivery after navigation and viewport changes, a writable Electron profile (else storage calls stall ~3.7 s), no CDP
`Page.captureScreenshot` on WebGL pages (it stops frame production — use `capturePage`), route
traffic through the session proxy (loopback included), `--no-sandbox` + `--in-process-gpu` for
Chromium's own nested sandbox.
