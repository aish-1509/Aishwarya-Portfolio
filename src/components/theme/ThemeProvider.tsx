"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { THEME_KEY } from "@/lib/init-scripts";

type Theme = "light" | "dark";
type Origin = { x: number; y: number };

type ThemeContextValue = {
  theme: Theme;
  /** Switch theme; with an `origin` the new theme spreads from that point. */
  toggle: (origin?: Origin) => void;
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);


type VTDocument = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);
  const themeRef = useRef<Theme>("light");

  useEffect(() => {
    const current =
      (document.documentElement.getAttribute("data-theme") as Theme) || "light";
    // One-shot sync of the theme the no-FOUC script already applied to <html>.
    themeRef.current = current;
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setTheme(current);
    setReady(true);

    // Follow the OS only while the user hasn't explicitly chosen.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem(THEME_KEY)) {
        const next = e.matches ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", next);
        themeRef.current = next;
        setTheme(next);
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = useCallback((origin?: Origin) => {
    const next: Theme = themeRef.current === "light" ? "dark" : "light";
    const apply = () => {
      themeRef.current = next;
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
      setTheme(next);
    };

    const doc = document as VTDocument;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!doc.startViewTransition || still) {
      apply();
      return;
    }

    // The new theme spreads as a circle from the toggle (or the top-right corner).
    const root = document.documentElement;
    const { x, y } = origin ?? { x: window.innerWidth - 40, y: 26 };
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add("theme-vt");
    const vt = doc.startViewTransition(() => flushSync(apply));
    vt.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 820, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    vt.finished.finally(() => root.classList.remove("theme-vt"));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggle, ready }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
