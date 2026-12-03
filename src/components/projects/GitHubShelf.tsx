import { ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import data from "@/content/github.json";
import { independentWork } from "@/content/independent-work";
import { profile } from "@/content/profile";

type Repo = { name: string; description: string; language: string | null; topics: string[]; stars: number; pushedAt: string; url: string; homepage: string | null };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const when = (iso: string) => {
  const [y, m] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};

export function GitHubShelf() {
  const others = (data.repos as Repo[]).filter(repo => !independentWork.some(project => project.repo === repo.name)).slice(0, 6);
  return (
    <section id="open-source" className="section-tight gh" aria-labelledby="gh-title">
      <div className="container-wide">
        <p className="eyebrow">On GitHub</p>
        <h2 id="gh-title" className="t-title mt-3 balance">
          Code, in the open.
        </h2>
        <p className="t-lead mt-4 max-w-[52ch] pretty">
          Three featured engineering projects, followed by more public repositories from {data.user}.
        </p>
        <ul className="gh-list">
          {independentWork.map(project => (
            <li key={project.repo}>
              <a className="gh-repo" href={`${profile.links.github}/${project.repo}`}>
                <h3 className="gh-name">{project.name} <ArrowUpRight size={14} aria-hidden /></h3>
                <p className="gh-desc">{project.method}</p>
                <strong>{project.result}</strong>
                <p className="gh-desc">{project.limit}</p>
              </a>
            </li>
          ))}
          {others.map(repo => (
            <li key={repo.name}>
              <a className="gh-repo" href={repo.url}>
                <h3 className="gh-name">{repo.name} <ArrowUpRight size={14} aria-hidden /></h3>
                {repo.description && <p className="gh-desc">{repo.description}</p>}
                <span className="gh-meta">
                  {repo.language && <span className="gh-lang">{repo.language}</span>}
                  <span>Updated {when(repo.pushedAt)}</span>
                  {repo.stars > 0 && <span>★ {repo.stars}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a href={profile.links.github} target="_blank" rel="noreferrer" className="btn btn-outline mt-8">
          <GitHubIcon size={18} /> github.com/{data.user}
        </a>
      </div>
    </section>
  );
}
