import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { projects } from "@/content/projects";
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
        <section id="work" data-section="The work" className="nb-preview"><h2 className="t-title">What I built along the way</h2><p id="evidence" className="t-lead my-4">From production OCR to model evaluation, each case study follows a decision from evidence to outcome.</p><ul className="my-5 flex flex-wrap gap-x-6 gap-y-3">{projects.map(project => (
          <li key={project.slug} id={`project-${project.slug}`}><Link href={`/work/${project.slug}`} className="link">{project.shortTitle}</Link></li>
        ))}</ul><Link href="/work" className="link">Explore the work →</Link></section>
        <section id="proof" data-section="Proof lab" className="nb-preview"><h2 className="t-title">Put the methods to the test</h2><p className="t-lead my-4">Change the evidence, the split or the decision threshold and inspect the result.</p><div className="flex flex-wrap gap-6"><Link href="/lab" className="link">Open Intelligence Lab →</Link><Link id="through-line" href="/lab/instruments#proof" className="link">Original proof lab →</Link></div></section>
        <section id="skills" data-section="Intelligence map" className="nb-preview"><h2 className="t-title">How the work connects</h2><Link href="/lab/instruments#skills" className="link mt-4">Explore the intelligence map →</Link></section>
      </div>
      <Finale />
    </>
  );
}
