"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { PhotoButton } from "@/components/roots/Viewer";
import { ProvTag } from "@/components/roots/home/Prov";
import { XpButton } from "./Xp";
import type { PartId } from "./bananaGeo";
import { rootsPhotos, type RootsPhotoId } from "@/content/media";

/**
 * What each part of the banana plant is, and how it is used — said plainly, and only what is well known: the
 * flower, the stem's core and the fruit are cooked; the leaf serves the meal; the fibre makes string; the peel
 * goes back to the soil. Not every part is food, and nothing here is medicine. Romanized names only.
 * Each part has a small thing to do: clean a floret, cut the core into rounds, slice chips, ripen a hand, peel
 * one, twist fibre into string.
 */

/** Which lenses a part belongs to: k kitchen, h household, c culture, f farming. */
export const PART_INFO: Record<PartId, { name: string; local?: string; short: string; lenses: string; line: string; photos?: RootsPhotoId[] }> = {
  leaf: {
    name: "The leaf",
    local: "vazhai ilai",
    short: "Leaf",
    lenses: "k h c",
    line: "Each new leaf comes up from the heart of the plant as a tight scroll and opens out. The wind tears it along its veins — which is why the older leaves look feathered — and it carries on.",
    photos: ["blr-pooja-lamps", "blr-dosa", "blr-breakfast"],
  },
  flower: {
    name: "The flower",
    local: "vazhaipoo",
    short: "Flower",
    lenses: "k",
    line: "The flower stalk grows up through the middle of the pseudostem and hangs down. Its first flowers become the bananas; the purple bud at the end keeps opening, one bract at a time, over rows of small male flowers.",
  },
  stem: {
    name: "The pseudostem",
    local: "its core: vazhaithandu",
    short: "Stem",
    lenses: "k h",
    line: "Not a trunk, and not wood: the banana is a giant herb. What stands up is leaf sheaths wrapped tightly round one another, carrying the leaves. Cut across, the rings show — and at the centre, the pale, tender core.",
  },
  raw: {
    name: "Raw bananas",
    local: "vazhakkai",
    short: "Raw fruit",
    lenses: "k c f",
    line: "The fruit grows in hands, one above the next, each banana turning up toward the light. Cooking bananas are used green.",
    photos: ["blr-snacks"],
  },
  ripe: {
    name: "Ripe bananas",
    local: "vazhaipazham",
    short: "Ripe fruit",
    lenses: "k c",
    line: "A bunch is cut while it is still green, and ripens off the plant: green, then yellow, then speckled and at its sweetest. Eaten as they are, mashed into sweets — and offered in pooja.",
    photos: ["thiruvanaikaval-bananas", "blr-fruit-cart", "blr-offering"],
  },
  peel: {
    name: "The peel",
    short: "Peel",
    lenses: "h f",
    line: "Back to the soil: peels, like old leaves and spent stems, go to the compost — and feed the plants that come next.",
  },
  fibre: {
    name: "The fibre",
    local: "vazhai naar",
    short: "Fibre",
    lenses: "h c",
    line: "Strips of the outer sheaths are dried and twisted into string — traditionally used to tie flowers into strings, and woven into mats, bags and rope.",
  },
  corm: {
    name: "The corm and its suckers",
    short: "Corm & suckers",
    lenses: "f",
    line: "The true stem is underground: the corm. Roots grow from it, and so do suckers — new shoots that become the next plants. Each pseudostem flowers and fruits only once; after the harvest it is cut down and a sucker carries on. Cultivated bananas have no seeds: they are grown from suckers.",
    photos: ["blr-banana-pot", "blr-banana-pot-2"],
  },
  roots: {
    name: "The roots",
    short: "Roots",
    lenses: "f",
    line: "Many fine roots, growing out from the corm — shallow and spreading wide. The plant wants rich, moist soil, and a strong wind can lean it over.",
  },
};

export type Lens = "whole" | "anatomy" | "kitchen" | "household" | "culture" | "farm" | "uses";
export const LENSES: { id: Lens; label: string; key?: string; line: string }[] = [
  { id: "whole", label: "The whole plant", line: "One plant, from the soil to the tips of its leaves. Touch any part of it." },
  { id: "anatomy", label: "Its anatomy", line: "What each part is — the banana is not a tree but a giant herb, its true stem underground." },
  { id: "kitchen", label: "In the kitchen", key: "k", line: "The flower, the stem's core and the fruit, raw and ripe, are cooked and eaten; the leaf serves the meal. Not every part is food." },
  { id: "household", label: "In the house", key: "h", line: "Leaves to serve and wrap food in, the fibre for string, and the peel and old leaves back to the compost." },
  { id: "culture", label: "At festivals and pooja", key: "c", line: "Leaves for a festive meal and to dress the shrine, bananas for the offering, and whole plants, fruit and all, tied at the doorway for weddings and festivals." },
  { id: "farm", label: "In the field", key: "f", line: "Grown from suckers, not seeds; each stem fruits once and is cut down, and the corm carries the plant on." },
  { id: "uses", label: "One plant, many uses", line: "Every part of it leads somewhere in the house." },
];

/** Where the plant leads in the house — the finale's cards, and links in the panel. */
export const DESTINATIONS: { id: string; href: string; label: string; from: PartId[]; at: [number, number] }[] = [
  { id: "meal", href: "#banana-leaf", label: "The banana-leaf meal", from: ["leaf"], at: [0.12, 0.08] },
  { id: "kitchen", href: "#home-kitchen", label: "Paati's kitchen", from: ["flower", "stem", "raw"], at: [0.86, 0.08] },
  { id: "pooja", href: "#home-pooja", label: "The pooja room", from: ["ripe", "leaf"], at: [0.9, 0.4] },
  { id: "offering", href: "#offering", label: "The offering", from: ["ripe"], at: [0.9, 0.58] },
  { id: "strings", href: "#home-garden", label: "Flower strings", from: ["fibre"], at: [0.08, 0.5] },
  { id: "soil", href: "#banana-plant", label: "Back to the soil", from: ["peel"], at: [0.5, 0.97] },
];

/* -------------------------------------------------------------------------------------- */

function Photos({ ids }: { ids: readonly RootsPhotoId[] }) {
  return (
    <div className="bp-photos">
      <ul>
        {ids.map((id) => (
          <li key={id} className="bp-photo">
            <PhotoButton id={id} caption={rootsPhotos[id].caption} sizes="(min-width: 1024px) 12vw, 30vw" />
            <span className="bp-photo-cap">{rootsPhotos[id].caption}</span>
          </li>
        ))}
      </ul>
      <ProvTag kind="photo" text="My photographs" />
    </div>
  );
}

function Mini({ children, label, className }: { children: ReactNode; label: string; className?: string }) {
  return (
    <svg className={`bp-mini${className ? ` ${className}` : ""}`} viewBox="0 0 360 190" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

/* ----------------------------------------------------------------- leaf: four uses */

const LEAF_USES = [
  { id: "serve", label: "Serve", line: "A meal is served on it — rice, sambar, rasam and the rest on one green leaf." },
  { id: "wrap", label: "Wrap", line: "Food is wrapped in it to carry, and it keeps fresh inside, tied with banana fibre." },
  { id: "steam", label: "Steam", line: "Some dishes and sweets are steamed in a fold of leaf, and take on its fragrance." },
  { id: "dress", label: "Decorate", line: "At festivals and weddings whole banana plants are tied at the doorway, and leaves line the shrine." },
] as const;

function LeafVeins({ x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }) {
  let d = "";
  for (let x = x0 + 8; x < x1; x += 9) d += `M${x} ${y0}l${-6} ${y1 - y0}`;
  return <path d={d} className="bp-mini-vein" />;
}

function LeafUses() {
  const [use, setUse] = useState<(typeof LEAF_USES)[number]["id"]>("serve");
  const a = useAtlas();
  const cur = LEAF_USES.find((u) => u.id === use)!;
  return (
    <div className="bp-use">
      <div className="bp-tabs" role="group" aria-label="What the leaf is used for">
        {LEAF_USES.map((u) => (
          <XpButton
            key={u.id}
            pressed={use === u.id}
            onClick={() => {
              setUse(u.id);
              if (a.audio) chime("rustle");
            }}
          >
            {u.label}
          </XpButton>
        ))}
      </div>
      <Mini label={`The banana leaf: ${cur.line}`} className="bp-mini-leaf">
        <defs>
          <linearGradient id="bpm-leaf" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7fb04a" />
            <stop offset="0.55" stopColor="#4f8a2f" />
            <stop offset="1" stopColor="#3a6e24" />
          </linearGradient>
          <radialGradient id="bpm-rice" cx="0.45" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#fffdf6" />
            <stop offset="1" stopColor="#e9e1cc" />
          </radialGradient>
          <linearGradient id="bpm-steel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8b9096" />
            <stop offset="0.35" stopColor="#e9edf0" />
            <stop offset="0.6" stopColor="#aab0b6" />
            <stop offset="1" stopColor="#71767c" />
          </linearGradient>
        </defs>
        <g className="bp-scene" data-on={use === "serve" || undefined}>
          <path d="M14 46 C120 26 250 24 346 40 L346 170 C250 182 120 182 14 170Z" fill="url(#bpm-leaf)" />
          <path d="M14 46 C120 26 250 24 346 40" stroke="#cfe39a" strokeWidth="5" fill="none" />
          <LeafVeins x0={14} x1={346} y0={44} y1={172} />
          <ellipse cx="186" cy="124" rx="56" ry="27" fill="url(#bpm-rice)" />
          <ellipse cx="196" cy="120" rx="26" ry="12" fill="#b9571f" opacity="0.92" />
          <ellipse cx="190" cy="117" rx="9" ry="3" fill="#e08a3c" opacity="0.6" />
          <ellipse cx="86" cy="78" rx="24" ry="11" fill="#6c8f2a" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={70 + i * 6} y={72 + (i % 2) * 6} width="5" height="3" rx="1" fill={i % 2 ? "#f6f1df" : "#9fbf3a"} />
          ))}
          <ellipse cx="146" cy="70" rx="20" ry="10" fill="#c8b25a" />
          <ellipse cx="44" cy="120" rx="12" ry="8" fill="#b3261b" />
          <circle cx="292" cy="118" r="30" fill="#f3dfaa" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <circle key={i} cx={278 + ((i * 13) % 30)} cy={104 + ((i * 17) % 28)} r={2.4 + (i % 3)} fill="none" stroke="#d9b56c" strokeWidth="1.2" />
          ))}
          <ellipse cx="240" cy="74" rx="17" ry="9" fill="#e7d0a0" />
        </g>
        <g className="bp-scene" data-on={use === "wrap" || undefined}>
          <path d="M110 56 L250 56 L270 150 L90 150Z" fill="url(#bpm-leaf)" />
          <path d="M110 56 L180 104 L250 56" fill="#5d9637" stroke="#cfe39a" strokeWidth="1.2" />
          <path d="M90 150 L180 108 L270 150" fill="#467f2b" />
          <LeafVeins x0={96} x1={262} y0={60} y1={148} />
          <path d="M100 100 C150 96 210 96 262 100" stroke="#d8b66a" strokeWidth="3" fill="none" />
          <path d="M180 56 C178 90 178 120 180 150" stroke="#d8b66a" strokeWidth="3" fill="none" />
          <path d="M180 100 c-16 -14 -26 -2 -14 6 c-14 10 4 18 14 -6 c10 24 28 16 14 6 c12 -8 2 -20 -14 -6Z" fill="#e3c27a" stroke="#b8924a" strokeWidth="1" />
        </g>
        <g className="bp-scene" data-on={use === "steam" || undefined}>
          <path d="M84 96 C84 84 276 84 276 96 L266 170 C246 182 114 182 94 170Z" fill="url(#bpm-steel)" />
          <ellipse cx="180" cy="96" rx="96" ry="13" fill="#4b5157" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${116 + i * 46} 98 l18 -22 l30 0 l-6 24Z`} fill={i === 1 ? "#5d9637" : "#4f8a2f"} stroke="#cfe39a" strokeWidth="1" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <path key={i} className="bp-steam" style={{ "--i": i } as CSSProperties} d={`M${128 + i * 34} 70 c-10 -14 10 -22 0 -36 c-8 -12 6 -18 2 -28`} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          ))}
        </g>
        <g className="bp-scene" data-on={use === "dress" || undefined}>
          <rect x="128" y="40" width="104" height="140" rx="4" fill="#5b3a22" />
          <rect x="140" y="52" width="80" height="128" fill="#2a1a12" />
          <path d="M140 52 h80 v128 h-80Z" fill="none" stroke="#e8c27a" strokeOpacity="0.4" />
          <path d="M118 42 C160 58 200 58 242 42" stroke="#3f6b22" strokeWidth="2" fill="none" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${124 + i * 14} ${46 + Math.round(Math.sin((i / 8) * Math.PI) * 9)} q3 14 -2 22 q-6 -10 2 -22Z`} fill="#4f8a2f" />
          ))}
          {[86, 274].map((x, k) => (
            <g key={x}>
              <path d={`M${x - 6} 182 L${x - 4} 70 L${x + 4} 70 L${x + 6} 182Z`} fill="#6d8f3a" />
              <path d={`M${x} 72 C${x + (k ? -40 : 40)} 40 ${x + (k ? -60 : 60)} 50 ${x + (k ? -72 : 72)} 68 C${x + (k ? -50 : 50)} 64 ${x + (k ? -24 : 24)} 70 ${x} 76Z`} fill="#4f8a2f" />
              <path d={`M${x} 70 C${x + (k ? 30 : -30)} 30 ${x + (k ? 50 : -50)} 24 ${x + (k ? 64 : -64)} 30 C${x + (k ? 44 : -44)} 40 ${x + (k ? 20 : -20)} 56 ${x} 72Z`} fill="#5d9637" />
              <path d={`M${x} 74 C${x - 4} 40 ${x + 2} 20 ${x + 6} 8 C${x + 8} 26 ${x + 6} 50 ${x + 2} 74Z`} fill="#77a944" />
              {[0, 1, 2].map((h) => (
                <path key={h} d={`M${x + (k ? -6 : 6)} ${110 + h * 12} q${k ? -14 : 14} -2 ${k ? -18 : 18} -12`} stroke="#8fb33e" strokeWidth="5" strokeLinecap="round" fill="none" />
              ))}
            </g>
          ))}
          <path d="M150 184 c10 -8 20 -8 30 0 c10 -8 20 -8 30 0" stroke="#f7efdf" strokeWidth="1.4" fill="none" />
        </g>
      </Mini>
      <p className="xp-note">{cur.line}</p>
    </div>
  );
}

/* ------------------------------------------------- flower: cleaning a floret */

function FloretPrep() {
  const a = useAtlas();
  const pistil = !!a.opened["bp-floret-pistil"];
  const petal = !!a.opened["bp-floret-petal"];
  const chopped = !!a.opened["bp-floret-chopped"];
  return (
    <div className="bp-use">
      <Mini label={chopped ? "Chopped banana flower in a bowl of buttermilk" : "One floret of the banana flower, magnified: its tube, the hard pistil, and the papery petal"} className="bp-mini-floret">
        <g className="bp-scene" data-on={!chopped || undefined}>
          <path d="M48 96 C60 84 228 78 280 86 C300 90 304 104 280 108 C228 116 60 110 48 96Z" fill="#f2e2a6" stroke="#c9ad5d" strokeWidth="1.2" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${70 + i * 40} 88 C${90 + i * 40} 92 ${90 + i * 40} 102 ${70 + i * 40} 106`} fill="none" stroke="#d8c27a" strokeWidth="0.8" />
          ))}
          <path d="M280 86 l18 -6 l4 10 l-6 12 l-16 6" fill="#f7d36a" stroke="#c9a03d" strokeWidth="1" />
          <g className="bp-pistil" data-out={pistil || undefined}>
            <path d="M40 98 C120 96 230 94 322 92" stroke="#c7a85a" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <ellipse cx="326" cy="92" rx="7" ry="6" fill="#a8873f" />
          </g>
          <g className="bp-petal" data-out={petal || undefined}>
            <path d="M60 112 C110 132 220 132 270 116 C240 140 120 146 64 124Z" fill="#fffbee" opacity="0.72" stroke="#e7dcc0" strokeWidth="1" />
          </g>
        </g>
        <g className="bp-scene" data-on={chopped || undefined}>
          <ellipse cx="180" cy="118" rx="120" ry="40" fill="#d9dde0" />
          <ellipse cx="180" cy="110" rx="112" ry="32" fill="#f7f4ea" />
          {Array.from({ length: 34 }, (_, i) => (
            <rect key={i} x={92 + ((i * 37) % 176)} y={96 + ((i * 23) % 26)} width={7 + (i % 3) * 2} height="3" rx="1.4" fill={i % 4 ? "#ead9a0" : "#c9b77a"} transform={`rotate(${(i * 47) % 180} ${96 + ((i * 37) % 176)} ${97 + ((i * 23) % 26)})`} />
          ))}
        </g>
      </Mini>
      <div className="xp-btns">
        {!chopped ? (
          <>
            <XpButton pressed={pistil} disabled={pistil} onClick={() => a.open("bp-floret-pistil")}>
              Pull out the hard pistil
            </XpButton>
            <XpButton pressed={petal} disabled={petal} onClick={() => a.open("bp-floret-petal")}>
              Pull off the papery petal
            </XpButton>
            <XpButton primary disabled={!(pistil && petal)} onClick={() => a.open("bp-floret-chopped")}>
              Chop, into buttermilk
            </XpButton>
          </>
        ) : (
          <XpButton
            onClick={() => {
              a.open("bp-floret-pistil", false);
              a.open("bp-floret-petal", false);
              a.open("bp-floret-chopped", false);
            }}
          >
            Clean another
          </XpButton>
        )}
      </div>
      <p className="xp-note">
        {chopped
          ? "Kept in buttermilk or water so it doesn't darken, then cooked — vazhaipoo poriyal, usili, or vadai."
          : "Every floret is cleaned before cooking: the hard pistil and the papery petal come out, the rest is chopped."}
      </p>
    </div>
  );
}

/* --------------------------------------------------- stem: the core, in rounds */

function CorePrep() {
  const a = useAtlas();
  const cut = !!a.opened["bp-core-cut"];
  const threads = !!a.opened["bp-core-threads"];
  return (
    <div className="bp-use">
      <Mini label={cut ? "The stem's core cut into rounds, its fine threads pulled away" : "A length of the stem's pale core, on a board"} className="bp-mini-core" >
        <rect x="24" y="128" width="312" height="34" rx="8" fill="#b98a55" />
        <rect x="24" y="128" width="312" height="6" rx="3" fill="#d4a86e" />
        <g className="bp-scene" data-on={!cut || undefined}>
          <rect x="70" y="92" width="220" height="40" rx="20" fill="#f1efd8" stroke="#cfd0a8" />
          <ellipse cx="290" cy="112" rx="10" ry="20" fill="#e3e6c3" stroke="#bfc59a" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M76 ${100 + i * 8} H284`} stroke="#dfe0bd" strokeWidth="1" />
          ))}
        </g>
        <g className="bp-scene" data-on={cut || undefined}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <g key={i} transform={`translate(${66 + i * 38} ${110 - (i % 2) * 6})`}>
              <ellipse rx="15" ry="19" fill="#f1efd8" stroke="#c9cba0" />
              <ellipse rx="9" ry="12" fill="none" stroke="#dcdcb4" />
              {[0, 1, 2, 3, 4].map((k) => (
                <circle key={k} cx={Math.round(Math.cos(k * 1.3) * 6)} cy={Math.round(Math.sin(k * 1.3) * 8)} r="1" fill="#cfd0a8" />
              ))}
            </g>
          ))}
          <g className="bp-corethreads" data-out={threads || undefined}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <path key={i} d={`M${60 + i * 38} 104 c10 -10 -6 -18 6 -30 c8 -8 -4 -16 4 -24`} stroke="#fffdf2" strokeWidth="1.4" fill="none" />
            ))}
          </g>
        </g>
      </Mini>
      <div className="xp-btns">
        <XpButton pressed={cut} disabled={cut} onClick={() => a.open("bp-core-cut")}>
          Cut it into rounds
        </XpButton>
        <XpButton pressed={threads} disabled={!cut || threads} onClick={() => a.open("bp-core-threads")}>
          Pull away the threads
        </XpButton>
        {threads && (
          <XpButton
            onClick={() => {
              a.open("bp-core-cut", false);
              a.open("bp-core-threads", false);
            }}
          >
            Again
          </XpButton>
        )}
      </div>
      <p className="xp-note">
        {threads
          ? "Chopped small and kept in buttermilk, the core is cooked as vazhaithandu poriyal or kootu — or juiced."
          : "As the core is cut, fine threads come away with it; they are wound off on a finger as it is chopped."}
      </p>
    </div>
  );
}

/* ----------------------------------------------------------- raw: chips */

function ChipsPrep() {
  const a = useAtlas();
  const [slices, setSlices] = useState(a.opened["bp-chips-fried"] ? 8 : 0);
  const fried = !!a.opened["bp-chips-fried"];
  const drag = useRef<{ y: number } | null>(null);
  const slice = () => {
    setSlices((n) => {
      if (n >= 8) return n;
      if (a.audio) chime("crunch");
      return n + 1;
    });
  };
  const len = 210 - slices * 18;
  return (
    <div className="bp-use">
      <Mini label={fried ? "Banana chips, fried golden in a kadai" : `A raw banana on a board, ${slices} slices cut`} className="bp-mini-chips">
        <defs>
          <radialGradient id="bpm-oil" cx="0.5" cy="0.45" r="0.6">
            <stop offset="0" stopColor="#c9962e" />
            <stop offset="1" stopColor="#7a5418" />
          </radialGradient>
        </defs>
        <g className="bp-scene" data-on={!fried || undefined}>
          <rect x="18" y="122" width="324" height="40" rx="10" fill="#b98a55" />
          <rect x="18" y="122" width="324" height="7" rx="3" fill="#d4a86e" />
          {slices < 8 && (
            <g
              className="bp-chips-fruit"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { y: e.clientY };
              }}
              onPointerMove={(e) => {
                if (!drag.current) return;
                if (e.clientY - drag.current.y > 22) {
                  drag.current.y = e.clientY;
                  slice();
                }
              }}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
            >
              <path d={`M${300 - len} 100 C${300 - len} 86 ${300 - len + 20} 84 ${300 - len + 30} 84 L286 84 C304 86 314 96 312 112 C306 122 296 124 286 122 L${300 - len + 30} 122 C${300 - len + 18} 122 ${300 - len} 116 ${300 - len} 104Z`} fill="#eef0c9" stroke="#b9c48a" />
              <path d={`M${300 - len + 10} 94 H296`} stroke="#d9e0a8" strokeWidth="1.2" />
              <ellipse cx={300 - len + 2} cy="103" rx="5" ry="18" fill="#f6f6dc" stroke="#c9cf9a" />
            </g>
          )}
          {Array.from({ length: slices }, (_, i) => (
            <ellipse key={i} className="bp-chip-raw" cx={36 + (i % 4) * 22} cy={108 - Math.floor(i / 4) * 12} rx="10" ry="9" fill="#f3f3d6" stroke="#c9cf9a" />
          ))}
          <path className="bp-knife" d={`M${300 - len - 6} 40 L${300 - len - 2} 100 L${300 - len + 4} 100 L${300 - len + 2} 40Z`} fill="#c9ced3" stroke="#8b9096" />
          <rect x={300 - len - 8} y="22" width="12" height="22" rx="3" fill="#5b3a22" />
        </g>
        <g className="bp-scene" data-on={fried || undefined}>
          <ellipse cx="180" cy="112" rx="150" ry="58" fill="#3a3d42" />
          <ellipse cx="180" cy="106" rx="138" ry="48" fill="url(#bpm-oil)" />
          {Array.from({ length: 18 }, (_, i) => (
            <ellipse key={i} className="bp-chip-gold" style={{ "--i": i } as CSSProperties} cx={70 + ((i * 53) % 220)} cy={84 + ((i * 29) % 44)} rx="12" ry="10" fill="#f1c34a" stroke="#c98b22" />
          ))}
        </g>
      </Mini>
      <div className="xp-btns">
        {!fried ? (
          <>
            <XpButton disabled={slices >= 8} onClick={slice}>
              Slice {slices ? `(${slices})` : ""}
            </XpButton>
            <XpButton
              primary
              disabled={slices < 5}
              onClick={() => {
                a.open("bp-chips-fried");
                if (a.audio) chime("sizzle");
              }}
            >
              Fry them in coconut oil
            </XpButton>
          </>
        ) : (
          <XpButton
            onClick={() => {
              a.open("bp-chips-fried", false);
              setSlices(0);
            }}
          >
            Make more
          </XpButton>
        )}
      </div>
      <p className="xp-note">
        {fried
          ? "Banana chips — thin, crisp and golden. Vazhakkai is also cubed for poriyal, and dipped in batter for bajji."
          : "Drag down across the banana to slice it thin — or press Slice."}
      </p>
    </div>
  );
}

/* ------------------------------------------------- ripe: ripening, the offering */

const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
};
const ripeColor = (r: number) => (r < 0.5 ? mix("#6f9a35", "#e9c93a", r / 0.5) : mix("#e9c93a", "#e3ae2c", (r - 0.5) / 0.5));
const SPECKS = Array.from({ length: 26 }, (_, i) => ({ f: i % 4, t: ((i * 37) % 100) / 100, o: ((i * 53) % 10) / 10 }));

function BananaHand({ ripe, x = 0, y = 0, s = 1 }: { ripe: number; x?: number; y?: number; s?: number }) {
  const fill = ripeColor(ripe);
  const tip = ripe > 0.4 ? "#4a3a1e" : "#3d4a20";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1, 2, 3].map((i) => {
        const by = 112 - i * 9;
        const bx = 120 + i * 4;
        const tx = 262 + i * 6;
        const ty = 70 - i * 12;
        const d = `M${bx} ${by} C${bx + 50} ${by + 22} ${tx - 50} ${ty + 30} ${tx} ${ty} C${tx + 6} ${ty - 3} ${tx + 8} ${ty - 12} ${tx + 2} ${ty - 14} C${tx - 44} ${ty + 6} ${bx + 44} ${by - 6} ${bx - 2} ${by - 16}Z`;
        return (
          <g key={i}>
            <path d={d} fill={fill} stroke="rgba(60,50,10,0.35)" strokeWidth="1" />
            <path d={`M${bx + 10} ${by - 8} C${bx + 60} ${by + 8} ${tx - 50} ${ty + 14} ${tx - 6} ${ty - 6}`} stroke="rgba(255,255,230,0.5)" strokeWidth="2.4" fill="none" />
            <ellipse cx={tx + 4} cy={ty - 8} rx="3.4" ry="4" fill={tip} />
            {ripe > 0.7 &&
              SPECKS.filter((p) => p.f === i).map((p, k) => (
                <circle key={k} cx={bx + 14 + (tx - bx - 20) * p.t} cy={by - 6 + (ty - by + 4) * p.t + ((k % 3) - 1) * 3} r={1 + p.o * 1.4} fill="#6b4a1c" opacity={Math.min(1, (ripe - 0.7) / 0.25) * (0.5 + p.o * 0.5)} />
              ))}
          </g>
        );
      })}
      <path d="M100 98 C110 92 122 94 130 102 L124 118 C114 116 104 110 100 98Z" fill={ripe > 0.5 ? "#7a6a2a" : "#5d7a2a"} />
    </g>
  );
}

function Ripen() {
  const a = useAtlas();
  const offered = !!a.opened["bp-ripe-offered"];
  const [ripe, setRipe] = useState(offered ? 0.72 : 0.1);
  const stage = ripe < 0.35 ? "Green — firm, for cooking" : ripe < 0.7 ? "Yellow — ripe" : "Speckled — at its sweetest";
  return (
    <div className="bp-use">
      <Mini label={`A hand of bananas: ${stage}`} className="bp-mini-ripe">
        <g className="bp-scene" data-on={!offered || undefined}>
          <BananaHand ripe={ripe} x={-40} y={20} />
        </g>
        <g className="bp-scene" data-on={offered || undefined}>
          <ellipse cx="180" cy="140" rx="150" ry="36" fill="#9a6a22" />
          <ellipse cx="180" cy="134" rx="140" ry="30" fill="#d9a441" />
          <ellipse cx="180" cy="132" rx="118" ry="22" fill="#e9bd5c" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${86 + i * 18} 132 C${70 + i * 18} 112 ${88 + i * 18} 96 ${112 + i * 18} 100 C${110 + i * 18} 116 ${102 + i * 18} 128 ${86 + i * 18} 132Z`} fill="#3f8a2c" stroke="#2d6a1c" />
          ))}
          <ellipse cx="262" cy="118" rx="30" ry="24" fill="#8a5a2c" />
          <ellipse cx="256" cy="112" rx="18" ry="10" fill="#a8743c" opacity="0.6" />
          <BananaHand ripe={Math.max(ripe, 0.6)} x={70} y={44} s={0.62} />
        </g>
      </Mini>
      {!offered && (
        <label className="bp-range">
          <span>How ripe</span>
          <input type="range" min={0} max={100} value={Math.round(ripe * 100)} onChange={(e) => setRipe(+e.currentTarget.value / 100)} aria-valuetext={stage} />
        </label>
      )}
      <p className="xp-status" aria-live="polite">
        {offered ? "On the tray, with betel leaves and a coconut — for the pooja." : stage}
      </p>
      <div className="xp-btns">
        {!offered ? (
          <XpButton primary disabled={ripe < 0.4} onClick={() => a.open("bp-ripe-offered")}>
            Set them on the offering tray
          </XpButton>
        ) : (
          <>
            <a className="xp-link" href="#offering">
              The offering <span aria-hidden>→</span>
            </a>
            <a className="xp-link" href="#alankaram">
              Bananas in the alankaaram <span aria-hidden>→</span>
            </a>
            <XpButton onClick={() => a.open("bp-ripe-offered", false)}>Take them back</XpButton>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------- peel: back to the soil */

function PeelIt({ onSoil }: { onSoil: () => void }) {
  const a = useAtlas();
  const peeled = !!a.opened["bp-peeled"];
  const composted = !!a.opened["bp-composted"];
  return (
    <div className="bp-use">
      <Mini label={composted ? "The peel, on the compost heap" : peeled ? "A banana, peeled" : "A ripe banana"} className="bp-mini-peel">
        <path d="M60 176 C110 150 250 150 300 176Z" fill="#5a3a24" />
        <g className="bp-compost" data-on={composted || undefined}>
          <path d="M96 176 C120 146 240 146 264 176Z" fill="#6f4a2a" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${120 + i * 22} ${162 - (i % 2) * 6} q8 -6 16 0`} stroke={i % 2 ? "#8a6a2a" : "#b0902e"} strokeWidth="3" fill="none" strokeLinecap="round" />
          ))}
        </g>
        <g className="bp-peelgroup" data-out={composted || undefined}>
          <path d="M172 150 C168 120 168 70 176 34 C182 30 188 32 190 36 C192 70 192 120 188 150Z" fill="#fbf2d4" opacity={peeled ? 1 : 0} />
          {[
            { d: "M172 150 C166 118 166 70 176 34 L182 34 C176 70 176 118 180 150Z", o: "176px 112px", r: -58 },
            { d: "M180 150 C176 118 178 70 182 34 L188 36 C190 70 190 118 188 150Z", o: "184px 112px", r: 52 },
            { d: "M176 150 C174 118 176 70 180 36 L184 36 C186 70 186 118 184 150Z", o: "180px 112px", r: 8 },
          ].map((s, i) => (
            <path key={i} className="bp-peelstrip" d={s.d} fill={i === 2 ? "#e9c23a" : "#f0cb3e"} stroke="#a8862a" strokeWidth="0.8" style={{ transformOrigin: s.o, "--r": `${s.r}deg` } as CSSProperties} data-open={peeled || undefined} />
          ))}
          <ellipse cx="180" cy="152" rx="9" ry="5" fill="#6b5a24" />
        </g>
      </Mini>
      <div className="xp-btns">
        <XpButton pressed={peeled} disabled={peeled} onClick={() => a.open("bp-peeled")}>
          Peel it
        </XpButton>
        <XpButton
          pressed={composted}
          disabled={!peeled || composted}
          onClick={() => {
            a.open("bp-composted");
            if (a.audio) chime("rustle");
          }}
        >
          The peel to the compost
        </XpButton>
        {composted && (
          <>
            <XpButton onClick={onSoil}>To the corm and its suckers</XpButton>
            <XpButton
              onClick={() => {
                a.open("bp-peeled", false);
                a.open("bp-composted", false);
              }}
            >
              Again
            </XpButton>
          </>
        )}
      </div>
      <p className="xp-note">{composted ? "Back to the soil — the compost feeds the next plants, and the corm sends up new suckers." : "Peels and old leaves aren't wasted: they go back to the garden."}</p>
    </div>
  );
}

/* --------------------------------------------- fibre: strip, dry, twist, string */

function FibreTwist() {
  const a = useAtlas();
  const stripped = !!a.opened["bp-fibre-stripped"];
  const [twist, setTwist] = useState(a.opened["bp-fibre-twisted"] ? 1 : 0);
  const twisted = twist >= 1;
  const strung = !!a.opened["bp-fibre-strung"];
  const last = useRef<{ x: number; y: number } | null>(null);
  const addTwist = (v: number) =>
    setTwist((t) => {
      const n = Math.min(1, t + v);
      if (n >= 1 && t < 1) a.open("bp-fibre-twisted");
      return n;
    });
  // The cord: two strands wound round each other; the more it's twisted, the tighter the turns.
  const turns = 3 + twist * 9;
  const cord = (phase: number) => {
    let d = "M40 96";
    for (let i = 1; i <= 64; i++) {
      const x = 40 + i * 4.4;
      const y = 96 + Math.sin((i / 64) * turns * Math.PI * 2 + phase) * (6 - twist * 2.2);
      d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d;
  };
  return (
    <div className="bp-use">
      <Mini label={strung ? "A string of jasmine buds, tied on banana fibre" : twisted ? "Banana fibre twisted into string" : stripped ? "A strip of sheath split into fibres, drying" : "A strip of the banana stem's outer sheath"} className="bp-mini-fibre">
        <g className="bp-scene" data-on={!twisted || undefined}>
          {!stripped ? (
            <g>
              <path d="M40 80 C140 74 240 74 322 80 L322 112 C240 118 140 118 40 112Z" fill="#dfe6b8" stroke="#b8c48a" />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path key={i} d={`M44 ${86 + i * 4.4} C140 ${82 + i * 4.4} 240 ${82 + i * 4.4} 318 ${86 + i * 4.4}`} stroke="#c8d29a" strokeWidth="0.9" fill="none" />
              ))}
            </g>
          ) : (
            <g
              className="bp-strands"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                last.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerMove={(e) => {
                if (!last.current) return;
                const d = Math.hypot(e.clientX - last.current.x, e.clientY - last.current.y);
                last.current = { x: e.clientX, y: e.clientY };
                addTwist(d / 900);
              }}
              onPointerUp={() => (last.current = null)}
              onPointerCancel={() => (last.current = null)}
            >
              {Array.from({ length: 11 }, (_, i) => (
                <path key={i} className="bp-strand" style={{ "--i": i } as CSSProperties} d={`M40 ${70 + i * 5.6} C140 ${66 + i * 5.6 + (i % 3) * 3} 240 ${66 + i * 5.6 - (i % 2) * 3} 322 ${70 + i * 5.6}`} fill="none" strokeWidth="2" strokeLinecap="round" />
              ))}
            </g>
          )}
        </g>
        <g className="bp-scene" data-on={twisted || undefined}>
          <path d={cord(0)} stroke="#c9a356" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d={cord(Math.PI)} stroke="#e3c27a" strokeWidth="4" fill="none" strokeLinecap="round" />
          {strung &&
            Array.from({ length: 13 }, (_, i) => (
              <g key={i} className="bp-jasmine" style={{ "--i": i } as CSSProperties} transform={`translate(${52 + i * 21} ${96}) rotate(${i % 2 ? 24 : -24})`}>
                <path d="M0 0 C-4 -6 -4 -16 0 -22 C4 -16 4 -6 0 0Z" fill="#fffdf4" stroke="#e7e0c8" strokeWidth="0.8" />
                <path d="M0 0 C-3 4 -2 8 0 10 C2 8 3 4 0 0Z" fill="#9fbf5a" />
              </g>
            ))}
        </g>
      </Mini>
      <div className="xp-btns">
        <XpButton pressed={stripped} disabled={stripped} onClick={() => a.open("bp-fibre-stripped")}>
          Strip it into fibres
        </XpButton>
        <XpButton disabled={!stripped || twisted} onClick={() => addTwist(0.34)}>
          {twisted ? "Twisted" : `Twist${twist > 0 ? ` (${Math.round(twist * 100)}%)` : ""}`}
        </XpButton>
        <XpButton
          primary
          pressed={strung}
          disabled={!twisted || strung}
          onClick={() => {
            a.open("bp-fibre-strung");
            if (a.audio) chime("rustle");
          }}
        >
          String jasmine on it
        </XpButton>
        {strung && (
          <XpButton
            onClick={() => {
              a.open("bp-fibre-stripped", false);
              a.open("bp-fibre-twisted", false);
              a.open("bp-fibre-strung", false);
              setTwist(0);
            }}
          >
            Again
          </XpButton>
        )}
      </div>
      <p className="xp-note">
        {strung
          ? "Banana fibre string — strong, and it doesn't cut the stems: flowers are tied into strings with it."
          : stripped
            ? "Drag over the fibres, round and round, to twist them — or press Twist."
            : "The outer sheaths are split into fine strips and dried."}
      </p>
    </div>
  );
}

/* ---------------------------------------------- corm: a sucker carries the plant on */

export const CYCLE = ["A sucker rises from the corm", "After the harvest, the old stem is cut", "The sucker grows on, as the next plant"] as const;

function Cycle({ cycle, setCycle }: { cycle: number; setCycle: (n: number) => void }) {
  return (
    <div className="bp-use">
      <ol className="xp-steps" aria-label="How a banana plant carries on">
        {CYCLE.map((c, i) => (
          <li key={c}>
            <button type="button" className="xp-step" data-state={i < cycle ? "done" : i === cycle ? "now" : "later"} aria-pressed={cycle > i} onClick={() => setCycle(i + 1)}>
              <span className="xp-step-n" aria-hidden>
                {i < cycle ? "✓" : i + 1}
              </span>
              {c}
            </button>
          </li>
        ))}
      </ol>
      {cycle > 0 && (
        <div className="xp-btns">
          <XpButton onClick={() => setCycle(0)}>Back to the start</XpButton>
        </div>
      )}
      <p className="xp-note">{cycle >= 3 ? "One plant fruits once; the corm and its suckers carry it on, year after year." : "Watch the plant beside it as you go."}</p>
    </div>
  );
}

/* ------------------------------------------------------------------------- detail */

export function PartDetail({ part, cycle, setCycle, bracts, setBracts, onPick }: { part: PartId; cycle: number; setCycle: (n: number) => void; bracts: boolean; setBracts: (v: boolean) => void; onPick: (p: PartId) => void }) {
  const info = PART_INFO[part];
  return (
    <div className="bp-detail" key={part}>
      <h5 className="bp-detail-name">
        {info.name}
        {info.local && <span className="bp-detail-local">{info.local}</span>}
      </h5>
      <p className="bp-detail-line">{info.line}</p>
      {part === "leaf" && <LeafUses />}
      {part === "flower" && (
        <>
          <div className="xp-btns">
            <XpButton primary={!bracts} pressed={bracts} onClick={() => setBracts(!bracts)}>
              {bracts ? "Close the bracts" : "Open the bracts"}
            </XpButton>
          </div>
          <FloretPrep />
        </>
      )}
      {part === "stem" && <CorePrep />}
      {part === "raw" && <ChipsPrep />}
      {part === "ripe" && <Ripen />}
      {part === "peel" && <PeelIt onSoil={() => onPick("corm")} />}
      {part === "fibre" && <FibreTwist />}
      {part === "corm" && <Cycle cycle={cycle} setCycle={setCycle} />}
      {info.photos && <Photos ids={info.photos} />}
    </div>
  );
}

export const ALL_PHOTOS: RootsPhotoId[] = ["blr-banana-pot", "blr-banana-pot-2", "thiruvanaikaval-bananas", "blr-pooja-lamps", "blr-dosa", "blr-breakfast", "blr-snacks", "blr-fruit-cart", "blr-offering"];
export { Photos };
