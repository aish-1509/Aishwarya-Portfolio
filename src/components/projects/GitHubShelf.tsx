import { ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import data from "@/content/github.json";
import { profile } from "@/content/profile";

type Repo = { name: string; description: string; language: string | null; topics: string[]; stars: number; pushedAt: string; url: string; homepage: string | null };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const when = (iso: string) => {
  const [y, m] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};

/**
 * Code, in the open: the public repositories, exactly as GitHub reports them
 * (scripts/sync-github.mjs writes the snapshot). With no snapshot yet, it's a
 * single honest link to the profile.
 */
export function GitHubShelf() {
  const repos = (data.repos as Repo[]).slice(0, 9);
  return (
    <section className="section-tight gh" aria-labelledby="gh-title">
      <div className="container-wide">
        <p className="eyebrow">On GitHub</p>
        <h2 id="gh-title" className="t-title mt-3 balance">
          Code, in the open.
        </h2>
        {repos.length ? (
          <>
            <p className="t-lead mt-4 max-w-[52ch] pretty">
              Public repositories from {data.user}, most recently pushed first — as GitHub reports them{data.syncedAt ? `, synced ${when(data.syncedAt)}` : ""}.
            </p>
            <ul className="gh-list">
              {repos.map((r) => (
                <li key={r.name}>
                  <a href={r.url} target="_blank" rel="noreferrer" className="gh-repo">
                    <span className="gh-name">
                      {r.name} <ArrowUpRight size={14} aria-hidden />
                    </span>
                    {r.description && <span className="gh-desc">{r.description}</span>}
                    <span className="gh-meta">
                      {r.language && <span className="gh-lang">{r.language}</span>}
                      <span>Updated {when(r.pushedAt)}</span>
                      {r.stars > 0 && <span>★ {r.stars}</span>}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="t-lead mt-4 max-w-[52ch] pretty">The source behind the work, where it can be public.</p>
        )}
        <a href={profile.links.github} target="_blank" rel="noreferrer" className="btn btn-outline mt-8">
          <GitHubIcon size={18} /> github.com/{data.user}
        </a>
      </div>
    </section>
  );
}
