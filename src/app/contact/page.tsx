import { pageMetadata } from "@/lib/page-metadata";
import Image from "next/image";
import { portrait } from "@/content/media";
import { profile } from "@/content/profile";
import { ContactCards, ContactLight } from "@/components/sections/ContactParts";

export const metadata = pageMetadata(
  "/contact", "Contact",
  "Get in touch with Aishwarya Anand — AI/ML evaluation engineer and data scientist in Singapore. Open to rigorous AI evaluation, engineering and research collaboration.",
);

export default function ContactPage() {
  return (
    <div className="inverse relative overflow-hidden">
      <div className="finale-glow" aria-hidden />
      <section className="relative pt-32 md:pt-40">
        <div className="container-wide">
          <p className="eyebrow rise" style={{ color: "var(--accent)" }}>
            Contact
          </p>
          <h1 className="finale-title rise balance mt-6 max-w-[14ch]" style={{ ["--rise-delay" as string]: "80ms" }}>
            {profile.contact.headline}
          </h1>
          <p className="t-lead rise pretty mt-7 max-w-[46ch]" style={{ ["--rise-delay" as string]: "170ms" }}>
            {profile.contact.body}
          </p>
          <div className="glass-chip rise mt-9 inline-flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-5" style={{ ["--rise-delay" as string]: "260ms" }}>
            <span className="avatar" style={{ width: 44, height: 44 }} aria-hidden>
              <Image src={portrait.src} alt="" sizes="44px" placeholder="blur" className="h-full w-full object-cover object-top" />
            </span>
            <span className="text-[0.92rem] leading-tight">
              <span className="font-semibold">{profile.name}</span>
              <br />
              <span style={{ color: "var(--fg-muted)" }}>Based in {profile.location} · I read everything</span>
            </span>
          </div>
        </div>
        <ContactLight />
      </section>

      <section className="relative pb-28 pt-6 md:pb-36">
        <div className="container-wide">
          <p className="t-lead mb-6">{profile.availability}.</p>
          <a href={profile.links.resume} download className="btn btn-primary mb-8">Download résumé</a>
          <ContactCards />
          <p className="mt-10 max-w-[60ch] text-[0.98rem]" style={{ color: "var(--fg-faint)" }}>
            For the quickest response, LinkedIn or email work best. A short note about what you&apos;re working on goes a long way.
          </p>
        </div>
      </section>
    </div>
  );
}
