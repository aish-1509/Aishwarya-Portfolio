"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Palette = dynamic(() => import("./CommandPalette").then(module => module.CommandPalette));
const openEvent = "open-command-palette";

export function openPalette() {
  window.dispatchEvent(new Event(openEvent));
}

export function PaletteLauncher() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const show = () => {
      setLoaded(true);
      setOpen(true);
    };
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setLoaded(true);
        setOpen(previous => !previous);
      } else if (event.key === "/" && !(event.target as HTMLElement | null)?.closest("input,textarea,select,[contenteditable='true']")) {
        event.preventDefault();
        show();
      }
    };
    window.addEventListener(openEvent, show);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener(openEvent, show);
      window.removeEventListener("keydown", shortcut);
    };
  }, []);

  return loaded ? <Palette open={open} setOpen={setOpen} /> : null;
}
