"use client";

import { useRef, type ReactNode } from "react";
import { useAtlas, useStepWatch, type AtlasMode } from "@/components/roots/atlas/state";
import type { StepId } from "@/content/atlas";

/**
 * A stretch of the story the atlas follows. While its middle crosses the reading line it is the active
 * step, and the map turns to it; `mode` says how the map sits meanwhile (beside the story, in a corner, or
 * out of the way). Server-rendered content goes inside unchanged.
 */
export function AtlasStep({ id, mode = "split", className, children, tone }: { id: StepId | null; mode?: AtlasMode; className?: string; children: ReactNode; tone?: "day" | "night" }) {
  const ref = useRef<HTMLElement>(null);
  useStepWatch(ref, id, mode);
  const { step } = useAtlas();
  return (
    <section ref={ref} className={className} data-atlas-step={id ?? undefined} data-active={id !== null && step === id ? "" : undefined} data-tone={tone}>
      {children}
    </section>
  );
}

/** A stretch where the map steps aside or waits in the corner. `step` keeps the map's place in the story; it is never a target for the map's own links. */
export function AtlasZone({ mode, step = null, className, children, tone, id }: { mode: AtlasMode; step?: StepId | null; className?: string; children: ReactNode; tone?: "day" | "night"; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useStepWatch(ref, step, mode);
  return (
    <div ref={ref} id={id} className={className} data-tone={tone} data-atlas-zone={step ?? mode}>
      {children}
    </div>
  );
}
