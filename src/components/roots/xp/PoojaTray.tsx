"use client";

import { isValidElement, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactElement, type ReactNode } from "react";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { FLOWERS, FlowerIcon } from "@/components/roots/home/Pooja";
import { seeded } from "@/components/roots/home/Street";
import { ProvTag } from "@/components/roots/home/Prov";
import { PhotoButton, PhotoSet } from "@/components/roots/Viewer";
import { rootsPhotos } from "@/content/media";
import { Xp, XpButton, XpStatus, useDrag, type XpLink } from "@/components/roots/xp/Xp";

/**
 * The pooja room's offerings, at dusk — three experiences, all reverent and none of them a game:
 *
 * - The pooja tray: on a brass tray over red silk, the small vessels of a pooja — the vibhuti box, the kungumam
 *   box, manjal, the sandalwood stone and its stick, a bowl of akshatai — each opened, ground or mixed as it is
 *   at home, and a little of each set on a betel leaf, the way it is handed out after a pooja.
 * - The offering: a brass plate on a kolam, and beside it on a banana leaf what is offered — betel leaves and
 *   areca nut, bananas, a coconut, flowers (the ones picked in Thatha's garden, if any were) — each set in its own
 *   place; then her own photograph of an offering held out in a basket.
 * - Bringing Ganesha home: a small shop's shelves of little Ganeshas in clay, painted clay, brass, wood and white
 *   and gold, drawn; choose one to look at closely, in your own light — then her photograph of a little Ganesha
 *   held up at a shop. She remembers buying one; the shop and idols here are illustrations.
 *
 * What things are and how they are used is said in general terms — no family custom is claimed, and families
 * differ. No deity is animated; nothing is scored.
 */

const r1 = (v: number) => Math.round(v * 10) / 10;
const r2 = (v: number) => Math.round(v * 100) / 100;
/** How flat a circle on the tray looks from where we stand. */
const K = 0.42;

/** A cylinder standing on the tray: the front of its body, between the top's rim and the base's. */
const body = (cx: number, base: number, rx: number, h: number, rxBase = rx) => {
  const top = base - h;
  const ry = r2(rx * K);
  const ryb = r2(rxBase * K);
  return `M${cx - rx} ${top} C${cx - rx} ${r1(top + h * 0.55)} ${cx - rxBase} ${r1(base - h * 0.2)} ${cx - rxBase} ${base} A${rxBase} ${ryb} 0 0 0 ${cx + rxBase} ${base} C${cx + rxBase} ${r1(base - h * 0.2)} ${cx + rx} ${r1(top + h * 0.55)} ${cx + rx} ${top} A${rx} ${ry} 0 0 1 ${cx - rx} ${top}Z`;
};

/** Points along the front of a rim, for engraving that follows the curve. */
const alongFront = (cx: number, cy: number, rx: number, n: number, from = 0.06, to = 0.94) =>
  Array.from({ length: n }, (_, k) => {
    const t = Math.PI * (from + ((to - from) * k) / Math.max(1, n - 1));
    return { x: r1(cx - rx * Math.cos(t)), y: r1(cy + rx * K * Math.sin(t)), s: r2(0.55 + 0.45 * Math.sin(t)) };
  });

/* ============================================================== the pooja tray */

type VId = "vibhuti" | "kungumam" | "manjal" | "chandanam" | "akshatai";

const VESSELS: { id: VId; name: string; gloss: string; text: string; hit: [number, number, number, number] }[] = [
  {
    id: "vibhuti",
    name: "Vibhuti",
    gloss: "sacred ash",
    text: "Fine, soft and grey-white, kept in a small silver box with a domed lid. A pinch is taken after prayer and worn on the forehead.",
    hit: [214, 168, 168, 170],
  },
  {
    id: "kungumam",
    name: "Kungumam",
    gloss: "kumkum, the red powder",
    text: "A deep vermilion powder, traditionally made from turmeric treated with lime. Worn as a dot on the forehead, and offered in pooja.",
    hit: [440, 196, 132, 110],
  },
  {
    id: "manjal",
    name: "Manjal",
    gloss: "turmeric",
    text: "The golden powder, and the dried root it is ground from. Offered in pooja, used in bathing and in cooking — and often, made into a little paste and shaped into a cone, it stands for Pillaiyar (Ganesha) at the start of a pooja.",
    hit: [640, 222, 214, 132],
  },
  {
    id: "chandanam",
    name: "Chandanam",
    gloss: "sandalwood paste",
    text: "A stick of sandalwood, rubbed on a wet stone, gives a smooth, fragrant paste. Offered in pooja, and worn on the forehead or at the throat.",
    hit: [196, 384, 262, 132],
  },
  {
    id: "akshatai",
    name: "Akshatai",
    gloss: "unbroken rice",
    text: "Raw rice, every grain whole — the word means unbroken — coloured with a little manjal. Offered in pooja, and showered in blessing at ceremonies.",
    hit: [636, 384, 160, 104],
  },
];
const STROKES = 4;

const rt = seeded(62);
/** The ash's soft heap, the kungumam's grains, the turmeric's — drawn once, the same on server and browser. */
const GRAINS = Array.from({ length: 74 }, () => {
  const a = rt() * Math.PI * 2;
  const d = Math.sqrt(rt());
  return { x: r1(Math.cos(a) * d * 50), y: r1(Math.sin(a) * d * 19), r: r1(rt() * 180), t: r2(rt() * 0.92 + 0.04), c: rt() };
});
const SPECKS = Array.from({ length: 40 }, () => {
  const a = rt() * Math.PI * 2;
  const d = Math.sqrt(rt());
  return { x: r1(Math.cos(a) * d * 70), y: r1(Math.sin(a) * d * 28), r: r2(0.5 + rt() * 1.3), o: r2(0.2 + rt() * 0.5) };
});

const TRAY_LINKS: XpLink[] = [
  { href: "#home-wash", label: "Manjal and kadalai maavu, for bathing" },
  { href: "#alankaram", label: "The alankaaram" },
  { href: "#offering", label: "The offering" },
  { href: "#ganesha", label: "Bringing Ganesha home" },
];

export function PoojaTray({
  title = "The pooja tray",
  kicker = "Vibhuti, kungumam, manjal, chandanam, akshatai",
  lead = "The small things of a pooja, on a brass tray. Open the boxes, grind the sandalwood, mix the rice — and set a little of each on the leaf.",
}: {
  title?: string;
  kicker?: string;
  lead?: ReactNode;
}) {
  const a = useAtlas();
  const [sel, setSel] = useState<VId>("vibhuti");
  const [strokes, setStrokes] = useState(0);
  const [mix, setMix] = useState(0);
  const [stick, setStick] = useState(0);
  const [status, setStatus] = useState("");
  // On a phone, choosing a vessel brings the camera close to it (CSS), until "The whole tray".
  const [near, setNear] = useState(false);
  const vibOpen = !!a.opened.vibhuti;
  const kumOpen = !!a.opened.kungumam;
  const ground = !!a.opened["pt-sandal-ground"];
  const inBowl = !!a.opened["pt-sandal-bowl"];
  const mixed = !!a.opened["pt-akshatai-mixed"];
  const grind = ground ? STROKES : strokes;
  const mixLevel = mixed ? 1 : mix;
  const onLeaf = (id: VId) => !!a.opened[`pt-leaf-${id}`];
  const leafCount = VESSELS.filter((v) => onLeaf(v.id)).length;
  const sound = (k: Parameters<typeof chime>[0]) => {
    if (a.audio) chime(k);
  };

  const choose = (id: VId) => {
    setSel(id);
    setNear(true);
    a.explore(id);
  };
  const toggleLid = (id: "vibhuti" | "kungumam") => {
    const open = id === "vibhuti" ? vibOpen : kumOpen;
    choose(id);
    a.open(id, !open);
    sound("lid");
    setStatus(
      id === "vibhuti"
        ? open
          ? "The lid goes back on the vibhuti box."
          : "The lid lifts and is set down beside the box — the ash inside, fine and soft."
        : open
          ? "The kungumam box closes."
          : "The little lid swings back on its hinge: the kungumam, deep red.",
    );
  };
  const rub = () => {
    if (ground) return;
    choose("chandanam");
    const n = Math.min(STROKES, strokes + 1);
    setStrokes(n);
    setStick((s) => (s > 0 ? -1 : 1));
    sound("rustle");
    if (n >= STROKES) {
      a.open("pt-sandal-ground", true);
      setStatus("The stone is creamy with paste now — gather it into the bowl.");
    } else setStatus(`The stick goes over the wet stone — ${n} of ${STROKES}; the paste begins to gather.`);
  };
  const gather = () => {
    choose("chandanam");
    a.open("pt-sandal-bowl", true);
    sound("clink");
    setStatus("The sandalwood paste, gathered into the little bowl: smooth, pale and fragrant.");
  };
  const stir = (by: number) => {
    if (mixed) return;
    choose("akshatai");
    const m = Math.min(1, mix + by);
    setMix(m);
    if (m >= 1) {
      a.open("pt-akshatai-mixed", true);
      setStatus("Every grain is golden now: akshatai, ready.");
    } else setStatus(`Manjal goes through the rice — ${Math.round(m * 100)}% coloured.`);
  };
  const ready = (id: VId) => (id === "vibhuti" ? vibOpen : id === "kungumam" ? kumOpen : id === "chandanam" ? inBowl : id === "akshatai" ? mixed : true);
  const putOnLeaf = (id: VId) => {
    if (!ready(id) || onLeaf(id)) return;
    a.open(`pt-leaf-${id}`, true);
    a.explore("pooja-leaf");
    const now = VESSELS.filter((v) => onLeaf(v.id) || v.id === id).map((v) => v.name);
    setStatus(now.length === VESSELS.length ? "A little of each is on the leaf." : `On the leaf: ${now.join(", ")}.`);
  };
  const clearLeaf = () => {
    VESSELS.forEach((v) => a.open(`pt-leaf-${v.id}`, false));
    setStatus("The leaf is clear again.");
  };

  // Rubbing: drag the stick to and fro over the stone — every turn of direction after a real stroke is one pass.
  const dir = useRef(0);
  const run = useRef(0);
  const rubDrag = useDrag({
    onStart: () => {
      choose("chandanam");
      dir.current = 0;
      run.current = 0;
    },
    onMove: ({ dx }) => {
      if (ground) return;
      const d = Math.sign(dx);
      if (!d) return;
      setStick((s) => Math.max(-1, Math.min(1, s + dx * 6)));
      if (d !== dir.current && run.current > 0.08) {
        run.current = 0;
        rub();
      }
      dir.current = d;
      run.current += Math.abs(dx);
    },
  });
  // Mixing: stir round the bowl.
  const stirDrag = useDrag({
    onStart: () => choose("akshatai"),
    onMove: ({ dx, dy }) => stir(Math.hypot(dx, dy) * 0.32),
  });

  const v = VESSELS.find((x) => x.id === sel) ?? VESSELS[0];
  const actions: Record<VId, ReactNode> = {
    vibhuti: (
      <>
        <XpButton onClick={() => toggleLid("vibhuti")} pressed={vibOpen}>
          {vibOpen ? "Put the lid back" : "Lift the lid"}
        </XpButton>
        <XpButton onClick={() => putOnLeaf("vibhuti")} disabled={!vibOpen || onLeaf("vibhuti")}>
          {onLeaf("vibhuti") ? "A pinch is on the leaf" : "A pinch on the leaf"}
        </XpButton>
      </>
    ),
    kungumam: (
      <>
        <XpButton onClick={() => toggleLid("kungumam")} pressed={kumOpen}>
          {kumOpen ? "Close the lid" : "Open the lid"}
        </XpButton>
        <XpButton onClick={() => putOnLeaf("kungumam")} disabled={!kumOpen || onLeaf("kungumam")}>
          {onLeaf("kungumam") ? "A dot is on the leaf" : "A dot on the leaf"}
        </XpButton>
      </>
    ),
    manjal: (
      <XpButton onClick={() => putOnLeaf("manjal")} disabled={onLeaf("manjal")}>
        {onLeaf("manjal") ? "A pinch is on the leaf" : "A pinch on the leaf"}
      </XpButton>
    ),
    chandanam: (
      <>
        <XpButton onClick={rub} disabled={ground}>
          {ground ? "Ground" : `Rub the stick on the stone (${grind}/${STROKES})`}
        </XpButton>
        <XpButton onClick={gather} disabled={!ground || inBowl}>
          {inBowl ? "In the bowl" : "Gather the paste into the bowl"}
        </XpButton>
        <XpButton onClick={() => putOnLeaf("chandanam")} disabled={!inBowl || onLeaf("chandanam")}>
          {onLeaf("chandanam") ? "A dot is on the leaf" : "A dot on the leaf"}
        </XpButton>
      </>
    ),
    akshatai: (
      <>
        <XpButton onClick={() => stir(0.25)} disabled={mixed}>
          {mixed ? "Mixed" : "Mix in the manjal"}
        </XpButton>
        <XpButton onClick={() => putOnLeaf("akshatai")} disabled={!mixed || onLeaf("akshatai")}>
          {onLeaf("akshatai") ? "A few grains are on the leaf" : "A few grains on the leaf"}
        </XpButton>
      </>
    ),
  };
  const hint: Record<VId, string> = {
    vibhuti: vibOpen ? "" : "Lift the lid first.",
    kungumam: kumOpen ? "" : "Open the lid first.",
    manjal: "",
    chandanam: ground ? (inBowl ? "" : "Gather the paste first.") : "Drag the stick to and fro on the stone, or use the button.",
    akshatai: mixed ? "" : "Stir round the bowl, or use the button.",
  };

  return (
    <Xp
      id="pooja-tray"
      className="pt xp-cols"
      tone="reverent"
      prov="illustration"
      kicker={kicker}
      title={title}
      lead={lead}
      links={TRAY_LINKS}
      layout="wide"
      stage={
        <div className="pt-stage" data-sel={sel} data-near={near || undefined}>
          <button type="button" className="pt-whole" onClick={() => setNear(false)}>
            The whole tray
          </button>
          <div className="pt-frame">
          <svg viewBox="0 118 1000 482" className="pt-art" role="img" aria-label="A brass pooja tray on red silk: a silver vibhuti box, a small silver kungumam box, a brass cup of manjal with a turmeric root, a sandalwood stick on its stone with a little bowl, a bowl of rice, and a betel leaf at the front">
            <TrayDefs />
            <TrayBase />
            {/* Back row, then front row, so nearer things overlap farther ones. */}
            <Vibhuti open={vibOpen} sel={sel === "vibhuti"} />
            <Kungumam open={kumOpen} sel={sel === "kungumam"} />
            <Manjal sel={sel === "manjal"} />
            <Leaf marks={VESSELS.filter((x) => onLeaf(x.id)).map((x) => x.id)} sel={false} />
            <Chandanam grind={grind} inBowl={inBowl} stick={stick} sel={sel === "chandanam"} />
            <Akshatai mix={mixLevel} sel={sel === "akshatai"} />
          </svg>
          <div className="pt-hits">
            {VESSELS.map((x) => {
              const [hx, hy, hw, hh] = x.hit;
              const style = { left: `${hx / 10}%`, top: `${r2((hy - 118) / 4.82)}%`, width: `${hw / 10}%`, height: `${r2(hh / 4.82)}%` } as CSSProperties;
              const lidded = x.id === "vibhuti" || x.id === "kungumam";
              const open = x.id === "vibhuti" ? vibOpen : kumOpen;
              const drag = x.id === "chandanam" ? rubDrag : x.id === "akshatai" ? stirDrag : {};
              return (
                <button
                  key={x.id}
                  type="button"
                  className="pt-hit"
                  data-id={x.id}
                  data-sel={sel === x.id || undefined}
                  style={style}
                  aria-pressed={lidded ? open : sel === x.id}
                  aria-label={
                    lidded
                      ? `${open ? "Close" : "Open"} the ${x.name.toLowerCase()} box`
                      : x.id === "manjal"
                        ? "Manjal, on the tray"
                        : x.id === "chandanam"
                          ? "Chandanam: the sandalwood stick on its stone"
                          : "Akshatai: the bowl of rice"
                  }
                  onClick={() => (lidded ? toggleLid(x.id as "vibhuti" | "kungumam") : choose(x.id))}
                  {...drag}
                />
              );
            })}
          </div>
          </div>
        </div>
      }
    >
      <div className="xp-col-a">
      <div className="pt-pick" role="group" aria-label="On the tray">
        {VESSELS.map((x) => (
          <button key={x.id} type="button" className="pt-chip" aria-pressed={sel === x.id} onClick={() => choose(x.id)}>
            <span className="pt-chip-dot" data-id={x.id} aria-hidden />
            {x.name}
            {onLeaf(x.id) && <span className="pt-chip-tick" aria-label=", on the leaf">✓</span>}
          </button>
        ))}
      </div>
      <div className="xp-btns">
        <p className="xp-note pt-leafnote">A little of each on a betel leaf — the way it is often handed out after a pooja.</p>
        {leafCount > 0 && <XpButton onClick={clearLeaf}>Clear the leaf</XpButton>}
      </div>
      </div>
      <div className="xp-col-b">
      <div className="pt-card" key={v.id}>
        <p className="pt-card-name">
          {v.name} <span className="pt-card-gloss">— {v.gloss}</span>
        </p>
        <p className="pt-card-text">{v.text}</p>
        <div className="xp-btns">{actions[v.id]}</div>
        {hint[v.id] && <p className="xp-note">{hint[v.id]}</p>}
      </div>
      <XpStatus>{status || (leafCount ? `On the leaf: ${VESSELS.filter((x) => onLeaf(x.id)).map((x) => x.name).join(", ")}.` : "Choose a vessel on the tray.")}</XpStatus>
      </div>
    </Xp>
  );
}

function TrayDefs() {
  return (
    <defs>
      <linearGradient id="pt-silk" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="118" y2="600">
        <stop offset="0" stopColor="#5a0b10" />
        <stop offset="0.55" stopColor="#8e1019" />
        <stop offset="1" stopColor="#6d0a12" />
      </linearGradient>
      <radialGradient id="pt-silk-light" gradientUnits="userSpaceOnUse" cx="500" cy="300" r="560">
        <stop offset="0" stopColor="#ff8a4a" stopOpacity="0.32" />
        <stop offset="1" stopColor="#ff8a4a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="pt-zari" x1="0" x2="1">
        <stop offset="0" stopColor="#8a5f1c" />
        <stop offset="0.5" stopColor="#f3d488" />
        <stop offset="1" stopColor="#8a5f1c" />
      </linearGradient>
      <radialGradient id="pt-brass" cx="0.42" cy="0.32" r="0.78">
        <stop offset="0" stopColor="#fff0c0" />
        <stop offset="0.22" stopColor="#f0c768" />
        <stop offset="0.62" stopColor="#b8862c" />
        <stop offset="1" stopColor="#6e4a14" />
      </radialGradient>
      <linearGradient id="pt-brass-side" x1="0" x2="1">
        <stop offset="0" stopColor="#5a3a10" />
        <stop offset="0.3" stopColor="#c6923a" />
        <stop offset="0.5" stopColor="#f6dc95" />
        <stop offset="0.72" stopColor="#a8762a" />
        <stop offset="1" stopColor="#4a300c" />
      </linearGradient>
      <linearGradient id="pt-silver" x1="0" x2="1">
        <stop offset="0" stopColor="#55585e" />
        <stop offset="0.18" stopColor="#a9adb4" />
        <stop offset="0.4" stopColor="#f3f5f8" />
        <stop offset="0.52" stopColor="#ffffff" />
        <stop offset="0.7" stopColor="#b9bdc4" />
        <stop offset="1" stopColor="#5d6168" />
      </linearGradient>
      <radialGradient id="pt-silver-top" cx="0.4" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.5" stopColor="#cfd3d9" />
        <stop offset="1" stopColor="#7e838a" />
      </radialGradient>
      <radialGradient id="pt-ash" cx="0.42" cy="0.38" r="0.7">
        <stop offset="0" stopColor="#f6f4ef" />
        <stop offset="0.6" stopColor="#dedad2" />
        <stop offset="1" stopColor="#b9b4aa" />
      </radialGradient>
      <radialGradient id="pt-kum" cx="0.42" cy="0.36" r="0.7">
        <stop offset="0" stopColor="#e3361f" />
        <stop offset="0.55" stopColor="#c0181a" />
        <stop offset="1" stopColor="#7c0a10" />
      </radialGradient>
      <radialGradient id="pt-turmeric" cx="0.42" cy="0.32" r="0.72">
        <stop offset="0" stopColor="#ffd34a" />
        <stop offset="0.55" stopColor="#f0a812" />
        <stop offset="1" stopColor="#b86f06" />
      </radialGradient>
      <linearGradient id="pt-root" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#d79a46" />
        <stop offset="0.5" stopColor="#a8661f" />
        <stop offset="1" stopColor="#6e3d10" />
      </linearGradient>
      <radialGradient id="pt-stone" cx="0.4" cy="0.32" r="0.8">
        <stop offset="0" stopColor="#8d8a84" />
        <stop offset="0.6" stopColor="#5f5c57" />
        <stop offset="1" stopColor="#36332f" />
      </radialGradient>
      <linearGradient id="pt-stone-side" x1="0" x2="1">
        <stop offset="0" stopColor="#2c2a27" />
        <stop offset="0.45" stopColor="#6a665f" />
        <stop offset="1" stopColor="#2a2825" />
      </linearGradient>
      <linearGradient id="pt-wood" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#e2b77c" />
        <stop offset="0.45" stopColor="#c48a4e" />
        <stop offset="1" stopColor="#8a5628" />
      </linearGradient>
      <radialGradient id="pt-paste" cx="0.4" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#fbecc8" />
        <stop offset="0.6" stopColor="#e6c58c" />
        <stop offset="1" stopColor="#c9a064" />
      </radialGradient>
      <radialGradient id="pt-leaf" cx="0.4" cy="0.35" r="0.8">
        <stop offset="0" stopColor="#7fbf4a" />
        <stop offset="0.55" stopColor="#3f8a2a" />
        <stop offset="1" stopColor="#1f5418" />
      </radialGradient>
      <radialGradient id="pt-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd98a" stopOpacity="0.75" />
        <stop offset="0.6" stopColor="#ffb54a" stopOpacity="0.25" />
        <stop offset="1" stopColor="#ffb54a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pt-shadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#1a0a04" stopOpacity="0.6" />
        <stop offset="1" stopColor="#1a0a04" stopOpacity="0" />
      </radialGradient>
      {/* Powder: fine grain over the colour, so ash, kungumam and turmeric read as powder, not paint. */}
      <filter id="pt-powder" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 0.75" result="g" />
        <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
        <feBlend in="SourceGraphic" in2="gi" mode="multiply" />
      </filter>
      <filter id="pt-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="3" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -0.9 0.62" result="g" />
        <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
        <feBlend in="SourceGraphic" in2="gi" mode="screen" />
      </filter>
      <filter id="pt-soft" x="-20%" y="-40%" width="140%" height="180%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
  );
}

/** Red silk with a zari border, and on it the brass tray: its side, its face, engraved rings and a lotus. */
function TrayBase() {
  const petals = Array.from({ length: 12 }, (_, k) => k * 30);
  return (
    <g className="pt-base">
      {/* The red silk under the tray — it runs on past the drawing's frame, so the stage is cloth to its edges. */}
      <rect x="-700" y="-300" width="2400" height="1200" fill="url(#pt-silk)" />
      <rect x="-700" y="-300" width="2400" height="1200" fill="url(#pt-silk-light)" />
      {[0, 1].map((k) => (
        <path key={k} d={`M-700 ${560 + k * 16} L1700 ${560 + k * 16}`} stroke="url(#pt-zari)" strokeWidth={k ? 3 : 7} opacity={0.85} />
      ))}
      {Array.from({ length: 60 }, (_, k) => (
        <path key={k} d={`M${(k - 17) * 40 + 6} 568 l8 -6 l8 6 l-8 6Z`} fill="#e9c46a" opacity="0.6" />
      ))}
      {/* Silk folds: long soft highlights. */}
      {[-260, 180, 420, 780, 1240].map((x, k) => (
        <path key={x} d={`M${x} 60 C${x + 30} 300 ${x - 40} 460 ${x + 10} 640`} stroke="#ff9a7a" strokeOpacity={0.08 + (k % 3) * 0.02} strokeWidth="40" fill="none" filter="url(#pt-soft)" />
      ))}
      <ellipse cx="500" cy="398" rx="470" ry="200" fill="url(#pt-shadow)" />
      {/* The tray: side band, then face. */}
      <path d={`M45 372 A455 191 0 0 0 955 372 L955 386 A455 191 0 0 1 45 386Z`} fill="url(#pt-brass-side)" />
      <ellipse cx="500" cy="372" rx="455" ry="191" fill="url(#pt-brass)" />
      <ellipse cx="500" cy="372" rx="455" ry="191" fill="none" stroke="#fff3c8" strokeOpacity="0.55" strokeWidth="2" />
      <ellipse cx="500" cy="374" rx="424" ry="176" fill="none" stroke="#6e4a14" strokeOpacity="0.55" strokeWidth="3" />
      <ellipse cx="500" cy="372" rx="418" ry="173" fill="#000" opacity="0.06" />
      <g transform={`translate(500 382) scale(1 ${K})`} fill="none" stroke="#6e4a14" strokeOpacity="0.32">
        <circle r="360" strokeWidth="2" />
        <circle r="300" strokeWidth="1.5" strokeDasharray="2 7" />
        <circle r="130" strokeWidth="1.5" />
        {petals.map((d) => (
          <path key={d} transform={`rotate(${d})`} d="M0 -40 C26 -64 22 -104 0 -124 C-22 -104 -26 -64 0 -40Z" strokeWidth="1.6" />
        ))}
        <circle r="34" strokeWidth="1.6" />
      </g>
      {/* The brass catches the lamplight in long arcs. */}
      <path d="M120 330 A400 160 0 0 1 520 210" stroke="#fffbe8" strokeOpacity="0.4" strokeWidth="5" fill="none" strokeLinecap="round" filter="url(#pt-soft)" />
      <path d="M700 230 A380 150 0 0 1 900 330" stroke="#fffbe8" strokeOpacity="0.25" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** Where a vessel stands, its shadow and — when chosen — a warm ring of light round it on the tray. */
function Footing({ cx, cy, rx, sel }: { cx: number; cy: number; rx: number; sel: boolean }) {
  return (
    <>
      <ellipse className="pt-glow" data-on={sel || undefined} cx={cx} cy={cy} rx={rx * 1.5} ry={r1(rx * 1.5 * K)} fill="url(#pt-glow)" />
      <ellipse cx={cx + 6} cy={cy + 4} rx={rx * 1.12} ry={r1(rx * K * 1.12)} fill="url(#pt-shadow)" />
    </>
  );
}

function Vibhuti({ open, sel }: { open: boolean; sel: boolean }) {
  const cx = 298;
  const base = 318;
  const rx = 72;
  const h = 76;
  const top = base - h;
  const ry = r1(rx * K);
  const band = alongFront(cx, top + 34, rx, 13);
  return (
    <g className="pt-v pt-vib" data-open={open || undefined} data-sel={sel || undefined}>
      <Footing cx={cx} cy={base} rx={rx} sel={sel} />
      <g className="pt-lift">
        <path d={body(cx, base, rx, h, rx - 2)} fill="url(#pt-silver)" />
        <path d={`M${cx - rx} ${top + 10} A${rx} ${ry} 0 0 0 ${cx + rx} ${top + 10}`} stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.5" fill="none" />
        <path d={`M${cx - rx + 1} ${base - 14} A${rx - 1} ${ry} 0 0 0 ${cx + rx - 1} ${base - 14}`} stroke="#5d6168" strokeWidth="1.4" fill="none" />
        {band.map((p, k) => (
          <g key={k} transform={`translate(${p.x} ${p.y}) scale(${p.s} 1)`} stroke="#6b6f76" strokeWidth="1.1" fill="none">
            <path d="M-4 4 L0 -3 L4 4" />
            <circle cy="-6" r="1.1" fill="#6b6f76" stroke="none" />
          </g>
        ))}
        {/* Inside: the rim, and the ash in a soft heap. */}
        <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="#9a9ea5" />
        <ellipse cx={cx} cy={top + 1.5} rx={rx - 6} ry={r1(ry - 3)} fill="#3d3f43" />
        <g filter="url(#pt-powder)">
          <path d={`M${cx - rx + 8} ${top + 4} C${cx - 40} ${top - 18} ${cx + 30} ${top - 22} ${cx + rx - 8} ${top + 3} A${rx - 8} ${r1(ry - 4)} 0 0 1 ${cx - rx + 8} ${top + 4}Z`} fill="url(#pt-ash)" />
        </g>
        <ellipse cx={cx - 16} cy={top - 6} rx="22" ry="6" fill="#ffffff" opacity="0.55" filter="url(#pt-soft)" />
        <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="none" stroke="#e9ecf0" strokeWidth="2.5" />
      </g>
      {/* The lid: lifted, carried over and set down beside the box (two motions, so it arcs). */}
      <g className="pt-lid-x">
        <g className="pt-lid-y">
          <g className="pt-lid-r" style={{ transformOrigin: `${cx}px ${top}px` }}>
            <ellipse cx={cx} cy={top + 2} rx={rx + 4} ry={r1(ry + 2)} fill="#6b6f76" />
            <path d={`M${cx - rx - 4} ${top} C${cx - rx - 2} ${top - 46} ${cx + rx + 2} ${top - 46} ${cx + rx + 4} ${top} A${rx + 4} ${r1(ry + 2)} 0 0 1 ${cx - rx - 4} ${top}Z`} fill="url(#pt-silver)" />
            <path d={`M${cx - rx - 4} ${top} A${rx + 4} ${r1(ry + 2)} 0 0 0 ${cx + rx + 4} ${top}`} stroke="#e9ecf0" strokeWidth="3" fill="none" />
            <path d={`M${cx - 44} ${top - 22} C${cx - 30} ${top - 34} ${cx - 8} ${top - 37} ${cx + 8} ${top - 36}`} stroke="#ffffff" strokeOpacity="0.8" strokeWidth="4" strokeLinecap="round" fill="none" />
            {alongFront(cx, top - 14, rx - 10, 9, 0.12, 0.88).map((p, k) => (
              <circle key={k} cx={p.x} cy={r1(p.y - 4)} r={r2(1.6 * p.s)} fill="#6b6f76" />
            ))}
            <path d={`M${cx - 7} ${top - 33} C${cx - 7} ${top - 44} ${cx + 7} ${top - 44} ${cx + 7} ${top - 33}Z`} fill="url(#pt-silver)" />
            <path d={`M${cx} ${top - 62} C${cx + 9} ${top - 54} ${cx + 8} ${top - 44} ${cx} ${top - 42} C${cx - 8} ${top - 44} ${cx - 9} ${top - 54} ${cx} ${top - 62}Z`} fill="url(#pt-silver)" stroke="#7e838a" strokeWidth="0.8" />
          </g>
        </g>
      </g>
    </g>
  );
}

function Kungumam({ open, sel }: { open: boolean; sel: boolean }) {
  const cx = 506;
  const base = 290;
  const rx = 50;
  const h = 34;
  const top = base - h;
  const ry = r1(rx * K);
  return (
    <g className="pt-v pt-kum" data-open={open || undefined} data-sel={sel || undefined}>
      <Footing cx={cx} cy={base} rx={rx} sel={sel} />
      <g className="pt-lift">
        <path d={body(cx, base, rx, h)} fill="url(#pt-silver)" />
        {alongFront(cx, top + 16, rx, 11).map((p, k) => (
          <circle key={k} cx={p.x} cy={p.y} r={r2(2.1 * p.s)} fill="none" stroke="#6b6f76" strokeWidth="1" />
        ))}
        <path d={`M${cx - rx} ${base - 6} A${rx} ${ry} 0 0 0 ${cx + rx} ${base - 6}`} stroke="#5d6168" strokeWidth="1.2" fill="none" />
        <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="#8f939a" />
        <ellipse cx={cx} cy={top + 1} rx={rx - 5} ry={r1(ry - 2.5)} fill="#3a0507" />
        <g filter="url(#pt-powder)">
          <path d={`M${cx - rx + 7} ${top + 2} C${cx - 26} ${top - 12} ${cx + 22} ${top - 13} ${cx + rx - 7} ${top + 1.5} A${rx - 7} ${r1(ry - 3)} 0 0 1 ${cx - rx + 7} ${top + 2}Z`} fill="url(#pt-kum)" />
        </g>
        {GRAINS.slice(0, 26).map((g, k) => (
          <circle key={k} cx={r1(cx + g.x * 0.72)} cy={r1(top - 3 + g.y * 0.6)} r="0.9" fill={g.c > 0.5 ? "#ff5a3a" : "#5c0408"} opacity="0.7" />
        ))}
        <ellipse cx={cx - 10} cy={top - 4} rx="14" ry="3.5" fill="#ff8a6a" opacity="0.35" filter="url(#pt-soft)" />
        <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="none" stroke="#e9ecf0" strokeWidth="2.2" />
        {/* The hinge at the back. */}
        <rect x={cx - 9} y={top - ry - 3} width="18" height="5" rx="2" fill="#7e838a" />
      </g>
      {/* The lid swings up on its hinge: the face we see turns from its engraved top to its polished underside. */}
      <g className="pt-kum-lid" style={{ transformOrigin: `${cx}px ${r1(top - ry)}px` }}>
        <g className="pt-kum-top">
          <ellipse cx={cx} cy={top - 1} rx={rx + 3} ry={r1(ry + 1.5)} fill="#6b6f76" />
          <path d={`M${cx - rx - 3} ${top - 3} C${cx - rx} ${top - 22} ${cx + rx} ${top - 22} ${cx + rx + 3} ${top - 3} A${rx + 3} ${r1(ry + 1.5)} 0 0 1 ${cx - rx - 3} ${top - 3}Z`} fill="url(#pt-silver-top)" />
          {/* A lotus, engraved on the lid. */}
          <g transform={`translate(${cx} ${top - 10}) scale(1 ${K})`} fill="none" stroke="#6b6f76" strokeWidth="1.3">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
              <path key={d} transform={`rotate(${d})`} d="M0 -6 C6 -12 5 -22 0 -28 C-5 -22 -6 -12 0 -6Z" />
            ))}
            <circle r="5" />
          </g>
          <path d={`M${cx - 30} ${top - 12} C${cx - 18} ${top - 18} ${cx} ${top - 19} ${cx + 12} ${top - 18}`} stroke="#ffffff" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
        <g className="pt-kum-under">
          <ellipse cx={cx} cy={top} rx={rx + 3} ry={r1(ry + 1.5)} fill="url(#pt-silver-top)" />
          <ellipse cx={cx} cy={top} rx={rx - 6} ry={r1(ry - 3)} fill="#d7dbe0" />
          <ellipse cx={cx + 6} cy={top + 2} rx={rx - 22} ry={r1(ry - 9)} fill="#c2242a" opacity="0.18" />
        </g>
      </g>
    </g>
  );
}

function Manjal({ sel }: { sel: boolean }) {
  const cx = 716;
  const base = 322;
  const rx = 56;
  const top = base - 40;
  const ry = r1(rx * K);
  return (
    <g className="pt-v pt-man" data-sel={sel || undefined}>
      <Footing cx={cx} cy={base} rx={rx - 8} sel={sel} />
      <g className="pt-lift">
        {/* A brass cup, flared at the lip. */}
        <path d={`M${cx - rx} ${top} C${cx - rx + 6} ${top + 26} ${cx - 34} ${base} ${cx} ${base} C${cx + 34} ${base} ${cx + rx - 6} ${top + 26} ${cx + rx} ${top} A${rx} ${ry} 0 0 1 ${cx - rx} ${top}Z`} fill="url(#pt-brass-side)" />
        <path d={`M${cx - 30} ${base - 2} C${cx - 10} ${base + 6} ${cx + 10} ${base + 6} ${cx + 30} ${base - 2} L${cx + 26} ${base + 6} C${cx + 8} ${base + 12} ${cx - 8} ${base + 12} ${cx - 26} ${base + 6}Z`} fill="#7a5216" />
        <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="#9a6a1e" />
        <ellipse cx={cx} cy={top + 1} rx={rx - 5} ry={r1(ry - 2)} fill="#5a3a0e" />
        <g filter="url(#pt-powder)">
          <path d={`M${cx - rx + 6} ${top + 2} C${cx - 34} ${top - 26} ${cx + 26} ${top - 30} ${cx + rx - 6} ${top + 1} A${rx - 6} ${r1(ry - 3)} 0 0 1 ${cx - rx + 6} ${top + 2}Z`} fill="url(#pt-turmeric)" />
        </g>
        <ellipse cx={cx - 12} cy={top - 12} rx="16" ry="5" fill="#fff2b0" opacity="0.5" filter="url(#pt-soft)" />
        <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="none" stroke="#ffe7a2" strokeWidth="2.4" />
      </g>
      {/* A dried turmeric root, lying beside the cup; one end broken, bright inside. */}
      <g className="pt-root" transform={`translate(${cx + 66} ${base - 2}) rotate(-14)`}>
        <ellipse cx="4" cy="12" rx="48" ry="7" fill="url(#pt-shadow)" />
        <path d="M-44 2 C-46 -8 -34 -12 -24 -9 C-14 -14 -2 -12 6 -8 C14 -14 24 -14 30 -8 C38 -10 46 -6 46 0 C46 8 36 10 28 7 C18 11 6 10 -2 8 C-12 12 -26 12 -34 9 C-42 10 -44 6 -44 2Z" fill="url(#pt-root)" />
        {[-30, -16, -2, 12, 26].map((x) => (
          <path key={x} d={`M${x} -9 C${x - 2} -3 ${x - 2} 4 ${x} 9`} stroke="#5a2f0c" strokeOpacity="0.55" strokeWidth="1.2" fill="none" />
        ))}
        <path d="M6 -8 C8 -16 14 -22 20 -22 C24 -20 22 -14 18 -12" fill="url(#pt-root)" />
        <ellipse cx="45" cy="0" rx="3.5" ry="6.5" fill="#f2a20f" />
        <ellipse cx="45" cy="0" rx="1.8" ry="4" fill="#ffc53d" />
        <path d="M-36 -6 C-20 -12 0 -12 20 -10" stroke="#f1c27a" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
}

function Chandanam({ grind, inBowl, stick, sel }: { grind: number; inBowl: boolean; stick: number; sel: boolean }) {
  const cx = 298;
  const base = 470;
  const rx = 82;
  const top = base - 14;
  const ry = r1(rx * K);
  const paste = inBowl ? 0 : grind / STROKES;
  const bx = 412;
  const bb = 500;
  const brx = 34;
  const btop = bb - 18;
  const bry = r1(brx * K);
  return (
    <g className="pt-v pt-chan" data-sel={sel || undefined} data-ground={grind >= STROKES || undefined}>
      <Footing cx={cx + 30} cy={base} rx={rx + 20} sel={sel} />
      <g className="pt-lift">
        {/* The grinding stone: a flat, round, dark stone, a little wet. */}
        <path d={`M${cx - rx} ${top} L${cx - rx} ${base} A${rx} ${ry} 0 0 0 ${cx + rx} ${base} L${cx + rx} ${top}Z`} fill="url(#pt-stone-side)" />
        <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="url(#pt-stone)" />
        <g opacity="0.9">
          {SPECKS.map((s, k) => (
            <circle key={k} cx={r1(cx + s.x)} cy={r1(top + s.y * 0.95)} r={s.r} fill={k % 3 ? "#2a2825" : "#b9b4aa"} opacity={s.o} />
          ))}
        </g>
        <ellipse cx={cx - 18} cy={top - 6} rx="38" ry="9" fill="#ffffff" opacity="0.14" filter="url(#pt-soft)" />
        {/* The paste on the stone, gathering with every pass. */}
        <g style={{ opacity: paste }} className="pt-smear">
          <path d={`M${cx - 52} ${top + 2} C${cx - 40} ${top - 12} ${cx + 38} ${top - 14} ${cx + 54} ${top - 1} C${cx + 40} ${top + 12} ${cx - 38} ${top + 13} ${cx - 52} ${top + 2}Z`} fill="url(#pt-paste)" />
          <path d={`M${cx - 30} ${top - 5} C${cx - 10} ${top - 9} ${cx + 14} ${top - 9} ${cx + 30} ${top - 6}`} stroke="#fff8e6" strokeOpacity="0.8" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
        {/* The stick of sandalwood, lying across the stone; it slides to and fro as it is rubbed. */}
        <g className="pt-stick" style={{ transform: `translateX(${r1(stick * 22)}px)` }}>
          <g transform={`translate(${cx - 6} ${top - 10}) rotate(-8)`}>
            <ellipse cx="6" cy="16" rx="66" ry="7" fill="#1a0a04" opacity="0.35" filter="url(#pt-soft)" />
            <rect x="-64" y="-11" width="128" height="22" rx="10" fill="url(#pt-wood)" />
            {[-8, -3, 3, 7].map((y, k) => (
              <path key={k} d={`M-58 ${y} C-30 ${y + (k % 2 ? 2 : -2)} 20 ${y + (k % 2 ? -2 : 2)} 58 ${y}`} stroke="#8a5628" strokeOpacity="0.45" strokeWidth="1" fill="none" />
            ))}
            <ellipse cx="62" cy="0" rx="5" ry="10.5" fill="#d8a565" />
            <ellipse cx="62" cy="0" rx="3" ry="6.5" fill="none" stroke="#9a6430" strokeWidth="0.8" />
            <path d="M-56 -7 C-20 -10 20 -10 56 -7" stroke="#fff0d0" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
        </g>
        {/* The little silver bowl the paste is gathered into. */}
        <ellipse cx={bx + 3} cy={bb + 2} rx={brx + 4} ry={r1(bry + 2)} fill="url(#pt-shadow)" />
        <path d={body(bx, bb, brx, 18, brx - 10)} fill="url(#pt-silver)" />
        <ellipse cx={bx} cy={btop} rx={brx} ry={bry} fill="#8f939a" />
        <ellipse cx={bx} cy={btop + 1} rx={brx - 4} ry={r1(bry - 2)} fill="#474a4f" />
        <g className="pt-bowlpaste" style={{ opacity: inBowl ? 1 : 0 }}>
          <path d={`M${bx - brx + 5} ${btop + 1} C${bx - 16} ${btop - 12} ${bx + 14} ${btop - 13} ${bx + brx - 5} ${btop + 1} A${brx - 5} ${r1(bry - 2.5)} 0 0 1 ${bx - brx + 5} ${btop + 1}Z`} fill="url(#pt-paste)" />
          <ellipse cx={bx - 6} cy={btop - 5} rx="8" ry="2.4" fill="#fffaf0" opacity="0.8" />
        </g>
        <ellipse cx={bx} cy={btop} rx={brx} ry={bry} fill="none" stroke="#e9ecf0" strokeWidth="2" />
      </g>
    </g>
  );
}

function Akshatai({ mix, sel }: { mix: number; sel: boolean }) {
  const cx = 716;
  const base = 476;
  const rx = 64;
  const top = base - 34;
  const ry = r1(rx * K);
  return (
    <g className="pt-v pt-ak" data-sel={sel || undefined}>
      <Footing cx={cx} cy={base} rx={rx - 6} sel={sel} />
      <g className="pt-lift">
        <path d={`M${cx - rx} ${top} C${cx - rx + 4} ${top + 22} ${cx - 38} ${base} ${cx} ${base} C${cx + 38} ${base} ${cx + rx - 4} ${top + 22} ${cx + rx} ${top} A${rx} ${ry} 0 0 1 ${cx - rx} ${top}Z`} fill="url(#pt-brass-side)" />
        <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="#9a6a1e" />
        <ellipse cx={cx} cy={top + 1} rx={rx - 5} ry={r1(ry - 2)} fill="#6b4512" />
        <path d={`M${cx - rx + 6} ${top + 2} C${cx - 36} ${top - 14} ${cx + 30} ${top - 16} ${cx + rx - 6} ${top + 1} A${rx - 6} ${r1(ry - 3)} 0 0 1 ${cx - rx + 6} ${top + 2}Z`} fill="#efe6cf" />
        {/* Every grain whole; each takes the manjal at its own moment as it is stirred. */}
        {GRAINS.map((g, k) => (
          <ellipse
            key={k}
            className="pt-grain"
            data-on={mix >= g.t || undefined}
            cx={r1(cx + g.x * 1.06)}
            cy={r1(top - 5 + g.y * 0.82 - (1 - Math.abs(g.x) / 56) * 4)}
            rx="4.2"
            ry="1.8"
            transform={`rotate(${g.r} ${r1(cx + g.x * 1.06)} ${r1(top - 5 + g.y * 0.82 - (1 - Math.abs(g.x) / 56) * 4)})`}
          />
        ))}
        <g style={{ opacity: mix > 0 && mix < 1 ? 0.9 : 0 }} className="pt-dust">
          {GRAINS.slice(0, 20).map((g, k) => (
            <circle key={k} cx={r1(cx + g.y * 2)} cy={r1(top - 6 + g.x * 0.12)} r="1.4" fill="#f0a812" />
          ))}
        </g>
        <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="none" stroke="#ffe7a2" strokeWidth="2.4" />
      </g>
    </g>
  );
}

/** The betel leaf at the front of the tray, and what has been set on it. */
function Leaf({ marks }: { marks: VId[]; sel: boolean }) {
  const has = (id: VId) => marks.includes(id);
  return (
    <g className="pt-leaf" transform="translate(522 506)">
      <ellipse cx="6" cy="8" rx="84" ry="16" fill="url(#pt-shadow)" />
      <path d="M-78 2 C-76 -20 -44 -34 -6 -30 C26 -28 58 -18 88 -2 C60 12 26 22 -6 22 C-44 22 -80 20 -78 2Z" fill="url(#pt-leaf)" />
      <path d="M-74 0 C-30 -2 30 -2 86 -2" stroke="#b8df8a" strokeOpacity="0.8" strokeWidth="1.6" fill="none" />
      {[-50, -24, 2, 28].map((x, k) => (
        <g key={x} stroke="#b8df8a" strokeOpacity="0.45" strokeWidth="1" fill="none">
          <path d={`M${x} -1 C${x + 10} -10 ${x + 22} -${18 - k * 3} ${x + 30} -${22 - k * 4}`} />
          <path d={`M${x} -1 C${x + 10} 8 ${x + 22} ${14 - k * 2} ${x + 30} ${17 - k * 3}`} />
        </g>
      ))}
      <path d="M-60 -16 C-30 -26 10 -26 40 -16" stroke="#e8ffd0" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M-78 2 C-84 2 -92 4 -98 8" stroke="#3f7a2e" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      {/* A little of each, set down. */}
      <g className="pt-mark" data-on={has("vibhuti") || undefined} filter="url(#pt-powder)">
        <ellipse cx="-44" cy="-4" rx="13" ry="5" fill="url(#pt-ash)" />
      </g>
      <g className="pt-mark" data-on={has("kungumam") || undefined} filter="url(#pt-powder)">
        <ellipse cx="-18" cy="-6" rx="8" ry="3.6" fill="url(#pt-kum)" />
      </g>
      <g className="pt-mark" data-on={has("manjal") || undefined} filter="url(#pt-powder)">
        <ellipse cx="6" cy="-4" rx="10" ry="4" fill="url(#pt-turmeric)" />
      </g>
      <g className="pt-mark" data-on={has("chandanam") || undefined}>
        <ellipse cx="32" cy="-4" rx="8" ry="3.6" fill="url(#pt-paste)" />
        <ellipse cx="30" cy="-5.5" rx="3" ry="1" fill="#fffaf0" opacity="0.8" />
      </g>
      <g className="pt-mark" data-on={has("akshatai") || undefined}>
        {[
          [-30, 8, 20],
          [-22, 10, -30],
          [-12, 7, 60],
          [-4, 11, -10],
          [8, 8, 40],
          [16, 11, 0],
        ].map(([x, y, r], k) => (
          <ellipse key={k} cx={x} cy={y} rx="4" ry="1.7" fill="#f0c02d" stroke="#c98f12" strokeWidth="0.4" transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </g>
    </g>
  );
}

/* ============================================================== the offering */

type OId = "betel" | "areca" | "banana" | "coconut" | "flowers";

const OFFER: { id: OId; name: string; gloss?: string; text: string; wait: [number, number]; spot: [number, number]; link?: XpLink }[] = [
  {
    id: "betel",
    name: "Betel leaves",
    gloss: "vetrilai",
    text: "Glossy, heart-shaped leaves, laid down in a pair. With areca nut they make tamboolam — offered with respect, to the deity and to guests.",
    wait: [166, 196],
    spot: [640, 236],
  },
  { id: "areca", name: "Areca nut", gloss: "paakku", text: "Set on the betel leaves — the two always go together.", wait: [244, 222], spot: [652, 230] },
  {
    id: "banana",
    name: "Bananas",
    text: "Usually a pair, or a small bunch — shared afterwards, as prasadam.",
    wait: [168, 300],
    spot: [770, 286],
    link: { href: "#banana-plant", label: "The banana plant" },
  },
  {
    id: "coconut",
    name: "A coconut",
    text: "Among the most common offerings of all: offered whole, its tuft left on, or broken in two and its halves set before the deity.",
    wait: [236, 348],
    spot: [520, 292],
    link: { href: "#home-kitchen", label: "Coconut, in Paati's kitchen" },
  },
  {
    id: "flowers",
    name: "Flowers",
    text: "Fresh flowers, picked that morning.",
    wait: [170, 430],
    spot: [646, 352],
    link: { href: "#home-garden", label: "Thatha's garden" },
  },
];
const DEFAULT_FLOWERS = ["jasmine", "hibiscus", "marigold"];

/** One of the garden's flower drawings (the same ones as in Thatha's garden), as a symbol the plate can place. */
function FlowerSymbol({ id }: { id: string }) {
  const el = FlowerIcon({ id });
  const inner = isValidElement(el) ? (el as ReactElement<{ children?: ReactNode }>).props.children : null;
  return (
    <symbol id={`of-fl-${id}`} viewBox="0 0 40 40">
      {inner}
    </symbol>
  );
}

export function OfferingTray({
  title = "An offering",
  kicker = "Coconut, bananas, betel and flowers",
  lead = "Set each thing in its place on the brass plate — one common way of arranging an offering; families differ.",
}: {
  title?: string;
  kicker?: string;
  lead?: ReactNode;
}) {
  const a = useAtlas();
  const [sel, setSel] = useState<OId | null>(null);
  const [status, setStatus] = useState("");
  // The one just set down hops into place (only then — not when the page comes back with things already placed).
  const [hop, setHop] = useState<OId | null>(null);
  const hopTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(hopTimer.current), []);
  const placed = (id: OId) => !!a.opened[`of-${id}`];
  const halves = !!a.opened["of-coconut-halves"];
  const all = OFFER.every((o) => placed(o.id));
  const next = OFFER.find((o) => !placed(o.id));
  const picked = FLOWERS.filter((f) => a.flowers.includes(f.id)).map((f) => f.id);
  const flowers = picked.length ? picked : DEFAULT_FLOWERS;

  const place = (o: (typeof OFFER)[number]) => {
    setSel(o.id);
    if (placed(o.id)) return;
    a.open(`of-${o.id}`, true);
    a.explore("offering");
    setHop(o.id);
    window.clearTimeout(hopTimer.current);
    hopTimer.current = window.setTimeout(() => setHop(null), 1100);
    if (a.audio) chime(o.id === "coconut" ? "lid" : "rustle");
    const left = OFFER.filter((x) => !placed(x.id) && x.id !== o.id);
    setStatus(left.length ? `${o.name}, in ${o.id === "areca" ? "its place on the leaves" : "its place"}. Next: ${left[0].name.toLowerCase()}.` : "Everything is in its place. The offering is ready.");
  };
  const clear = () => {
    OFFER.forEach((o) => a.open(`of-${o.id}`, false));
    a.open("of-coconut-halves", false);
    setSel(null);
    setStatus("The plate is clear again.");
  };
  const s = sel ? OFFER.find((o) => o.id === sel) : (next ?? null);
  const flowerText = picked.length
    ? `From Thatha's garden — the ones you picked: ${FLOWERS.filter((f) => picked.includes(f.id))
        .map((f) => f.label.toLowerCase())
        .join(", ")}.`
    : "Fresh flowers, picked that morning. Pick some in Thatha's garden and they will be the ones here.";
  const ph = rootsPhotos["blr-offering"];

  return (
    <Xp
      id="offering"
      className="of xp-cols"
      tone="reverent"
      prov="illustration"
      kicker={kicker}
      title={title}
      lead={lead}
      links={[
        { href: "#banana-plant", label: "The banana plant" },
        { href: "#home-garden", label: "Thatha's garden" },
        { href: "#home-kitchen", label: "Paati's kitchen" },
        { href: "#alankaram", label: "The alankaaram" },
      ]}
      layout="wide"
      stage={
        <div className="of-stage" data-all={all || undefined}>
          <div className="of-frame">
          <svg viewBox="0 0 1000 560" className="of-art" role="img" aria-label="A brass plate on a red floor with a white kolam; beside it on a piece of banana leaf, the things to offer — betel leaves, areca nut, bananas, a coconut and flowers">
            <OfferDefs flowers={flowers} />
            <OfferGround />
            {/* The plate's places, faintly marked until something is set there. */}
            {OFFER.map((o) => (
              <ellipse key={o.id} className="of-spot" data-on={placed(o.id) || undefined} cx={o.spot[0]} cy={o.spot[1] + 8} rx={o.id === "areca" ? 0 : 44} ry={o.id === "areca" ? 0 : 16} />
            ))}
            {/* Nearer things drawn last: leaves, then nut, then the rest. */}
            {(["betel", "areca", "coconut", "banana", "flowers"] as OId[]).map((id) => {
              const o = OFFER.find((x) => x.id === id)!;
              const [x, y] = placed(id) ? o.spot : o.wait;
              return (
                <g key={id} className="of-item" data-id={id} data-placed={placed(id) || undefined} data-hop={hop === id || undefined} data-sel={sel === id || undefined} style={{ transform: `translate(${x}px, ${y}px)` }}>
                  <g className="of-hop">
                    <OfferThing id={id} halves={halves} flowers={flowers} />
                  </g>
                </g>
              );
            })}
          </svg>
          <div className="of-hits">
            {OFFER.map((o) => {
              const [x, y] = placed(o.id) ? o.spot : o.wait;
              return (
                <button
                  key={o.id}
                  type="button"
                  className="of-hit"
                  data-id={o.id}
                  data-next={next?.id === o.id || undefined}
                  style={{ left: `${(x - 52) / 10}%`, top: `${(y - 44) / 5.6}%`, width: "10.4%", height: `${88 / 5.6}%` }}
                  aria-label={placed(o.id) ? `${o.name}, on the plate` : `Place the ${o.name.toLowerCase().replace(/^a /, "")} on the plate`}
                  aria-pressed={placed(o.id)}
                  onClick={() => place(o)}
                />
              );
            })}
          </div>
          </div>
        </div>
      }
    >
      <div className="xp-col-a">
      <ol className="of-list" aria-label="What is offered">
        {OFFER.map((o) => (
          <li key={o.id}>
            <button type="button" className="pt-chip of-chip" data-next={next?.id === o.id || undefined} aria-pressed={placed(o.id)} onClick={() => place(o)}>
              <span className="xp-step-n" aria-hidden>
                {placed(o.id) ? "✓" : OFFER.indexOf(o) + 1}
              </span>
              {o.name}
            </button>
          </li>
        ))}
      </ol>
      </div>
      <div className="xp-col-b">
      {s ? (
        <div className="pt-card" key={s.id}>
          <p className="pt-card-name">
            {s.name} {s.gloss && <span className="pt-card-gloss">— {s.gloss}</span>}
          </p>
          <p className="pt-card-text">{s.id === "flowers" ? flowerText : s.text}</p>
          {s.id === "coconut" && placed("coconut") && (
            <div className="xp-btns" role="group" aria-label="The coconut">
              <XpButton pressed={!halves} onClick={() => a.open("of-coconut-halves", false)}>
                Whole
              </XpButton>
              <XpButton
                pressed={halves}
                onClick={() => {
                  a.open("of-coconut-halves", true);
                  setStatus("The coconut, broken in two: its halves set on the plate, white inside.");
                }}
              >
                In two halves
              </XpButton>
            </div>
          )}
          {!placed(s.id) && (
            <div className="xp-btns">
              <XpButton primary onClick={() => place(s)}>
                Set it in its place
              </XpButton>
            </div>
          )}
          {s.link && (
            <a className="xp-link" href={s.link.href}>
              {s.link.label} <span aria-hidden>→</span>
            </a>
          )}
        </div>
      ) : null}
      <XpStatus>{status || (all ? "Everything is in its place. The offering is ready." : next && !sel ? `Begin with the ${next.name.toLowerCase()} — touch it on the banana leaf, or set it in its place here.` : "")}</XpStatus>
      {OFFER.some((o) => placed(o.id)) && (
        <div className="xp-btns">
          <XpButton onClick={clear}>Clear the plate</XpButton>
        </div>
      )}
      </div>
      {all && (
        <PhotoSet items={[{ id: "blr-offering", caption: ph.caption, place: ph.place }]} tone="night">
          <figure className="of-photo xp-span">
            <span className="of-photo-frame" style={{ "--a": (ph.src.width / ph.src.height).toFixed(3) } as CSSProperties}>
              <PhotoButton id="blr-offering" caption={ph.caption} sizes="(min-width: 1024px) 18vw, 60vw" />
            </span>
            <figcaption>
              <ProvTag kind="photo" />
              <span>My photograph — an offering of coconut, banana and flowers, held out in a basket.</span>
            </figcaption>
          </figure>
        </PhotoSet>
      )}
    </Xp>
  );
}

function OfferDefs({ flowers }: { flowers: string[] }) {
  return (
    <defs>
      <linearGradient id="of-floor" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="560">
        <stop offset="0" stopColor="#3a120c" />
        <stop offset="0.5" stopColor="#6e2414" />
        <stop offset="1" stopColor="#4c170d" />
      </linearGradient>
      <radialGradient id="of-floor-light" gradientUnits="userSpaceOnUse" cx="600" cy="252" r="620">
        <stop offset="0" stopColor="#ff9a52" stopOpacity="0.3" />
        <stop offset="1" stopColor="#ff9a52" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="of-brass" cx="0.42" cy="0.32" r="0.78">
        <stop offset="0" stopColor="#fff0c0" />
        <stop offset="0.25" stopColor="#efc565" />
        <stop offset="0.66" stopColor="#b3812a" />
        <stop offset="1" stopColor="#6a4612" />
      </radialGradient>
      <linearGradient id="of-brass-side" x1="0" x2="1">
        <stop offset="0" stopColor="#5a3a10" />
        <stop offset="0.35" stopColor="#c6923a" />
        <stop offset="0.5" stopColor="#f6dc95" />
        <stop offset="0.75" stopColor="#a8762a" />
        <stop offset="1" stopColor="#4a300c" />
      </linearGradient>
      <linearGradient id="of-bleaf" x1="0" x2="1">
        <stop offset="0" stopColor="#2d6b22" />
        <stop offset="0.5" stopColor="#5b9a35" />
        <stop offset="1" stopColor="#2f6e24" />
      </linearGradient>
      <radialGradient id="of-betel" cx="0.4" cy="0.35" r="0.8">
        <stop offset="0" stopColor="#8fcf5a" />
        <stop offset="0.5" stopColor="#3f8a2a" />
        <stop offset="1" stopColor="#1d5216" />
      </radialGradient>
      <radialGradient id="of-areca" cx="0.38" cy="0.32" r="0.8">
        <stop offset="0" stopColor="#d58a4c" />
        <stop offset="0.6" stopColor="#9a5326" />
        <stop offset="1" stopColor="#5c2c10" />
      </radialGradient>
      <linearGradient id="of-banana" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fff07a" />
        <stop offset="0.45" stopColor="#f2cf3b" />
        <stop offset="1" stopColor="#c99412" />
      </linearGradient>
      <radialGradient id="of-shell" cx="0.38" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#c88c55" />
        <stop offset="0.55" stopColor="#8f5a2e" />
        <stop offset="1" stopColor="#4c2a12" />
      </radialGradient>
      <radialGradient id="of-kernel" cx="0.45" cy="0.4" r="0.7">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.8" stopColor="#f3efe4" />
        <stop offset="1" stopColor="#d9d1bd" />
      </radialGradient>
      <radialGradient id="of-shadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#140604" stopOpacity="0.6" />
        <stop offset="1" stopColor="#140604" stopOpacity="0" />
      </radialGradient>
      <filter id="of-soft" x="-30%" y="-60%" width="160%" height="220%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      {flowers.map((f) => (
        <FlowerSymbol key={f} id={f} />
      ))}
    </defs>
  );
}

const KOLAM = Array.from({ length: 7 }, (_, i) => Array.from({ length: 3 }, (_, j) => ({ x: 380 + i * 80, y: 470 + j * 26 }))).flat();

/** A red-oxide floor with a white kolam, a piece of banana leaf to the left and the brass plate. */
function OfferGround() {
  return (
    <g className="of-ground">
      <rect x="-700" y="-300" width="2400" height="1200" fill="url(#of-floor)" />
      <rect x="-700" y="-300" width="2400" height="1200" fill="url(#of-floor-light)" />
      {/* The kolam round the plate, in rice-flour white: dots, and a line looping between them. */}
      <g transform={`translate(640 300) scale(1 ${K})`} fill="none" stroke="#f7efdf" strokeOpacity="0.7" strokeWidth="2.4">
        <circle r="430" strokeDasharray="1 22" strokeLinecap="round" strokeWidth="5" />
        <circle r="400" />
        {Array.from({ length: 16 }, (_, k) => (
          <path key={k} transform={`rotate(${k * 22.5})`} d="M0 -400 C30 -440 60 -440 74 -412 C60 -420 30 -418 0 -400" />
        ))}
      </g>
      {KOLAM.map((p, k) => (
        <circle key={k} cx={p.x} cy={p.y} r="2.4" fill="#f7efdf" opacity="0.5" />
      ))}
      <path d="M340 520 C420 498 500 534 580 512 C660 490 740 534 820 512 C880 496 940 520 980 510" stroke="#f7efdf" strokeOpacity="0.45" strokeWidth="2" fill="none" />
      {/* The banana leaf the things wait on. */}
      <g className="of-bleaf">
        <ellipse cx="210" cy="320" rx="150" ry="230" fill="url(#of-shadow)" />
        <path d="M84 60 C150 70 260 70 320 92 C334 220 330 380 312 520 C240 532 150 532 90 518 C70 380 66 200 84 60Z" fill="url(#of-bleaf)" />
        <path d="M200 66 C206 220 206 380 200 526" stroke="#cfe8a6" strokeOpacity="0.85" strokeWidth="5" fill="none" />
        {Array.from({ length: 22 }, (_, k) => (
          <g key={k} stroke="#173f12" strokeOpacity="0.28" strokeWidth="1.2" fill="none">
            <path d={`M200 ${86 + k * 20} C170 ${92 + k * 20} 120 ${100 + k * 20} 84 ${108 + k * 20}`} />
            <path d={`M202 ${86 + k * 20} C232 ${92 + k * 20} 282 ${98 + k * 20} 322 ${104 + k * 20}`} />
          </g>
        ))}
        <path d="M100 120 C110 260 110 380 102 500" stroke="#e8ffd0" strokeOpacity="0.18" strokeWidth="14" fill="none" filter="url(#of-soft)" />
        <path d="M84 60 C150 70 260 70 320 92" stroke="#1d4a14" strokeWidth="2" fill="none" />
      </g>
      {/* The plate: side, face, a rim and engraving. */}
      <ellipse cx="646" cy="318" rx="318" ry="140" fill="url(#of-shadow)" />
      <path d="M346 300 A300 126 0 0 0 946 300 L946 314 A300 126 0 0 1 346 314Z" fill="url(#of-brass-side)" />
      <ellipse cx="646" cy="300" rx="300" ry="126" fill="url(#of-brass)" />
      <ellipse cx="646" cy="300" rx="300" ry="126" fill="none" stroke="#fff3c8" strokeOpacity="0.5" strokeWidth="2" />
      <ellipse cx="646" cy="302" rx="272" ry="113" fill="none" stroke="#6a4612" strokeOpacity="0.5" strokeWidth="2.5" />
      <g transform={`translate(646 306) scale(1 ${K})`} fill="none" stroke="#6a4612" strokeOpacity="0.28" strokeWidth="1.5">
        <circle r="220" strokeDasharray="2 8" />
        <circle r="96" />
      </g>
      <path d="M400 268 A270 110 0 0 1 640 186" stroke="#fffbe8" strokeOpacity="0.4" strokeWidth="5" fill="none" strokeLinecap="round" filter="url(#of-soft)" />
    </g>
  );
}

function OfferThing({ id, halves, flowers }: { id: OId; halves: boolean; flowers: string[] }) {
  switch (id) {
    case "betel":
      return (
        <g>
          <ellipse cx="0" cy="18" rx="62" ry="12" fill="url(#of-shadow)" />
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${s * 18} 0) rotate(${s * 24 - 90}) scale(1 ${0.62})`}>
              <path d="M0 40 C-30 34 -42 6 -34 -14 C-28 -30 -10 -32 0 -22 C10 -32 28 -30 34 -14 C42 6 30 34 0 40Z" transform="rotate(180)" fill="url(#of-betel)" stroke="#1d4a14" strokeWidth="1" />
              <g transform="rotate(180)" stroke="#c9eba0" strokeOpacity="0.55" strokeWidth="1" fill="none">
                <path d="M0 38 V-20" strokeWidth="1.4" />
                <path d="M0 24 C-12 14 -22 2 -26 -10 M0 24 C12 14 22 2 26 -10 M0 8 C-8 0 -14 -10 -16 -18 M0 8 C8 0 14 -10 16 -18" />
              </g>
              <path d="M0 -40 V-52" stroke="#2f6b25" strokeWidth="3" strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    case "areca":
      return (
        <g>
          <ellipse cx="2" cy="10" rx="26" ry="6" fill="url(#of-shadow)" />
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${s * 12} 0)`}>
              <path d="M-11 4 C-12 -8 -6 -14 0 -14 C6 -14 12 -8 11 4 C6 8 -6 8 -11 4Z" fill="url(#of-areca)" />
              <ellipse cx="0" cy="3" rx="10.5" ry="4.2" fill="#e7c9a0" />
              <path d="M-7 3 C-4 1 -1 5 2 2 C4 0 6 4 8 2.5" stroke="#8a4b1f" strokeWidth="1.2" fill="none" />
              <path d="M-5 5 C-2 4 1 6 4 5" stroke="#a8622c" strokeWidth="0.9" fill="none" />
              <path d="M-6 -8 C-3 -11 2 -11 5 -9" stroke="#f1c99a" strokeOpacity="0.6" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    case "banana":
      return (
        <g>
          <ellipse cx="0" cy="22" rx="64" ry="12" fill="url(#of-shadow)" />
          {[0, 1].map((k) => (
            <g key={k} transform={`translate(${k * 10 - 6} ${k * 12 - 8})`}>
              <path d="M-58 -6 C-40 22 30 26 58 -2 C60 -6 56 -10 52 -8 C26 10 -30 8 -50 -12 C-54 -14 -60 -10 -58 -6Z" fill="url(#of-banana)" stroke="#9a6e0e" strokeWidth="1" />
              <path d="M-48 -4 C-24 12 22 14 50 -4" stroke="#b88a14" strokeOpacity="0.6" strokeWidth="1.2" fill="none" />
              <path d="M-44 -10 C-22 4 20 6 46 -8" stroke="#fffbd0" strokeOpacity="0.6" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M52 -8 C58 -12 62 -14 66 -20" stroke="#6b5216" strokeWidth="5" strokeLinecap="round" />
              <circle cx="-57" cy="-8" r="3.4" fill="#3a2a10" />
              {[[-20, 6], [8, 10], [30, 4]].map(([x, y], j) => (
                <ellipse key={j} cx={x} cy={y} rx="2.2" ry="1.2" fill="#7a5214" opacity="0.5" />
              ))}
            </g>
          ))}
        </g>
      );
    case "coconut":
      return (
        <g className="of-coconut" data-halves={halves || undefined}>
          <ellipse cx="0" cy="30" rx="56" ry="12" fill="url(#of-shadow)" />
          <g className="of-coco-whole">
            <path d="M-36 6 C-40 -26 -18 -40 4 -38 C26 -36 42 -20 38 6 C34 28 16 36 0 36 C-18 36 -32 28 -36 6Z" fill="url(#of-shell)" />
            {Array.from({ length: 16 }, (_, k) => (
              <path key={k} d={`M${-30 + k * 4} ${-24 + Math.abs(k - 8) * 2} C${-32 + k * 4} ${0} ${-28 + k * 4} ${16} ${-24 + k * 4.2} ${30 - Math.abs(k - 8)}`} stroke={k % 2 ? "#5c3416" : "#c99060"} strokeOpacity="0.5" strokeWidth="1" fill="none" />
            ))}
            {/* The tuft, left on. */}
            <path d="M-2 -36 C-10 -52 -6 -62 2 -70 C4 -60 10 -54 12 -44 C16 -54 22 -58 26 -60 C22 -50 16 -40 8 -34Z" fill="#c8904e" />
            {Array.from({ length: 9 }, (_, k) => (
              <path key={k} d={`M${2 + k} -36 C${-6 + k * 3} -52 ${k * 2} -60 ${-4 + k * 3.5} -${66 - k}`} stroke="#8f5a2e" strokeWidth="0.8" fill="none" />
            ))}
            <path d="M-26 -16 C-18 -28 -4 -32 8 -30" stroke="#f0c99a" strokeOpacity="0.5" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
          <g className="of-coco-halves">
            {[-1, 1].map((s) => (
              <g key={s} transform={`translate(${s * 30} 6) rotate(${s * 8})`}>
                <path d="M-28 -2 C-28 18 -14 28 0 28 C14 28 28 18 28 -2Z" fill="url(#of-shell)" />
                <ellipse cx="0" cy="-2" rx="28" ry="12" fill="#5c3416" />
                <ellipse cx="0" cy="-2" rx="25" ry="10.4" fill="url(#of-kernel)" />
                <ellipse cx="0" cy="-1" rx="18" ry="6.6" fill="#e9e4d6" />
                <ellipse cx="-6" cy="-3" rx="7" ry="2" fill="#ffffff" opacity="0.8" />
              </g>
            ))}
          </g>
        </g>
      );
    case "flowers":
      return (
        <g>
          <ellipse cx="0" cy="16" rx="66" ry="12" fill="url(#of-shadow)" />
          {/* A short string of buds, and the flowers heaped beside it. */}
          <path d="M-62 6 C-40 -6 -20 10 0 2 C20 -6 40 10 62 2" stroke="#3f7a2e" strokeWidth="1.4" fill="none" />
          {Array.from({ length: 13 }, (_, k) => (
            <ellipse key={k} cx={-60 + k * 10} cy={r1(4 + Math.sin(k * 0.9) * 5)} rx="4" ry="6.4" fill="#fffdf6" stroke="#d9cfae" strokeWidth="0.6" transform={`rotate(${k * 13 - 70} ${-60 + k * 10} ${r1(4 + Math.sin(k * 0.9) * 5)})`} />
          ))}
          {flowers.map((f, k) => {
            const n = flowers.length;
            const x = r1((k - (n - 1) / 2) * 30);
            return <use key={f} href={`#of-fl-${f}`} x={x - 18} y={k % 2 ? -34 : -26} width="36" height="36" />;
          })}
        </g>
      );
  }
}

/* ============================================================== bringing Ganesha home */

type GId = "clay" | "painted" | "brass" | "wood" | "white";

const IDOLS: { id: GId; name: string; text: string; at: [number, number] }[] = [
  { id: "clay", name: "Unbaked clay", text: "Shaped by hand from clay and left to dry, unpainted. At immersion it dissolves back into the water — why many families now choose clay for Ganesha Chaturthi.", at: [132, 215] },
  { id: "painted", name: "Painted clay", text: "The same clay, painted by hand. Natural colours keep it gentle on the water; plaster of Paris and bright chemical paints don't dissolve, and harm lakes.", at: [262, 215] },
  { id: "white", name: "White and gold", text: "Moulded, then painted — white, a gold crown, a saffron dhoti, small stones set in. The kind of little Ganesha in my photograph.", at: [500, 169] },
  { id: "brass", name: "Brass", text: "Cast in a mould, then filed and polished by hand. Polished now and then, it keeps its glow for years — the kind kept in a pooja room all year.", at: [738, 215] },
  { id: "wood", name: "Carved wood", text: "Carved from a single block, the crown and the ears picked out with a fine chisel, then oiled.", at: [868, 215] },
];

/** One line each, for the shelves at rest. */
const MAT_LINE: Record<GId, string> = {
  clay: "shaped by hand and left to dry; it dissolves in water",
  painted: "the same clay, painted by hand",
  white: "moulded and painted, with a gold crown",
  brass: "cast, then filed and polished",
  wood: "carved from a single block",
};

type MatColors = { body: string[]; crown: string[]; dhoti: string[]; base: string[]; line: string; ear: string; jewel: string; mark: string };
const MAT: Record<GId, MatColors> = {
  clay: { body: ["#c49a72", "#9a7150", "#6e4e34"], crown: ["#c49a72", "#9a7150", "#6e4e34"], dhoti: ["#b88d66", "#8f6646", "#664630"], base: ["#b48a62", "#8a6444", "#5e422c"], line: "#4e3624", ear: "#a77d58", jewel: "#8a6444", mark: "#7a2a14" },
  painted: { body: ["#ffe2c8", "#f2b98e", "#c98a62"], crown: ["#ffe68a", "#e2aa2c", "#9a6a10"], dhoti: ["#ff9a3a", "#e8621a", "#a8400e"], base: ["#bfe0a6", "#7fb05e", "#4e7a36"], line: "#7a3a1a", ear: "#f6a6a0", jewel: "#e2aa2c", mark: "#d4141e" },
  brass: { body: ["#fff0c0", "#d8a446", "#6e4a14"], crown: ["#fff6d6", "#e8b850", "#7a5216"], dhoti: ["#f6d688", "#c08a32", "#664410"], base: ["#f2d48a", "#b07a28", "#5a3a0e"], line: "#4a300c", ear: "#c99636", jewel: "#fff3c8", mark: "#a8242a" },
  wood: { body: ["#d9a46a", "#a8703e", "#6a3e1c"], crown: ["#d9a46a", "#a8703e", "#6a3e1c"], dhoti: ["#c48a52", "#94582a", "#5e3416"], base: ["#b97c44", "#8a5426", "#56300f"], line: "#4a2a10", ear: "#b47a46", jewel: "#8a5426", mark: "#8a2416" },
  white: { body: ["#ffffff", "#f1ece2", "#c9c0b0"], crown: ["#fff2b0", "#e8b83a", "#a07414"], dhoti: ["#ff8a3a", "#f0641e", "#b0400c"], base: ["#ffffff", "#ebe5d8", "#bfb5a2"], line: "#9a8a72", ear: "#f6eee2", jewel: "#e8b83a", mark: "#d4141e" },
};

function GaneshaDefs() {
  return (
    <defs>
      {(Object.keys(MAT) as GId[]).map((m) => (
        <g key={m}>
          {(["body", "crown", "dhoti", "base"] as const).map((part) => (
            <radialGradient key={part} id={`gs-${m}-${part}`} cx="0.36" cy="0.3" r="0.85">
              <stop offset="0" stopColor={MAT[m][part][0]} />
              <stop offset="0.55" stopColor={MAT[m][part][1]} />
              <stop offset="1" stopColor={MAT[m][part][2]} />
            </radialGradient>
          ))}
        </g>
      ))}
      <filter id="gs-clay" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="11" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.16  0 0 0 0 0.08  0 0 0 -1 0.62" result="g" />
        <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="gi" />
        </feMerge>
      </filter>
      <pattern id="gs-grain" width="40" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(84)">
        <path d="M0 6 C10 2 20 10 40 5" stroke="#4a2a10" strokeOpacity="0.32" strokeWidth="1.1" fill="none" />
        <path d="M0 10 C12 8 26 12 40 9" stroke="#f2c48a" strokeOpacity="0.18" strokeWidth="0.8" fill="none" />
      </pattern>
      <linearGradient id="gs-wall" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="620">
        <stop offset="0" stopColor="#2a140c" />
        <stop offset="0.6" stopColor="#4a2414" />
        <stop offset="1" stopColor="#2c140c" />
      </linearGradient>
      <radialGradient id="gs-lamp" gradientUnits="userSpaceOnUse" cx="500" cy="112" r="640">
        <stop offset="0" stopColor="#ffd68a" stopOpacity="0.55" />
        <stop offset="0.5" stopColor="#ff9a42" stopOpacity="0.14" />
        <stop offset="1" stopColor="#ff9a42" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="gs-shelf" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#c48a52" />
        <stop offset="0.3" stopColor="#8a5426" />
        <stop offset="1" stopColor="#4a2a10" />
      </linearGradient>
      <linearGradient id="gs-cloth" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#a8141e" />
        <stop offset="1" stopColor="#5e0a10" />
      </linearGradient>
      <radialGradient id="gs-spot" cx="0.5" cy="0.6" r="0.5">
        <stop offset="0" stopColor="#ffe0a0" stopOpacity="0.5" />
        <stop offset="1" stopColor="#ffe0a0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="gs-shadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#140604" stopOpacity="0.65" />
        <stop offset="1" stopColor="#140604" stopOpacity="0" />
      </radialGradient>
      <filter id="gs-soft" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
    </defs>
  );
}

/**
 * A little seated Ganesha, drawn as a small sculpture would be: crown, the great ears, trunk turned to his left
 * towards the modak in his hand, a hand raised in blessing, two hands above holding an axe and a noose, a lotus
 * pedestal, his mouse at its foot. Still — never animated. Drawn in a 200 × 260 box; `m` is the material.
 */
function Ganesha({ m, light }: { m: GId; light?: number }) {
  const c = MAT[m];
  const g = (part: "body" | "crown" | "dhoti" | "base") => `url(#gs-${m}-${part})`;
  const line = c.line;
  const sw = 1.2;
  const tex = m === "clay" ? "url(#gs-clay)" : undefined;
  const lx = light ?? 0.35;
  return (
    <g className="gs-g" data-mat={m}>
      <ellipse cx="100" cy="254" rx="86" ry="10" fill="url(#gs-shadow)" />
      <g filter={tex} stroke={line} strokeWidth={sw} strokeLinejoin="round">
        {/* The lotus pedestal. */}
        <path d="M24 228 C24 214 176 214 176 228 L170 246 C170 256 30 256 30 246Z" fill={g("base")} />
        {Array.from({ length: 9 }, (_, k) => {
          const x = 34 + k * 16.5;
          return <path key={k} d={`M${x - 8} 246 C${x - 8} 236 ${x - 3} 228 ${x} 225 C${x + 3} 228 ${x + 8} 236 ${x + 8} 246`} fill={g("base")} strokeWidth={0.9} />;
        })}
        {/* The mouse, at the pedestal's foot. */}
        <g transform="translate(40 246)" strokeWidth={0.9}>
          <path d="M-14 4 C-14 -6 -2 -10 8 -6 C14 -4 16 0 14 4Z" fill={g("base")} />
          <circle cx="-8" cy="-5" r="3" fill={g("base")} />
          <path d="M14 3 C20 4 24 0 26 -4" fill="none" />
          <circle cx="-11" cy="-1" r="0.9" fill={line} stroke="none" />
        </g>
        {/* Two hands above: an axe, and a noose. */}
        <path d="M60 128 C48 120 38 108 32 96 C30 90 36 86 40 90 C46 100 56 110 66 116Z" fill={g("body")} />
        <path d="M140 128 C152 120 162 108 168 96 C170 90 164 86 160 90 C154 100 144 110 134 116Z" fill={g("body")} />
        <path d="M34 92 L22 70" strokeWidth={2.4} fill="none" />
        <path d="M14 64 C18 56 28 56 30 66 C26 70 18 70 14 64Z" fill={g("crown")} />
        <circle cx="172" cy="78" r="9" fill="none" stroke={c.jewel} strokeWidth={2.6} />
        <path d="M166 92 C168 88 170 86 172 87" fill="none" strokeWidth={2} />
        {/* Legs folded on the seat, the dhoti over them. */}
        <path d="M36 218 C30 196 58 184 100 186 C142 184 170 196 164 218 C150 228 50 228 36 218Z" fill={g("dhoti")} />
        <path d="M54 212 C70 206 90 208 100 212 M110 210 C126 206 142 208 152 214" fill="none" strokeOpacity={0.6} />
        <ellipse cx="62" cy="216" rx="12" ry="6" fill={g("body")} />
        <ellipse cx="146" cy="220" rx="12" ry="6" fill={g("body")} />
        {/* The belly, round, a sacred thread across it. */}
        <ellipse cx="100" cy="166" rx="46" ry="40" fill={g("body")} />
        <path d="M70 136 C90 156 112 182 128 200" fill="none" stroke={c.jewel} strokeWidth={2.2} />
        <circle cx="100" cy="176" r="2.2" fill={line} stroke="none" opacity={0.6} />
        {/* Chest and shoulders. */}
        <path d="M60 128 C70 112 130 112 140 128 C142 136 136 142 128 140 C110 134 90 134 72 140 C64 142 58 136 60 128Z" fill={g("body")} />
        <path d="M70 130 C86 142 114 142 130 130" fill="none" stroke={c.jewel} strokeWidth={3} />
        <path d="M100 140 L96 148 L100 154 L104 148Z" fill={c.jewel} strokeWidth={0.8} />
        {/* A hand raised in blessing (his right); the other (his left) holding a modak. */}
        <path d="M64 136 C54 144 48 156 50 166 C54 168 58 166 60 160 C62 152 68 146 74 142Z" fill={g("body")} />
        <path d="M42 152 C40 140 44 134 50 134 C56 134 60 140 58 152 C58 160 52 164 48 164 C44 162 42 158 42 152Z" fill={g("body")} />
        {[44, 48, 52, 56].map((x) => (
          <path key={x} d={`M${x} 142 V136`} strokeWidth={0.8} strokeOpacity={0.7} />
        ))}
        <path d="M136 136 C148 146 156 160 156 172 C152 176 146 174 144 168 C142 158 136 150 128 144Z" fill={g("body")} />
        <path d="M144 178 C140 168 148 160 156 160 C164 160 170 168 166 178 C160 184 150 184 144 178Z" fill={g("crown")} />
        <path d="M150 162 C152 170 152 176 150 182 M156 160 V182 M162 162 C160 170 160 176 162 182" fill="none" strokeWidth={0.8} strokeOpacity={0.7} />
        <path d="M156 160 C154 154 156 150 158 148" fill="none" strokeWidth={1.4} />
        {/* The ears, great fans either side. */}
        <path d="M70 60 C44 48 22 66 26 92 C28 106 46 118 66 108 C62 92 64 74 70 60Z" fill={g("body")} />
        <path d="M130 60 C156 48 178 66 174 92 C172 106 154 118 134 108 C138 92 136 74 130 60Z" fill={g("body")} />
        <path d="M64 70 C46 64 34 76 36 92 C38 102 48 108 60 104" fill={c.ear} strokeWidth={0.8} opacity={0.75} />
        <path d="M136 70 C154 64 166 76 164 92 C162 102 152 108 140 104" fill={c.ear} strokeWidth={0.8} opacity={0.75} />
        {/* The head, and the trunk turning to his left, towards the modak. */}
        <path d="M66 92 C60 56 78 42 100 42 C122 42 140 56 134 92 C130 104 70 104 66 92Z" fill={g("body")} />
        <path d="M88 88 C86 106 88 126 98 140 C108 154 126 162 140 160 C148 158 150 150 144 146 C136 150 122 146 114 136 C106 124 110 104 112 88Z" fill={g("body")} />
        {[100, 108, 116, 124].map((y, k) => (
          <path key={y} d={`M${89 + k * 1.5} ${y} C${96 + k} ${y + 3} ${104 + k * 2} ${y + 2} ${110 + k * 2.5} ${y - 2}`} fill="none" strokeWidth={0.7} strokeOpacity={0.6} />
        ))}
        {/* The crown. */}
        <path d="M74 52 L82 26 L92 18 L100 4 L108 18 L118 26 L126 52 C116 46 84 46 74 52Z" fill={g("crown")} />
        <path d="M74 52 C84 46 116 46 126 52 L126 58 C116 52 84 52 74 58Z" fill={g("crown")} />
        {[[78, 40, 122, 40], [84, 28, 116, 28], [92, 19, 108, 19]].map(([x1, y, x2], k) => (
          <path key={k} d={`M${x1} ${y} C${90} ${y - 3} ${110} ${y - 3} ${x2} ${y}`} fill="none" strokeWidth={0.9} />
        ))}
        <circle cx="100" cy="4" r="4" fill={g("crown")} />
      </g>
      {/* Serene eyes and the mark on the brow. */}
      <g stroke={line} strokeWidth="1.4" fill="none" strokeLinecap="round">
        <path d="M82 76 Q87 72 92 76" />
        <path d="M108 76 Q113 72 118 76" />
      </g>
      <path d="M100 58 C103 62 103 68 100 72 C97 68 97 62 100 58Z" fill={c.mark} />
      {m === "white" && (
        <g fill="#ffffff" stroke="#b9b4aa" strokeWidth="0.6">
          {[[100, 84], [100, 94], [99, 104], [92, 114], [106, 116], [100, 150]].map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r="2.6" />
          ))}
          <circle cx="100" cy="36" r="3.4" fill="#d4141e" stroke="none" />
        </g>
      )}
      {m === "wood" && (
        <g style={{ mixBlendMode: "multiply" }} opacity="0.9" pointerEvents="none">
          <path d="M24 228 C24 214 176 214 176 228 L170 246 C170 256 30 256 30 246Z M66 92 C60 56 78 42 100 42 C122 42 140 56 134 92 C130 104 70 104 66 92Z" fill="url(#gs-grain)" />
          <ellipse cx="100" cy="166" rx="46" ry="40" fill="url(#gs-grain)" />
        </g>
      )}
      {/* The light on it: a soft sheen that follows where the light is set (polished metal most of all). */}
      <ellipse
        className="gs-sheen"
        cx={r1(40 + lx * 120)}
        cy="120"
        rx={m === "brass" ? 26 : 34}
        ry="80"
        fill="#fffbe8"
        opacity={m === "brass" ? 0.5 : m === "white" ? 0.28 : m === "painted" ? 0.2 : 0.1}
        filter="url(#gs-soft)"
        pointerEvents="none"
      />
    </g>
  );
}

export function GaneshaShop({
  title = "Bringing Ganesha home",
  kicker = "A little Ganesha, from the shop",
  lead = "I remember buying a little Ganesha from a shop. Here, a small shop's shelves — clay, painted clay, brass, wood, white and gold. Choose one and look at it closely.",
}: {
  title?: string;
  kicker?: string;
  lead?: ReactNode;
}) {
  const a = useAtlas();
  const chosen = (["clay", "painted", "white", "brass", "wood"] as GId[]).find((id) => a.opened[`gs-${id}`]) ?? null;
  const [sel, setSel] = useState<GId | null>(chosen);
  const [close, setClose] = useState(false);
  const [light, setLight] = useState(0.35);
  const [status, setStatus] = useState("");
  const home = !!a.opened["gs-home"];
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const idol = sel ? IDOLS.find((x) => x.id === sel)! : null;

  const choose = (id: GId) => {
    setSel(id);
    setClose(false);
    a.explore("ganesha");
    if (a.audio) chime("rustle");
    setStatus(`${IDOLS.find((x) => x.id === id)!.name}: taken down from the shelf, onto the counter.`);
  };
  const bring = () => {
    if (!sel) return;
    (["clay", "painted", "white", "brass", "wood"] as GId[]).forEach((id) => a.open(`gs-${id}`, id === sel));
    a.open("gs-home", true);
    if (a.audio) chime("bell");
    setStatus(`The ${idol!.name.toLowerCase()} Ganesha, chosen — to bring home.`);
  };
  const ph = rootsPhotos["blr-ganesha"];
  // Move the light with the pointer over the counter (a moment's work per frame, at most).
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => setLight(Math.max(0, Math.min(1, (x - 0.3) / 0.4))));
  };

  return (
    <Xp
      id="ganesha"
      className="gs xp-cols"
      tone="reverent"
      prov="remembered"
      kicker={kicker}
      title={title}
      lead={lead}
      links={[
        { href: "#pooja-tray", label: "Manjal, for a Pillaiyar of turmeric" },
        { href: "#alankaram", label: "The alankaaram" },
        { href: "#home-city", label: "Out in the city" },
      ]}
      layout="wide"
      stage={
        <div className="gs-stage" data-close={close || undefined} data-sel={sel ?? undefined} onPointerMove={onMove}>
          <div className="gs-frame">
          <svg viewBox="0 0 1000 620" className="gs-art" role="img" aria-label={`A small shop's wooden shelves of little Ganesha idols — unbaked clay, painted clay, white and gold, brass and carved wood${idol ? `; the ${idol.name.toLowerCase()} one on the counter` : ""}`}>
            <GaneshaDefs />
            <g className="gs-cam" style={{ transformOrigin: "500px 330px" }}>
              <ShopRoom />
              {IDOLS.map((x) => (
                <g key={x.id} className="gs-shelfidol" data-away={sel === x.id || undefined} transform={`translate(${x.at[0] - 44} ${x.at[1] - 114}) scale(0.44)`}>
                  <Ganesha m={x.id} />
                </g>
              ))}
              {/* The one taken down, on the counter in the light. */}
              <ellipse cx="500" cy="464" rx="210" ry="26" fill="url(#gs-spot)" />
              {sel && (
                <g key={sel} className="gs-counter" transform="translate(500 306)">
                  <g className="gs-arrive">
                    <g transform="translate(-118 -150) scale(1.18)">
                      <Ganesha m={sel} light={light} />
                    </g>
                  </g>
                </g>
              )}
            </g>
          </svg>
          <div className="gs-hits">
            {IDOLS.map((x) => (
              <button
                key={x.id}
                type="button"
                className="gs-hit"
                data-id={x.id}
                style={{ left: `${(x.at[0] - 52) / 10}%`, top: `${(x.at[1] - 122) / 6.2}%`, width: "10.4%", height: `${124 / 6.2}%` }}
                aria-pressed={sel === x.id}
                aria-label={`The ${x.name.toLowerCase()} Ganesha, on the shelf`}
                onClick={() => choose(x.id)}
              />
            ))}
          </div>
          </div>
        </div>
      }
    >
      <div className="xp-col-a">
      <div className="pt-pick" role="group" aria-label="The shelves">
        {IDOLS.map((x) => (
          <button key={x.id} type="button" className="pt-chip" aria-pressed={sel === x.id} onClick={() => choose(x.id)}>
            <span className="pt-chip-dot" data-mat={x.id} aria-hidden />
            {x.name}
          </button>
        ))}
      </div>
      <p className="xp-note">Every one here is drawn — an illustration of a shop, not that shop.</p>
      </div>
      <div className="xp-col-b">
      {idol ? (
        <div className="pt-card" key={idol.id}>
          <p className="pt-card-name">{idol.name}</p>
          <p className="pt-card-text">{idol.text}</p>
          <label className="gs-light">
            <span>Light</span>
            <input type="range" min="0" max="100" value={Math.round(light * 100)} onChange={(e) => setLight(+e.target.value / 100)} aria-label="Move the light across it" />
          </label>
          <div className="xp-btns">
            <XpButton pressed={close} onClick={() => setClose((c) => !c)}>
              {close ? "Step back" : "Look closer"}
            </XpButton>
            <XpButton primary onClick={bring} disabled={home && chosen === sel}>
              {home && chosen === sel ? "Chosen, to bring home" : "Bring it home"}
            </XpButton>
          </div>
        </div>
      ) : (
        <ul className="gs-mats" aria-label="What they are made of">
          {IDOLS.map((x) => (
            <li key={x.id}>
              <button type="button" className="gs-mat" onClick={() => choose(x.id)}>
                <span className="pt-chip-dot" data-mat={x.id} aria-hidden />
                <b>{x.name}</b> <span>{MAT_LINE[x.id]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <XpStatus>{status || (idol ? "" : "Touch one on the shelves, or choose it here, to take it down onto the counter.")}</XpStatus>
      </div>
      {home && (
        <div className="gs-home xp-span">
          <p className="pt-card-text">
            Ganesha is worshipped first, before every beginning. For Ganesha Chaturthi, many families bring a clay Ganesha home, worship it, and immerse it in water after the
            festival; a small one of brass, wood or stone may stay in the pooja room all year.
          </p>
          <PhotoSet items={[{ id: "blr-ganesha", caption: ph.caption, place: ph.place }]} tone="night">
            <figure className="of-photo">
              <span className="of-photo-frame" style={{ "--a": (ph.src.width / ph.src.height).toFixed(3) } as CSSProperties}>
                <PhotoButton id="blr-ganesha" caption={ph.caption} sizes="(min-width: 1024px) 16vw, 60vw" />
              </span>
              <figcaption>
                <ProvTag kind="photo" />
                <span>My photograph — a little white-and-gold Ganesha, held up at a shop.</span>
              </figcaption>
            </figure>
          </PhotoSet>
        </div>
      )}
    </Xp>
  );
}

/** The shop: dark wood, a warm bulb, shelves either side and one above the counter, a marigold string, a red-clothed counter. */
function ShopRoom() {
  const shelves = [
    [40, 330, 214],
    [670, 960, 214],
    [400, 600, 168],
  ];
  return (
    <g className="gs-room">
      {/* The wall's planks run on past the frame, so the stage is the shop to its edges. */}
      <rect x="-700" y="-300" width="2400" height="1200" fill="url(#gs-wall)" />
      {Array.from({ length: 49 }, (_, k) => (
        <path key={k} d={`M${(k - 14) * 50} -300 V900`} stroke="#140806" strokeOpacity="0.5" strokeWidth="2" />
      ))}
      <rect x="-700" y="-300" width="2400" height="1200" fill="url(#gs-lamp)" />
      {/* A string of marigolds and mango leaves along the top. */}
      {[-1000, 0, 1000].map((o) => (
        <path key={o} d={`M${o} 26 C${o + 250} 58 ${o + 750} 58 ${o + 1000} 26`} stroke="#5a3a10" strokeWidth="1.2" fill="none" />
      ))}
      {Array.from({ length: 76 }, (_, j) => {
        const k = j - 25;
        const t = (((k % 25) + 25) % 25) / 25;
        const x = r1((Math.floor(k / 25) + t) * 1000);
        const y = r1(26 + Math.sin(t * Math.PI) * 32);
        return k % 3 === 1 ? (
          <path key={k} d={`M${x} ${y} C${x - 6} ${y + 10} ${x - 2} ${y + 22} ${x} ${y + 28} C${x + 2} ${y + 22} ${x + 6} ${y + 10} ${x} ${y}Z`} fill="#3f7a2e" />
        ) : (
          <circle key={k} cx={x} cy={y + 4} r="7" fill={k % 2 ? "#f08a12" : "#f6a523"} />
        );
      })}
      {/* The bulb. */}
      <path d="M500 0 V40" stroke="#1a0c08" strokeWidth="2" />
      <circle cx="500" cy="50" r="11" fill="#fff2c8" />
      <circle cx="500" cy="50" r="34" fill="#ffd68a" opacity="0.35" filter="url(#gs-soft)" />
      {shelves.map(([x0, x1, y], k) => (
        <g key={k}>
          <rect x={x0} y={y} width={x1 - x0} height="14" fill="url(#gs-shelf)" />
          <rect x={x0} y={y + 14} width={x1 - x0} height="6" fill="#2a1408" />
          <path d={`M${x0 + 20} ${y + 20} L${x0 + 34} ${y + 50} M${x1 - 20} ${y + 20} L${x1 - 34} ${y + 50}`} stroke="#3a1c0c" strokeWidth="6" />
        </g>
      ))}
      {/* Smaller ones at the back of the side shelves, in the half-light. */}
      {[
        [70, "clay"],
        [196, "brass"],
        [312, "painted"],
        [700, "wood"],
        [804, "white"],
        [930, "clay"],
      ].map(([x, m], k) => (
        <g key={k} transform={`translate(${(x as number) - 26} 147) scale(0.26)`} opacity="0.45">
          <Ganesha m={m as GId} />
        </g>
      ))}
      {/* Lower shelves either side, a few more in the half-light. */}
      {[
        [40, 262],
        [738, 960],
      ].map(([x0, x1], k) => (
        <g key={`lo-${k}`}>
          <rect x={x0} y="392" width={x1 - x0} height="12" fill="url(#gs-shelf)" />
          <rect x={x0} y="404" width={x1 - x0} height="5" fill="#2a1408" />
          <path d={`M${x0 + 18} 409 L${x0 + 30} 434 M${x1 - 18} 409 L${x1 - 30} 434`} stroke="#3a1c0c" strokeWidth="5" />
        </g>
      ))}
      {[
        [96, "painted"],
        [206, "clay"],
        [794, "brass"],
        [904, "white"],
      ].map(([x, m], k) => (
        <g key={`lo-i-${k}`} transform={`translate(${(x as number) - 34} 300) scale(0.34)`} opacity="0.7">
          <Ganesha m={m as GId} />
        </g>
      ))}
      {/* The counter, clothed in red; the shop floor in front of it. */}
      <rect x="-700" y="560" width="2400" height="400" fill="#1c0d07" />
      <path d="M260 470 L740 470 L855 900 L145 900Z" fill="#3a1c0c" />
      <path d="M250 452 L750 452 L762 482 L238 482Z" fill="url(#gs-cloth)" />
      <path d="M238 482 L762 482" stroke="#e9c46a" strokeOpacity="0.7" strokeWidth="3" />
      {Array.from({ length: 18 }, (_, k) => (
        <path key={k} d={`M${250 + k * 29} 486 l6 6 l6 -6`} stroke="#e9c46a" strokeOpacity="0.55" strokeWidth="1.4" fill="none" />
      ))}
    </g>
  );
}
