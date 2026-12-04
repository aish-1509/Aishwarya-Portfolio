import { experiments } from "@/lib/notebook/experiments";
import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, "");

  const routes = ["", "/story", "/work", "/about", "/experience", "/contact", "/roots", "/roots/photos", "/research", "/resume", "/lab", "/lab/instruments", "/work/point-cloud", "/work/ai-evaluation-api", ...experiments.map(e=>"/lab/"+e.id)].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const projectRoutes = projects.map((p) => ({
    url: `${base}/work/${p.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...routes, ...projectRoutes];
}
