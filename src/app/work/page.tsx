import type { Metadata } from "next";
import { projectCountWord } from "@/content/projects";
import { PageHeader } from "@/components/layout/PageHeader";
import { WorkAtlas } from "@/components/projects/WorkAtlas";
import { GitHubShelf } from "@/components/projects/GitHubShelf";
import "./work.css";
import { Finale } from "@/components/sections/Finale";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected work by Aishwarya Anand — AI evaluation, deep-learning research, production computer vision, full-stack systems and engineering tooling, each written up as a verified case study.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHeader
        eyebrow="Selected work"
        title="Research, evaluation and systems — built then proven."
        lead={`${projectCountWord} case studies across AI evaluation, deep-learning research, production computer vision, full-stack engineering and human-centred research. Each one is honest about method, results and limits — and three let you explore the core idea yourself.`}
      />

      <section className="section-tight" style={{ paddingTop: 0 }}>
        <div className="container-wide">
          <WorkAtlas />
        </div>
      </section>

      <GitHubShelf />

      <Finale />
    </>
  );
}
