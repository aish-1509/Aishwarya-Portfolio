"use client";
import { useHydrated } from "@/lib/useEnhancedMotion";
import Link from "next/link";
import { useState } from "react";
import { projects } from "@/content/projects";
import { independentWork } from "@/content/independent-work";
import { profile } from "@/content/profile";
const topics: Record<string, string[]> = {
  aapred: ["AI/ML", "Research"],
  "llm-evaluation-panasonic": ["AI/ML", "LLM", "Industry"],
  "production-ocr": ["Computer vision", "AI/ML", "Industry"],
  "climate-risk-dashboard": ["Engineering", "Research"],
  "dxc-qa-automation": ["Engineering", "Industry"],
  "lisa-sales-ai": ["LLM", "Engineering"],
  "human-centred-food-research": ["Research"],
};
const catalogue = [
  ...projects.map((p) => ({
    title: p.shortTitle,
    origin: p.org,
    tags: topics[p.slug],
    href: "/work/" + p.slug,
  })),
  ...independentWork.map((p, i) => ({
    title: p.name,
    origin:
      i === 1
        ? "Public coding assessment"
        : i === 2
          ? "Public team project"
          : "Public engineering project",
    tags: i === 2 ? ["AI/ML"] : ["Computer vision", "Engineering"],
    href: i === 1 ? "/work/point-cloud" : profile.links.github + "/" + p.repo,
  })),
  {
    title: "Vision Transformer from scratch",
    origin: "Educational implementation",
    tags: ["AI/ML", "Computer vision"],
    href: profile.links.github + "/visual-transformer-from-scratch",
  },
];
export function ProjectFinder() {
  const hydrated = useHydrated();
  const [active, setActive] = useState("All");
  const matches = catalogue.filter(
    (p) => active === "All" || p.tags.includes(active),
  );
  return (
    <section className="nb nb-embedded" aria-labelledby="finder-title">
      <h2 id="finder-title">Find a project</h2>
      <div className="nb-tags" role="group" aria-label="Project filters">
        {[
          "All",
          "AI/ML",
          "LLM",
          "Computer vision",
          "Research",
          "Engineering",
          "Industry",
        ].map((tag) => (
          <button disabled={!hydrated}
            type="button"
            className="chip"
            key={tag}
            aria-pressed={active === tag}
            onClick={() => setActive(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
      <p role="status">{matches.length} projects</p>
      <ul className="nb-finder">
        {matches.map((p) => (
          <li key={p.href}>
            <Link href={p.href}>{p.title}</Link>
            <span>{p.origin}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
