"use client";

import { useEffect, useRef, useState } from "react";

type Room = { id: string; time: string; title: string; tone: "day" | "night" };

/**
 * The day, as you move through the house: a thin glass bar under the navigation, the hours of the house
 * along it and a sun travelling with your reading — rising over the kolam at the door, high over the kitchen,
 * setting over the city, a moon by the time the candles are lit. Each hour is a way to its room. The bar takes
 * the light of the room it floats over.
 */
export function DayBar({ rooms }: { rooms: readonly Room[] }) {
  const bar = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const els = rooms.map((r) => document.getElementById(`home-${r.id}`)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = bar.current;
      if (!el) return;
      const y = window.innerHeight * 0.5;
      let k = 0;
      els.forEach((room, i) => {
        if (room.getBoundingClientRect().top <= y) k = i;
      });
      const r = els[k].getBoundingClientRect();
      const within = Math.min(1, Math.max(0, (y - r.top) / Math.max(1, r.height)));
      el.style.setProperty("--day", ((k + within) / els.length).toFixed(4));
      setCurrent((prev) => (prev === k ? prev : k));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [rooms]);

  // On a phone the hours scroll sideways: keep the current one in view (the list scrolls, never the page).
  useEffect(() => {
    const ol = list.current;
    const li = ol?.children[current] as HTMLElement | undefined;
    if (!ol || !li || ol.scrollWidth <= ol.clientWidth) return;
    ol.scrollTo({ left: li.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2, behavior: "smooth" });
  }, [current]);

  return (
    <nav ref={bar} className="day" aria-label="A day at home — the rooms of the house" data-tone={rooms[current]?.tone ?? "day"} data-night={rooms[current]?.tone === "night" || undefined}>
      <span className="day-track" aria-hidden>
        <span className="day-sun" />
      </span>
      <ol ref={list} className="day-list">
        {rooms.map((r, i) => (
          <li key={r.id}>
            <a href={`#home-${r.id}`} className="day-link" aria-current={i === current ? "location" : undefined} data-past={i < current || undefined}>
              <span className="day-time">{r.time}</span>
              <span className="day-title">{r.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
