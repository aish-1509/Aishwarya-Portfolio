"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { PRINCIPLES, type PrincipleId } from "@/content/principles";

/**
 * What the visitor has uncovered in the Proof lab. Each lab reports a
 * principle when the visitor *does* the thing that shows it (turns the
 * context dial, splits the RAG failures, descends to the evaluation…); the
 * through-line lights up from here.
 */
type Discovery = {
  found: ReadonlySet<PrincipleId>;
  latest: PrincipleId | null;
  discover: (...ids: PrincipleId[]) => void;
  revealAll: () => void;
};

const Ctx = createContext<Discovery | null>(null);

export function DiscoveryProvider({ children }: { children: ReactNode }) {
  const [found, setFound] = useState<ReadonlySet<PrincipleId>>(() => new Set());
  const [latest, setLatest] = useState<PrincipleId | null>(null);
  // Mirror for the callbacks, so updates stay free of side effects.
  const foundRef = useRef<ReadonlySet<PrincipleId>>(found);
  const discover = useCallback((...ids: PrincipleId[]) => {
    const fresh = ids.filter((id) => !foundRef.current.has(id));
    if (!fresh.length) return;
    const next = new Set([...foundRef.current, ...fresh]);
    foundRef.current = next;
    setFound(next);
    setLatest(fresh[fresh.length - 1]);
  }, []);
  const revealAll = useCallback(() => {
    const next = new Set(PRINCIPLES.map((p) => p.id));
    foundRef.current = next;
    setFound(next);
  }, []);
  const value = useMemo(() => ({ found, latest, discover, revealAll }), [found, latest, discover, revealAll]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDiscovery() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDiscovery outside DiscoveryProvider");
  return v;
}
