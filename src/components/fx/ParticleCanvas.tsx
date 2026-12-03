"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { ParticleField, type Blend, type FieldOptions, type MorphOptions, type Pt } from "@/lib/particles";

type Props = {
  palette: string[];
  /** Colours for light backgrounds (otherwise `palette`, deepened). */
  inkPalette?: string[];
  capacity: number;
  /** Builds the composition for a W×H canvas. Re-run on resize and whenever `composeKey` changes. */
  compose: (W: number, H: number) => Pt[];
  composeKey: string;
  morph?: MorphOptions;
  /** "auto" reads the surface: additive light on dark sections, ink on light ones (follows the theme). */
  blend?: Blend | "auto";
  /** Element that receives pointer input (defaults to the canvas). */
  input?: RefObject<HTMLElement | null>;
  onTap?: (x: number, y: number) => void;
  onPress?: (pressed: boolean) => void;
  /** Imperative access (burst, press…). */
  fieldRef?: RefObject<ParticleField | null>;
  className?: string;
  options?: Partial<Omit<FieldOptions, "palette" | "capacity" | "input" | "onTap" | "onPress" | "blend">>;
};

const surfaceBlend = (el: Element): Blend =>
  el.closest(".inverse") || document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "ink";

/**
 * A canvas running the Lumen particle engine (src/lib/particles.ts). Always
 * decorative — callers render the same words as real text alongside it.
 */
export function ParticleCanvas({
  palette,
  inkPalette,
  capacity,
  compose,
  composeKey,
  morph,
  blend = "auto",
  input,
  onTap,
  onPress,
  fieldRef,
  className,
  options,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const field = useRef<ParticleField | null>(null);
  // Latest props for the long-lived engine, without re-creating it.
  const latest = useRef({ compose, onTap, onPress, palette, inkPalette, morph, options, blend });
  useLayoutEffect(() => {
    latest.current = { compose, onTap, onPress, palette, inkPalette, morph, options, blend };
  });

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const l = latest.current;
    const f = new ParticleField(canvas, {
      ...l.options,
      palette: l.palette,
      inkPalette: l.inkPalette,
      capacity,
      blend: l.blend === "auto" ? surfaceBlend(canvas) : l.blend,
      input: input?.current ?? null,
      onTap: (x, y) => latest.current.onTap?.(x, y),
      onPress: (p) => latest.current.onPress?.(p),
    });
    field.current = f;
    if (fieldRef) fieldRef.current = f;
    const mo = new MutationObserver(() => {
      if (latest.current.blend === "auto") f.setBlend(surfaceBlend(canvas));
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      mo.disconnect();
      f.destroy();
      field.current = null;
      if (fieldRef) fieldRef.current = null;
    };
  }, [capacity, input, fieldRef]);

  useEffect(() => {
    field.current?.compose((W, H) => latest.current.compose(W, H), latest.current.morph);
  }, [composeKey, capacity]);

  const paletteKey = palette.join("|") + (inkPalette?.join("|") ?? "");
  useEffect(() => {
    field.current?.setPalette(latest.current.palette, true, latest.current.inkPalette);
  }, [paletteKey]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
