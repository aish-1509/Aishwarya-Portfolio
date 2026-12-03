import { pageMetadata } from "@/lib/page-metadata";
import { Finale } from "@/components/sections/Finale";
import { experience } from "@/content/experience";
import { AppleNow } from "@/components/career/AppleNow";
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
      <AppleNow />
      <Career />
      <details className="container-wide py-6">
        <summary className="link cursor-pointer">Read the employment timeline as text</summary>
        <ol className="role-list">{experience.filter(role => role.kind === "work" && role.id !== "ccds-research").map(role => <li key={role.id}>
          <p>{role.period}</p><div><h2>{role.org}</h2><strong>{role.title}{role.engagement ? ` (${role.engagement})` : ""}</strong><p>{role.summary}</p>{role.project && <Link className="link" href={`/work/${role.project}`}>Read the case study →</Link>}</div>
        </li>)}</ol>
      </details>
      <Leadership />
      <Education />
      <Finale />
    </>
  );
}
