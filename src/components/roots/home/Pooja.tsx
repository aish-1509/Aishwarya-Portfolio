"use client";

import type { CSSProperties } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";

/**
 * The pooja room's small things — a brass bell, a vibhuti dabba, a tray of flowers — drawn with care and kept
 * plain: they respond, they don't perform. Flowers picked in Thatha's garden are the ones on the tray; you can
 * pick them here too. No deity is drawn or animated; no ritual is claimed.
 */

/** Trig rounded to 2 places: the server and the browser can differ in the last digits, and hydration must match. */
const r2 = (v: number) => Math.round(v * 100) / 100;

export const FLOWERS = [
  { id: "hibiscus", label: "Hibiscus" },
  { id: "jasmine", label: "Jasmine" },
  { id: "marigold", label: "Marigold" },
  { id: "rose", label: "Rose" },
  { id: "tulasi", label: "Tulasi" },
] as const;

export function FlowerIcon({ id, className }: { id: string; className?: string }) {
  switch (id) {
    case "hibiscus":
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden>
          {[0, 72, 144, 216, 288].map((r) => (
            <path key={r} transform={`rotate(${r} 20 20)`} d="M20 20 C26 16 30 8 26 3 C23 1 21 3 20 5 C19 3 17 1 14 3 C10 8 14 16 20 20Z" fill="#d6202a" stroke="#8f0f19" strokeWidth="0.6" />
          ))}
          <path d="M20 20 L27 9" stroke="#f3d488" strokeWidth="1.4" />
          <circle cx="27" cy="9" r="1.6" fill="#b3101e" />
        </svg>
      );
    case "jasmine":
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden>
          {[0, 72, 144, 216, 288].map((r) => (
            <path key={r} transform={`rotate(${r} 20 20)`} d="M20 20 C23 15 23 8 20 5 C17 8 17 15 20 20Z" fill="#fffdf6" stroke="#d9cfae" strokeWidth="0.6" />
          ))}
          <circle cx="20" cy="20" r="2" fill="#f2e2a8" />
          <ellipse cx="33" cy="32" rx="2.4" ry="4" fill="#fffdf6" stroke="#d9cfae" strokeWidth="0.6" />
          <ellipse cx="8" cy="31" rx="2.4" ry="4" fill="#fffdf6" stroke="#d9cfae" strokeWidth="0.6" />
        </svg>
      );
    case "marigold":
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden>
          {Array.from({ length: 18 }, (_, k) => (
            <ellipse key={k} transform={`rotate(${k * 20} 20 20)`} cx="20" cy="9" rx="3.2" ry="6" fill={k % 2 ? "#f08a12" : "#f6a523"} />
          ))}
          {Array.from({ length: 10 }, (_, k) => (
            <ellipse key={k} transform={`rotate(${k * 36 + 10} 20 20)`} cx="20" cy="14" rx="2.4" ry="4.4" fill="#e9770c" />
          ))}
          <circle cx="20" cy="20" r="4" fill="#d9650a" />
        </svg>
      );
    case "rose":
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden>
          <circle cx="20" cy="20" r="14" fill="#e2557a" />
          <path d="M20 8 C30 10 32 22 24 28 C16 32 9 26 11 18 C13 12 22 12 24 18 C26 24 18 26 17 21" fill="none" stroke="#a81f45" strokeWidth="1.6" />
          <path d="M8 30 C4 34 6 38 12 36" stroke="#3f7a2e" strokeWidth="2" fill="none" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden>
          <path d="M20 38 V8" stroke="#3f6b2a" strokeWidth="1.6" />
          {[
            [12, -40],
            [18, 40],
            [24, -40],
            [30, 40],
          ].map(([y, r], k) => (
            <ellipse key={k} cx={20 + (r < 0 ? -5 : 5)} cy={y} rx="5" ry="2.8" transform={`rotate(${r} ${20 + (r < 0 ? -5 : 5)} ${y})`} fill="#4e8a37" />
          ))}
          <ellipse cx="20" cy="6" rx="1.6" ry="4" fill="#7a5aa0" />
        </svg>
      );
  }
}

export function FlowerPicker({ label }: { label: string }) {
  const a = useAtlas();
  return (
    <div className="fpick" role="group" aria-label={label}>
      {FLOWERS.map((f) => {
        const on = a.flowers.includes(f.id);
        return (
          <button
            key={f.id}
            type="button"
            className="fpick-btn"
            aria-pressed={on}
            onClick={() => {
              a.pickFlower(f.id);
              a.explore("garden");
            }}
          >
            <FlowerIcon id={f.id} className="fpick-icon" />
            {f.label}
          </button>
        );
      })}
    </div>
  );
}

/** Once flowers are picked in the garden: where they will be waiting. */
export function FlowersAhead({ href, label }: { href: string; label: string }) {
  const a = useAtlas();
  if (!a.flowers.length) return null;
  return (
    <a className="hw-ahead" href={href}>
      {label} <span aria-hidden>↓</span>
    </a>
  );
}

/** The garden's cane basket: the flowers you pick drop into it — the same ones wait on the pooja tray at dusk. */
export function FlowerBasket() {
  const a = useAtlas();
  const picked = FLOWERS.filter((f) => a.flowers.includes(f.id));
  return (
    <div className="basket" aria-hidden>
      <svg viewBox="0 0 220 118" className="basket-art">
        <defs>
          <linearGradient id="basket-cane" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#dcb26a" />
            <stop offset="0.6" stopColor="#b8853c" />
            <stop offset="1" stopColor="#7d5421" />
          </linearGradient>
          <pattern id="basket-weave" width="14" height="9" patternUnits="userSpaceOnUse">
            <path d="M0 4.5 Q3.5 0 7 4.5 T14 4.5" fill="none" stroke="rgba(88, 52, 16, 0.5)" strokeWidth="1.2" />
            <path d="M0 9 Q3.5 4.5 7 9 T14 9" fill="none" stroke="rgba(255, 232, 186, 0.28)" strokeWidth="0.8" />
          </pattern>
          <radialGradient id="basket-inside" cx="0.5" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#5a3b15" />
            <stop offset="1" stopColor="#3b250c" />
          </radialGradient>
        </defs>
        <ellipse cx="110" cy="110" rx="88" ry="7" fill="rgba(60, 30, 10, 0.16)" />
        <path d="M24 44 C30 94 60 108 110 108 C160 108 190 94 196 44 Z" fill="url(#basket-cane)" />
        <path d="M24 44 C30 94 60 108 110 108 C160 108 190 94 196 44 Z" fill="url(#basket-weave)" />
        <ellipse cx="110" cy="44" rx="86" ry="15" fill="url(#basket-inside)" />
        <ellipse cx="110" cy="44" rx="86" ry="15" fill="none" stroke="#e6c27e" strokeWidth="5" />
        <ellipse cx="110" cy="42.5" rx="86" ry="15" fill="none" stroke="rgba(255, 244, 214, 0.5)" strokeWidth="1" />
      </svg>
      <div className="basket-flowers">
        {picked.map((f, i) => (
          <span key={f.id} className="basket-flower" style={{ "--i": i } as CSSProperties}>
            <FlowerIcon id={f.id} />
          </span>
        ))}
      </div>
    </div>
  );
}

export function FlowerTray({ empty, title }: { empty: string; title: string }) {
  const a = useAtlas();
  const picked = FLOWERS.filter((f) => a.flowers.includes(f.id));
  return (
    <figure className="tray">
      <div className="tray-stage">
        <svg viewBox="0 0 240 120" className="tray-art" aria-hidden>
          <defs>
            <radialGradient id="tray-brass" cx="0.45" cy="0.35" r="0.75">
              <stop offset="0" stopColor="#ffe6a6" />
              <stop offset="0.5" stopColor="#c99636" />
              <stop offset="1" stopColor="#6e4c15" />
            </radialGradient>
          </defs>
          <ellipse cx="120" cy="64" rx="110" ry="46" fill="url(#tray-brass)" />
          <ellipse cx="120" cy="60" rx="96" ry="38" fill="#a7782b" opacity="0.55" />
          <ellipse cx="120" cy="60" rx="96" ry="38" fill="none" stroke="#f3d488" strokeOpacity="0.6" />
        </svg>
        <div className="tray-flowers">
          {picked.map((f, i) => (
            <span key={f.id} className="tray-flower" style={{ "--i": i, "--n": picked.length } as CSSProperties}>
              <FlowerIcon id={f.id} />
            </span>
          ))}
        </div>
      </div>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        {!picked.length && <span className="bath-note">{empty}</span>}
        <FlowerPicker label="Flowers for the pooja" />
      </figcaption>
    </figure>
  );
}

export function PoojaBell({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const rung = a.opened["bell"] ? 1 : 0;
  return (
    <figure className="bell">
      <button
        type="button"
        className="bell-btn"
        aria-label="Ring the bell"
        onClick={(e) => {
          const el = e.currentTarget;
          el.removeAttribute("data-ring");
          void el.offsetWidth;
          el.setAttribute("data-ring", "");
          a.open("bell", true);
          a.explore("bell");
          if (a.audio) chime("bell");
        }}
        data-rung={rung || undefined}
      >
        <svg viewBox="0 0 120 200" aria-hidden>
          <defs>
            <linearGradient id="bell-brass" x1="0" x2="1">
              <stop offset="0" stopColor="#5a3a12" />
              <stop offset="0.35" stopColor="#d9a744" />
              <stop offset="0.55" stopColor="#ffe6a6" />
              <stop offset="1" stopColor="#6e4c15" />
            </linearGradient>
          </defs>
          <g className="bell-swing">
            <path d="M60 6 V30" stroke="url(#bell-brass)" strokeWidth="5" />
            <circle cx="60" cy="10" r="7" fill="none" stroke="url(#bell-brass)" strokeWidth="4" />
            <path d="M60 30 C40 30 32 54 32 90 C32 120 24 136 16 146 H104 C96 136 88 120 88 90 C88 54 80 30 60 30Z" fill="url(#bell-brass)" />
            <path d="M16 146 H104 C106 152 104 156 100 156 H20 C16 156 14 152 16 146Z" fill="url(#bell-brass)" />
            <path d="M44 60 C44 52 50 44 58 42" stroke="#fff3c8" strokeOpacity="0.5" strokeWidth="3" fill="none" strokeLinecap="round" />
            <g className="bell-clapper">
              <path d="M60 120 V158" stroke="#6e4c15" strokeWidth="3" />
              <circle cx="60" cy="164" r="8" fill="url(#bell-brass)" />
            </g>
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

export function VibhutiDabba({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const open = !!a.opened.vibhuti;
  return (
    <figure className="vib" data-open={open || undefined}>
      <button
        type="button"
        className="vib-btn"
        aria-pressed={open}
        aria-label={open ? "Close the vibhuti box" : "Open the vibhuti box"}
        onClick={() => {
          a.open("vibhuti", !open);
          a.explore("vibhuti");
          if (a.audio) chime("lid");
        }}
      >
        <svg viewBox="0 0 160 150" aria-hidden>
          <defs>
            <linearGradient id="vib-silver" x1="0" x2="1">
              <stop offset="0" stopColor="#6b6e74" />
              <stop offset="0.35" stopColor="#d9dde3" />
              <stop offset="0.55" stopColor="#ffffff" />
              <stop offset="1" stopColor="#7b7f86" />
            </linearGradient>
            <filter id="vib-ash">
              <feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="2" seed="6" />
              <feColorMatrix values="0 0 0 0 0.92  0 0 0 0 0.9  0 0 0 0 0.86  0 0 0 0.7 0" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
          </defs>
          {/* The box: a short cylinder with a band of engraving. */}
          <path d="M28 76 V118 C28 132 132 132 132 118 V76" fill="url(#vib-silver)" />
          <ellipse cx="80" cy="76" rx="52" ry="14" fill="#e4e1da" />
          <ellipse cx="80" cy="76" rx="52" ry="14" filter="url(#vib-ash)" fill="#fff" />
          <path d="M28 98 C28 110 132 110 132 98" stroke="#8f939a" strokeWidth="1.2" fill="none" />
          {Array.from({ length: 11 }, (_, k) => (
            <path key={k} d={`M${r2(34 + k * 9.4)} ${r2(102 + Math.sin((k / 10) * Math.PI) * 6)} l3 -4 l3 4`} stroke="#8f939a" strokeWidth="1" fill="none" />
          ))}
          {/* The lid, which lifts and tilts back. */}
          <g className="vib-lid">
            <ellipse cx="80" cy="74" rx="55" ry="15" fill="url(#vib-silver)" />
            <path d="M25 74 C25 56 135 56 135 74" fill="url(#vib-silver)" />
            <path d="M74 54 C74 44 86 44 86 54Z" fill="url(#vib-silver)" />
            <circle cx="80" cy="44" r="5" fill="url(#vib-silver)" />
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
