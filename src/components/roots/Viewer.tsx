"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as RKeyboardEvent,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useLenis } from "lenis/react";
import { ArrowLeft, ArrowRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { rootsPhotos, type RootsPhotoId } from "@/content/media";

/** One photograph in a viewer's set: which, what it shows, and where it was taken. */
export type ViewItem = { id: RootsPhotoId; caption: string; place: string };

/**
 * A set of photographs that open in the viewer. `open(k, button)` shows photo k; the viewer walks the
 * whole set and, on close, returns focus to the button it was opened from.
 */
export function useViewer(items: readonly ViewItem[], tone: "night" | "day" = "night") {
  const [at, setAt] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = useCallback((k: number, el: HTMLElement) => {
    opener.current = el;
    setAt(k);
  }, []);
  const indexOf = useCallback((id: RootsPhotoId) => items.findIndex((x) => x.id === id), [items]);
  const node = at === null ? null : <Viewer items={items} at={at} setAt={setAt} onClose={() => setAt(null)} opener={opener} tone={tone} />;
  return { open, indexOf, node };
}

type ViewerApi = ReturnType<typeof useViewer>;
const SetCtx = createContext<ViewerApi | null>(null);

/** One viewer shared by every photo inside — so the little things and the scenes walk one set. */
export function PhotoSet({ items, tone = "day", children }: { items: readonly ViewItem[]; tone?: "night" | "day"; children: ReactNode }) {
  const v = useViewer(items, tone);
  return (
    <SetCtx.Provider value={v}>
      {children}
      {v.node}
    </SetCtx.Provider>
  );
}

/** Inside a `PhotoSet`: a function that opens the viewer at this photograph, returning focus to `el` on close. */
export function useViewerFor(id: RootsPhotoId) {
  const set = useContext(SetCtx);
  return (el: HTMLElement) => {
    const index = set?.indexOf(id) ?? -1;
    if (index >= 0) set?.open(index, el);
  };
}

/** A photograph that opens its set's viewer (inside a `PhotoSet`). */
export function PhotoButton({
  id,
  caption,
  sizes,
  className,
  position,
  priority,
}: {
  id: RootsPhotoId;
  caption: string;
  sizes: string;
  className?: string;
  position?: string;
  priority?: boolean;
}) {
  const set = useContext(SetCtx);
  const ph = rootsPhotos[id];
  return (
    <button
      type="button"
      className={`r-photo-btn${className ? ` ${className}` : ""}`}
      onClick={(e) => set?.open(set.indexOf(id), e.currentTarget)}
      data-cursor="View"
      aria-label={`View larger: ${caption}`}
    >
      <Image src={ph.src} alt={ph.alt} fill placeholder="blur" quality={75} sizes={sizes} priority={priority} style={{ objectFit: "cover", objectPosition: position }} />
    </button>
  );
}

/**
 * The viewer: the whole photograph, its place and caption beneath. ←/→ or a swipe moves through the
 * set, Escape or the close button returns focus to the photo you came from; Tab stays inside.
 */
function Viewer({
  items,
  at,
  setAt,
  onClose,
  opener,
  tone,
}: {
  items: readonly ViewItem[];
  at: number;
  setAt: (k: number) => void;
  onClose: () => void;
  opener: { current: HTMLElement | null };
  tone: "night" | "day";
}) {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const p = items[at];
  const ph = rootsPhotos[p.id];
  const [zoom, setZoom] = useState(false);
  const go = useCallback((d: number) => {
    setZoom(false);
    setAt((at + d + items.length) % items.length);
  }, [at, setAt, items.length]);

  // Open: hold the page still, take focus; close: give everything back, focus the photo we came from.
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    html.setAttribute("data-viewer", "");
    lenis?.stop();
    const back = opener.current;
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(".r-view-close")?.focus({ preventScroll: true }));
    return () => {
      html.style.overflow = prev;
      html.removeAttribute("data-viewer");
      lenis?.start();
      back?.focus({ preventScroll: true });
    };
  }, [lenis, opener]);

  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "Tab") {
      const f = [...(root.current?.querySelectorAll<HTMLElement>("button") ?? [])];
      if (!f.length) return;
      const i = f.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : i === f.length - 1 ? 0 : i + 1;
      f[next].focus();
    } else return;
    e.preventDefault();
  };

  // A horizontal swipe moves through the photos; a tap on the backdrop (not the end of a swipe) closes.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    swipe.current = { x: e.clientX, y: e.clientY };
    swiped.current = false;
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || zoom) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
    }
  };
  const closeOnBackdrop = (e: { target: EventTarget; currentTarget: EventTarget }) => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    if (e.target === e.currentTarget) onClose();
  };

  return createPortal(
    <div
      ref={root}
      className="roots r-view"
      data-tone={tone}
      role="dialog"
      tabIndex={-1}
      aria-modal="true"
      aria-label={`${p.caption} — ${p.place}`}
      onKeyDown={onKey}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onClickCapture={(event) => {
        // WebKit leaves focus on the page after a pointer click on a button.
        if (!event.currentTarget.contains(document.activeElement)) {
          const button = event.target instanceof Element ? event.target.closest("button") : null;
          (button ?? event.currentTarget).focus({ preventScroll: true });
        }
      }}
      onClick={closeOnBackdrop}
    >
      <div key={p.id} className="r-view-stage" data-zoom={zoom || undefined} data-lenis-prevent onClick={closeOnBackdrop}>
        <div className="r-view-surface">
        <Image src={ph.src} alt={ph.alt} fill quality={75} sizes={zoom ? "180vw" : "100vw"} style={{ objectFit: "contain" }} />
        </div>
      </div>
      <div className="r-view-bar">
        <div className="r-view-text">
          <p className="r-view-place">{p.place}</p>
          <p className="r-view-cap">{p.caption}</p>
        </div>
        <p className="r-view-count" aria-live="polite">
          {at + 1} / {items.length}
        </p>
        <div className="r-view-actions">
          <button type="button" className="r-view-btn" aria-label={zoom ? "Zoom out" : "Zoom in"} aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
            {zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
          </button>
          <button type="button" className="r-view-btn" onClick={() => go(-1)} aria-label="Previous photo">
            <ArrowLeft size={18} aria-hidden />
          </button>
          <button type="button" className="r-view-btn" onClick={() => go(1)} aria-label="Next photo">
            <ArrowRight size={18} aria-hidden />
          </button>
          <button type="button" className="r-view-btn r-view-close" onClick={onClose} aria-label="Close (Escape)">
            <X size={19} aria-hidden />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
