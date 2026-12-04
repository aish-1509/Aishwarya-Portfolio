import { ClimateSample, Traceability, FoodSample, SalesSample } from "@/components/notebook/CaseExperiments";
import "../../notebook.css";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { projects, projectBySlug } from "@/content/projects";
import { logos } from "@/content/logos";
import { chapters as careerChapters } from "@/content/career";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { BrandCover } from "@/components/ui/BrandCover";
import { Reveal } from "@/components/motion/Reveal";
import { CaseNav } from "@/components/projects/CaseNav";
import { WorkIndex } from "@/components/projects/WorkIndex";
import { Finale } from "@/components/sections/Finale";
import { LeakageDemo } from "@/components/demos/LeakageDemo";
import { PercentileDemo } from "@/components/demos/PercentileDemo";
import { DefectLab } from "@/components/demos/DefectLab";
import { Exploded } from "@/components/projects/Exploded";
import { architectures } from "@/content/architectures";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project) return {};
  return pageMetadata(`/work/${project.slug}`, project.shortTitle, project.summary);
}

/** Interactive explainers — each a labelled illustration of the idea, never the real data. */
const EXPLAINERS: Record<string, { title: string; lead: string; Demo: () => React.ReactNode }> = {
  "climate-risk-dashboard": { title: "Read the climate record", lead: "A separate public-data reconstruction using NASA POWER.", Demo: ClimateSample },
  "dxc-qa-automation": { title: "Test the edges of a requirement", lead: "Generate test cases from a fictional booking rule.", Demo: Traceability },
  "human-centred-food-research": { title: "How uncertain is a response rate?", lead: "Compute a response interval using invented data.", Demo: FoodSample },
  "lisa-sales-ai": { title: "From source note to reviewed brief", lead: "Try a small independent reconstruction of a sales-research workflow.", Demo: SalesSample },
  aapred: {
    title: "Why the split matters.",
    lead: "The whole project turns on one evaluation question. Toggle how the test set is chosen and watch what leaks.",
    Demo: LeakageDemo,
  },
  "llm-evaluation-panasonic": {
    title: "Why tail latency, not the average.",
    lead: "Two models can share a median and still feel completely different. Drag the tail and watch the percentiles.",
    Demo: PercentileDemo,
  },
  "production-ocr": {
    title: "Defect lab: break a label, read the damage.",
    lead: "A 43-class detector reads every character as its own object. Damage a few, compare clean against damaged, move the threshold — and watch which classes fall.",
    Demo: DefectLab,
  },
};

function LabeledList({ id, heading, items, check = false }: { id: string; heading: string; items: string[]; check?: boolean }) {
  return (
    <section id={id} className="case-section">
      <h2 className="eyebrow mb-6">{heading}</h2>
      <ul className="flex flex-col gap-5">
        {items.map((item, i) => (
          <Reveal as="li" key={i} delay={i * 60} className="flex gap-4">
            {check ? (
              <Check size={22} className="mt-1 shrink-0" style={{ color: "var(--accent)" }} aria-hidden />
            ) : (
              <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--fg-faint)" }} aria-hidden />
            )}
            <span className="case-text pretty">{item}</span>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

export default async function CaseStudy({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project) notFound();

  const idx = projects.findIndex((p) => p.slug === slug);
  const next = projects[(idx + 1) % projects.length];
  const hue = Number(project.accentHue ?? 210);
  const explainer = EXPLAINERS[slug];
  const arch = architectures[slug];

  const chapters = [
    { id: "problem", label: "Problem" },
    { id: "contribution", label: "Contribution" },
    { id: "approach", label: "Approach" },
    ...(arch ? [{ id: "architecture", label: "Take it apart" }] : []),
    ...(explainer ? [{ id: "explore", label: "Explore" }] : []),
    { id: "evaluation", label: "Evaluation" },
    { id: "results", label: "Results" },
    { id: "limits", label: "Limits" },
    { id: "stack", label: "Stack" },
  ];

  const caseJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    headline: project.shortTitle,
    description: project.summary,
    author: { "@type": "Person", name: "Aishwarya Anand" },
    about: project.tech,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(caseJsonLd) }} />

      {/* Hero — the title and cover morph in from the card that was clicked */}
      <header className="relative overflow-hidden pt-28 md:pt-36">
        <div className="hero-wash" style={{ opacity: 0.6 }} />
        <div className="container-wide">
          <Link href="/work" className="link link-arrow inline-flex items-center gap-1.5" style={{ color: "var(--fg-muted)" }}>
            <ArrowLeft size={16} aria-hidden /> All work
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="chip">{project.kind}</span>
            <span className="t-caption">{project.period}</span>
          </div>

          <h1 className="case-title balance mt-6 max-w-[16ch]">
            <ViewTransition name={`title-${project.slug}`} share="morph" default="none">
              <span className="inline-block">{project.shortTitle}</span>
            </ViewTransition>
          </h1>
          <p className="t-lead pretty mt-6 max-w-[56ch]">{project.tagline}</p>
          <div className="mt-5 flex flex-wrap gap-5">
            <a className="link" href="#results">Results</a>
            <a className="link" href="#limits">Limitations</a>
            {project.links?.map(link => <a className="link" key={link.href} href={link.href}>{link.label} ↗</a>)}
          </div>

          <div className="mt-8 flex items-center gap-4">
            <CompanyLogo spec={logos[project.logoKey]} size={56} maxAspect={2.6} />
            <div className="flex flex-col gap-0.5">
              <p className="text-[1.05rem] font-medium">{project.org}</p>
              <p className="text-[0.95rem]" style={{ color: "var(--fg-faint)" }}>
                {project.context}
              </p>
              {careerChapters
                .filter((c) => c.projects.includes(project.slug) && c.kind !== "education")
                .map((c) => (
                  <Link key={c.id} href={`/experience#chapter-${c.id}`} className="link link-arrow mt-1 inline-flex items-center gap-1.5 text-[0.92rem]">
                    See it in the career — {c.title}, {c.period} <ArrowUpRight size={14} aria-hidden />
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </header>

      <div className="container-wide mt-14">
        <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
          <div className="project-card overflow-hidden rounded-[32px]" style={{ border: "1px solid var(--hairline-soft)" }}>
            <BrandCover slug={project.slug} hue={hue} plate="clamp(72px, 11vw, 160px)" className="aspect-[4/3] w-full sm:aspect-[21/9]" />
          </div>
        </ViewTransition>
        <p className="mt-3 text-[0.8rem]" style={{ color: "var(--fg-faint)" }}>
          Conceptual illustration with the organisation&apos;s logo — not a screenshot or measured output.
        </p>
      </div>

      {project.metrics && (
        <div className="container-wide mt-14">
          <dl className="case-metrics">
            {project.metrics.map((m, i) => (
              <Reveal key={m.label} delay={i * 80}>
                <dt className="t-caption">{m.label}</dt>
                <dd className="metric-value mt-3">{m.value}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      )}

      {/* Body — chapter rail + reading column */}
      <article className="section-tight">
        <div className="container-wide grid grid-cols-1 gap-12 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <CaseNav items={chapters} />
          </aside>
          <div className="min-w-0 lg:col-span-8 lg:col-start-5">
            <section id="problem" className="case-section">
              <h2 className="eyebrow mb-6">The problem</h2>
              <div className="flex flex-col gap-5">
                {project.problem.map((p, i) => (
                  <Reveal as="p" key={i} className="case-lead pretty">
                    {p}
                  </Reveal>
                ))}
              </div>
            </section>

            <LabeledList id="contribution" heading="My contribution" items={project.contribution} check />

            <section id="approach" className="case-section">
              <h2 className="eyebrow mb-6">Approach</h2>
              <div className="flex flex-col gap-6">
                {project.approach.map((sec, i) => (
                  <Reveal key={i} delay={i * 80}>
                    <div className="spotlight bento-card p-7 md:p-9">
                      <span className="text-[0.85rem] font-semibold tabular-nums" style={{ color: "var(--accent)" }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="bento-title mt-3">{sec.heading}</h3>
                      <div className="mt-4 flex flex-col gap-3">
                        {sec.body.map((b, j) => (
                          <p key={j} className="case-text pretty">
                            {b}
                          </p>
                        ))}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>

            {arch && (
              <section id="architecture" className="case-section">
                <h2 className="eyebrow mb-3">Take it apart</h2>
                <p className="t-body-lg pretty mb-8 max-w-[60ch]" style={{ color: "var(--fg-muted)" }}>
                  The {project.shortTitle} {arch.length > 1 ? "work" : arch[0].title.toLowerCase()}, exploded into its layers. Pull it apart and select
                  any part — only connections the work itself describes are drawn.
                </p>
                <Exploded list={arch} hue={hue} />
              </section>
            )}

            {explainer && (
              <section id="explore" className="case-section">
                <div className="inverse demo-shell">
                  <p className="eyebrow">Explore the idea</p>
                  <h2 className="t-title balance mt-4">{explainer.title}</h2>
                  <p className="t-body-lg pretty mt-4" style={{ color: "var(--fg-muted)" }}>
                    {explainer.lead}
                  </p>
                  <div className="nb nb-embedded mt-8">
                    <explainer.Demo />
                  </div>
                </div>
              </section>
            )}

            <LabeledList id="evaluation" heading="How it was evaluated" items={project.evaluation} />
            <LabeledList id="results" heading="Verified results" items={project.results} check />
            <div className="my-6 flex flex-wrap gap-5">
              <a className="link" href="/Aishwarya-Anand-Resume.pdf">Professional record · résumé</a>
              {slug==="aapred" && <Link href="/research#folds" className="link">Inspect the original fold records</Link>}
              {slug==="production-ocr" && <Link href="/lab/vision" className="link">Run the independent pixel classifier</Link>}
              {slug==="llm-evaluation-panasonic" && <Link href="/lab/retrieval" className="link">Test a retrieval failure</Link>}
            </div>
            <LabeledList id="limits" heading="Limitations & honesty" items={project.limitations} />

            <section id="stack" className="case-section">
              <h2 className="eyebrow mb-6">Technologies</h2>
              <div className="flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            </section>
          </div>
        </div>
      </article>

      <section className="section-tight" style={{ borderTop: "1px solid var(--hairline-soft)" }}>
        <div className="container-wide">
          <p className="eyebrow mb-6">Next project</p>
          <WorkIndex items={[next]} start={((idx + 1) % projects.length) + 1} />
        </div>
      </section>

      <Finale />
    </>
  );
}
