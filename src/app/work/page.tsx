import Link from "next/link";
import { ProjectFinder } from "@/components/projects/ProjectFinder";
import "../notebook.css";
import { pageMetadata } from "@/lib/page-metadata";
import { projectCountWord } from "@/content/projects";
import { PageHeader } from "@/components/layout/PageHeader";
import { WorkAtlas } from "@/components/projects/WorkAtlas";
import { GitHubShelf } from "@/components/projects/GitHubShelf";
import "./work.css";
import { Finale } from "@/components/sections/Finale";

export const metadata = pageMetadata(
  "/work", "Work",
  "Selected work by Aishwarya Anand — AI evaluation, deep-learning research, production computer vision, full-stack systems and engineering tooling, each written up as a verified case study.",
);

export default function WorkPage() {
  return (
    <>
      <PageHeader
        eyebrow="Selected work"
        title="Research, evaluation and systems — built then proven."
        lead={`${projectCountWord} case studies across AI evaluation, deep-learning research, production computer vision, full-stack engineering and human-centred research. Each one is honest about method, results and limits — and each includes an experiment you can use.`}
      />

      <div className="container-wide mb-10"><nav className="flex flex-wrap gap-6" aria-label="Technical work"><Link href="/work/point-cloud" className="link">Public 3D perception project →</Link><Link href="/lab" className="link">Intelligence Lab →</Link><a href="#open-source" className="link">Public repositories ↓</a></nav></div>
      <section className="section-tight work-exhibition" style={{ paddingTop: 0 }}>
        <div className="container-wide">
          <ProjectFinder />
          <h2 className="sr-only">Case studies</h2>
          <WorkAtlas />
        </div>
      </section>

      <GitHubShelf />

      <Finale />
    </>
  );
}
