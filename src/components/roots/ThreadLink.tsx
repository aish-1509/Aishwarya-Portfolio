"use client";

import Link from "next/link";
import type { CSSProperties, MouseEvent, ReactNode } from "react";

/** Insets for a page's view-transition snapshot: the screen it showed (`vtop/vbottom`) and the line at `y`. */
export function threadInsets(html: HTMLElement, which: "old" | "new", page: DOMRect, y: number) {
  const px = (n: number) => `${Math.max(0, Math.round(n))}px`;
  html.style.setProperty(`--thread-${which}-vtop`, px(-page.top));
  html.style.setProperty(`--thread-${which}-vbottom`, px(page.bottom - window.innerHeight));
  // The line itself has no height: the page closes to nothing there, and the golden line is all that's left.
  html.style.setProperty(`--thread-${which}-top`, px(y - page.top));
  html.style.setProperty(`--thread-${which}-bottom`, px(page.bottom - y));
}

/**
 * A link that carries the golden thread across to the next page. On click the thread is drawn across
 * the screen at the link's height; the page then folds into that line and the next one opens out of it
 * (the "thread" view transition — template.tsx, globals.css). Where view transitions aren't supported
 * the line simply glows and fades as the next page arrives.
 */
export function ThreadLink({
  href,
  children,
  className,
  style,
  "aria-label": label,
  "data-cursor": cursor,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  /** The custom cursor's word over the link ("Open"). */
  "data-cursor"?: string;
}) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    const y = Math.round(r.top + r.height / 2);
    const html = document.documentElement;
    html.style.setProperty("--thread-y", `${y}px`);
    html.style.setProperty("--thread-x", `${Math.round(r.left + r.width / 2)}px`);
    // In this page's snapshot (as tall as the page): what's on screen now, and the line it folds onto.
    const page = document.getElementById("main")?.firstElementChild?.getBoundingClientRect();
    if (page) threadInsets(html, "old", page, y);
    html.setAttribute("data-thread", "");
    // If the navigation never lands (offline, an error), the line doesn't stay.
    window.setTimeout(() => html.removeAttribute("data-thread"), 4000);
  };
  return (
    <Link href={href} className={className} style={style} aria-label={label} data-cursor={cursor} transitionTypes={["thread"]} onClick={onClick}>
      {children}
    </Link>
  );
}
