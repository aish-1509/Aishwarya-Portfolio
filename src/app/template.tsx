import { ViewTransition } from "react";

/**
 * Re-mounted on every navigation (templates get a unique key), so the old page
 * exits and the new one enters inside one view transition — a soft, blurred
 * crossfade. Named elements inside (project covers, the portrait) morph on top
 * of it. The hero's portals tag their navigations: "Explore my work" opens the
 * next page through a circle of light from the button; "About me" carries the
 * portrait across. /roots hands on through its golden thread: on a "thread" link the page folds into a
 * line of light at the link's height and the next page opens out of that line (ThreadLink/ThreadLine
 * measure where the line falls on each page); a "chapter" link from its timeline crossfades into the career
 * river's night, where the chapter canvas arrives. Browsers without the View Transitions API swap pages.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition
      enter={{ "portal-work": "portal-in", "portal-about": "portal-about-in", thread: "thread-in", chapter: "none", default: "page-enter" }}
      exit={{ "portal-work": "portal-out", "portal-about": "portal-about-out", thread: "thread-out", chapter: "page-exit", default: "page-exit" }}
      default="none"
    >
      <div>{children}</div>
    </ViewTransition>
  );
}
