"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { rootsPhotos, type RootsPhotoId } from "@/content/media";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";

/**
 * Silk and gold, from the shops of Bangalore. A folded silk saree — drawn, its zari border and pallu woven
 * from a few repeating motifs, a sheen passing over it — unfolds when touched. A jewellery box opens on her
 * own photographs of what caught her eye in the shops: jhumkas on their card, stone rings, a stall of
 * earrings. Illustrations and shop finds — no heirloom is claimed.
 */

export function SilkUnfold({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const open = !!a.opened.silk;
  return (
    <figure className="silk" data-open={open || undefined}>
      <button
        type="button"
        className="silk-btn"
        aria-pressed={open}
        aria-label={open ? "Fold the silk" : "Unfold the silk"}
        onClick={() => {
          a.open("silk", !open);
          a.explore("silk");
          if (a.audio) chime("page");
        }}
      >
        <svg viewBox="0 0 240 260" aria-hidden>
          <defs>
            <linearGradient id="silk-body" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#7d0f2a" />
              <stop offset="0.5" stopColor="#a3163a" />
              <stop offset="1" stopColor="#5e0a20" />
            </linearGradient>
            <linearGradient id="silk-zari" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#f6dc96" />
              <stop offset="0.5" stopColor="#c99636" />
              <stop offset="1" stopColor="#f3d488" />
            </linearGradient>
            <pattern id="silk-buta" width="26" height="26" patternUnits="userSpaceOnUse">
              {/* A small buta (paisley) motif in gold thread. */}
              <path d="M13 6 C19 6 21 14 15 18 C11 21 7 18 8 14 C9 11 12 11 13 13" fill="none" stroke="#e9c46a" strokeWidth="1" />
              <circle cx="4" cy="22" r="1" fill="#e9c46a" />
            </pattern>
            <pattern id="silk-border" width="18" height="22" patternUnits="userSpaceOnUse">
              <rect width="18" height="22" fill="url(#silk-zari)" />
              <path d="M2 18 L9 6 L16 18Z" fill="#7d0f2a" />
              <circle cx="9" cy="3" r="1.4" fill="#7d0f2a" />
            </pattern>
            <linearGradient id="silk-sheen" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.35" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="silk-clip">
              <rect x="30" y="20" width="180" height="230" rx="3" />
            </clipPath>
          </defs>
          {/* The unfolded drape. */}
          <g className="silk-drape" clipPath="url(#silk-clip)">
            <rect x="30" y="20" width="180" height="230" fill="url(#silk-body)" />
            <rect x="30" y="20" width="180" height="230" fill="url(#silk-buta)" opacity="0.8" />
            <rect x="30" y="20" width="22" height="230" fill="url(#silk-border)" />
            <rect x="188" y="20" width="22" height="230" fill="url(#silk-border)" />
            {/* The pallu: bands of gold at the end. */}
            <rect x="30" y="196" width="180" height="8" fill="url(#silk-zari)" />
            <rect x="30" y="210" width="180" height="26" fill="url(#silk-border)" />
            <rect x="30" y="240" width="180" height="6" fill="url(#silk-zari)" />
            <rect className="silk-sheen" x="-60" y="20" width="80" height="230" fill="url(#silk-sheen)" />
          </g>
          {/* Folded, as it comes from the shop. */}
          <g className="silk-fold">
            <rect x="40" y="150" width="160" height="42" rx="4" fill="url(#silk-body)" />
            <rect x="40" y="150" width="160" height="10" fill="url(#silk-border)" />
            <rect x="40" y="150" width="160" height="42" rx="4" fill="url(#silk-buta)" opacity="0.7" />
            <rect x="46" y="192" width="148" height="14" rx="3" fill="#5e0a20" />
          </g>
        </svg>
      </button>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}

const JEWELS: RootsPhotoId[] = ["blr-jhumkas", "blr-rings", "blr-earring-stall"];

export function JewelleryBox({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const open = !!a.opened.jewels;
  return (
    <figure className="jbox" data-open={open || undefined}>
      <div className="jbox-body">
        <div className="jbox-tray">
          {JEWELS.map((id, i) => {
            const ph = rootsPhotos[id];
            return (
              <span key={id} className="jbox-card" style={{ "--i": i } as CSSProperties}>
                <Image src={ph.src} alt={ph.alt} fill sizes="160px" style={{ objectFit: "cover" }} />
                <span className="jbox-cap">{ph.caption}</span>
              </span>
            );
          })}
        </div>
        <button
          type="button"
          className="jbox-lid"
          aria-pressed={open}
          aria-label={open ? "Close the jewellery box" : "Open the jewellery box"}
          onClick={() => {
            a.open("jewels", !open);
            a.explore("jewels");
            if (a.audio) chime("lid");
          }}
        >
          <span className="jbox-clasp" aria-hidden />
        </button>
      </div>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}
