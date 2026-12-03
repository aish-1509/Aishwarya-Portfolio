"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useAtlas } from "@/components/roots/atlas/state";

/**
 * The room answers what is done in it — quietly. A lit lamp warms the room around it and the cards nearest it
 * catch its light, the nearer the more; the morning shutters, opened, let a fall of light into the room; a lid
 * lifted from a steaming pot leaves a little haze in the air; saambraani's smoke drifts across; the monsoon
 * window, opened, cools the room. Thatha's garden has its own light, dappled through leaves, that moves while
 * you are in it. Everything sits behind the room's glass cards, so it shows through them and never over the
 * words; it moves only while the room is on screen, and not at all in the calm modes.
 *
 * Each source is the state key that turns it on (the same `opened` keys the objects themselves keep) and the
 * selector of the object it comes from, inside the same room — the light is placed where the thing is.
 */
export type AmbienceKind = "lamp" | "window" | "steam" | "smoke" | "rain";
export type AmbienceSource = { when: string; kind: AmbienceKind; at: string };

type Spot = { x: number; y: number; w: number; h: number };
const OFF: Spot = { x: -9999, y: -9999, w: 0, h: 0 };
/** How far a lamp's light reaches across the room, in pixels. */
const REACH = 760;

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Ambience({ sources, dapple = false }: { sources: AmbienceSource[]; dapple?: boolean }) {
  const a = useAtlas();
  const ref = useRef<HTMLSpanElement>(null);
  const [spots, setSpots] = useState<Spot[]>(() => sources.map(() => OFF));
  const sig = sources.map((s) => `${s.when}|${s.kind}|${s.at}`).join(";");
  const on = sources.map((s) => !!a.opened[s.when]);
  const onSig = on.join(",");

  // Where each source sits in the room, measured now and whenever the room changes size.
  useIsoLayout(() => {
    const host = ref.current?.closest<HTMLElement>(".room, .aj-step");
    if (!host) return;
    const list = sig.split(";").map((s) => s.split("|")[2]);
    const measure = () => {
      const r = host.getBoundingClientRect();
      setSpots(
        list.map((at) => {
          const el = host.querySelector<HTMLElement>(at);
          if (!el) return OFF;
          const b = el.getBoundingClientRect();
          return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height * 0.4, w: b.width, h: b.height };
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [sig]);

  // Moving only while the room is on screen.
  useEffect(() => {
    const el = ref.current;
    const host = el?.closest<HTMLElement>(".room, .aj-step");
    if (!el || !host) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-inview", e.isIntersecting), { rootMargin: "120px 0px" });
    io.observe(host);
    return () => io.disconnect();
  }, []);

  // The room knows what is on in it (for its own small changes of tone), and a lit lamp warms the cards near it.
  useEffect(() => {
    const host = ref.current?.closest<HTMLElement>(".room, .aj-step");
    if (!host) return;
    const kinds = sig.split(";").map((s) => s.split("|")[1] as AmbienceKind);
    const flags = onSig.split(",").map((v) => v === "true");
    (["lamp", "window", "steam", "smoke", "rain"] as const).forEach((k) => host.toggleAttribute(`data-amb-${k}`, kinds.some((kk, i) => kk === k && flags[i])));
    const cards = host.querySelectorAll<HTMLElement>(".room-grid > *, .aj-shrine-row > *, .lamplight");
    const lamps = kinds.map((k, i) => (k === "lamp" && flags[i] ? spots[i] : null)).filter((s): s is Spot => !!s && s.x > -9000);
    const r = host.getBoundingClientRect();
    cards.forEach((c) => {
      if (!lamps.length) return void c.style.removeProperty("--warm");
      const b = c.getBoundingClientRect();
      const cx = b.left - r.left + b.width / 2;
      const cy = b.top - r.top + b.height / 2;
      const d = Math.min(...lamps.map((l) => Math.hypot(cx - l.x, cy - l.y)));
      c.style.setProperty("--warm", Math.max(0, 1 - d / REACH).toFixed(3));
    });
  }, [sig, onSig, spots]);

  return (
    <span ref={ref} className="amb" aria-hidden>
      {dapple && <span className="amb-dapple" />}
      {sources.map((s, i) => (
        <span
          key={s.when + s.kind}
          className={`amb-${s.kind}`}
          data-on={(on[i] && spots[i].x > -9000) || undefined}
          style={{ "--x": `${spots[i]?.x ?? -9999}px`, "--y": `${spots[i]?.y ?? -9999}px`, "--w": `${spots[i]?.w ?? 0}px` } as CSSProperties}
        />
      ))}
    </span>
  );
}
