#!/usr/bin/env node
// Snapshot public GitHub repositories into src/content/github.json (what /work's "Code, in the open" shows).
// Run it where github.com is reachable:   node scripts/sync-github.mjs [username]
// Only public, non-fork, non-archived repos; only fields GitHub itself reports — nothing is written by hand.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const user = process.argv[2] || "aish-1509";
const out = fileURLToPath(new URL("../src/content/github.json", import.meta.url));
const headers = { accept: "application/vnd.github+json", "user-agent": "aa-portfolio-sync" };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed&type=owner`, { headers });
if (!res.ok) {
  console.error(`GitHub API ${res.status}: ${await res.text()}`);
  process.exit(1);
}
const repos = (await res.json())
  .filter((r) => !r.fork && !r.archived && !r.private)
  .map((r) => ({
    name: r.name,
    description: r.description ?? "",
    language: r.language ?? null,
    topics: r.topics ?? [],
    stars: r.stargazers_count,
    pushedAt: r.pushed_at,
    url: r.html_url,
    homepage: r.homepage || null,
  }));
writeFileSync(out, JSON.stringify({ user, syncedAt: new Date().toISOString(), repos }, null, 2) + "\n");
console.log(`Wrote ${repos.length} public repositories for ${user} → ${out}`);
