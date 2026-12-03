"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Inks its SVG lines in as it scrolls into view (the lines carry pathLength="1"). Like `Reveal`, it is
 * progressive: drawn on the server, without JavaScript, in Focus mode and under reduced motion — and
 * whatever is already on screen when the page loads stays exactly as it is.
 */
export function Draw({ children, className, style, delay = 0 }: { children: ReactNode; className?: string; style?: CSSProperties; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.documentElement.getAttribute("data-mode") === "focus") return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92 && r.bottom > 0) return;
    el.setAttribute("data-draw", "pending");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.setAttribute("data-draw", "go");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`r-draw${className ? ` ${className}` : ""}`} style={{ ...style, "--draw-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}
