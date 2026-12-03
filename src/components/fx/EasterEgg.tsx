"use client";

import { useEffect } from "react";
import { toast } from "@/components/fx/Toaster";

export const SIGNAL_EVENT = "signal-burst";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const WORD = "signal";

/**
 * A hidden reward for the curious: type "signal" (or the Konami code) anywhere
 * outside a text field. The hero name bursts into particles and reassembles —
 * noise resolving into signal, the theme of the whole site.
 */
export function EasterEgg() {
  useEffect(() => {
    let keys: string[] = [];
    let typed = "";
    const fire = () => {
      window.dispatchEvent(new Event(SIGNAL_EVENT));
      toast("✦ You found the signal — the rest is noise.");
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.("input, textarea, [contenteditable='true']")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      keys = [...keys, e.key].slice(-KONAMI.length);
      if (keys.join(",").toLowerCase() === KONAMI.join(",").toLowerCase()) {
        keys = [];
        fire();
      }
      if (e.key.length === 1) {
        typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
        if (typed === WORD) {
          typed = "";
          fire();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
