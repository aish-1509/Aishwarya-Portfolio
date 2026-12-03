"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { rootsPhotos, type RootsPhotoId } from "@/content/media";
import { PhotoSet, useViewerFor, type ViewItem } from "@/components/roots/Viewer";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { useMediaQuery } from "@/lib/useEnhancedMotion";

/** Trig rounded to 2 places: the server and the browser can differ in the last digits, and hydration must match. */
const r2 = (v: number) => Math.round(v * 100) / 100;

/**
 * The night room's keepsakes. The family album: an old album bound in maroon leather with gold corners,
 * opened and turned leaf by leaf — by a page's corner, a swipe, the arrows beneath, or ←/→ while it has
 * focus — holding only the family photographs approved for this page; touch a print to read its caption
 * and place, or open it larger. And the memory shelf: a teak shelf, lit for the night, where each thing
 * touched in the house during this visit is kept as a small drawing in gold, in the order it was found.
 * Nothing is counted or scored, and nothing here has to be done for anything else to open.
 */

/* =================================================================== the album */

/** Only the family photographs approved for public display, in the album's order. */
const PHOTOS: readonly RootsPhotoId[] = [
  "blr-old-photo",
  "blr-paati-thatha",
  "blr-garden-front",
  "blr-lunch-table-man",
  "blr-candlelit-dinner",
  "blr-candlelit-dinner-2",
  "thanjavur-family",
  "blr-anklet",
];
const ITEMS: ViewItem[] = PHOTOS.map((id) => ({ id, caption: rootsPhotos[id].caption, place: rootsPhotos[id].place }));
/** Each print sits a little crooked in its corners, the way they do. */
const TILT = [-1.1, 0.8, -0.6, 1, 0.5, -0.9, 0.7, -0.5];

/** A face of a leaf: the front or back cover, or a page (1–8). */
type Face = "cover" | "back" | number;
/** The leaves, front and back. The two boards carry the first and last photographs on their inside faces. */
const LEAVES: { front: Face; back: Face; board?: boolean }[] = [
  { front: "cover", back: 1, board: true },
  { front: 2, back: 3 },
  { front: 4, back: 5 },
  { front: 6, back: 7 },
  { front: 8, back: "back", board: true },
];
const N = LEAVES.length;
/** Read one page at a time (narrow screens): 0 is the front cover, 1–8 the pages, 9 the back cover. */
const LAST = 9;
const TURN = 950;
const STAGGER = 150;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.mode === "focus";

export function FamilyAlbum({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const single = useMediaQuery("(max-width: 699px)");
  // `p` is the page in view (one at a time) — the spread in view is ceil(p / 2): 0 closed, 1–4 open, 5 the back.
  const [nav, setNav] = useState({ p: 0, from: 0, turn: 0 });
  const [turning, setTurning] = useState(false);
  const [shown, setShown] = useState<Partial<Record<RootsPhotoId, boolean>>>({});
  const stage = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // The album stays open for the visit — and closes again when the visit's explorations are cleared.
  const openFlag = !!a.opened["album-open"];
  const raw = Math.ceil(nav.p / 2);
  const p = !openFlag && raw > 0 && raw < N ? 0 : openFlag && raw === 0 ? 1 : nav.p;
  const s = Math.ceil(p / 2);
  const side = p === 0 ? "right" : p === LAST ? "left" : p % 2 ? "left" : "right";

  const go = (to: number) => {
    const next = Math.max(0, Math.min(LAST, to));
    if (next === p) return;
    const ns = Math.ceil(next / 2);
    setNav((n) => ({ p: next, from: s, turn: n.turn + 1 }));
    if (ns !== s) {
      if (!calm()) {
        setTurning(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setTurning(false), TURN + STAGGER * (Math.abs(ns - s) - 1) + 80);
      }
      if (a.audio) chime("page");
    }
    const open = ns > 0 && ns < N;
    if (open !== openFlag) a.open("album-open", open);
    if (open) a.explore("album");
  };
  const next = () => go(single ? p + 1 : 2 * s + 1);
  const prev = () => go(single ? p - 1 : Math.max(0, 2 * s - 3));
  // A page's corner turns it; focus stays with the album rather than on a page that has turned away.
  const corner = (dir: 1 | -1) => () => {
    if (dir > 0) next();
    else prev();
    stage.current?.focus({ preventScroll: true });
  };

  // Several leaves turning at once (closing the album from the middle) go one after another.
  const lo = Math.min(nav.from, s);
  const hi = Math.max(nav.from, s);
  const forward = s > nav.from;
  const shift = single ? (side === "right" ? -50 : 0) : s === 0 ? -25 : s === N ? 25 : 0;
  const status = single
    ? p === 0
      ? "The front cover"
      : p === LAST
        ? "The back cover"
        : `Page ${p}`
    : s === 0
      ? "The front cover"
      : s === N
        ? "The back cover"
        : `Pages ${2 * s - 1}–${2 * s}`;

  const face = (f: Face, which: "front" | "back", board: boolean | undefined, visible: boolean) => (
    <div className={`keep-face keep-${which}`} inert={!visible} aria-hidden={!visible || undefined}>
      <div className="keep-page">
        {f === "cover" ? (
          <Cover onOpen={corner(1)} />
        ) : f === "back" ? (
          <BackCover onBack={corner(-1)} />
        ) : (
          <PhotoPage
            n={f}
            which={which}
            board={board}
            open={!!shown[PHOTOS[f - 1]]}
            onToggle={() => setShown((m) => ({ ...m, [PHOTOS[f - 1]]: !m[PHOTOS[f - 1]] }))}
            onTurn={corner(which === "front" ? 1 : -1)}
          />
        )}
      </div>
    </div>
  );

  return (
    <PhotoSet items={ITEMS} tone="night">
      <figure className="home-card keep-album" data-single={single || undefined} data-open={(s > 0 && s < N) || undefined}>
        {/* Gold for the corner pieces and the cover's medallion. */}
        <svg className="keep-defs" width="0" height="0" aria-hidden focusable="false">
          <defs>
            <linearGradient id="keep-gold" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#fff0bf" />
              <stop offset="0.35" stopColor="#e3b65a" />
              <stop offset="0.6" stopColor="#a8772a" />
              <stop offset="1" stopColor="#f3d488" />
            </linearGradient>
          </defs>
        </svg>
        <div
          ref={stage}
          className="keep-stage"
          role="region"
          aria-label="The family album — turn its pages with the left and right arrow keys"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") next();
            else if (e.key === "ArrowLeft") prev();
            else return;
            e.preventDefault();
          }}
          onPointerDown={(e) => {
            swipe.current = { x: e.clientX, y: e.clientY };
            swiped.current = false;
          }}
          onPointerUp={(e) => {
            const from = swipe.current;
            swipe.current = null;
            if (!from) return;
            const dx = e.clientX - from.x;
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.3) {
              swiped.current = true;
              if (dx < 0) next();
              else prev();
            }
          }}
          onPointerCancel={() => {
            swipe.current = null;
          }}
          onClickCapture={(e) => {
            // The click that ends a swipe is not also a tap on whatever it ended over.
            if (!swiped.current) return;
            swiped.current = false;
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <div className="keep-window">
            <div className="keep-book" data-closed={((s === 0 || s === N) && !turning && nav.p === p) || undefined} style={{ "--shift": `${shift}%` } as CSSProperties}>
              <span className="keep-edge keep-edge-l" data-on={s > 0 || undefined} aria-hidden />
              <span className="keep-edge keep-edge-r" data-on={s < N || undefined} aria-hidden />
              {LEAVES.map((leaf, i) => {
                const turned = i < s;
                const moving = i >= lo && i < hi;
                const delay = moving ? (forward ? i - lo : hi - 1 - i) * STAGGER : 0;
                return (
                  <div
                    key={i}
                    className="keep-leaf"
                    data-turned={turned || undefined}
                    data-board={leaf.board || undefined}
                    data-turning={turning && moving ? (nav.turn % 2 ? "a" : "b") : undefined}
                    style={{ "--z": turned ? i : N - i, "--delay": `${delay}ms` } as CSSProperties}
                  >
                    {face(leaf.front, "front", leaf.board, i === s && (!single || side === "right"))}
                    {face(leaf.back, "back", leaf.board, i === s - 1 && (!single || side === "left"))}
                  </div>
                );
              })}
            </div>
          </div>
          <p className="keep-status" aria-live="polite">
            {status}
          </p>
        </div>
        <figcaption className="tray-cap">
          <span className="bath-title">{title}</span>
          <span className="bath-btns">
            <button type="button" className="bath-btn" onClick={prev} disabled={p === 0} aria-label="Previous page">
              <ChevronLeft size={15} aria-hidden /> Previous
            </button>
            <button type="button" className="bath-btn" onClick={next} disabled={p === LAST} aria-label="Next page">
              Next <ChevronRight size={15} aria-hidden />
            </button>
            <button type="button" className="bath-btn" onClick={() => go(s === 0 ? 1 : 0)}>
              {s === 0 ? "Open the album" : s === N ? "Back to the front" : "Close the album"}
            </button>
          </span>
          <span className="bath-note">{note}</span>
        </figcaption>
      </figure>
    </PhotoSet>
  );
}

/** A gold corner piece, drawn for the top-right corner and turned to fit the others. */
function CornerPiece({ at }: { at: "tl" | "tr" | "bl" | "br" }) {
  return (
    <svg className="keep-cp" data-at={at} viewBox="0 0 100 100" aria-hidden>
      <path d="M30 0 H100 V70 Z" fill="url(#keep-gold)" />
      <path d="M42 5 H95 V58" fill="none" stroke="#fff3c8" strokeOpacity="0.55" strokeWidth="1.4" />
      <path d="M50 9 C63 12 74 21 81 33 C85 40 88 45 91 48" fill="none" stroke="#6f4d16" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M60 7 C67 11 71 17 70 23 C69 27 65 28 62 25" fill="none" stroke="#6f4d16" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M93 40 C89 33 83 29 77 30 C73 31 72 35 75 38" fill="none" stroke="#6f4d16" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="88" cy="12" r="3.2" fill="#fff3c8" fillOpacity="0.85" />
      <circle cx="88" cy="12" r="3.2" fill="none" stroke="#6f4d16" strokeWidth="0.8" />
    </svg>
  );
}

/** The front cover: leather, a gilt rule, corner pieces on the outer corners, a lotus in a gilt ring. */
function Cover({ onOpen }: { onOpen: () => void }) {
  return (
    <button type="button" className="keep-cover" onClick={onOpen} aria-label="Open the family album">
      <span className="keep-cover-rule" aria-hidden />
      <CornerPiece at="tr" />
      <CornerPiece at="br" />
      <span className="keep-cover-mark" aria-hidden>
        <svg viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="56" fill="none" stroke="url(#keep-gold)" strokeWidth="1.6" />
          <circle cx="60" cy="60" r="50" fill="none" stroke="url(#keep-gold)" strokeWidth="0.8" />
          {Array.from({ length: 24 }, (_, k) => {
            const t = (k / 24) * Math.PI * 2;
            return <circle key={k} cx={r2(60 + Math.cos(t) * 53)} cy={r2(60 + Math.sin(t) * 53)} r="0.9" fill="url(#keep-gold)" />;
          })}
          <g fill="none" stroke="url(#keep-gold)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
            <path d="M60 84 C52 74 52 54 60 36 C68 54 68 74 60 84Z" />
            <path d="M60 84 C47 82 37 71 34 57 C46 58 55 68 60 84Z" />
            <path d="M60 84 C73 82 83 71 86 57 C74 58 65 68 60 84Z" />
            <path d="M60 84 C49 86 39 82 31 74 M60 84 C71 86 81 82 89 74" />
            <path d="M38 92 C50 88 70 88 82 92" />
          </g>
        </svg>
        <span className="keep-cover-title">Album</span>
      </span>
    </button>
  );
}

/** The back cover, plainer: the rule, corner pieces, a small kolam pressed blind into the leather. */
function BackCover({ onBack }: { onBack: () => void }) {
  return (
    <div className="keep-cover keep-cover-back">
      <span className="keep-cover-rule" aria-hidden />
      <CornerPiece at="tl" />
      <CornerPiece at="bl" />
      <svg className="keep-stamp" viewBox="0 0 60 60" aria-hidden>
        {[18, 30, 42].flatMap((y) => [18, 30, 42].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />))}
        <path d="M30 8 C40 8 52 20 52 30 C52 40 40 52 30 52 C20 52 8 40 8 30 C8 20 20 8 30 8Z M30 8 C24 16 24 22 30 30 C36 38 36 44 30 52 M8 30 C16 24 22 24 30 30 C38 36 44 36 52 30" />
      </svg>
      <TurnCorner dir="prev" onTurn={onBack} label="Turn back to the last page" />
    </div>
  );
}

/** A page with one photograph in its corners; touch the print for its caption and place. */
function PhotoPage({
  n,
  which,
  board,
  open,
  onToggle,
  onTurn,
}: {
  n: number;
  which: "front" | "back";
  board?: boolean;
  open: boolean;
  onToggle: () => void;
  onTurn: () => void;
}) {
  const id = PHOTOS[n - 1];
  const ph = rootsPhotos[id];
  const view = useViewerFor(id);
  const cap = `keep-cap-${n}`;
  return (
    <div className="keep-paper" data-board={board || undefined}>
      <div className="keep-sheet">
        <div className="keep-sheet-body">
          <button
            type="button"
            className="keep-print"
            style={{ "--a": (ph.src.width / ph.src.height).toFixed(4), "--tilt": `${TILT[n - 1]}deg` } as CSSProperties}
            aria-expanded={open}
            aria-controls={cap}
            onClick={onToggle}
          >
            <span className="keep-print-photo">
              <span className="keep-print-img">
                <Image src={ph.src} alt={ph.alt} fill placeholder="blur" quality={78} sizes="(min-width: 1060px) 380px, (min-width: 700px) 36vw, 76vw" style={{ objectFit: "cover" }} />
              </span>
              {(["tl", "tr", "bl", "br"] as const).map((c) => (
                <span key={c} className="keep-pc" data-at={c} aria-hidden />
              ))}
            </span>
          </button>
          <div id={cap} className="keep-label" data-shown={open || undefined} inert={!open} aria-hidden={!open || undefined}>
            <span className="keep-label-cap">{ph.caption}</span>
            <span className="keep-label-place">{ph.place}</span>
            <button type="button" className="keep-view" onClick={(e) => view(e.currentTarget)}>
              View larger
            </button>
          </div>
        </div>
        <span className="keep-folio" aria-hidden>
          {n}
        </span>
        <span className="keep-gutter" aria-hidden />
      </div>
      <TurnCorner dir={which === "front" ? "next" : "prev"} onTurn={onTurn} label={n === 1 ? "Close the album" : undefined} />
    </div>
  );
}

/** A page's outer corner, lifting a little under the finger; it turns the page. */
function TurnCorner({ dir, onTurn, label }: { dir: "next" | "prev"; onTurn: () => void; label?: string }) {
  return (
    <button type="button" className="keep-turn" data-dir={dir} onClick={onTurn} aria-label={label ?? (dir === "next" ? "Turn the page" : "Turn back a page")}>
      <span className="keep-turn-curl" aria-hidden />
    </button>
  );
}

/* ============================================================ the memory shelf */

/** What each explored thing is called on the shelf, and its little drawing (48 × 48, gold line). */
const KEEP: Record<string, { label: string; art: ReactNode }> = {
  "temple-doors": {
    label: "Temple doors",
    art: (
      <>
        <path d="M6 13 H42 M8 9.5 H40" />
        <path d="M9 44 V13 M39 44 V13 M24 13 V44 M6 44 H42" />
        <path d="M12.5 17 H21 V40 H12.5Z M27 17 H35.5 V40 H27Z" />
        <circle cx="21.6" cy="29" r="1.7" />
        <circle cx="26.4" cy="29" r="1.7" />
        {[
          [15, 21],
          [18.5, 21],
          [15, 36],
          [18.5, 36],
          [29.5, 21],
          [33, 21],
          [29.5, 36],
          [33, 36],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} className="f" cx={x} cy={y} r="0.8" />
        ))}
      </>
    ),
  },
  lotus: {
    label: "The lotus",
    art: (
      <>
        <path d="M24 38 C19 32 19 22 24 12 C29 22 29 32 24 38Z" />
        <path d="M24 38 C16 37 10 31 8 22 C15 23 21 28 24 38Z" />
        <path d="M24 38 C32 37 38 31 40 22 C33 23 27 28 24 38Z" />
        <path d="M9 43 C17 40 31 40 39 43" />
      </>
    ),
  },
  lamp: {
    label: "The kuthu vilakku",
    art: (
      <>
        <path d="M24 3 C26 6 26 8 24 10 C22 8 22 6 24 3Z" />
        <path d="M24 10 V15 M12 18 Q24 24 36 18 M10 16.5 L12.5 18.5 M38 16.5 L35.5 18.5" />
        <path className="f" d="M10 15 C11.4 13 11.4 11 10 8.6 C8.6 11 8.6 13 10 15Z M38 15 C39.4 13 39.4 11 38 8.6 C36.6 11 36.6 13 38 15Z" />
        <path d="M24 22 V38 M21 28 H27 M21.6 33 H26.4" />
        <path d="M17 41.5 Q24 37.5 31 41.5 M13 44 H35" />
      </>
    ),
  },
  hibiscus: {
    label: "Hibiscus",
    art: (
      <>
        {[0, 72, 144, 216, 288].map((r) => (
          <path key={r} transform={`rotate(${r} 24 21)`} d="M24 21 C28.5 18 30.5 12 28 8.5 C26.5 6.5 24.5 7 24 9 C23.5 7 21.5 6.5 20 8.5 C17.5 12 19.5 18 24 21Z" />
        ))}
        <path d="M24 21 L30.5 12.5" />
        <circle className="f" cx="31.2" cy="11.6" r="1.3" />
        <path d="M24 29 C23.5 35 24 40 24 44 M24 38 C27.5 35 31 35.5 33.5 33.5 C30.5 31.5 27 33 24 38Z" />
      </>
    ),
  },
  garden: {
    label: "Flowers for the pooja",
    art: (
      <>
        <path d="M7 38 C12 44 36 44 41 38 C36 34 12 34 7 38Z" />
        <path d="M7 38 C9 41 13 43 18 43.5" />
        <circle cx="16" cy="33" r="4" />
        <circle cx="25" cy="31" r="4.6" />
        <circle cx="33" cy="34" r="3.6" />
        <circle className="f" cx="16" cy="33" r="1.1" />
        <circle className="f" cx="25" cy="31" r="1.2" />
        <circle className="f" cx="33" cy="34" r="1" />
      </>
    ),
  },
  "hibiscus-leaves": {
    label: "Hibiscus leaves",
    art: (
      <>
        <path d="M24 44 V37" />
        <path d="M24 37 C14 33 12.5 21 24 6 C35.5 21 34 33 24 37Z" />
        <path d="M24 35 V10 M24 27 L18 22 M24 27 L30 22 M24 20 L19.5 16 M24 20 L28.5 16" />
      </>
    ),
  },
  "hair-wash": {
    label: "The hair wash",
    art: (
      <>
        <path d="M5 33 L13 25.5 H43 L35 33 Z" />
        <path d="M5 33 V38.5 H35 V33 M35 38.5 L43 31 V25.5" />
        <rect x="12" y="20" width="23" height="6.4" rx="3.2" transform="rotate(-13 23.5 23.2)" />
        <path d="M14 31 C17.5 29 23 29.2 26 31" />
      </>
    ),
  },
  kadalai: {
    label: "Kadalai maavu and manjal",
    art: (
      <>
        <path d="M6 31 H31 C30 38.5 25.5 43 18.5 43 C11.5 43 7 38.5 6 31Z" />
        <path d="M9.5 31 C12 25 25 25 27.5 31" />
        <path d="M33.5 40 C35.5 36 39.5 35.5 42 37.5 C43.5 39.5 41.5 43 38.5 43 C36 43 33.5 42 33.5 40Z M38.5 36.4 C38.5 34.4 39.6 32.6 41.4 32.2" />
      </>
    ),
  },
  saambraani: {
    label: "Saambraani",
    art: (
      <>
        <path d="M11 30 H33 C32 36 27.5 39 22 39 C16.5 39 12 36 11 30Z" />
        <path d="M19.5 39 L18.5 43.5 H25.5 L24.5 39 M15 44 H29" />
        <path d="M33 32 C37.5 32 40.5 33.5 43 36" />
        <path d="M20 26 C17 21.5 22.5 18.5 20 13.5 C18 9.5 21.5 7.5 20.5 4" />
        <path d="M25.5 26 C23.5 22 28 19.5 26 15.5" />
      </>
    ),
  },
  bell: {
    label: "The pooja bell",
    art: (
      <>
        <path d="M21 4.5 H27 M24 4.5 V10" />
        <path d="M24 10 C17 10 15 18 15 26 C15 33 12.5 36 10 38.5 H38 C35.5 36 33 33 33 26 C33 18 31 10 24 10Z" />
        <path d="M19 17 C19.5 14.5 21 13 23 12.5" />
        <circle cx="24" cy="42" r="2.2" />
      </>
    ),
  },
  vibhuti: {
    label: "Vibhuti",
    art: (
      <>
        <path d="M11 29 V38 C11 42.5 35 42.5 35 38 V29" />
        <ellipse cx="23" cy="29" rx="12" ry="3.6" />
        <path d="M14.5 28.6 C17.5 25 28.5 25 31.5 28.6" />
        <g transform="rotate(-18 31 16)">
          <path d="M19 18 C19 12.5 43 12.5 43 18 C43 20.4 19 20.4 19 18Z" />
          <circle cx="31" cy="11.2" r="1.7" />
        </g>
      </>
    ),
  },
  "spice-dabba": {
    label: "The spice box",
    art: (
      <>
        <circle cx="24" cy="25" r="17" />
        <circle cx="24" cy="25" r="4.2" />
        {[0, 60, 120, 180, 240, 300].map((d) => {
          const t = (d * Math.PI) / 180;
          return <circle key={d} cx={r2(24 + Math.cos(t) * 10)} cy={r2(25 + Math.sin(t) * 10)} r="4.2" />;
        })}
      </>
    ),
  },
  cooking: {
    label: "Paati's cooking",
    art: (
      <>
        <path d="M10 27 V38 C10 43 38 43 38 38 V27 M7.5 27 H40.5" />
        <path d="M11 27 C11 20 37 20 37 27 M21 19.5 H27" />
        <path d="M18 15 C16 12 20 10 18 6.5 M24 14 C22 11 26 9 24 5.5 M30 15 C28 12 32 10 30 6.5" />
      </>
    ),
  },
  kolam: {
    label: "A kolam",
    art: (
      <>
        {[16, 32].flatMap((y) => [16, 32].map((x) => <circle key={`${x}-${y}`} className="f" cx={x} cy={y} r="1.3" />))}
        <circle className="f" cx="24" cy="24" r="1.3" />
        <path d="M24 6 C31 13 31 17 24 24 C17 31 17 35 24 42 C31 35 31 31 24 24 C17 17 17 13 24 6Z" />
        <path d="M6 24 C13 17 17 17 24 24 C31 31 35 31 42 24 C35 17 31 17 24 24 C17 31 13 31 6 24Z" />
      </>
    ),
  },
  silk: {
    label: "A silk saree",
    art: (
      <>
        <path d="M7 30 H41 V41 H7Z" />
        <path d="M7 34 H41 M7 37.5 H41" />
        <path d="M10 30 V26 H38 V30 M13 26 V22 H35 V26" />
        <path d="M17 24 C18 22.6 19.6 22.6 20 24 M27 24 C28 22.6 29.6 22.6 30 24" />
      </>
    ),
  },
  jewels: {
    label: "The jewellery box",
    art: (
      <>
        <path d="M24 3 C21 3 19.8 6 22 8.4" />
        <circle cx="24" cy="11" r="2.6" />
        <path d="M24 13.6 V16.5" />
        <path d="M14 29 C14 21.5 18 16.5 24 16.5 C30 16.5 34 21.5 34 29 Z M14 29 H34" />
        {[15, 19.5, 24, 28.5, 33].map((x, i) => (
          <circle key={x} className="f" cx={x} cy={i === 2 ? 33 : i % 4 ? 32.4 : 31.8} r="1.2" />
        ))}
        <path d="M19.5 33 V37 M24 34 V39 M28.5 33 V37" />
        <circle className="f" cx="24" cy="40.6" r="1.4" />
      </>
    ),
  },
  tempering: {
    label: "The tempering",
    art: (
      <>
        <path d="M8 30 C9 38 15 42 24 42 C33 42 39 38 40 30 Z M5.5 30 H42.5" />
        <path d="M8 31 C4.5 31 3.5 34 5.5 35.5 M40 31 C43.5 31 44.5 34 42.5 35.5" />
        {[
          [18, 24],
          [24, 19],
          [29.5, 24.5],
          [21, 14.5],
          [31, 17],
          [26, 11],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} className="f" cx={x} cy={y} r="1" />
        ))}
        <path d="M26 30 C28.5 26 33 25 36 26.5 C34.5 29.5 30 30.5 26 30Z" />
      </>
    ),
  },
  rasam: {
    label: "Rasam",
    art: (
      <>
        <path d="M12 23 C9.5 30 10.5 38 16 41 C20 43 28 43 32 41 C37.5 38 38.5 30 36 23 Z M9.5 23 H38.5" />
        <path d="M35 4 L27 25" />
        <path d="M17 19 C15 16 18 14 17 11 M22 18 C20 15 23 13 22 10" />
      </>
    ),
  },
  khichdi: {
    label: "Dal khichdi",
    art: (
      <>
        <path d="M7 30 H41 C40 38 33 43 24 43 C15 43 8 38 7 30Z" />
        <path d="M11 30 C15 25 33 25 37 30" />
        <path d="M17 28.5 L18.5 28 M22 27 L23.5 27.2 M27 27.5 L28.5 28 M31.5 28.6 L32.6 29.2" />
        <path d="M12 19.5 C14 12.5 34 11 38 17 Z M24 13 V10.5" />
        <path d="M17 9 C15.5 6.5 18.5 5 17 2.5 M31 8.5 C29.5 6 32.5 4.5 31 2" />
      </>
    ),
  },
  "jeera-rice": {
    label: "Dal and jeera rice",
    art: (
      <>
        <ellipse cx="24" cy="39" rx="19.5" ry="5.5" />
        <path d="M8 38 C9.5 25.5 23.5 23.5 26.5 37.5" />
        <path d="M12.5 33 L13.6 32.4 M16.5 29.6 L17.6 29.4 M20.5 30.6 L21.5 30.9 M15 35 L16 34.6 M19.5 34.2 L20.6 34.4" />
        <path d="M27.5 31 H41.5 C40.5 37 37.5 39.5 34.5 39.5 C31.5 39.5 28.5 37 27.5 31Z" />
        <path d="M29.5 31 C32.5 29.6 36.5 29.6 39.5 31" />
      </>
    ),
  },
  "banana-leaf": {
    label: "A banana-leaf meal",
    art: (
      <>
        <path d="M3 27 C8 19 20 15.5 45 16 V36 C27 37.5 12 35 3 27Z" />
        <path d="M3 27 C10 21 24 17.8 45 18.2" />
        <path d="M10 23 L13.5 31.5 M16 20.8 L19.5 33.6 M22 19.6 L25.5 34.8 M28 18.8 L31.5 35.6 M34 18.4 L37.5 36 M40 18.3 L42.5 36" />
      </>
    ),
  },
  "filter-coffee": {
    label: "Filter coffee",
    art: (
      <>
        <path d="M8 36 H40 C39 41 34 44 24 44 C14 44 9 41 8 36Z M6.5 36 H41.5" />
        <path d="M17 14 H31 L29 36 H19Z M15.5 14 H32.5" />
        <path d="M18 18.5 C21 16.8 27 16.8 30 18.5" />
        <path d="M21.5 10 C19.5 7.5 23.5 6 21.5 3 M26.5 10 C24.5 7.5 28.5 6 26.5 3" />
      </>
    ),
  },
  omapodi: {
    label: "Omapodi",
    art: (
      <>
        <path d="M7 43 C10 30 38 30 41 43 Z" />
        <path d="M10.5 40 C12.5 37 14.5 41 16.5 38 C18.5 35 20.5 40 22.5 37 C24.5 34 26.5 40 28.5 37 C30.5 34.5 32.5 39.5 34.5 38.5 C36 38 36.5 40 37.5 40.5" />
        <path d="M13.5 35.6 C15.5 33.6 17.5 36.6 19.5 34.6 C21.5 32.6 23.5 35.6 25.5 33.6 C27.5 31.6 29.5 34.6 31.5 34 C33 33.6 33.6 35 34.6 35.4" />
        <path d="M17.5 31.8 C19.5 30.2 21.5 32.8 23.5 31.2 C25.5 29.6 27.5 32.2 29.5 31.4" />
        <path d="M21 28.4 C22.5 27.4 24 29 25.5 28.2 C26.4 27.7 27 28.4 27.6 28.6" />
      </>
    ),
  },
  butta: {
    label: "Hot butta",
    art: (
      <>
        <path d="M17 40 C15 30 17 16 24 5 C31 16 33 30 31 40 Z" />
        <path d="M17 40 C11 36.5 8.5 30 9.5 23.5 C13.5 30 16 34.5 20.5 40.5 M31 40 C37 36.5 39.5 30 38.5 23.5 C34.5 30 32 34.5 27.5 40.5" />
        <path d="M24 44 V40.5" />
        {[13, 18, 23, 28, 33].flatMap((y) =>
          (y < 16 ? [24] : [20.5, 24, 27.5]).map((x) => <circle key={`${x}-${y}`} className="f" cx={x} cy={y} r="1" />),
        )}
      </>
    ),
  },
  "masala-puri": {
    label: "Masala puri",
    art: (
      <>
        <ellipse cx="24" cy="38" rx="19" ry="5.5" />
        <path d="M9.5 37 C13 27 35 27 38.5 37" />
        <path d="M14 31.5 L16.5 30.6 M19 29.4 L21.6 29 M25 28.8 L27.6 29.2 M30.5 30 L33 31 M17 33.6 L19.5 33 M27 33 L29.8 33.6" />
        <circle className="f" cx="22.5" cy="32.6" r="0.9" />
        <circle className="f" cx="30.5" cy="34" r="0.9" />
        <circle className="f" cx="15.5" cy="35" r="0.9" />
      </>
    ),
  },
  bakery: {
    label: "The bakery case",
    art: (
      <>
        <rect x="6.5" y="11" width="35" height="31" rx="2" />
        <path d="M6.5 27 H41.5 M8 44.5 H40" />
        <path d="M10.5 27 C10.5 21.5 19 21.5 19 27 M21 27 C21 21.5 29.5 21.5 29.5 27 M31.5 27 C31.5 22.5 37.5 22.5 37.5 27" />
        {[13, 20, 27, 34].map((x) => (
          <circle key={x} cx={x} cy="35.5" r="2.4" />
        ))}
        <path d="M30 13.5 L34 17.5" />
      </>
    ),
  },
  "morning-window": {
    label: "The morning window",
    art: (
      <>
        <rect x="11" y="6" width="26" height="34" rx="1.5" />
        <path d="M17.5 6 V40 M24 6 V40 M30.5 6 V40 M9 40 H39" />
        <circle cx="27.5" cy="16" r="3.6" />
        <path d="M27.5 9.4 V10.8 M27.5 21.2 V22.6 M21 16 H22.3 M32.7 16 H34 M23 11.5 L23.9 12.4 M31.1 19.6 L32 20.5 M32 11.5 L31.1 12.4 M23.9 19.6 L23 20.5" />
        <path d="M11 40 L5 46.5 H31 L37 40" />
      </>
    ),
  },
  monsoon: {
    label: "The monsoon window",
    art: (
      <>
        <path d="M10 42 V18 C10 9 38 9 38 18 V42 Z M8 42 H40" />
        <path d="M17 12.5 V42 M24 11 V42 M31 12.5 V42" />
        <path d="M14 21 L12.5 25.5 M20.5 26 L19 30.5 M27.5 20 L26 24.5 M34.5 27 L33 31.5 M14.5 33 L13 37.5 M28 34 L26.5 38.5" />
      </>
    ),
  },
  album: {
    label: "The family album",
    art: (
      <>
        <rect x="10" y="7" width="27" height="35" rx="2" />
        <path d="M14 7 V42" />
        <path d="M31 7 H37 V13 M31 42 H37 V36" />
        <circle cx="25.5" cy="21" r="5" />
        <path d="M20 32 H31" />
      </>
    ),
  },
  "anklet-memory": {
    label: "Thatha tying my anklet",
    art: (
      <>
        <ellipse cx="24" cy="21" rx="16" ry="7" />
        {[
          [13.7, 26.4],
          [9, 23.4],
          [8.2, 19.8],
          [11.7, 16.5],
          [18.5, 14.4],
          [24, 14],
          [29.5, 14.4],
          [36.3, 16.5],
          [39.8, 19.8],
          [39, 23.4],
          [34.3, 26.4],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} className="f" cx={x} cy={y} r="1.15" />
        ))}
        <circle cx="21" cy="29.6" r="1.9" />
        <path d="M22.6 28.6 C25 26.6 28 27.6 27.3 30 C26.7 32 24 31.6 24.7 33.6 C25.2 35.1 27.6 35 28.6 33.4" />
        <path d="M23 36.2 V38.4 M26 36.6 V39.4 M29 36.2 V38.4" />
        <circle className="f" cx="23" cy="40" r="1.4" />
        <circle className="f" cx="26" cy="41" r="1.4" />
        <circle className="f" cx="29" cy="40" r="1.4" />
      </>
    ),
  },
  mehendi: {
    label: "Mehendi",
    art: (
      <>
        <path d="M18 44.5 V35.5 C14.6 32.4 12.9 28.6 13.2 24.4 L13.8 17.6 C14 15.6 16.8 15.6 17 17.6 L17.5 24 V12 C17.5 9.9 20.7 9.9 20.7 12 V23 V9.6 C20.7 7.5 24 7.5 24 9.6 V23 V11.2 C24 9.2 27.2 9.2 27.2 11.2 V25.4 C28.4 23.2 29.9 21.4 31.6 20.9 C33.4 20.4 34.3 21.9 33.6 23.4 L29.6 31.4 C28.6 33.4 28 34.4 28 36.4 V44.5" />
        <circle className="f" cx="22.6" cy="30.4" r="1.5" />
        <path d="M22.6 26.2 V27.6 M22.6 33.2 V34.6 M18.4 30.4 H19.8 M25.4 30.4 H26.8 M19.6 27.4 L20.6 28.4 M24.6 32.4 L25.6 33.4 M25.6 27.4 L24.6 28.4 M20.6 32.4 L19.6 33.4" />
        <path d="M17.5 14.6 H20.7 M20.7 12.2 H24 M24 13.8 H27.2" />
        <path d="M18 39.6 C21.4 40.8 24.6 40.8 28 39.6" />
      </>
    ),
  },
  "ginger-tea": {
    label: "Ginger, sukku and clove tea",
    art: (
      <>
        <path d="M14 16 H34 L32 41 C32 43 16 43 16 41 Z" />
        <path d="M14 16 C14 18.5 34 18.5 34 16 C34 13.5 14 13.5 14 16 Z" />
        <path d="M16.6 21 C19 22.4 29 22.4 31.4 21" />
        <path d="M20 10 C18 7.5 22 6 20 3 M27 10 C25 7.5 29 6 27 3" />
      </>
    ),
  },
  "monsoon-tea": {
    label: "Tea at the rainy window",
    art: (
      <>
        <path d="M8 40 V14 C8 7 32 7 32 14 V40 Z M6 40 H42" />
        <path d="M15 10 V40 M20 9 V40 M25 10 V40" />
        <path d="M12 18 L11 21.5 M28 22 L27 25.5 M17 28 L16 31.5" />
        <path d="M33 30 H41 L40.2 40 H33.8 Z M33 30 C33 31 41 31 41 30" />
        <path d="M36 27 C35 25.5 37 24.5 36 23" />
      </>
    ),
  },
  "pani-puri": {
    label: "Pani puri",
    art: (
      <>
        <ellipse cx="24" cy="40.5" rx="18" ry="4.6" />
        <path d="M10.5 31 C10.5 20.5 16.5 14 24 14 C31.5 14 37.5 20.5 37.5 31 C37.5 35.6 31.5 38.4 24 38.4 C16.5 38.4 10.5 35.6 10.5 31 Z" />
        <ellipse cx="24" cy="20.6" rx="7" ry="2.8" />
        <path d="M24 4.6 C22.2 7.4 21.4 8.8 21.4 10.1 A2.6 2.6 0 0 0 26.6 10.1 C26.6 8.8 25.8 7.4 24 4.6 Z" className="f" />
        <circle className="f" cx="16.5" cy="27" r="0.9" />
        <circle className="f" cx="30" cy="29.5" r="0.9" />
      </>
    ),
  },
  "saree-weave": {
    label: "The weave, up close",
    art: (
      <>
        <circle cx="20" cy="20" r="12" />
        <path d="M28.6 28.6 L40 40" />
        <path d="M11 16 H29 M11 20 H29 M11 24 H29" />
        <path d="M16 11 V29 M20 11 V29 M24 11 V29" />
      </>
    ),
  },
  "saree-drape": {
    label: "A drape, on the mannequin",
    art: (
      <>
        <circle cx="24" cy="7.5" r="3.6" />
        <path d="M17 15 C20 13 28 13 31 15 L30 22 H18 Z" />
        <path d="M18 22 L13 43 H35 L30 22" />
        <path d="M18 15 L33 27 M18 18 L31 30" />
        <path d="M20 26 L19 43 M24 26 V43 M28 26 L29 43" />
      </>
    ),
  },
  "jhumka-turned": {
    label: "Jhumkas, turned in the light",
    art: (
      <>
        <path d="M24 5 V11" />
        <path d="M15 27 C15 18 19 12 24 12 C29 12 33 18 33 27 Z M15 27 H33" />
        {[16.5, 20.5, 24, 27.5, 31.5].map((x) => (
          <circle key={x} className="f" cx={x} cy="30.5" r="1.3" />
        ))}
        <path d="M8 36 C14 42 34 42 40 36 M36 33.5 L40 36 L36.5 39.5" />
      </>
    ),
  },
  "jhumka-closer": {
    label: "A jhumka's work, up close",
    art: (
      <>
        <circle cx="21" cy="21" r="13" />
        <path d="M30.5 30.5 L41 41" />
        <path d="M14 25 C14 18 17 14 21 14 C25 14 28 18 28 25 Z M14 25 H28" />
        <circle className="f" cx="17" cy="28" r="1.3" />
        <circle className="f" cx="21" cy="28.6" r="1.3" />
        <circle className="f" cx="25" cy="28" r="1.3" />
      </>
    ),
  },
  biryani: {
    label: "Vegetable biryani",
    art: (
      <>
        <path d="M9 23 C7 31 10.5 40.5 24 41 C37.5 40.5 41 31 39 23 Z" />
        <path d="M7.5 23 H40.5" />
        <path d="M10.5 22 C12.5 15.5 35.5 15.5 37.5 22" />
        <path d="M22 15 H26" />
        <path d="M12 24.6 H13.6 M17 25 H18.6 M22.2 25.2 H23.8 M27.4 25 H29 M32.4 24.6 H34" />
        <path d="M18 11 C16.5 8.5 19.5 7 18 4.5 M30 11 C28.5 8.5 31.5 7 30 4.5" />
      </>
    ),
  },
  rasmalai: {
    label: "Rasmalai",
    art: (
      <>
        <path d="M6 26 H42 C41 35 34 41.5 24 41.5 C14 41.5 7 35 6 26 Z" />
        <path d="M8.5 26 C14 23.6 34 23.6 39.5 26" />
        <ellipse cx="18" cy="24.2" rx="6.4" ry="2.5" />
        <ellipse cx="30.5" cy="23.8" rx="5.8" ry="2.3" />
        <path d="M15.6 22.4 L17.8 21.5 M28.2 21.9 L30.4 22.5 M23.2 23.4 L24.8 22.7" />
      </>
    ),
  },
  kaveri: {
    label: "The Kaveri, source to sea",
    art: (
      <>
        <path d="M9 9 C15 11 13 18 20 20 C27 22 25 29 31 31 C35 32 37 36 41 41" />
        <path d="M31 31 C35 29 38 31 42 33" />
        <circle className="f" cx="9" cy="9" r="2" />
      </>
    ),
  },
  alankaram: {
    label: "The alankaaram",
    art: (
      <>
        <path d="M9 44 V20 C9 11 17 6 24 4 C31 6 39 11 39 20 V44" />
        <path d="M14 13 V30 M34 13 V30" />
        <circle className="f" cx="14" cy="34" r="1.6" />
        <circle className="f" cx="34" cy="34" r="1.6" />
        <path d="M17 44 C17 36 31 36 31 44 M6 44 H42" />
      </>
    ),
  },
  "alankaram-altar": {
    label: "Preparing the space",
    art: (
      <>
        <path d="M13 36 V18 C13 11 19 8 24 5 C29 8 35 11 35 18 V36" />
        <path d="M6 36 H42 V42 H6Z" />
        <path d="M5 34 C2 24 4 16 9 10 M43 34 C46 24 44 16 39 10" />
      </>
    ),
  },
  "alankaram-lamps": {
    label: "The lamps, lit",
    art: (
      <>
        <path className="f" d="M14 12 C16 9 16 7 14 4 C12 7 12 9 14 12Z M34 12 C36 9 36 7 34 4 C32 7 32 9 34 12Z" />
        <path d="M9 15 Q14 19 19 15 M29 15 Q34 19 39 15 M14 18 V38 M34 18 V38" />
        <path d="M9 42 Q14 37 19 42 M29 42 Q34 37 39 42 M6 44 H42" />
      </>
    ),
  },
  "alankaram-kalasam": {
    label: "The kalasam",
    art: (
      <>
        <path d="M17 24 C9 28 10 40 17 42 H31 C38 40 39 28 31 24Z" />
        <path d="M19 24 H29 M16 33 H32" />
        <path d="M24 22 C17 21 12 17 10 12 M24 22 C31 21 36 17 38 12 M24 22 V12" />
        <circle cx="24" cy="15" r="5" />
      </>
    ),
  },
  "banana-plant": {
    label: "The banana plant",
    art: (
      <>
        <path d="M22 44 L23 22 M26 44 L25 22" />
        <path d="M24 22 C16 18 9 12 5 6 C13 7 20 13 24 22Z M24 22 C32 18 39 12 43 6 C35 7 28 13 24 22Z" />
        <path d="M25 24 C31 25 34 29 34 33" />
        <path className="f" d="M34 33 C31 34 31 40 34 42 C37 40 37 34 34 33Z" />
        <path d="M14 44 H34" />
      </>
    ),
  },
  "flowering-avenue": {
    label: "Purple blossom over the street",
    art: (
      <>
        <path d="M24 44 V26 M24 30 L16 22 M24 28 L32 19" />
        <circle cx="14" cy="18" r="6" />
        <circle cx="24" cy="13" r="7" />
        <circle cx="34" cy="17" r="6" />
        <path d="M6 44 L18 30 M42 44 L30 30" />
      </>
    ),
  },
  "pooja-leaf": {
    label: "A little of each, on a leaf",
    art: (
      <>
        <path d="M6 30 C12 18 30 12 42 14 C38 26 22 36 6 30Z" />
        <path d="M6 30 C18 24 30 18 42 14" />
        <circle className="f" cx="18" cy="25" r="1.8" />
        <circle className="f" cx="26" cy="21" r="1.8" />
      </>
    ),
  },
  kungumam: {
    label: "Kungumam",
    art: (
      <>
        <ellipse cx="24" cy="26" rx="13" ry="5" />
        <path d="M11 26 V34 C11 41 37 41 37 34 V26" />
        <path className="f" d="M15 26 C18 22 30 22 33 26 C30 28 18 28 15 26Z" />
        <path d="M14 22 C18 12 30 12 34 22" />
      </>
    ),
  },
  manjal: {
    label: "Manjal",
    art: (
      <>
        <path d="M10 26 C12 36 18 40 24 40 C30 40 36 36 38 26Z" />
        <path className="f" d="M13 26 C17 20 31 20 35 26Z" />
        <path d="M30 44 C34 42 40 42 44 40" />
      </>
    ),
  },
  chandanam: {
    label: "Chandanam",
    art: (
      <>
        <ellipse cx="22" cy="34" rx="16" ry="6" />
        <path d="M12 26 L34 18 L36 22 L14 30Z" />
        <ellipse className="f" cx="38" cy="37" rx="5" ry="2.2" />
      </>
    ),
  },
  akshatai: {
    label: "Akshatai",
    art: (
      <>
        <path d="M8 26 C10 36 16 40 24 40 C32 40 38 36 40 26Z" />
        <path d="M8 26 H40" />
        <path className="f" d="M16 23 l3 -1.4 l0.6 1.6 l-3 1.4Z M24 21 l3 0.6 l-0.4 1.6 l-3 -0.6Z M30 23.5 l2.6 -1.8 l0.9 1.4 l-2.6 1.8Z" />
      </>
    ),
  },
  offering: {
    label: "An offering",
    art: (
      <>
        <ellipse cx="24" cy="34" rx="19" ry="7" />
        <ellipse cx="18" cy="28" rx="6" ry="5" />
        <path d="M27 30 C30 22 36 20 40 22 M27 32 C32 26 37 25 41 27" />
        <circle className="f" cx="20" cy="22" r="1.6" />
      </>
    ),
  },
  ganesha: {
    label: "A little Ganesha",
    art: (
      <>
        <path d="M24 6 L20 13 H28Z" />
        <circle cx="24" cy="19" r="6" />
        <path d="M18 18 C12 17 11 26 17 26 M30 18 C36 17 37 26 31 26" />
        <path d="M24 25 C23 30 26 31 27 29" />
        <path d="M15 42 C15 32 33 32 33 42Z M11 44 H37" />
      </>
    ),
  },
};

/** For anything else the house lets you touch: a small brass casket. */
const GENERIC: ReactNode = (
  <>
    <rect x="12" y="24" width="24" height="16" rx="2" />
    <path d="M11 24 C11 17.5 37 17.5 37 24" />
    <path d="M24 26 V31" />
    <circle className="f" cx="24" cy="32.4" r="1.3" />
  </>
);

const humanise = (id: string) => {
  const t = id.replace(/[-_]+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export function MemoryShelf({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const things = a.explored;
  const [asking, setAsking] = useState(false);
  const [cleared, setCleared] = useState(false);
  // How many things were already on the shelf when it first came into view — those are set down one by one;
  // anything found afterwards is simply put there.
  const [seen, setSeen] = useState<number | null>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const clearBtn = useRef<HTMLButtonElement>(null);
  const keepBtn = useRef<HTMLButtonElement>(null);
  const count = useRef(0);
  const focusAfter = useRef<"clear" | "shelf" | null>(null);

  useEffect(() => {
    count.current = things.length;
  }, [things.length]);

  useEffect(() => {
    const el = shelf.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        setSeen(count.current);
        io.disconnect();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Focus follows the question: to "Keep it" when it's asked; back to the button, or to the cleared shelf, after.
  useEffect(() => {
    if (asking) keepBtn.current?.focus();
    else if (focusAfter.current === "clear") clearBtn.current?.focus();
    else if (focusAfter.current === "shelf") shelf.current?.focus();
    focusAfter.current = null;
  }, [asking]);

  return (
    <figure className="home-card keep-shelf" data-seen={seen !== null || undefined}>
      <div ref={shelf} className="keep-case" role="group" aria-label="The memory shelf" tabIndex={-1}>
        {things.length ? (
          <ul className="keep-row">
            {things.map((id, i) => {
              const k = KEEP[id];
              return (
                <li key={id} className="keep-thing" style={{ "--i": seen !== null && i < seen ? Math.min(i, 12) : 0 } as CSSProperties}>
                  <svg className="keep-thing-art" viewBox="0 0 48 48" aria-hidden>
                    {k?.art ?? GENERIC}
                  </svg>
                  <span className="keep-thing-name">{k?.label ?? humanise(id)}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="keep-empty">Touch anything in the house and it will be kept here, for this visit.</p>
        )}
      </div>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          {asking ? (
            <span className="keep-confirm" role="group" aria-labelledby="keep-confirm-q">
              <span id="keep-confirm-q" className="keep-confirm-q">
                Clear everything you&rsquo;ve opened?
              </span>
              <button
                type="button"
                className="bath-btn"
                aria-label="Yes, clear the shelf"
                onClick={() => {
                  a.reset();
                  setCleared(true);
                  focusAfter.current = "shelf";
                  setAsking(false);
                }}
              >
                Yes
              </button>
              <button
                ref={keepBtn}
                type="button"
                className="bath-btn"
                onClick={() => {
                  focusAfter.current = "clear";
                  setAsking(false);
                }}
              >
                Keep it
              </button>
            </span>
          ) : (
            <button ref={clearBtn} type="button" className="bath-btn" disabled={!things.length} onClick={() => setAsking(true)}>
              Clear the shelf
            </button>
          )}
        </span>
        <span className="bath-note">{note}</span>
        <span className="sr-only" aria-live="polite">
          {cleared && !things.length ? "The shelf is clear." : ""}
        </span>
      </figcaption>
    </figure>
  );
}
