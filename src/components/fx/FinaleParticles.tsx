"use client";

import { useRef, useState } from "react";
import { profile } from "@/content/profile";
import { ring, disc, segment, textPoints, type Pt } from "@/lib/particles";
import { useMediaQuery } from "@/lib/useEnhancedMotion";
import { ParticleCanvas } from "@/components/fx/ParticleCanvas";

const SPECTRUM = ["#61bb46", "#fdb827", "#f5821f", "#e03a3e", "#963d97", "#009ddc", "#2f7bff", "#8f5cff"];

/** Where the three real ways to reach out sit when the light becomes a network. */
const NODES = [
  { id: "linkedin", label: "LinkedIn", href: profile.links.linkedin, x: 0.2, y: 0.36, external: true },
  { id: "email", label: "Email", href: `mailto:${profile.links.email}`, x: 0.5, y: 0.2, external: false },
  { id: "github", label: "GitHub", href: profile.links.github, x: 0.8, y: 0.36, external: true },
];
const HUB = { x: 0.5, y: 0.74 };

function network(W: number, H: number): Pt[] {
  const r = Math.min(W, H) * 0.09;
  const hub = { x: HUB.x * W, y: HUB.y * H };
  const pts: Pt[] = [...ring(hub.x, hub.y, r * 1.2, 3), ...disc(hub.x, hub.y, r * 0.5, 3)];
  NODES.forEach((n) => {
    const p = { x: n.x * W, y: n.y * H };
    pts.push(...ring(p.x, p.y, r, 3), ...ring(p.x, p.y, r * 0.55, 3.4));
    const d = Math.hypot(hub.x - p.x, hub.y - p.y) || 1;
    const ux = (hub.x - p.x) / d;
    const uy = (hub.y - p.y) / d;
    pts.push(...segment(p.x + ux * (r + 6), p.y + uy * (r + 6), hub.x - ux * (r * 1.2 + 6), hub.y - uy * (r * 1.2 + 6), 5));
  });
  return pts;
}

const FORMS = [profile.name, "Let's talk", "connect"] as const;

/**
 * The finale's light: the hero's particles return and resolve into the name.
 * Push them; hold to gather them; tap to send them on — "Let's talk", then a
 * small network whose three nodes are the real LinkedIn, Email and GitHub
 * links (the same links as the buttons below, which remain the accessible
 * route). Decorative canvas; paused offscreen; mounted in Explore mode only.
 */
export function FinaleParticles({ text = profile.name }: { text?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const small = useMediaQuery("(max-width: 767px)");
  const [k, setK] = useState(0);
  const form = k === 0 ? text : FORMS[k];
  const isNet = form === "connect";
  const compose = (W: number, H: number) =>
    isNet
      ? network(W, H)
      : textPoints(small && form.includes(" ") ? form.replace(" ", "\n") : form, W, H, {
          count: small ? 1900 : 3800,
          maxSize: H * (small ? 0.42 : 0.8),
          weight: 700,
        });

  return (
    <div ref={host} className="finale-canvas" data-cursor={isNet ? undefined : "Transform"}>
      <ParticleCanvas
        palette={SPECTRUM}
        capacity={small ? 2100 : 4000}
        compose={compose}
        composeKey={`${k}:${small}`}
        morph={{ sweep: 900 }}
        blend="light"
        input={host}
        onTap={() => setK((v) => (v + 1) % FORMS.length)}
        className="finale-canvas-el"
        options={{ size: small ? 1.6 : 1.9, fade: 0.3, repelRadius: small ? 60 : 110, attractRadius: small ? 150 : 240 }}
      />
      {isNet &&
        NODES.map((n) => (
          <a
            key={n.id}
            href={n.href}
            target={n.external ? "_blank" : undefined}
            rel={n.external ? "noopener noreferrer" : undefined}
            className="finale-node"
            style={{ left: `${n.x * 100}%`, top: `${n.y * 100}%` }}
            tabIndex={-1}
            aria-hidden
          >
            {n.label}
          </a>
        ))}
      <p className="finale-hint" aria-hidden>
        {isNet ? "Each node is a real link" : "Push the light · hold to gather it · tap to send it on"}
      </p>
    </div>
  );
}
