import { Hero } from "@/components/sections/Hero";
import { Overview } from "@/components/overview/Overview";
import { Finale } from "@/components/sections/Finale";
import "./hero.css";
import "./overview.css";

/**
 * Home (19 Nov 2026) — the opening (her name as a model, the portrait, one statement, the roles and now), then
 * everything at a glance as one grid of tiles, then contact. The whole story, part by part, lives on /story; each
 * tile opens its part there, its case study, or /roots.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <Overview />
      <Finale />
    </>
  );
}
