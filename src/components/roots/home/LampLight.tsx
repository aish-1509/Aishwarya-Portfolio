"use client";

import { Lamp } from "@/components/roots/Lamp";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";

/**
 * The kuthu vilakku, unlit until you light it: the wicks catch one after another, the flames find their
 * height and flicker, the brass warms — and the room's `Ambience` spreads the light into the room around it,
 * warming the cards nearest it. Each lamp (Woraiyur's shrines, the pooja room) keeps its own state for the
 * visit; light it and it stays lit until you put it out.
 */
export function LampLight({ label, litLabel, note, id = "lamp" }: { label: string; litLabel: string; note: string; id?: string }) {
  const a = useAtlas();
  const lit = !!a.opened[id];
  return (
    <figure className="lamplight" data-lit={lit || undefined}>
      <span className="lamplight-aura" aria-hidden />
      <Lamp className="lamplight-lamp" idPrefix={`${id}-lamp`} />
      <figcaption className="lamplight-cap">
        <button
          type="button"
          className="lamplight-btn"
          aria-pressed={lit}
          onClick={() => {
            a.open(id, !lit);
            a.explore("lamp");
            if (!lit && a.audio) chime("bell");
          }}
        >
          <span className="lamplight-wick" aria-hidden />
          {lit ? litLabel : label}
        </button>
        <span className="lamplight-note">{note}</span>
      </figcaption>
    </figure>
  );
}
