import { Opening } from "@/components/hero/Opening";

/**
 * Hero — the opening. Her name on two lines, as a model of points, with her
 * photograph set into it; one statement, one way in; a lattice around them.
 * On scroll both fold into the career river below. See
 * src/components/hero/Opening.tsx.
 */
export function Hero() {
  return (
    <section className="hero-shell" data-section="Hello" aria-label="Introduction">
      <Opening />
    </section>
  );
}
