"use client";

import { useEffect } from "react";

/**
 * Same-page links (#main, #career, a case study's sections) without a native
 * fragment jump. A native jump adds a history entry the App Router can't
 * return to: Back from another page would change the URL and leave that page
 * on screen. So the jump is made here instead — the URL is updated in place,
 * through Next's own history state; the page scrolls (Lenis, when it's
 * running, glides there itself); and focus moves to the target, as the
 * native jump would move it.
 */
export function HashLinks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href);
      if (!url.hash || url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return;
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      window.history.replaceState(window.history.state, "", url.hash);
      if (!document.documentElement.classList.contains("lenis")) {
        const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 64;
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - margin, behavior: "auto" });
      }
      if (!el.matches("a[href], button, input, select, textarea, [tabindex]")) {
        el.setAttribute("tabindex", "-1");
        el.setAttribute("data-jump-target", ""); // globals.css: a section that is jumped to needs no ring
      }
      el.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
