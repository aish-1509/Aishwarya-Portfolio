import { pageMetadata } from "@/lib/page-metadata";
import { Finale } from "@/components/sections/Finale";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import Link from "next/link";
import { Career } from "@/components/career/Career";
import { Leadership } from "@/components/career/Leadership";
import { Education } from "@/components/career/Education";
import "./experience.css";

export const metadata = pageMetadata(
  "/experience", "Experience",
  "The career of Aishwarya Anand as an explorable universe — AI/ML evaluation, research, engineering, leadership and education, newest first, starting with her current role at Apple.",
);

/**
 * Experience — newest first. The current chapter (Apple) opens the page; then
 * the career universe (every role, explorable by time, technology, type or
 * story), leadership as a counted particle story, and education as an
 * exploded stack of layers.
 */
export default function ExperiencePage() {
  return (
    <>
      <header className="container-wide pt-28 pb-8" id="now">
        <p className="eyebrow">Professional experience</p><h1 className="t-display mt-3">Experience</h1>
        <p className="t-lead mt-4">{profile.availability}.</p>
        <div className="mt-6 flex flex-wrap gap-5"><a className="btn btn-primary" href={profile.links.resume} download>Download résumé</a><a className="link self-center" href="#universe">Explore the career map ↓</a></div>
      </header>
      <section className="container-wide pb-12" aria-label="Selected roles">
        <ol className="role-list">{experience.filter(role => role.kind === "work" && role.id !== "ccds-research").map(role => <li key={role.id}>
          <p>{role.period}</p><div><h2>{role.org}</h2><strong>{role.title}{role.engagement ? ` (${role.engagement})` : ""}</strong><p>{role.summary}</p>{role.project && <Link className="link" href={`/work/${role.project}`}>Read the case study →</Link>}</div>
        </li>)}<li><p>May 2024 – Aug 2024</p><div><h2>Schaeffler Hub for Advanced Research</h2><strong>Embedded Engineering Intern</strong><p>Developed and hardware-tested embedded C for industrial sensors.</p></div></li></ol>
      </section>
      <Career />
      <Leadership />
      <Education />
      <Finale />
    </>
  );
}
