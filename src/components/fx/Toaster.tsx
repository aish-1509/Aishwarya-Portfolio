"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

/**
 * Minimal toasts: `toast("Email copied")` from anywhere dispatches an event;
 * the single <Toaster /> renders it in a polite live region and lets it go.
 */
const EVENT = "site-toast";

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: message }));
}

type Item = { id: number; message: string };

export function Toaster() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    let id = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const onToast = (e: Event) => {
      const message = (e as CustomEvent<string>).detail;
      const item = { id: ++id, message };
      setItems((prev) => [...prev.slice(-2), item]);
      const t = setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== item.id));
        timers.delete(t);
      }, 2800);
      timers.add(t);
    };
    window.addEventListener(EVENT, onToast);
    return () => {
      window.removeEventListener(EVENT, onToast);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="toaster" role="status" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            className="toast glass-chip"
            initial={{ opacity: 0, y: 16, scale: 0.96, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, scale: 0.98, filter: "blur(4px)" }}
            transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
