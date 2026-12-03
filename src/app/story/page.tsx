import { pageMetadata } from "@/lib/page-metadata";
import { MyRoots } from "@/components/sections/MyRoots";
import { CareerRiver } from "@/components/river/CareerRiver";
import { ProofLab } from "@/components/lab/ProofLab";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Impact } from "@/components/sections/Impact";
import { IntelligenceUniverse } from "@/components/sections/IntelligenceUniverse";
import { Narrative } from "@/components/sections/Narrative";
import Link from "next/link";
import { Finale } from "@/components/sections/Finale";
import { NextUp } from "@/components/sections/NextUp";
import "../home.css";
import "../river.css";
import "../universe.css";
import "../numbers.css";

export const metadata = pageMetadata(
  "/story", "My story",
  "The whole story of Aishwarya Anand, top to bottom: her roots, six chapters from the schools to Apple, every role and school, the seven projects and their numbers, the Proof lab and the intelligence map.",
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
      <header className="container-wide pt-28 pb-10">
        <h1 className="t-display">My story</h1>
        <p className="t-lead mt-4">From my roots in India and Singapore to the experiments that shaped my work as an AI engineer.</p>
        <nav className="mt-6 flex flex-wrap gap-5" aria-label="Story chapters"><a className="link" href="#path">Career story</a><a className="link" href="#proof">Proof lab</a><a className="link" href="#skills">Skills map</a><Link className="link" href="/roots">Family roots</Link></nav>
      </header>
      <MyRoots />
      <Narrative />
      <div id="now" className="container-wide py-10"><Link className="link" href="/experience">Current Apple assignment and work history →</Link></div>
      <NextUp to="career" title="Experience" line="where I’ve worked and studied" tone="soft" />
      <CareerRiver />
      <NextUp to="work" title="The work" line="the seven projects from those roles, and what each one proved" />
      <SelectedWork />
      <Impact />
      <NextUp to="proof" title="Proof lab" line="how I test whether AI actually works — try it yourself" tone="page" />
      <ProofLab />
      <NextUp to="skills" title="Intelligence map" line="every skill, and where I used it" />
      <IntelligenceUniverse />
      <NextUp to="contact" title="Contact" line="say hello" />
      <Finale />
    </>
  );
}
