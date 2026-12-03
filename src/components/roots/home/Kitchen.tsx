"use client";

import { useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import Image from "next/image";
import { rootsPhotos } from "@/content/media";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";

/**
 * Paati's kitchen, to touch. The spice box is her own, photographed from above — lift its lid and each cup
 * names itself. The idli steamer, the sambar and the appalam are drawn: lift the lid and steam escapes from soft
 * idlis; stir the sambar and the drumstick and curry leaves turn with it; slide an appalam into the oil and it
 * blisters and crisps — then her own photograph of appalams, by the stove. Illustrations of familiar cooking, not records of a particular meal.
 */

/** Trig rounded to 2 places: the server and the browser can differ in the last digits, and hydration must match. */
const r2 = (v: number) => Math.round(v * 100) / 100;

const CUPS = [
  { x: 0.273, y: 0.25, name: "Peppercorns", ta: "Milagu", note: "For rasam — sharp and warm." },
  { x: 0.559, y: 0.138, name: "Peppercorns", ta: "Milagu", note: "Whole, for pongal." },
  { x: 0.832, y: 0.309, name: "Fenugreek", ta: "Vendhayam", note: "A few seeds go a long way — bitter, then warm." },
  { x: 0.532, y: 0.447, name: "Mustard seeds", ta: "Kadugu", note: "First into the hot oil: they pop, and the tempering begins." },
  { x: 0.205, y: 0.58, name: "Urad dal", ta: "Ulutham paruppu", note: "Fried golden in the tempering, for crunch." },
  { x: 0.495, y: 0.815, name: "Chana dal", ta: "Kadalai paruppu", note: "Into the tempering too, for a nutty bite." },
  { x: 0.809, y: 0.678, name: "Cumin", ta: "Jeeragam", note: "For jeera rice, and rasam." },
];

export function SpiceDabba({ title }: { title: string }) {
  const a = useAtlas();
  const open = !!a.opened["spice-dabba"];
  const [cup, setCup] = useState<number | null>(null);
  const ph = rootsPhotos["blr-spice-dabba-top"];
  return (
    <figure className="dabba" data-open={open || undefined}>
      <div className="dabba-box">
        <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 1024px) 30vw, 90vw" style={{ objectFit: "cover" }} />
        {open &&
          CUPS.map((c, i) => (
            <button
              key={i}
              type="button"
              className="dabba-cup"
              style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%` } as CSSProperties}
              aria-label={`${c.name} (${c.ta})`}
              aria-pressed={cup === i}
              onClick={() => setCup(i)}
              onPointerEnter={() => setCup(i)}
              onFocus={() => setCup(i)}
            />
          ))}
        <button
          type="button"
          className="dabba-lid"
          aria-label={open ? "Close the spice box" : "Lift the lid of the spice box"}
          aria-pressed={open}
          onClick={() => {
            a.open("spice-dabba", !open);
            a.explore("spice-dabba");
            setCup(null);
            if (a.audio) chime("lid");
          }}
        >
          <svg viewBox="0 0 200 200" aria-hidden>
            <defs>
              <radialGradient id="dabba-steel" cx="0.4" cy="0.35" r="0.8">
                <stop offset="0" stopColor="#f4f6f8" />
                <stop offset="0.5" stopColor="#aab0b8" />
                <stop offset="1" stopColor="#5b6068" />
              </radialGradient>
              <pattern id="dabba-brush" width="200" height="3" patternUnits="userSpaceOnUse">
                <path d="M0 1 H200" stroke="rgba(255,255,255,0.16)" strokeWidth="0.6" />
              </pattern>
            </defs>
            <circle cx="100" cy="100" r="96" fill="url(#dabba-steel)" />
            <circle cx="100" cy="100" r="96" fill="url(#dabba-brush)" />
            <circle cx="100" cy="100" r="86" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="2" />
            <circle cx="100" cy="100" r="16" fill="url(#dabba-steel)" stroke="rgba(0,0,0,0.3)" />
          </svg>
        </button>
      </div>
      <figcaption className="dabba-cap" aria-live="polite">
        <span className="bath-title">{title}</span>
        {open && cup !== null ? (
          <span className="dabba-name">
            <strong>{CUPS[cup].name}</strong> <em>{CUPS[cup].ta}</em> — {CUPS[cup].note}
          </span>
        ) : (
          <span className="bath-note">{open ? "Touch a cup." : "Lift the lid."}</span>
        )}
      </figcaption>
    </figure>
  );
}

export function IdliSteamer({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const open = !!a.opened.idli;
  return (
    <figure className="idli" data-open={open || undefined}>
      <button
        type="button"
        className="idli-btn"
        aria-pressed={open}
        aria-label={open ? "Close the idli steamer" : "Lift the lid of the idli steamer"}
        onClick={() => {
          a.open("idli", !open);
          a.explore("cooking");
          if (a.audio) chime("lid");
        }}
      >
        <svg viewBox="0 0 220 200" aria-hidden>
          <defs>
            <linearGradient id="idli-steel" x1="0" x2="1">
              <stop offset="0" stopColor="#6b7078" />
              <stop offset="0.3" stopColor="#d7dbe0" />
              <stop offset="0.5" stopColor="#ffffff" />
              <stop offset="0.75" stopColor="#b9bec5" />
              <stop offset="1" stopColor="#5f646c" />
            </linearGradient>
            <radialGradient id="idli-cake" cx="0.45" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.7" stopColor="#f1ede2" />
              <stop offset="1" stopColor="#d9d2c0" />
            </radialGradient>
            <filter id="idli-blur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          {/* The pot. */}
          <path d="M30 96 V170 C30 186 190 186 190 170 V96" fill="url(#idli-steel)" />
          <ellipse cx="110" cy="96" rx="80" ry="20" fill="#9aa0a8" />
          {/* The top plate, idlis in its hollows. */}
          <ellipse cx="110" cy="96" rx="72" ry="16" fill="#c9ced4" />
          {[
            [78, 92],
            [110, 88],
            [142, 92],
            [94, 101],
            [126, 101],
          ].map(([x, y], k) => (
            <ellipse key={k} cx={x} cy={y} rx="15" ry="6.5" fill="url(#idli-cake)" className="idli-cake" />
          ))}
          {/* Steam, when the lid comes off. */}
          <g className="idli-steam" filter="url(#idli-blur)">
            {[0, 1, 2, 3, 4].map((k) => (
              <path key={k} style={{ "--i": k } as CSSProperties} d={`M${80 + k * 15} 90 C${70 + k * 15} 70 ${95 + k * 12} 54 ${82 + k * 15} 30`} />
            ))}
          </g>
          {/* The lid. */}
          <g className="idli-lid">
            <path d="M28 96 C28 66 192 66 192 96Z" fill="url(#idli-steel)" />
            <ellipse cx="110" cy="96" rx="82" ry="10" fill="url(#idli-steel)" />
            <rect x="98" y="58" width="24" height="10" rx="5" fill="url(#idli-steel)" />
            {[60, 84, 136, 160].map((x) => (
              <circle key={x} cx={x} cy={84} r="1.6" className="idli-drop" />
            ))}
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

export function SambarPot({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const pot = useRef<SVGSVGElement>(null);
  const spin = useRef(0);
  const last = useRef<number | null>(null);
  const [angle, setAngle] = useState(0);
  const [stirs, setStirs] = useState(0);
  // Stirred once, it stays cooked for the visit — and is served on the banana leaf.
  const stirred = stirs > 0 || !!a.opened["sambar-stirred"];
  const onMove = (e: RPointerEvent<SVGSVGElement>) => {
    const el = pot.current;
    if (!el || e.buttons === 0) {
      last.current = null;
      return;
    }
    const r = el.getBoundingClientRect();
    const ang = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    if (last.current !== null) {
      let d = ang - last.current;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      spin.current += d;
      setAngle((spin.current * 180) / Math.PI);
      if (Math.abs(spin.current) > (stirs + 1) * Math.PI * 2) {
        setStirs((n) => n + 1);
        a.explore("cooking");
        a.open("sambar-stirred");
      }
    }
    last.current = ang;
  };
  const stir = () => {
    spin.current += Math.PI * 2;
    setAngle((spin.current * 180) / Math.PI);
    setStirs((n) => n + 1);
    a.explore("cooking");
    a.open("sambar-stirred");
  };
  return (
    <figure className="sambar" data-stirred={stirred || undefined}>
      <svg ref={pot} viewBox="0 0 220 220" className="sambar-pot" onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), onMove(e))} onPointerMove={onMove} onPointerUp={() => (last.current = null)} aria-hidden>
        <defs>
          <radialGradient id="sambar-liquid" cx="0.45" cy="0.42" r="0.6">
            <stop offset="0" stopColor="#d98a2c" />
            <stop offset="0.6" stopColor="#b9621c" />
            <stop offset="1" stopColor="#8a3f12" />
          </radialGradient>
          <linearGradient id="sambar-rim" x1="0" x2="1">
            <stop offset="0" stopColor="#5f646c" />
            <stop offset="0.5" stopColor="#eef0f2" />
            <stop offset="1" stopColor="#5f646c" />
          </linearGradient>
        </defs>
        <circle cx="110" cy="110" r="104" fill="url(#sambar-rim)" />
        <circle cx="110" cy="110" r="92" fill="url(#sambar-liquid)" />
        <g className="sambar-swirl" style={{ transform: `rotate(${angle}deg)`, transformOrigin: "110px 110px" }}>
          <path className="sambar-sheen" d="M50 110 C60 70 110 56 150 80 M70 140 C96 162 140 158 160 128" />
          {/* Drumstick, tomato, onion, curry leaves, mustard seeds. */}
          {[
            [70, 86, 30],
            [140, 130, -20],
            [120, 70, 70],
          ].map(([x, y, r], k) => (
            <g key={`d${k}`} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect x="-15" y="-3.5" width="30" height="7" rx="3.5" fill="#6f8f3a" />
              <path d="M-13 -1 H13" stroke="#93ad5a" strokeWidth="1" />
            </g>
          ))}
          {[
            [100, 120],
            [150, 96],
            [78, 136],
          ].map(([x, y], k) => (
            <path key={`t${k}`} d={`M${x} ${y} l9 -3 l4 8 l-8 5 l-7 -4Z`} fill="#c3311f" />
          ))}
          {[
            [128, 150],
            [90, 70],
          ].map(([x, y], k) => (
            <path key={`o${k}`} d={`M${x - 8} ${y} A8 8 0 0 1 ${x + 8} ${y}`} stroke="#e9c8c8" strokeWidth="3" fill="none" />
          ))}
          {[
            [60, 118, -30],
            [118, 100, 40],
            [150, 150, 10],
            [96, 150, 70],
          ].map(([x, y, r], k) => (
            <path key={`c${k}`} transform={`translate(${x} ${y}) rotate(${r})`} d="M0 0 C6 -4 14 -4 18 0 C14 4 6 4 0 0Z" fill="#2f5a1c" />
          ))}
          {Array.from({ length: 22 }, (_, k) => (
            <circle key={`m${k}`} cx={r2(110 + Math.cos(k * 2.4) * (20 + (k % 7) * 9))} cy={r2(110 + Math.sin(k * 2.4) * (20 + (k % 7) * 9))} r="1.4" fill="#2a160c" />
          ))}
        </g>
        {/* Bubbles that rise and pop — the pot is on the boil. */}
        {[0, 1, 2, 3, 4].map((k) => (
          <circle key={`b${k}`} className="sambar-bubble" style={{ "--i": k } as CSSProperties} cx={70 + k * 20} cy={90 + ((k * 37) % 50)} r="3" />
        ))}
      </svg>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <button type="button" className="bath-btn" onClick={stir}>
          Stir
        </button>
        <span className="bath-note">{note}</span>
        {stirred && (
          <a className="hw-ahead" href="#banana-leaf">
            Served on the banana leaf <span aria-hidden>↓</span>
          </a>
        )}
      </figcaption>
    </figure>
  );
}

/** A seeded generator, so every drawn blister is the same on the server and in the browser. */
function seq(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), t | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
/** A disc whose edge wanders a little — an appalam is never a true circle; fried, it waves. */
function disc(seed: number, r: number, wobble: number, n = 40) {
  const rnd = seq(seed);
  const k = Array.from({ length: 4 }, () => ({ a: rnd() * wobble, f: 2 + Math.floor(rnd() * 5), p: rnd() * 6.28 }));
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const rr = r + k.reduce((acc, w) => acc + w.a * Math.sin(w.f * t + w.p), 0);
    return [r2(120 + Math.cos(t) * rr), r2(120 + Math.sin(t) * rr)];
  });
  // A closed curve through the points (Catmull-Rom as cubic Béziers).
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    d += ` C${r2(p1[0] + (p2[0] - p0[0]) / 6)} ${r2(p1[1] + (p2[1] - p0[1]) / 6)} ${r2(p2[0] - (p3[0] - p1[0]) / 6)} ${r2(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`;
  }
  return d + "Z";
}
const RAW = disc(5, 54, 1.2);
const FRIED = disc(9, 68, 4.2, 48);
/** Blisters: small domes, the outer ones first — the edge meets the oil before the middle does. */
const BLISTERS = (() => {
  const rnd = seq(23);
  return Array.from({ length: 86 }, () => {
    const t = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * 60;
    return { x: r2(120 + Math.cos(t) * d), y: r2(120 + Math.sin(t) * d), r: r2(1.4 + rnd() * (d > 40 ? 4.2 : 3)), delay: r2((1 - d / 60) * 0.9 + rnd() * 0.25) };
  });
})();
const GOLD = (() => {
  const rnd = seq(41);
  return Array.from({ length: 7 }, () => {
    const t = rnd() * Math.PI * 2;
    const d = 30 + rnd() * 34;
    return { x: r2(120 + Math.cos(t) * d), y: r2(120 + Math.sin(t) * d), rx: r2(5 + rnd() * 9), ry: r2(3 + rnd() * 5), a: Math.round(rnd() * 180) };
  });
})();
const FIZZ = Array.from({ length: 22 }, (_, k) => ({ x: r2(120 + Math.cos(k * 0.29 * Math.PI) * (70 + (k % 4) * 3)), y: r2(120 + Math.sin(k * 0.29 * Math.PI) * (70 + (k % 4) * 3)), r: 1.2 + (k % 3) * 0.8 }));

/**
 * An appalam, fried: a thin, dull disc slides into the hot oil and in a second or two it blisters from the edge
 * inward, grows, turns pale and crisp — lifted out, it sits beside her own photograph of appalams stacked by the
 * stove. (Her photograph shows appalams; it was once mislabelled as pooris.)
 */
export function AppalamFry({ title, note }: { title: string; note: string }) {
  const a = useAtlas();
  const stage = a.opened["appalam-out"] ? 2 : a.opened["appalam-fry"] ? 1 : 0;
  const ph = rootsPhotos["blr-appalam"];
  return (
    <figure className="appalam" data-stage={stage}>
      <div className="appalam-stage">
        <svg viewBox="0 0 240 240" className="appalam-pan" role="img" aria-label={stage === 0 ? "A thin appalam beside a kadai of hot oil" : stage === 1 ? "The appalam in the oil, blistered and crisp" : "The appalam lifted out of the oil"}>
          <defs>
            <radialGradient id="ap-iron" cx="0.5" cy="0.42" r="0.6">
              <stop offset="0.82" stopColor="#3a3a40" />
              <stop offset="0.93" stopColor="#5d5d66" />
              <stop offset="1" stopColor="#1e1e22" />
            </radialGradient>
            <radialGradient id="ap-oil" cx="0.42" cy="0.36" r="0.7">
              <stop offset="0" stopColor="#f3c65a" />
              <stop offset="0.55" stopColor="#d99a2c" />
              <stop offset="1" stopColor="#8a5512" />
            </radialGradient>
            <radialGradient id="ap-raw" cx="0.4" cy="0.36" r="0.75">
              <stop offset="0" stopColor="#e3cfa3" />
              <stop offset="1" stopColor="#c7ab7a" />
            </radialGradient>
            <radialGradient id="ap-fried" cx="0.42" cy="0.36" r="0.72">
              <stop offset="0" stopColor="#fffaec" />
              <stop offset="0.6" stopColor="#f8ecd0" />
              <stop offset="1" stopColor="#ecd6a8" />
            </radialGradient>
            <radialGradient id="ap-blister" cx="0.38" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#fffdf6" />
              <stop offset="0.7" stopColor="#f6e8c8" />
              <stop offset="1" stopColor="#dcc08a" />
            </radialGradient>
            <filter id="ap-soft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
          </defs>
          <circle cx="120" cy="120" r="112" fill="url(#ap-iron)" />
          <circle cx="120" cy="120" r="100" fill="url(#ap-oil)" />
          <path d="M62 70 C86 48 132 40 166 56" fill="none" stroke="#fff3c9" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" filter="url(#ap-soft)" />
          {FIZZ.map((f, k) => (
            <circle key={k} className="appalam-fizz" style={{ "--i": k } as CSSProperties} cx={f.x} cy={f.y} r={f.r} />
          ))}
          <g className="appalam-lift">
            <ellipse className="appalam-shadow" cx="122" cy="126" rx="66" ry="64" fill="#5a3409" opacity="0.28" filter="url(#ap-soft)" />
            <path className="appalam-raw" d={RAW} fill="url(#ap-raw)" />
            <g className="appalam-fried">
              <path d={FRIED} fill="url(#ap-fried)" stroke="#e2c58e" strokeWidth="0.8" />
              {GOLD.map((g, k) => (
                <ellipse key={k} cx={g.x} cy={g.y} rx={g.rx} ry={g.ry} transform={`rotate(${g.a} ${g.x} ${g.y})`} fill="#e0ad5c" opacity="0.32" filter="url(#ap-soft)" />
              ))}
              {BLISTERS.map((b, k) => (
                <g key={k} className="appalam-blister" style={{ "--d": `${b.delay}s` } as CSSProperties}>
                  <circle cx={r2(b.x + b.r * 0.25)} cy={r2(b.y + b.r * 0.35)} r={b.r} fill="#cfae74" opacity="0.5" />
                  <circle cx={b.x} cy={b.y} r={b.r} fill="url(#ap-blister)" />
                </g>
              ))}
            </g>
          </g>
        </svg>
        <span className="appalam-photo">
          <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 1024px) 24vw, 80vw" style={{ objectFit: "cover", objectPosition: "50% 38%" }} />
        </span>
      </div>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="bath-btns">
          <button
            type="button"
            className="bath-btn"
            disabled={stage !== 0}
            onClick={() => {
              a.open("appalam-fry");
              a.explore("cooking");
              if (a.audio) chime("sizzle");
            }}
          >
            Into the oil
          </button>
          <button type="button" className="bath-btn" disabled={stage !== 1} onClick={() => a.open("appalam-out")}>
            Lift it out
          </button>
          <button
            type="button"
            className="bath-btn"
            disabled={stage === 0}
            onClick={() => {
              a.open("appalam-fry", false);
              a.open("appalam-out", false);
            }}
          >
            Another
          </button>
        </span>
        <span className="bath-note">{note}</span>
      </figcaption>
    </figure>
  );
}
