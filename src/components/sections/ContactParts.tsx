"use client";

import { ArrowUpRight, Copy, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { profile } from "@/content/profile";
import { Magnetic } from "@/components/fx/Magnetic";
import { FinaleParticles } from "@/components/fx/FinaleParticles";
import { toast } from "@/components/fx/Toaster";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/** The name assembling from light — Explore mode only. */
export function ContactLight() {
  const enhanced = useEnhancedMotion();
  return enhanced ? <FinaleParticles text={profile.name} /> : null;
}

const CARDS = [
  { label: "LinkedIn", value: "in/aishwarya-anand", href: profile.links.linkedin, Icon: LinkedInIcon, external: true, hue: "#2f7bff" },
  { label: "Email", value: profile.links.email, href: `mailto:${profile.links.email}`, Icon: Mail, external: false, hue: "#8f5cff" },
  { label: "GitHub", value: "aish-1509", href: profile.links.github, Icon: GitHubIcon, external: true, hue: "#35d07f" },
];

/** Three real ways to reach out, plus copy-the-address. No form, no dead buttons. */
export function ContactCards() {
  const copy = () =>
    navigator.clipboard?.writeText(profile.links.email).then(
      () => toast("Email copied — talk soon"),
      () => toast(profile.links.email),
    );
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {CARDS.map((c) => (
        <a
          key={c.label}
          href={c.href}
          target={c.external ? "_blank" : undefined}
          rel={c.external ? "noopener noreferrer" : undefined}
          className="contact-card spotlight"
          style={{ ["--hue" as string]: c.hue }}
          data-cursor={c.external ? "Open" : "Write"}
        >
          <div className="flex items-center justify-between">
            <span className="contact-icon">
              <c.Icon size={24} />
            </span>
            <ArrowUpRight size={22} aria-hidden className="card-arrow opacity-50" />
          </div>
          <div>
            <div className="text-[clamp(1.4rem,2vw,1.9rem)] font-semibold tracking-[-0.02em]">{c.label}</div>
            <div className="mt-1 break-words text-[0.98rem]" style={{ color: "var(--fg-muted)" }}>
              {c.value}
            </div>
          </div>
        </a>
      ))}
      <div className="md:col-span-3">
        <Magnetic>
          <button type="button" onClick={copy} className="btn btn-outline" style={{ color: "var(--fg)", borderColor: "var(--hairline)" }}>
            <Copy size={17} aria-hidden /> Copy email address
          </button>
        </Magnetic>
      </div>
    </div>
  );
}
