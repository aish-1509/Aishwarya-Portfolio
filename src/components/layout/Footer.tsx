import Link from "next/link";
import { Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { Year } from "@/components/ui/Year";
import { profile } from "@/content/profile";
import { navRoutes } from "@/lib/site";

export function Footer() {
  return (
    <footer className="section-tight" style={{ borderTop: "1px solid var(--hairline-soft)" }}>
      <div className="container-wide">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="t-headline" style={{ letterSpacing: "-0.02em" }}>
              {profile.name}
            </p>
            <p className="mt-2 text-[0.95rem]" style={{ color: "var(--fg-muted)" }}>
              {profile.roles.join(" · ")}
            </p>
            <p className="mt-1 text-[0.95rem]" style={{ color: "var(--fg-faint)" }}>
              {profile.location}
            </p>
          </div>

          <nav aria-label="Footer" className="flex gap-14">
            <ul className="flex flex-col gap-2.5">
              {[...navRoutes, { href: "/roots", label: "Roots" }].map((r) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    className="text-[0.95rem] transition-colors"
                    style={{ color: "var(--fg-muted)" }}
                  >
                    {r.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="flex flex-col gap-2.5">
              <li>
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[0.95rem]"
                  style={{ color: "var(--fg-muted)" }}
                >
                  <LinkedInIcon size={16} /> LinkedIn
                </a>
              </li>
              <li>
                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[0.95rem]"
                  style={{ color: "var(--fg-muted)" }}
                >
                  <GitHubIcon size={16} /> GitHub
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${profile.links.email}`}
                  className="inline-flex items-center gap-2 text-[0.95rem]"
                  style={{ color: "var(--fg-muted)" }}
                >
                  <Mail size={16} aria-hidden /> Email
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <hr className="hairline my-9" />

        <div className="flex flex-col gap-2 text-[0.8rem] md:flex-row md:items-start md:justify-between md:gap-10" style={{ color: "var(--fg-faint)" }}>
          <p className="shrink-0">© <Year /> Aishwarya Anand. Designed &amp; built from scratch.</p>
          <p className="pretty max-w-[78ch] md:text-right">
            Company, school and club names and logos are trademarks of their respective owners,
            shown only to identify where I&apos;ve studied, worked and volunteered. Apple and the Apple
            logo are trademarks of Apple Inc. A personal site — not affiliated with, sponsored or
            endorsed by any of them.
          </p>
        </div>
      </div>
    </footer>
  );
}
