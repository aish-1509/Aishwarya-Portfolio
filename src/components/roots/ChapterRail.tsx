"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { roots, type ChapterId } from "@/content/roots";
import { SoundToggle } from "@/components/roots/home/SoundToggle";

const CHAPTERS = roots.chapters;

/**
 * Where you are in the story: the four chapters — Roots, Beginnings, Belonging, Becoming — strung on the
 * thread, which fills as you read. Each is a link to its chapter (the same #hash the URL can carry); the
 * one you're in is marked for assistive tech as the current step. The rail takes the colour of whatever
 * it floats over, and steps aside while a photo is open and once the story has handed on. Sound (off unless
 * turned on) is switched at its end, so it is in reach from anywhere in the story.
 */
export function ChapterRail() {
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<ChapterId>("roots");
  const [shown, setShown] = useState(false);
  const tops = useRef<{ id: ChapterId; top: number; bottom: number }[]>([]);
  const frame = useRef(0);
  const lastY = useRef(0);
  const idle = useRef(0);

  const measure = useCallback(() => {
    tops.current = CHAPTERS.flatMap((c) => {
      const el = document.getElementById(c.id);
      if (!el) return [];
      const r = el.getBoundingClientRect();
      return [{ id: c.id, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY }];
    });
  }, []);

  const update = useCallback(() => {
    frame.current = 0;
    const el = nav.current;
    const t = tops.current;
    if (!el || !t.length) return;
    const y = window.scrollY + window.innerHeight * 0.5;
    let k = 0;
    t.forEach((c, i) => {
      if (y >= c.top) k = i;
    });
    const c = t[k];
    const within = Math.min(1, Math.max(0, (y - c.top) / Math.max(1, c.bottom - c.top)));
    el.style.setProperty("--fill", ((k + within) / t.length).toFixed(4));
    el.style.setProperty("--within", within.toFixed(4));
    setCurrent((prev) => (prev === c.id ? prev : c.id));
    // Past the last chapter (the story has handed on), the rail steps aside.
    const done = window.scrollY + window.innerHeight * 0.75 > t[t.length - 1].bottom;
    el.toggleAttribute("data-done", done);
    // On a phone the rail gives way while you read on down, and comes back when you pause or turn back.
    const dy = window.scrollY - lastY.current;
    lastY.current = window.scrollY;
    if (dy > 2) el.setAttribute("data-moving", "");
    else if (dy < -2) el.removeAttribute("data-moving");
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => el.removeAttribute("data-moving"), 700);
    // Take the tone of what's beneath: light paper or night.
    const r = el.getBoundingClientRect();
    const under = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((n) => !el.contains(n));
    const tone = under?.closest<HTMLElement>("[data-tone]")?.dataset.tone ?? "night";
    if (el.dataset.tone !== tone) el.dataset.tone = tone;
  }, []);

  useEffect(() => {
    measure();
    update();
    const id = window.setTimeout(() => setShown(true), 900);
    const onScroll = () => {
      if (!frame.current) frame.current = requestAnimationFrame(update);
    };
    const ro = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(id);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle.current);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [measure, update]);

  const k = CHAPTERS.findIndex((c) => c.id === current);

  return (
    <nav ref={nav} className="r-rail" aria-label="Chapters of this story" data-shown={shown || undefined} data-tone="night" style={{ "--k": k } as CSSProperties}>
      <span className="r-rail-track" aria-hidden>
        <span className="r-rail-fill" />
      </span>
      <ol className="r-rail-list">
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <a href={`#${c.id}`} className="r-rail-link" aria-current={c.id === current ? "step" : undefined} data-past={i < k || undefined}>
              <span className="r-rail-dot" aria-hidden />
              <span className="r-rail-n" aria-hidden>
                {c.n}
              </span>
              <span className="r-rail-label">{c.label}</span>
              <span className="sr-only">
                {" "}
                — chapter {i + 1} of {CHAPTERS.length}, {c.place}
              </span>
            </a>
          </li>
        ))}
      </ol>
      <SoundToggle className="r-rail-sound" />
    </nav>
  );
}
