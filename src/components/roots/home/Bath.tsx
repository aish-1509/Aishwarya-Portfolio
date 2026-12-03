"use client";

import type { CSSProperties } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";

/**
 * Bathing, the old way: kadalai maavu (gram flour) and manjal (turmeric) into a brass bowl, a little water,
 * stirred to a smooth paste — then saambraani, its smoke rising after the bath. Drawn illustrations of a
 * tradition she grew up around, not a recipe or a record of a particular day.
 */

const ADD = [
  { id: "maavu", label: "Kadalai maavu", color: "#e9d39a" },
  { id: "manjal", label: "Manjal", color: "#e8a716" },
  { id: "water", label: "Water", color: "#cfe3ea" },
] as const;

export function BathBowl({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const has = (k: string) => !!a.opened[`bath-${k}`];
  const all = ADD.every((x) => has(x.id));
  const mixed = !!a.opened["bath-mixed"];
  // The paste's colour: pale gram flour, warmed by turmeric, smoothed by water.
  const fill = mixed ? "#e6b54a" : has("manjal") && has("maavu") ? "#e8c56a" : has("manjal") ? "#e8a716" : has("maavu") ? "#ead7a3" : "transparent";
  return (
    <figure className="bath">
      <svg viewBox="0 0 220 150" className="bath-bowl" aria-hidden>
        <defs>
          <radialGradient id="bath-brass" cx="0.4" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#ffe6a6" />
            <stop offset="0.45" stopColor="#c99636" />
            <stop offset="1" stopColor="#6e4c15" />
          </radialGradient>
          <filter id="bath-grain">
            <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="2" />
            <feColorMatrix values="0 0 0 0 0.6  0 0 0 0 0.45  0 0 0 0 0.2  0 0 0 0.35 0" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
        <ellipse cx="110" cy="98" rx="86" ry="34" fill="url(#bath-brass)" />
        <ellipse cx="110" cy="86" rx="78" ry="26" className="bath-inside" />
        <ellipse className="bath-paste" cx="110" cy="88" rx={mixed ? 62 : all ? 52 : 40} ry={mixed ? 18 : 13} fill={fill} style={{ transition: "all .9s cubic-bezier(.22,1,.36,1)" }} />
        {!mixed && (has("maavu") || has("manjal")) && <ellipse cx="110" cy="88" rx="40" ry="13" filter="url(#bath-grain)" fill="#000" />}
        {mixed && <path className="bath-swirl" d="M70 88 C90 78 130 98 150 88 M84 94 C100 88 120 98 138 92" />}
        {/* Falling powder, while it is added. */}
        {ADD.map((x, i) => (
          <g key={x.id} className="bath-pour" data-on={has(x.id) || undefined} style={{ "--c": x.color, "--d": `${i * 80}ms` } as CSSProperties}>
            {Array.from({ length: 14 }, (_, k) => (
              <circle key={k} cx={98 + ((k * 7) % 24)} cy={18 + ((k * 11) % 46)} r={x.id === "water" ? 1.8 : 1.2} />
            ))}
          </g>
        ))}
      </svg>
      <figcaption className="bath-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          {ADD.map((x) => (
            <button
              key={x.id}
              type="button"
              className="bath-btn"
              aria-pressed={has(x.id)}
              disabled={has(x.id)}
              onClick={() => {
                a.open(`bath-${x.id}`);
                a.explore("kadalai");
                if (a.audio) chime(x.id === "water" ? "pour" : "page");
              }}
            >
              <i style={{ background: x.color }} aria-hidden />
              {x.label}
            </button>
          ))}
          <button type="button" className="bath-btn bath-mix" disabled={!all || mixed} onClick={() => a.open("bath-mixed")}>
            {mixed ? "Smooth" : "Stir"}
          </button>
          {mixed && (
            <button type="button" className="bath-btn" onClick={() => [...ADD.map((x) => `bath-${x.id}`), "bath-mixed"].forEach((k) => a.open(k, false))}>
              Again
            </button>
          )}
        </span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}

/** The saambraani: a brass dhoopakkal on its stand, embers glowing; light it and soft smoke rises and drifts. */
export function Saambraani({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const lit = !!a.opened.saambraani;
  return (
    <figure className="smoke" data-lit={lit || undefined}>
      <svg viewBox="0 0 160 220" className="smoke-art" aria-hidden>
        <defs>
          <linearGradient id="smoke-brass" x1="0" x2="1">
            <stop offset="0" stopColor="#5a3a12" />
            <stop offset="0.4" stopColor="#d9a744" />
            <stop offset="0.6" stopColor="#f3d488" />
            <stop offset="1" stopColor="#6e4c15" />
          </linearGradient>
          <filter id="smoke-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
          <radialGradient id="smoke-ember">
            <stop offset="0" stopColor="#ffd27a" />
            <stop offset="0.5" stopColor="#ff7a2a" />
            <stop offset="1" stopColor="#7a1a05" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="smoke-wisps" filter="url(#smoke-soft)">
          {[0, 1, 2, 3].map((i) => (
            <path key={i} className="smoke-wisp" style={{ "--i": i } as CSSProperties} d={`M${80 + (i - 1.5) * 6} 132 C${70 + i * 8} 110 ${96 - i * 6} 92 ${78 + i * 5} 70 C${64 + i * 6} 52 ${92 - i * 4} 36 ${80 + (i - 1.5) * 10} 12`} />
          ))}
        </g>
        <ellipse cx="80" cy="134" rx="34" ry="9" fill="url(#smoke-brass)" />
        <ellipse className="smoke-ember" cx="80" cy="132" rx="22" ry="5" fill="url(#smoke-ember)" />
        <path d="M46 134 C50 156 62 166 80 166 C98 166 110 156 114 134Z" fill="url(#smoke-brass)" />
        <path d="M74 166 L70 196 H90 L86 166Z" fill="url(#smoke-brass)" />
        <ellipse cx="80" cy="200" rx="30" ry="7" fill="url(#smoke-brass)" />
        <path d="M114 140 C132 140 140 150 150 152" stroke="url(#smoke-brass)" strokeWidth="5" fill="none" strokeLinecap="round" />
      </svg>
      <figcaption className="smoke-cap">
        <span className="bath-title">{title}</span>
        <button
          type="button"
          className="bath-btn"
          aria-pressed={lit}
          onClick={() => {
            a.open("saambraani", !lit);
            a.explore("saambraani");
          }}
        >
          {lit ? "Let it settle" : "Light the saambraani"}
        </button>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}
