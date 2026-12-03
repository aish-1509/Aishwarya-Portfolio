"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Current year without `new Date()` during prerender (Cache Components flags
 * current-time in server render). `useSyncExternalStore` is the sanctioned way
 * to read a client-only value: the server snapshot is the fallback, the client
 * snapshot is the real year — no hydration mismatch, no setState-in-effect.
 */
export function Year({ fallback = 2026 }: { fallback?: number }) {
  return (
    <>
      {useSyncExternalStore(
        subscribe,
        () => new Date().getFullYear(),
        () => fallback,
      )}
    </>
  );
}
