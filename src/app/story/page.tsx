import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { MyRoots } from "@/components/sections/MyRoots";
import { CareerRiver } from "@/components/river/CareerRiver";
import { Narrative } from "@/components/sections/Narrative";
import { AppleChapter } from "@/components/sections/AppleChapter";
import { Finale } from "@/components/sections/Finale";
import { NextUp } from "@/components/sections/NextUp";
import "../home.css";
import "../river.css";
import "../notebook.css";

export const metadata = pageMetadata(
  "/story", "My story",
  "Aishwarya Anand’s journey from school and research to production engineering and AI evaluation, told through six scroll-driven chapters.",
);

/**
 * The whole story, read top to bottom — what the homepage's overview tiles open into (19 Nov 2026: the homepage
 * became the opening and an overview; this page keeps every part it used to tell, in the same order and with the
 * same anchors): roots → my story → now → experience → the work and its numbers → the Proof lab → the intelligence
 * map → contact. Each part ends by saying what comes next; the navigation shows where you are (3/7 · Experience).
 */
export default function StoryPage() {
  return (
    <>
      <h1 className="sr-only">The making of an engineer</h1>
      <MyRoots />
      <Narrative />
      <NextUp to="now" title="Now" line="what I’m doing today" />
      <AppleChapter />
      <NextUp to="career" title="Experience" line="where I’ve worked and studied" tone="soft" />
      <CareerRiver />
      <div className="container-wide py-16">
        <section id="work" data-section="The work" className="nb-preview"><h2 className="t-title">What I built along the way</h2><p id="evidence" className="t-lead my-4">From production OCR to model evaluation, each case study follows a decision from evidence to outcome.</p><Link href="/work" className="link">Explore the work →</Link></section>
        <section id="proof" data-section="Proof lab" className="nb-preview"><h2 className="t-title">Put the methods to the test</h2><p className="t-lead my-4">Change the evidence, the split or the decision threshold and inspect the result.</p><div className="flex flex-wrap gap-6"><Link href="/lab" className="link">Open Intelligence Lab →</Link><Link id="through-line" href="/lab/instruments#proof" className="link">Original proof lab →</Link></div></section>
        <section id="skills" data-section="Intelligence map" className="nb-preview"><h2 className="t-title">How the work connects</h2><Link href="/lab/instruments#skills" className="link mt-4">Explore the intelligence map →</Link></section>
      </div>
      <Finale />
    </>
  );
}
