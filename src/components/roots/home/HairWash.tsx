"use client";

import { useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import Image from "next/image";
import { rootsPhotos } from "@/content/media";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { ProvTag } from "@/components/roots/home/Prov";

/**
 * The hibiscus hair wash, as it goes through the day. In the morning, in Thatha's garden, pick leaves from the
 * branch (`LeafBranch`) — they drop into a steel bowl. By late morning they are on the ammi kal (`HairWash`):
 * drag the stone roller round and back, or press the button, and the leaves give way to a smooth green paste;
 * then the real thing, from her photographs: the bowl picked that morning and the wash ground that afternoon.
 * The leaves on the stone are the ones you picked (a handful if you picked none — nothing waits on anything).
 */

const LEAVES = [
  { x: 52, y: 58, r: -38 },
  { x: 88, y: 40, r: -12 },
  { x: 128, y: 34, r: 18 },
  { x: 166, y: 48, r: 34 },
  { x: 70, y: 96, r: -62 },
  { x: 150, y: 92, r: 58 },
  { x: 112, y: 78, r: 4 },
];
/** Leaves on the stone when none were picked in the garden: a handful, as anyone would bring. */
const HANDFUL = 3;

function Leaf({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path className="hw-leaf" d="M0 0 C10 -6 16 -18 14 -32 L12 -30 L13 -36 C8 -44 2 -48 0 -52 C-2 -48 -8 -44 -13 -36 L-12 -30 L-14 -32 C-16 -18 -10 -6 0 0Z" />
      <path className="hw-vein" d="M0 -2 L0 -48 M0 -14 L8 -22 M0 -14 L-8 -22 M0 -26 L7 -33 M0 -26 L-7 -33" />
    </g>
  );
}

/** Thatha's hibiscus, a branch of it: pick its leaves for the afternoon's hair wash. */
export function LeafBranch({ title, note, ahead }: { title: string; note: string; ahead: string }) {
  const a = useAtlas();
  const leavesIn = a.leaves;
  const pick = (i: number) => {
    if (a.opened[`leaf-${i}`]) return;
    a.open(`leaf-${i}`);
    a.gatherLeaf();
    a.explore("hibiscus-leaves");
  };
  return (
    <figure className="hw-station hw-garden">
      <svg className="hw-branch" viewBox="0 0 220 170" role="group" aria-label="Pick hibiscus leaves">
        <path className="hw-stem" d="M14 160 C60 120 90 90 110 70 C130 50 170 30 210 20 M110 70 C100 50 92 40 88 30 M110 70 C140 72 160 80 180 96" />
        {LEAVES.map((l, i) => {
          const picked = !!a.opened[`leaf-${i}`];
          return (
            <g key={i} className="hw-pick" data-picked={picked || undefined} style={{ "--tx": `${118 - l.x}px`, "--ty": `${150 - l.y}px` } as CSSProperties}>
              <g
                role="button"
                tabIndex={picked ? -1 : 0}
                aria-label={picked ? "Leaf gathered" : "Pick this leaf"}
                onClick={() => pick(i)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return;
                  e.preventDefault();
                  pick(i);
                }}
              >
                <Leaf {...l} />
              </g>
            </g>
          );
        })}
        {/* The steel bowl they go into. */}
        <g transform="translate(118 150)">
          <ellipse className="hw-bowl" rx="34" ry="12" />
          <ellipse className="hw-bowl-rim" rx="34" ry="12" />
          {Array.from({ length: Math.min(leavesIn, 7) }, (_, k) => (
            <Leaf key={k} x={-18 + k * 6} y={2 - (k % 2) * 3} r={-70 + k * 22} s={0.42} />
          ))}
        </g>
      </svg>
      <figcaption className="tray-cap">
        <span className="bath-title">{title}</span>
        <span className="hw-count" aria-live="polite">
          {leavesIn ? `${leavesIn} gathered` : ""}
        </span>
        <span className="bath-note">{note}</span>
        {leavesIn > 0 && (
          <a className="hw-ahead" href="#home-wash">
            {ahead} <span aria-hidden>↓</span>
          </a>
        )}
      </figcaption>
    </figure>
  );
}

export function HairWash({ labels }: { labels: { grind: string; ready: string; grindBtn: string; picked: string; paste: string; from: string; none: string; noneLink: string } }) {
  const a = useAtlas();
  const leavesIn = a.leaves;
  const [grind, setGrind] = useState(() => (a.opened["hairwash-ground"] ? 1 : 0));
  const roller = useRef<SVGGElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const stone = useRef<SVGSVGElement>(null);

  const add = (d: number) => {
    setGrind((g) => {
      const n = Math.min(1, g + d);
      if (n >= 1 && g < 1) {
        a.open("hairwash-ground");
        a.explore("hair-wash");
      }
      return n;
    });
  };
  const onMove = (e: RPointerEvent<SVGSVGElement>) => {
    const svg = stone.current;
    if (!svg || e.buttons === 0) {
      last.current = null;
      return;
    }
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 240;
    const y = ((e.clientY - r.top) / r.height) * 160;
    roller.current?.setAttribute("transform", `translate(${Math.max(40, Math.min(200, x)).toFixed(1)} ${Math.max(40, Math.min(120, y)).toFixed(1)})`);
    if (last.current) add(Math.hypot(x - last.current.x, y - last.current.y) / 1400);
    last.current = { x, y };
  };

  const onStone = leavesIn || HANDFUL;
  const leavesOnStone = grind < 1 ? Math.min(onStone, 8) : 0;
  return (
    <div className="hw hw-wash">
      {/* 1 · The grinding stone, with the morning's leaves on it */}
      <figure className="hw-station" data-leaves={leavesIn}>
        <ProvTag kind="remembered" />
        <svg ref={stone} className="hw-stone" viewBox="0 0 240 160" onPointerMove={onMove} onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), onMove(e))} onPointerUp={() => (last.current = null)} aria-hidden>
          <defs>
            <filter id="hw-granite">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
              <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.33  0 0 0 0 0.31  0 0 0 0.55 0" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
            <filter id="hw-paste">
              <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="9" />
              <feDisplacementMap in="SourceGraphic" scale="14" />
            </filter>
            <radialGradient id="hw-green" cx="0.45" cy="0.4" r="0.7">
              <stop offset="0" stopColor="#7a9a2a" />
              <stop offset="0.7" stopColor="#4f6e18" />
              <stop offset="1" stopColor="#38510f" />
            </radialGradient>
          </defs>
          <rect x="12" y="14" width="216" height="132" rx="22" className="hw-slab" />
          <rect x="12" y="14" width="216" height="132" rx="22" filter="url(#hw-granite)" />
          <ellipse cx="120" cy="80" rx={14 + grind * 72} ry={10 + grind * 46} fill="url(#hw-green)" filter="url(#hw-paste)" opacity={0.25 + grind * 0.75} />
          {Array.from({ length: leavesOnStone }, (_, k) => (
            <Leaf key={k} x={62 + (k % 4) * 34} y={70 + Math.floor(k / 4) * 24} r={-50 + k * 37} s={(1 - grind) * 0.8 + 0.05} />
          ))}
          <g ref={roller} transform="translate(120 80)">
            <rect x="-14" y="-52" width="28" height="104" rx="13" className="hw-roller" />
            <rect x="-14" y="-52" width="28" height="104" rx="13" filter="url(#hw-granite)" />
          </g>
        </svg>
        <figcaption className="hw-cap">
          {labels.grind}
          <button
            type="button"
            className="hw-btn"
            onClick={() => {
              add(0.34);
              if (a.audio) chime("page");
            }}
            disabled={grind >= 1}
          >
            {grind >= 1 ? "Ground" : labels.grindBtn}
          </button>
          {grind >= 1 && (
            <button
              type="button"
              className="hw-btn"
              onClick={() => {
                setGrind(0);
                a.open("hairwash-ground", false);
              }}
            >
              Again
            </button>
          )}
          <span className="hw-meter" aria-hidden style={{ "--g": grind } as CSSProperties} />
          <span className="hw-from" aria-live="polite">
            {leavesIn ? (
              labels.from.replace("{n}", String(leavesIn))
            ) : (
              <>
                {labels.none} <a href="#home-garden">{labels.noneLink}</a>
              </>
            )}
          </span>
        </figcaption>
      </figure>

      {/* 2 · The real thing */}
      <figure className="hw-station hw-real" data-ready={grind >= 1 || undefined}>
        <ProvTag kind="photo" />
        <span className="hw-photo hw-photo-a">
          <Image src={rootsPhotos["blr-hibiscus-leaves"].src} alt={rootsPhotos["blr-hibiscus-leaves"].alt} fill sizes="(min-width: 1024px) 22vw, 45vw" style={{ objectFit: "cover" }} />
          <span className="hw-photo-cap">{labels.picked}</span>
        </span>
        <span className="hw-photo hw-photo-b">
          <Image src={rootsPhotos["blr-hairwash-paste"].src} alt={rootsPhotos["blr-hairwash-paste"].alt} fill sizes="(min-width: 1024px) 22vw, 45vw" style={{ objectFit: "cover" }} />
          <span className="hw-photo-cap">{labels.paste}</span>
        </span>
        <figcaption className="hw-cap">{labels.ready}</figcaption>
      </figure>
    </div>
  );
}
