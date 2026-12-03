import type { Metadata } from "next";
import { site } from "./site";

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const socialTitle = `${title} — ${site.name}`;
  const images = [{ url: "/opengraph-image", width: 1200, height: 630, alt: site.name }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: site.name, locale: site.locale, title: socialTitle, description, images },
    twitter: { card: "summary_large_image", title: socialTitle, description, images },
  };
}
