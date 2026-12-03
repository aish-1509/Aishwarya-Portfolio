import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { projects, projectCountWord } from "@/content/projects";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { WorkStack } from "@/components/projects/WorkStack";
import { WorkIndex } from "@/components/projects/WorkIndex";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";

/**
 * Selected work — the featured projects as a pinned, dealt deck; the rest as
 * an editorial index with cursor previews. Covers and titles morph into each
 * case study on navigation.
 */
export function SelectedWork() {
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);
  return (
    <section id="work" data-section="The work" className="section" style={{ scrollMarginTop: "var(--nav-h)" }}>
      <div className="container-wide">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader
            eyebrow="The work"
            title={`${projectCountWord} projects, one throughline: build it, then prove it.`}
            lead="Each one came out of a role above — three here in depth, then four in brief. Every one opens its full case study."
          />
          <Reveal>
            <Link href="/work" className="link link-arrow" style={{ fontWeight: 600 }}>
              All work <ArrowRight size={17} aria-hidden />
            </Link>
          </Reveal>
        </div>

        <div className="mt-16 md:mt-20">
          <WorkStack anchors={featured.map((p) => `project-${p.slug}`)}>
            {featured.map((p, i) => (
              <ProjectCard key={p.slug} project={p} featured reverse={i % 2 === 1} />
            ))}
          </WorkStack>
        </div>

        <div className="mt-24 md:mt-32">
          <Reveal as="p" className="eyebrow mb-6">
            More work
          </Reveal>
          <WorkIndex items={rest} start={featured.length + 1} />
        </div>
      </div>
    </section>
  );
}
