import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Languages, UsersRound } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Finale } from "@/components/sections/Finale";
import { HeroPortrait } from "@/components/sections/HeroPortrait";
import { RootsCard } from "@/components/roots/RootsCard";
import { Annotated } from "@/components/fx/Annotated";
import { PrincipleCards, type Principle } from "@/components/about/PrincipleCards";
import { LearningPath, type Step } from "@/components/about/LearningPath";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { logos } from "@/content/logos";
import { profile } from "@/content/profile";
import { countWord } from "@/lib/format";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Aishwarya Anand — an AI/ML evaluation engineer and data scientist in Singapore, focused on reliability, honest measurement and reproducibility.",
  alternates: { canonical: "/about" },
};

const BIO = [
  "I'm an AI/ML evaluation engineer and data scientist based in Singapore. I completed a Bachelor of Computing (Honours) in Computer Science at NTU in 2026, specialising in Artificial Intelligence and Data Science, and I currently work as an AI/ML Evaluation Engineer & Data Scientist at Apple, in a contract role.",
  `Most of my work is about measurement. ${profile.manifesto}`,
  "That instinct runs through everything I've done: evaluating large language models at Panasonic R&D, building a leakage-aware deep-learning system for antibody–antigen binding in my final-year project, putting OCR onto a live production line, shipping full-stack and engineering tools, and contributing to national human-centred research. Different domains, same discipline.",
];

/** Evidence behind the third paragraph — each from a verified case study. */
const BIO_NOTES = [
  { term: "evaluating large language models at Panasonic R&D", note: "LLaMA 3.1 vs Qwen2 across 32K–128K context — quality, factual adherence, instruction-following, P50/P95/P99 latency, throughput and GPU memory." },
  { term: "a leakage-aware deep-learning system for antibody–antigen binding", note: "AAPred: ESM-2, GatedGCN + Mamba and AAindex descriptors fused by cross-attention; 10-fold GroupKFold by PDB ID; graded A." },
  { term: "putting OCR onto a live production line", note: "YOLOv8 OCR at 99.8% character accuracy on printed labels, replacing manual QA checks." },
  { term: "national human-centred research", note: "The Singapore Food Study (N = 3,148), with the Singapore Food Agency." },
];

const PRINCIPLES: Principle[] = [
  {
    k: "01",
    t: "Define success before the metric.",
    d: "Decide what a good outcome is before picking what to measure — otherwise the metric defines the goal.",
    example: "Quality metrics sat next to P50/P95/P99 latency, throughput and GPU memory — a model that's slightly better but far slower isn't better for production.",
    source: "LLM evaluation · Panasonic R&D",
  },
  {
    k: "02",
    t: "Design benchmarks that can't leak.",
    d: "Grouped splits and leakage-aware protocols, so a strong number means generalisation and not memorisation.",
    example: "10-fold GroupKFold grouped by PDB ID, so no structure appears in both training and test — the specific leakage binding-affinity work is prone to.",
    source: "AAPred · NTU",
  },
  {
    k: "03",
    t: "Separate improvement from artefact.",
    d: "Variance, residuals and failure analysis — distinguish a real gain from a lucky split or a protocol difference.",
    example: "Comparisons were drawn only where datasets, splits, metrics and configurations matched; where they didn't, that was documented rather than glossed over.",
    source: "AAPred · NTU",
  },
  {
    k: "04",
    t: "Make it reproducible enough to decide on.",
    d: "Document artefacts, commands and caveats so results can actually support an engineering decision.",
    example: "Repository artefacts, hyperparameters, commands and caveats were documented — with fold-level variance instead of a single flattering number.",
    source: "AAPred · NTU",
  },
];

export default function AboutPage() {
  const { education: uni, school, primarySchool: giis } = profile;
  const steps: Step[] = [
    { logoKey: "giis", period: giis.period, title: "Global Indian International School", detail: giis.programme, fact: giis.results },
    { logoKey: "nps", period: school.period, title: "NPS International School", detail: school.programme, fact: school.results },
    { logoKey: "ntu", period: uni.period, title: "Nanyang Technological University", detail: `${uni.degree.replace("Bachelor of Computing (Honours), ", "")} (Honours) — ${uni.specialisation.replace("Specialisation in ", "specialising in ")}`, fact: uni.scholarship },
    { logoKey: "ccds", period: "2025 – 2026", title: "Final-year project · CCDS", detail: "AAPred — multimodal deep learning for antibody–antigen binding affinity", fact: "Graded A" },
  ];

  return (
    <>
      <PageHeader eyebrow="About" title="I build AI systems — and I'm honest about whether they work." />

      <section className="section-tight" style={{ paddingTop: 8 }}>
        <div className="container-wide grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+40px)]">
              <HeroPortrait />
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-7">
              <Reveal as="p" className="case-lead pretty">{BIO[0]}</Reveal>
              <Reveal as="p" className="t-body-lg pretty" delay={60} style={{ color: "var(--fg-muted)" }}>{BIO[1]}</Reveal>
              <Reveal as="p" className="t-body-lg pretty" delay={120} style={{ color: "var(--fg-muted)" }}>
                <Annotated text={BIO[2]} notes={BIO_NOTES} />
              </Reveal>
            </div>

            <Reveal className="mt-14 about-short">
              <h2 className="eyebrow mb-4">The short version</h2>
              <p className="about-short-quote balance">{profile.introHeadline}</p>
              <ol className="about-short-list">
                {profile.introBody.map((t, i) => (
                  <li key={i} className="pretty">
                    <span className="about-short-n tabular-nums" aria-hidden>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {t}
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal className="mt-14">
              <h2 className="eyebrow mb-5">Beyond the work</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {profile.human
                  .filter((h) => h.title !== "Multilingual")
                  .map((h) => (
                    <li key={h.title} className="spotlight bento-card p-6">
                      <p className="font-semibold">{h.title}</p>
                      <p className="case-text mt-1 text-[1rem]">{h.body}</p>
                    </li>
                  ))}
                <li className="spotlight bento-card p-6">
                  <BookOpen size={22} aria-hidden style={{ color: "var(--accent)" }} />
                  <p className="mt-4 font-semibold">{profile.tutoring.title}</p>
                  <p className="case-text mt-1 text-[1rem]">{profile.tutoring.body}</p>
                </li>
                <li className="spotlight bento-card p-6">
                  <UsersRound size={22} aria-hidden style={{ color: "var(--accent)" }} />
                  <p className="mt-4 font-semibold">Communities</p>
                  <p className="case-text mt-1 text-[1rem]">
                    Three years on the NTU SCDS Club&apos;s publicity committee; Head of Safety for SCDS TOP 2025; Chief Group Leader for Camp Interstellar.
                  </p>
                </li>
                <li className="spotlight bento-card p-6 sm:col-span-2">
                  <Languages size={22} aria-hidden style={{ color: "var(--accent)" }} />
                  <p className="mt-4 font-semibold">{countWord(profile.languages.length)} languages</p>
                  <p className="case-text mt-1 text-[1rem]">{profile.human.find((h) => h.title === "Multilingual")?.body}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {profile.languages.map((l) => (
                      <span key={l.name} className="chip">
                        {l.name}
                        <span style={{ color: "var(--fg-faint)" }}> · {l.level}</span>
                      </span>
                    ))}
                  </div>
                </li>
                {/* Where she comes from — the personal page, /roots. */}
                <li className="spotlight bento-card about-roots sm:col-span-2">
                  <RootsCard />
                </li>
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "var(--bg-2)" }}>
        <div className="container-wide">
          <Reveal as="p" className="eyebrow mb-4">Principles</Reveal>
          <Reveal as="h2" className="t-display balance max-w-[18ch]" delay={60}>
            How I think about evaluation.
          </Reveal>
          <Reveal as="p" className="t-lead pretty mt-5 max-w-[52ch]" delay={120}>
            Four rules — turn each card over to see where it was actually applied.
          </Reveal>
          <div className="mt-14">
            <PrincipleCards items={PRINCIPLES} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-wide">
          <Reveal as="p" className="eyebrow mb-4">Learning path</Reveal>
          <Reveal as="h2" className="t-display balance max-w-[20ch]" delay={60}>
            From kindergarten to an A-graded thesis.
          </Reveal>
          <div className="mt-14">
            <LearningPath steps={steps} />
          </div>

          <div className="mt-24 grid gap-12 md:grid-cols-12">
            <div className="md:col-span-4">
              <Reveal as="h2" className="eyebrow mb-4">Capabilities</Reveal>
              <Reveal as="p" className="t-body-lg pretty" style={{ color: "var(--fg-muted)" }}>
                Every skill here is wired to the projects it came from in the intelligence map.
              </Reveal>
              <Reveal>
                <Link href="/story#skills" className="link link-arrow mt-5" style={{ fontWeight: 600 }}>
                  Explore the map <ArrowRight size={17} aria-hidden />
                </Link>
              </Reveal>
            </div>
            <div className="flex flex-col gap-9 md:col-span-8">
              {profile.skills.map((group, i) => (
                <Reveal key={group.group} delay={i * 50}>
                  <h3 className="text-[1.08rem] font-semibold">{group.group}</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.items.map((s) => (
                      <span key={s} className="chip">{s}</span>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="mt-20 flex flex-wrap items-center gap-4">
            <span className="t-caption">Logos along the way</span>
            {(["giis", "gsg", "gsf", "nps", "ntu", "ccds", "scds", "eos", "sfa", "inspiraz", "dxc", "misumi", "panasonic", "augmentus"] as const).map((k) => (
              <CompanyLogo key={k} spec={logos[k]} size={36} maxAspect={2.6} />
            ))}
          </div>
        </div>
      </section>

      <Finale />
    </>
  );
}
