import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import "./nav.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { HashLinks } from "@/components/layout/HashLinks";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Cursor } from "@/components/fx/Cursor";
import { EasterEgg } from "@/components/fx/EasterEgg";
import { Spotlight } from "@/components/motion/Spotlight";
import { Toaster } from "@/components/fx/Toaster";
import { ThreadLine } from "@/components/fx/ThreadLine";
import { PaletteLauncher } from "@/components/layout/PaletteLauncher";
import { deepLinkInitScript, introInitScript, modeInitScript, themeInitScript } from "@/lib/init-scripts";
import { site } from "@/lib/site";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: "%s — Aishwarya Anand",
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: profile.links.linkedin }],
  creator: site.name,
  keywords: [
    "Aishwarya Anand",
    "AI evaluation engineer",
    "LLM evaluation",
    "data scientist",
    "AI researcher",
    "machine learning",
    "Singapore",
    "NTU",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: site.url,
    siteName: site.name,
    title: site.title,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f1ea" },
    { media: "(prefers-color-scheme: dark)", color: "#050507" },
  ],
  colorScheme: "light dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.roles[0],
  description: site.description,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: "Singapore", addressCountry: "SG" },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Nanyang Technological University, Singapore",
  },
  knowsAbout: [
    "LLM evaluation",
    "Machine learning",
    "Deep learning",
    "Retrieval-augmented generation",
    "Protein machine learning",
    "Software engineering",
  ],
  sameAs: [profile.links.linkedin, profile.links.github],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + modeInitScript + deepLinkInitScript + introInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body>
        <ThemeProvider>
          <SmoothScroll />
          <HashLinks />
          <Spotlight />
          <Cursor />
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Nav />
          <noscript><nav className="no-script-links" aria-label="Pages"><Link href="/">Home</Link><Link href="/work">Work</Link><Link href="/experience">Experience</Link><Link href="/about">About</Link><Link href="/story">Story</Link><Link href="/contact">Contact</Link></nav></noscript>
          <main id="main">{children}</main>
          <Footer />
          <PaletteLauncher />
          <Toaster />
          <EasterEgg />
          <ThreadLine />
        </ThemeProvider>
      </body>
    </html>
  );
}
