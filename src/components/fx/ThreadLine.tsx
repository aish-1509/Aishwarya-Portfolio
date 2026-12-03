"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { threadInsets } from "@/components/roots/ThreadLink";

/**
 * The golden line a ThreadLink draws across the screen. It has its own view-transition name, so it stays
 * put above both pages while one folds into it and the next opens out of it. As the new page lands (before
 * its snapshot is taken), this measures where the line falls on it, so it opens from exactly there; once it
 * has arrived, the line fades. Lives in the root layout, outside either page.
 */
export function ThreadLine() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute("data-thread")) return;
    const y = parseFloat(getComputedStyle(html).getPropertyValue("--thread-y")) || innerHeight / 2;
    const page = document.getElementById("main")?.firstElementChild?.getBoundingClientRect();
    if (page) threadInsets(html, "new", page, y);
  }, [pathname]);
  useEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute("data-thread")) return;
    const t = window.setTimeout(() => html.removeAttribute("data-thread"), 1250);
    return () => window.clearTimeout(t);
  }, [pathname]);
  return <div className="vt-thread" aria-hidden />;
}
