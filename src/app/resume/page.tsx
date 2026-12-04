import Link from "next/link";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projectBySlug } from "@/content/projects";
import { pageMetadata } from "@/lib/page-metadata";
import "../notebook.css";
export const metadata = pageMetadata(
  "/resume",
  "Recruiter View",
  "A printable overview of Aishwarya Anand’s experience, selected projects, education, availability and résumé.",
);
export default function Resume() {
  const edu = profile.education;
  return (
    <div className="nb nb-resume">
      <header className="nb-head">
        <p className="eyebrow">Recruiter View · {profile.location}</p>
        <h1>{profile.name}</h1>
        <p>
          {profile.roles.slice(0, 2).join(" · ")}. I evaluate language models,
          design reliable benchmarks and build computer-vision systems.
        </p>
        <p className="mt-4">{profile.availability}.</p>
        <div className="nb-actions">
          <a className="btn btn-primary" href={profile.links.resume} download>
            Download résumé
          </a>
          <a href={"mailto:" + profile.links.email}>Email</a>
          <a href={profile.links.linkedin}>LinkedIn</a>
          <a href={profile.links.github}>GitHub</a>
        </div>
      </header>
      <section className="nb-section">
        <h2>Three projects to start with</h2>
        <div className="nb-grid">
          {["llm-evaluation-panasonic", "aapred", "production-ocr"].map(
            (slug) => {
              const p = projectBySlug(slug)!;
              return (
                <article key={slug} className="nb-card">
                  <p className="eyebrow">{p.kind}</p>
                  <h3>
                    <Link href={"/work/" + slug}>{p.shortTitle}</Link>
                  </h3>
                  <p>
                    {p.metrics?.[0].value} · {p.metrics?.[0].label}
                  </p>
                </article>
              );
            },
          )}
        </div>
      </section>
      <section className="nb-section" id="experience">
        <h2>Professional experience</h2>
        {experience
          .filter((r) => r.kind === "work")
          .map((r) => (
            <div className="nb-rule" key={r.id}>
              <p>{r.period}</p>
              <div>
                <h3>{r.org}</h3>
                <p>
                  {r.title}
                  {r.engagement ? " · " + r.engagement : ""}
                </p>
                <p>{r.summary}</p>
              </div>
            </div>
          ))}
      </section>
      <section className="nb-section" id="education">
        <h2>Education</h2>
        <h3>{edu.degree}</h3>
        <p>
          {edu.school} · {edu.period}
        </p>
        <p>
          {edu.specialisation} · {edu.tuitionGrant}
        </p>
      </section>
      <section className="nb-section">
        <h2>Technical competencies</h2>
        <p>
          {profile.skills
            .slice(0, 3)
            .map((group) => group.items.slice(0, 3).join(", "))
            .join(" · ")}
        </p>
        <Link href="/lab/instruments#skills">
          See the projects behind these skills →
        </Link>
      </section>
    </div>
  );
}
