"use client";

import { useLatest } from "@/lib/useLatest";

import { useCallback, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { ProvTag, type ProvKind } from "@/components/roots/home/Prov";

/**
 * The house's larger experiences (Part III: the pani puri, the tea, the banana plant, the alankaaram, the
 * mehendi…) share one frame, so they read as one world: a stage for the thing itself, and beside it a panel
 * with its name, where it comes from, the steps (when it has steps), what is happening now, and where it leads
 * in the rest of the house. Each scene keeps its own mood through `tone` — playful on the street, warm in the
 * kitchen, reverent in the pooja room, quiet where a memory is personal — and its own motion; only the frame
 * and the controls are shared.
 */

export type XpTone = "warm" | "play" | "reverent" | "quiet" | "botanical" | "silk" | "river";
export type XpLink = { href: string; label: string };

export function Xp({
  id,
  kicker,
  heading: Heading = "h4",
  title,
  lead,
  prov,
  provText,
  tone = "warm",
  layout = "split",
  stage,
  children,
  links,
  className,
  style,
}: {
  id: string;
  kicker?: string;
  heading?: "h3" | "h4";
  title: string;
  lead?: ReactNode;
  prov: ProvKind;
  provText?: string;
  tone?: XpTone;
  /** "split": stage beside the panel (stacked on narrow screens); "wide": the stage across the full width, the panel under it. */
  layout?: "split" | "wide";
  stage: ReactNode;
  /** The panel's own content: steps, controls, the status line. */
  children?: ReactNode;
  links?: readonly XpLink[];
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <section id={id} className={`xp${className ? ` ${className}` : ""}`} data-tone={tone} data-layout={layout} aria-labelledby={`${id}-title`} style={style}>
      <div className="xp-stage">{stage}</div>
      <div className="xp-panel">
        <header className="xp-head">
          {kicker && <p className="xp-kicker">{kicker}</p>}
          <Heading id={`${id}-title`} className="xp-title">
            {title}
          </Heading>
          {lead && <p className="xp-lead">{lead}</p>}
        </header>
        {children}
        {links && links.length > 0 && <XpLinks links={links} />}
      </div>
      <ProvTag kind={prov} text={provText} />
    </section>
  );
}

/** Where this leads in the rest of the house — plain links, so they work with the keyboard and without script. */
export function XpLinks({ links, label = "Connected" }: { links: readonly XpLink[]; label?: string }) {
  return (
    <nav className="xp-links" aria-label={`${label}: where this leads`}>
      <span className="xp-links-label">{label}</span>
      <ul>
        {links.map((l) => (
          <li key={l.href + l.label}>
            <a href={l.href} className="xp-link">
              {l.label} <span aria-hidden>→</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * A row of steps. Each is a button: the current one is marked, finished ones show a tick and can be returned
 * to; steps not reached yet are disabled. Left/right arrows move between them.
 */
export function XpSteps({
  steps,
  at,
  done,
  onPick,
  label,
}: {
  steps: readonly { id: string; label: string }[];
  /** The step in progress. */
  at: number;
  /** How many steps are finished (defaults to `at`). */
  done?: number;
  onPick: (i: number) => void;
  label: string;
}) {
  const list = useRef<HTMLOListElement>(null);
  const finished = done ?? at;
  const onKey = (e: KeyboardEvent<HTMLOListElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const btns = [...(list.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])];
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    btns[(i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length]?.focus();
  };
  return (
    <ol ref={list} className="xp-steps" aria-label={label} onKeyDown={onKey}>
      {steps.map((s, i) => (
        <li key={s.id}>
          <button
            type="button"
            className="xp-step"
            data-state={i < finished ? "done" : i === at ? "now" : "later"}
            aria-current={i === at ? "step" : undefined}
            disabled={i > Math.max(at, finished)}
            onClick={() => onPick(i)}
          >
            <span className="xp-step-n" aria-hidden>
              {i < finished ? "✓" : i + 1}
            </span>
            {s.label}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** What is happening now, read out to screen readers as it changes. */
export function XpStatus({ children }: { children: ReactNode }) {
  return (
    <p className="xp-status" aria-live="polite">
      {children}
    </p>
  );
}

/** A button in the experience's panel; `pressed` makes it a toggle. */
export function XpButton({
  children,
  onClick,
  pressed,
  disabled,
  primary,
  className,
  ...rest
}: {
  children: ReactNode;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
  primary?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <button
      type="button"
      className={`xp-btn${primary ? " xp-btn-primary" : ""}${className ? ` ${className}` : ""}`}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}

/**
 * Pointer dragging on an element, in its own box's units (0–1 across and down, plus the change since the last
 * move). Captures the pointer so a drag that leaves the element keeps going; touch scrolling is left alone
 * unless the element sets `touch-action: none`. Returns props to spread on the element.
 */
export function useDrag(handlers: {
  onStart?: (p: { x: number; y: number }, e: RPointerEvent<Element>) => void;
  onMove: (p: { x: number; y: number; dx: number; dy: number }, e: RPointerEvent<Element>) => void;
  onEnd?: (e: RPointerEvent<Element>) => void;
}) {
  const h = useLatest(handlers);
  const last = useRef<{ x: number; y: number } | null>(null);
  const at = (e: RPointerEvent<Element>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) / (r.width || 1), y: (e.clientY - r.top) / (r.height || 1) };
  };
  const onPointerDown = useCallback((e: RPointerEvent<Element>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = at(e);
    last.current = p;
    h.current.onStart?.(p, e);
  }, [h]);
  const onPointerMove = useCallback((e: RPointerEvent<Element>) => {
    if (!last.current) return;
    const p = at(e);
    const d = { dx: p.x - last.current.x, dy: p.y - last.current.y };
    last.current = p;
    h.current.onMove({ ...p, ...d }, e);
  }, [h]);
  const end = useCallback((e: RPointerEvent<Element>) => {
    if (!last.current) return;
    last.current = null;
    h.current.onEnd?.(e);
  }, [h]);
  return { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end };
}
