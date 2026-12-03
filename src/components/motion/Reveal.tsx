"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type Ref,
} from "react";

type RevealProps = {
  children: ReactNode;
  /** `reveal` = fade + rise; `line` = hairline draws in. */
  variant?: "reveal" | "line";
  /** Stagger delay in ms. */
  delay?: number;
  as?: ElementType;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
};

/**
 * Progressive-enhancement reveal.
 *
 * SSR / no-JS renders fully visible (no `data-animate` attribute). On the
 * client, elements already in view are left untouched (no flash, nothing
 * animates that's already on screen); only below-the-fold elements get the
 * hidden state + an IntersectionObserver that reveals them on scroll.
 * Respects `prefers-reduced-motion` by skipping the hidden state entirely.
 */
export function Reveal({
  children,
  variant = "reveal",
  delay = 0,
  as = "div",
  id,
  className,
  style,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  // useEffect (not layout) is safe here: only elements *below* the fold are ever
  // hidden, and they're off-screen, so hiding them post-paint causes no flash.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const inViewAtLoad = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
    if (inViewAtLoad) return; // already visible — don't animate it

    el.setAttribute("data-animate", variant);

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.setAttribute("data-visible", "true");
            obs.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [variant]);

  const Tag = as;
  return (
    <Tag
      ref={ref as Ref<HTMLElement>}
      id={id}
      className={className}
      style={delay ? ({ ...style, "--reveal-delay": `${delay}ms` } as CSSProperties) : style}
    >
      {children}
    </Tag>
  );
}
