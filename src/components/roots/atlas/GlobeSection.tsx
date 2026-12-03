"use client";

import { useRef } from "react";
import { useAtlas, useStepWatch } from "@/components/roots/atlas/state";
import { GLOBE_LINES } from "@/content/atlas";
import { LINE_AT } from "@/components/roots/atlas/Globe";
import { roots } from "@/content/roots";
import { useMediaQuery } from "@/lib/useEnhancedMotion";

const G = roots.globe;

/**
 * The Earth, before the story narrows to Woraiyur. The globe itself is the atlas (behind this text, full
 * screen); holding it — or the button, for keyboards — lights the places in the order of her sentence, and
 * the sentence arrives with them, line by line. Then the story begins in Woraiyur and the same map follows.
 */
export function GlobeSection() {
  const ref = useRef<HTMLElement>(null);
  useStepWatch(ref, "woraiyur", "globe");
  const a = useAtlas();
  const touch = useMediaQuery("(hover: none)");
  const done = a.lit >= 0.98;

  return (
    <section ref={ref} className="r-globe" aria-labelledby="r-globe-title" data-tone="night" data-lit={done || undefined}>
      <div className="r-globe-text">
        <p className="r-kicker">{G.kicker}</p>
        <h2 id="r-globe-title" className="r-globe-title">
          {G.title}
        </h2>
        <ol className="r-globe-lines" aria-live="polite">
          {GLOBE_LINES.map((l, i) => (
            <li key={i} data-on={a.lit >= LINE_AT[i] || undefined}>
              {l.text}
            </li>
          ))}
        </ol>
        <div className="r-globe-actions">
          {!done ? (
            <>
              <p className="r-globe-hint" aria-hidden>
                <span className="r-globe-ring" />
                {touch ? G.hintTouch : G.hint}
              </p>
              <button type="button" className="r-globe-btn" onClick={() => a.setLit(1)}>
                {G.button}
              </button>
            </>
          ) : (
            <a href="#woraiyur-step" className="r-globe-btn r-globe-begin">
              {G.begin} <span aria-hidden>↓</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
