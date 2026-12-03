"use client";

import Image from "next/image";
import { ArrowUpRight, Copy, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { profile } from "@/content/profile";
import { portrait } from "@/content/media";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/fx/Magnetic";
import { FinaleParticles } from "@/components/fx/FinaleParticles";
import { toast } from "@/components/fx/Toaster";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

/**
 * Signature experience 5 — the finale. The light from the hero returns and
 * resolves into the name; then a plain, working invitation: LinkedIn, email,
 * copy-the-address and GitHub, all real. No form, no dead buttons, no phone.
 */
export function Finale() {
  const enhanced = useEnhancedMotion();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.links.email);
      toast("Email address copied");
    } catch {
      toast(profile.links.email);
    }
  };

  return (
    <section id="contact" data-section="Contact" className="inverse finale relative overflow-hidden" aria-labelledby="finale-title">
      <div className="finale-glow" aria-hidden />
      {enhanced && <FinaleParticles text={profile.name} />}
      <div className="container relative section">
        <Reveal as="p" className="eyebrow mb-6" style={{ color: "var(--accent)" }}>
          Contact
        </Reveal>
        <Reveal as="h2" id="finale-title" className="finale-title balance" delay={60}>
          {profile.contact.headline}
        </Reveal>
        <Reveal as="p" className="t-lead pretty mt-7 max-w-[46ch]" delay={120}>
          {profile.contact.body}
        </Reveal>

        <Reveal delay={180}>
          <div className="mt-12 flex flex-wrap gap-3">
            <Magnetic>
              <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-primary" data-cursor="Say hi">
                <LinkedInIcon size={18} /> Connect on LinkedIn
              </a>
            </Magnetic>
            <Magnetic>
              <a href={`mailto:${profile.links.email}`} className="btn btn-outline" style={{ color: "var(--fg)", borderColor: "var(--hairline)" }}>
                <Mail size={18} aria-hidden /> Email me
              </a>
            </Magnetic>
            <Magnetic>
              <button type="button" onClick={copy} className="btn btn-outline" style={{ color: "var(--fg)", borderColor: "var(--hairline)" }}>
                <Copy size={17} aria-hidden /> Copy address
              </button>
            </Magnetic>
            <Magnetic>
              <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ color: "var(--fg)", borderColor: "var(--hairline)" }}>
                <GitHubIcon size={18} /> GitHub <ArrowUpRight size={15} aria-hidden />
              </a>
            </Magnetic>
          </div>
        </Reveal>

        <Reveal delay={240}>
          <div className="mt-16 flex items-center gap-4">
            <span className="avatar" aria-hidden>
              <Image src={portrait.src} alt="" sizes="56px" placeholder="blur" className="h-full w-full object-cover object-top" />
            </span>
            <p className="text-[0.98rem] leading-snug" style={{ color: "var(--fg-muted)" }}>
              <span className="font-semibold" style={{ color: "var(--fg)" }}>
                {profile.name}
              </span>
              <br />
              Based in {profile.location} · I read everything.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
