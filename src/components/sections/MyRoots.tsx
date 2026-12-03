import { Reveal } from "@/components/motion/Reveal";
import { RootsCard } from "@/components/roots/RootsCard";

/**
 * My roots — where My story starts, before its first chapter (the schools): the family's roots in Woraiyur,
 * a beginning in Bangalore, growing up in Singapore, as one card into /roots. It belongs to My story in the
 * navigation (the same `data-section`), not a part of its own.
 */
export function MyRoots() {
  return (
    <section id="roots" data-section="My story" className="home-roots" aria-label="Before the work — my roots" style={{ scrollMarginTop: "var(--nav-h)" }}>
      <div className="container-wide">
        <Reveal className="spotlight bento-card home-roots-card">
          <RootsCard size="home" />
        </Reveal>
      </div>
    </section>
  );
}
