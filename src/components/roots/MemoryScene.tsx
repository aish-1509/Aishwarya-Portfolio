"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";

type ExhibitCopy = { title: string; lead: string };

const scenes = {
  "banana-leaf": lazy(async () => {
    const { BananaLeafMeal } = await import("./home/Meals");
    return { default: ({ title, lead }: ExhibitCopy) => <BananaLeafMeal title={title} note={lead} /> };
  }),
  butta: lazy(async () => {
    const { HotButta } = await import("./xp/Butta");
    return { default: ({ title, lead }: ExhibitCopy) => <HotButta title={title} note={lead} /> };
  }),
  "kaveri": lazy(() => import("./xp/Kaveri").then(m => ({ default: m.Kaveri }))),
  "biryani": lazy(() => import("./xp/Biryani").then(m => ({ default: m.VegBiryani }))),
  "rasmalai": lazy(() => import("./xp/Rasmalai").then(m => ({ default: m.Rasmalai }))),
  "pooja-tray": lazy(() => import("./xp/PoojaTray").then(m => ({ default: m.PoojaTray }))),
  "offering": lazy(() => import("./xp/PoojaTray").then(m => ({ default: m.OfferingTray }))),
  "ganesha": lazy(() => import("./xp/PoojaTray").then(m => ({ default: m.GaneshaShop }))),
  "mehendi": lazy(() => import("./xp/Mehendi").then(m => ({ default: m.Mehendi }))),
  "anklet-memory": lazy(() => import("./xp/AnkletMemory").then(m => ({ default: m.AnkletMemory }))),
  "flowering-avenue": lazy(() => import("./xp/FloweringAvenue").then(m => ({ default: m.FloweringAvenue }))),
  jhumkas: lazy(() => import("./xp/Jhumkas").then(m => ({ default: m.Jhumkas }))),
  "banana-plant": lazy(() => import("./xp/BananaPlant").then(m => ({ default: m.BananaPlant }))),
  "pani-puri": lazy(() => import("./xp/PaniPuri").then(m => ({ default: m.PaniPuri }))),
  "ginger-tea": lazy(() => import("./xp/GingerTea").then(m => ({ default: m.GingerTea }))),
  "saree-shop": lazy(() => import("./xp/SareeShop").then(m => ({ default: m.SareeShop }))),
};

export function MemoryScene({ id, title, description }: { id: keyof typeof scenes; title: string; description: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: "750px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const Scene = scenes[id];
  const Heading = id === "kaveri" ? "h3" : "h4";
  const preview = <section id={id} className="memory-preview">
    <Heading>{title}</Heading><p>{description}</p>
    <button type="button" className="xp-btn" onClick={() => { container.current?.focus({ preventScroll: true }); setReady(true); }}>Open {title}</button>
  </section>;
  return <div ref={container} className="memory-slot" role="group" aria-label={title} tabIndex={-1}>
    {ready ? <Suspense fallback={preview}><Scene title={title} lead={description} /></Suspense> : preview}
  </div>;
}
