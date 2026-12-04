import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ThreadLink } from "@/components/roots/ThreadLink";
import { rootsPhotos } from "@/content/media";

/**
 * The way into /roots — the Kamalavalli Nachiyar tank at dusk beside three lines. On the homepage it opens
 * My story (`size="home"`, larger); on About it closes "Beyond the work". The golden thread carries the
 * visitor across.
 */
export function RootsCard({ size = "about" }: { size?: "about" | "home" }) {
  return (
    <ThreadLink href="/roots" className={`roots-card roots-card-${size}`} data-cursor="Open">
      <span className="roots-card-img" aria-hidden>
        <Image
          src={rootsPhotos["kamalavalli-tank"].src}
          alt=""
          fill
          preload={size === "home"}
          placeholder="blur"
          sizes={size === "home" ? "(min-width: 1680px) 700px, (min-width: 640px) 42vw, 100vw" : "(min-width: 640px) 260px, 100vw"}
          style={{ objectFit: "cover" }}
        />
      </span>
      <span className="roots-card-text">
        <span className="roots-card-place">Woraiyur · Bangalore · Singapore</span>
        <span className="roots-card-title">Before the work — my roots</span>
        <span className="roots-card-body">
          On both sides, my family&rsquo;s roots are in Woraiyur, Trichy. My own story began in Bangalore, and I grew up in Singapore.
        </span>
        <span className="link link-arrow roots-card-cta">
          Read it <ArrowRight size={16} aria-hidden />
        </span>
      </span>
    </ThreadLink>
  );
}
