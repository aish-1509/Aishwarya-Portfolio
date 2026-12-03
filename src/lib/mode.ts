"use client";

import { useSyncExternalStore } from "react";
import { MODE_KEY } from "@/lib/init-scripts";

/**
 * Explore / Focus — one site, two journeys.
 *
 * Explore (default): the full interactive experience — live light field,
 * kinetic type, particles, pinned scroll scenes, cursor effects.
 * Focus: the fast professional read — static, scannable, no heavy effects.
 * Reduced-motion users always get Focus behaviour, whatever is stored.
 *
 * A tiny external store (localStorage + an in-page event) so every component
 * reads the same value synchronously, and `<html data-mode>` lets CSS follow.
 */
export type Mode = "explore" | "focus";

const KEY = MODE_KEY;
const EVENT = "experience-mode-change";

function read(): Mode {
  try {
    return localStorage.getItem(KEY) === "focus" ? "focus" : "explore";
  } catch {
    return "explore";
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function setMode(mode: Mode) {
  try {
    localStorage.setItem(KEY, mode);
  } catch {}
  document.documentElement.setAttribute("data-mode", mode);
  window.dispatchEvent(new Event(EVENT));
}

/** Current mode; "explore" on the server and during hydration. */
export function useMode(): Mode {
  return useSyncExternalStore(subscribe, read, () => "explore");
}

