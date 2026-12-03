import { ViewTransition } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";
import { logos } from "@/content/logos";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { BrandCover } from "@/components/ui/BrandCover";
import { ScrollScale } from "@/components/motion/ScrollScale";

export function ProjectCard({
  project,
  featured = false,
  reverse = false,
}: {
  project: Project;
  featured?: boolean;
  reverse?: boolean;
}) {
  const hue = Number(project.accentHue ?? 210);
  return (
    <Link
      href={`/work/${project.slug}`}
      className="project-card group block"
      aria-label={`${project.shortTitle} — view case study`}
    >
      <article
        className={featured ? "grid items-center gap-10 lg:grid-cols-12 lg:gap-16" : ""}
      >
        <ScrollScale
          from={featured ? 0.88 : 0.93}
          className={featured ? `lg:col-span-7 ${reverse ? "lg:order-2" : ""}` : ""}
        >
          <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
            <div className="overflow-hidden rounded-[28px]" style={{ border: "1px solid var(--hairline-soft)" }}>
              <BrandCover
                slug={project.slug}
                hue={hue}
                live={featured}
                plate={featured ? "clamp(64px, 8.2vw, 124px)" : "clamp(54px, 6vw, 88px)"}
                className={`aspect-[16/10] w-full ${featured ? "lg:aspect-[5/4]" : ""}`}
              />
            </div>
          </ViewTransition>
        </ScrollScale>

        <div className={featured ? `lg:col-span-5 ${reverse ? "lg:order-1" : ""}` : "pt-7"}>
          <div className="flex items-center gap-3">
            <span className="chip">{project.kind}</span>
            <span className="t-caption">{project.period}</span>
          </div>

          <h3 className={`${featured ? "project-title-lg" : "project-title"} mt-5 flex items-start gap-2`}>
            <ViewTransition name={`title-${project.slug}`} share="morph" default="none">
              <span className="balance">{project.shortTitle}</span>
            </ViewTransition>
            <ArrowUpRight
              className="card-arrow mt-[0.12em] shrink-0 opacity-40"
              size={featured ? 34 : 24}
              aria-hidden
            />
          </h3>

          <p
            className={`${featured ? "t-body-lg" : "text-[clamp(1rem,1.2vw,1.12rem)]"} pretty mt-4`}
            style={{ color: "var(--fg-muted)" }}
          >
            {featured ? project.summary : project.tagline}
          </p>

          <div className="mt-5 flex items-center gap-3">
            <CompanyLogo spec={logos[project.logoKey]} size={32} />
            <p className="text-[0.92rem]" style={{ color: "var(--fg-faint)" }}>
              {project.org}
            </p>
          </div>

          {featured && project.metrics && (
            <div className="mt-9 flex flex-wrap gap-x-10 gap-y-6 border-t pt-7" style={{ borderColor: "var(--hairline-soft)" }}>
              {project.metrics.map((m) => (
                <div key={m.label}>
                  <div className="text-[clamp(1.4rem,2.1vw,2.15rem)] font-semibold leading-none tracking-[-0.035em] tabular-nums">
                    {m.value}
                  </div>
                  <div className="t-caption mt-2 max-w-[18ch]">{m.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
}
