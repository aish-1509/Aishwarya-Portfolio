"use client";

import { useLatest } from "@/lib/useLatest";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";
import { PhotoButton, PhotoSet } from "@/components/roots/Viewer";
import { rootsPhotos } from "@/content/media";
import { Xp, XpButton, XpStatus, XpSteps, useDrag } from "@/components/roots/xp/Xp";
import { MetalDefs, Steam, calm, css, r1, r2, scatter, useLater } from "@/components/roots/xp/food";
import { prepaint, useNear, usePaint, type Paint } from "@/components/roots/xp/paint";
import { BOWL, CRUMB_BOX, CURD_R, DISC, GARNISH_BOX, P_ALMOND, P_CRUMBS, P_CURDS, P_DISC_PUFF, P_DISC_RAW, P_DISC_SOAK, P_PISTA, P_ROSE, RASMALAI_PAINTS } from "@/components/roots/xp/rasmalaiPaint";

/**
 * Rasmalai — an illustration of how it is made, time-compressed: milk brought to the boil and split with lemon,
 * the chenna strained in muslin, kneaded smooth and shaped into soft discs, cooked in a light syrup until they
 * swell, the milk reduced to rabdi with saffron and cardamom, the discs soaked in it, and the bowl garnished as
 * the visitor likes — then her own photographs of the real thing. Every drag has a button; calm modes show each
 * step's end at once.
 */

const P = "rm";
const STEPS = [
  { id: "milk", label: "The milk" },
  { id: "split", label: "Chenna" },
  { id: "strain", label: "Strain" },
  { id: "knead", label: "Knead and shape" },
  { id: "syrup", label: "In syrup" },
  { id: "rabdi", label: "Saffron milk" },
  { id: "soak", label: "Soak" },
  { id: "serve", label: "Garnish and serve" },
] as const;

const PANTRY = [
  { id: "milk", name: "Full-cream milk", line: "Rich milk — for the chenna, and again for the rabdi the discs soak in." },
  { id: "lemon", name: "Lemon", line: "Its juice splits the hot milk into curds and whey." },
  { id: "sugar", name: "Sugar", line: "For the light syrup the discs cook in, and to sweeten the milk." },
  { id: "saffron", name: "Saffron", line: "A few threads — they turn the milk gold." },
  { id: "cardamom", name: "Green cardamom", line: "Crushed, for fragrance." },
  { id: "pistachio", name: "Pistachios", line: "Slivered, to scatter over." },
  { id: "almond", name: "Almonds", line: "Slivered too." },
  { id: "rose", name: "Rose petals", line: "Dried, if you like." },
] as const;
type PantryId = (typeof PANTRY)[number]["id"];

const RABDI = [
  { id: "reduce", label: "Reduce the milk", done: "Simmered down — thicker, ivory, the cream gathering at the edge." },
  { id: "sugar", label: "Sugar", done: "Sugar, stirred in until it disappears." },
  { id: "saffron", label: "Saffron", done: "Saffron threads, and the gold spreading out from each." },
  { id: "cardamom", label: "Cardamom", done: "Crushed cardamom — and the whole kitchen smells of it." },
] as const;
const GARNISH = [
  { id: "pistachio", label: "Pistachio slivers" },
  { id: "almond", label: "Almond slivers" },
  { id: "rose", label: "Rose petals" },
] as const;
type GarnishId = (typeof GARNISH)[number]["id"];

const KEY = {
  boiled: "rasmalai-boiled",
  lemon: (n: number) => `rasmalai-lemon-${n}`,
  poured: "rasmalai-poured",
  rinsed: "rasmalai-rinsed",
  hung: "rasmalai-hung",
  kneaded: "rasmalai-kneaded",
  shaped: "rasmalai-shaped",
  syrup: "rasmalai-syrup",
  rabdi: (n: number) => `rasmalai-rabdi-${n}`,
  soaked: "rasmalai-soaked",
  g: (id: GarnishId) => `rasmalai-g-${id}`,
  real: "rasmalai-real",
} as const;

/* ------------------------------------------------------------------ fields, placed once */

const FOAM = scatter(501, 46, 320, 262, 150, 36);
const BOIL = scatter(503, 18, 320, 266, 140, 32);

/* ------------------------------------------------------------------ drawn things */

function Thread({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) {
  return <path d="M-6 0 C-3 -1.6 1 1.6 6 -0.4" stroke={`url(#${P}-thread)`} strokeWidth={r2(1.3 * s)} fill="none" strokeLinecap="round" transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} />;
}
function Pod({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M0 -8.5 C4 -6 4.6 4 1.4 8 L0 9.4 L-1.4 8 C-4.6 4 -4 -6 0 -8.5Z" fill="#a9bd68" />
      <path d="M0 -8 C1.6 -3 1.6 3 0.6 8.6 M0 -8 C-1.6 -3 -1.6 3 -0.6 8.6" fill="none" stroke="#6f8a35" strokeOpacity="0.6" strokeWidth="0.45" />
    </g>
  );
}
function Lemon({ x, y, s = 1, squeeze = false }: { x: number; y: number; s?: number; squeeze?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className={squeeze ? "rm-lemon-sq" : undefined}>
      <circle r="22" fill="#e9c22a" />
      <circle r="19.5" fill="#f9f0b8" />
      {Array.from({ length: 9 }, (_, i) => {
        const t = (i / 9) * Math.PI * 2;
        const t2 = ((i + 1) / 9) * Math.PI * 2;
        return <path key={i} d={`M0 0 L${r1(Math.cos(t) * 17)} ${r1(Math.sin(t) * 17)} A17 17 0 0 1 ${r1(Math.cos(t2) * 17)} ${r1(Math.sin(t2) * 17)}Z`} fill="#f6e27a" stroke="#fffbe0" strokeWidth="0.9" />;
      })}
      <circle r="2.4" fill="#fffbe0" />
    </g>
  );
}

/* ------------------------------------------------------------------ the component */

export function Rasmalai({ title, lead }: { title: string; lead: string }) {
  const a = useAtlas();
  const later = useLater();
  const o = a.opened;
  // Paint the discs, the curds and the garnish once the dish comes near the screen.
  const stageRef = useRef<HTMLDivElement>(null);
  const near = useNear(stageRef);
  useEffect(() => {
    if (near) prepaint(RASMALAI_PAINTS);
  }, [near]);
  const lemonN = [1, 2, 3].reduce((n, i) => (o[KEY.lemon(i)] ? i : n), 0);
  const rabdiN = RABDI.reduce((n, _, i) => (o[KEY.rabdi(i + 1)] ? i + 1 : n), 0);
  const boiled = !!o[KEY.boiled];
  const poured = !!o[KEY.poured];
  const rinsed = !!o[KEY.rinsed];
  const hung = !!o[KEY.hung];
  const kneadedDone = !!o[KEY.kneaded];
  const shaped = !!o[KEY.shaped];
  const syrupDone = !!o[KEY.syrup];
  const soaked = !!o[KEY.soaked];
  const garnish = { pistachio: !!o[KEY.g("pistachio")], almond: !!o[KEY.g("almond")], rose: !!o[KEY.g("rose")] };
  const real = !!o[KEY.real];

  const reached = soaked ? 7 : rabdiN === RABDI.length ? 6 : syrupDone ? 5 : shaped ? 4 : hung ? 3 : lemonN === 3 ? 2 : boiled ? 1 : 0;
  const reachedRef = useLatest(reached);
  const [step, setStep] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    later(() => setStep((s) => (s === 0 ? reachedRef.current : s)), 60);
  }, [later, reachedRef]);

  const [pick, setPick] = useState<PantryId | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [run, setRun] = useState<string | null>(null);
  const [close, setClose] = useState(false);
  const flash = (id: string, ms = 1600) => {
    setFresh(id);
    later(() => setFresh((f) => (f === id ? null : f)), ms);
  };
  const go = (i: number) => {
    if (i === step) return;
    setPrev(step);
    setStep(i);
    setClose(false);
    later(() => setPrev((p) => (p === step ? null : p)), 750);
    a.explore("rasmalai");
  };
  /** A time-compressed wait: `ms` of animation, then the key is set. */
  const wait = (id: string, key: string, ms: number, sound?: "bubble" | "pour") => {
    if (run) return;
    if (calm()) {
      a.open(key);
      return;
    }
    setRun(id);
    later(() => {
      a.open(key);
      setRun(null);
      if (sound && a.audio) chime(sound);
    }, ms);
  };

  /* ---- stirring the split milk: the curds turn with the spoon */
  const [stir, setStir] = useState(0);
  const panAngle = useRef<number | null>(null);
  const stirDrag = useDrag({
    onStart: (p) => {
      panAngle.current = Math.atan2((p.y - 0.5) * 1.1, p.x - 0.5);
    },
    onMove: (p) => {
      const ang = Math.atan2((p.y - 0.5) * 1.1, p.x - 0.5);
      if (panAngle.current === null) return;
      let d = ang - panAngle.current;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      panAngle.current = ang;
      setStir((s) => s + (d * 180) / Math.PI);
    },
    onEnd: () => {
      panAngle.current = null;
    },
  });

  /* ---- kneading: rubbing back and forth smooths the crumbs */
  const [knead, setKnead] = useState(0);
  const kneadAmt = kneadedDone ? 1 : knead;
  const addKnead = (v: number) => {
    if (kneadedDone) return;
    const k = Math.min(1, knead + v);
    setKnead(k);
    if (k >= 1) {
      a.open(KEY.kneaded);
      a.explore("rasmalai");
    }
  };
  const kneadDrag = useDrag({ onMove: (p) => addKnead(Math.abs(p.dx) * 0.42) });

  const lemon = () => {
    if (lemonN >= 3 || !boiled) return;
    a.open(KEY.lemon(lemonN + 1));
    flash(`lemon-${lemonN + 1}`, 1400);
    if (a.audio) chime("pour");
  };
  const toggleG = (id: GarnishId) => {
    a.open(KEY.g(id), !garnish[id]);
    a.explore("rasmalai");
    if (a.audio) chime("rustle");
  };
  const again = () => {
    [KEY.boiled, KEY.poured, KEY.rinsed, KEY.hung, KEY.kneaded, KEY.shaped, KEY.syrup, KEY.soaked, KEY.real, ...[1, 2, 3].map(KEY.lemon), ...RABDI.map((_, i) => KEY.rabdi(i + 1)), ...GARNISH.map((g) => KEY.g(g.id))].forEach((k) => a.open(k, false));
    setKnead(0);
    setPick(null);
    go(0);
  };

  const canNext = step === 0 ? boiled : step === 1 ? lemonN === 3 : step === 2 ? hung : step === 3 ? shaped : step === 4 ? syrupDone : step === 5 ? rabdiN === RABDI.length : step === 6 ? soaked : false;
  const status = (() => {
    switch (step) {
      case 0:
        if (pick) return `${PANTRY.find((x) => x.id === pick)!.name} — ${PANTRY.find((x) => x.id === pick)!.line}`;
        return boiled ? "At a rolling boil, the foam rising." : run === "boil" ? "Warming… the first bubbles at the edge." : "Full-cream milk in a heavy pan. Everything else beside it.";
      case 1:
        return lemonN === 3 ? "Split: soft white curds, and the whey clear and pale green-gold. That is chenna." : lemonN ? "The milk begins to curdle. A little more lemon." : "Off the heat, lemon juice a little at a time — stir gently.";
      case 2:
        return hung ? "Gathered, hung, the last of the whey dripping out." : rinsed ? "Rinsed with cold water, so no taste of lemon stays." : poured ? "Into the muslin — the whey runs through, the chenna stays." : "A muslin cloth over a bowl.";
      case 3:
        return shaped ? "Eight soft discs, smooth-edged — no cracks, or they break in the syrup." : kneadAmt >= 1 ? "Smooth and soft — ready to shape." : kneadAmt > 0.05 ? "Kneading — the crumbs coming together…" : "The chenna, crumbly. Rub it back and forth with the heel of your hand.";
      case 4:
        return syrupDone ? "Swollen to half again their size, spongy and light." : run === "syrup" ? "Simmering in a light syrup, lid on — they swell…" : "A light sugar syrup at a boil. In go the discs.";
      case 5:
        return rabdiN ? RABDI[rabdiN - 1].done : "Milk again, in a wide kadai, to simmer down slowly.";
      case 6:
        return soaked ? "Soaking — they drink in the saffron milk. Chilled, ideally, for a few hours." : "Each disc squeezed gently of its syrup, then slipped into the saffron milk.";
      default: {
        const g = GARNISH.filter((x) => garnish[x.id]).map((x) => x.label.toLowerCase());
        if (real) return "And the real thing — my photographs.";
        return g.length ? `Rasmalai, with ${g.join(" and ")}.` : "In a bowl, in its saffron milk. Choose what to scatter over.";
      }
    }
  })();

  const controls = (() => {
    switch (step) {
      case 0:
        return (
          <>
            <div className="by-chips" role="group" aria-label="What it is made of">
              {PANTRY.map((x) => (
                <XpButton key={x.id} pressed={pick === x.id} onClick={() => setPick(pick === x.id ? null : x.id)}>
                  {x.name}
                </XpButton>
              ))}
            </div>
            <div className="xp-btns">
              <XpButton primary={!boiled} pressed={boiled} disabled={boiled || run === "boil"} onClick={() => wait("boil", KEY.boiled, 2600, "bubble")}>
                {boiled ? "Boiling" : "Bring it to the boil"}
              </XpButton>
            </div>
          </>
        );
      case 1:
        return (
          <div className="xp-btns">
            <XpButton primary={lemonN < 3} onClick={lemon} disabled={lemonN >= 3}>
              {lemonN >= 3 ? "Split" : "A little lemon juice"}
            </XpButton>
            <XpButton onClick={() => setStir((s) => s + 120)}>Stir gently</XpButton>
          </div>
        );
      case 2:
        return (
          <div className="xp-btns">
            <XpButton pressed={poured} disabled={poured} onClick={() => (a.open(KEY.poured), flash("pour", 1800), a.audio && chime("pour"))}>
              Pour through the muslin
            </XpButton>
            <XpButton pressed={rinsed} disabled={!poured || rinsed} onClick={() => (a.open(KEY.rinsed), flash("rinse", 1800), a.audio && chime("pour"))}>
              Rinse in cold water
            </XpButton>
            <XpButton pressed={hung} disabled={!rinsed || hung} onClick={() => (a.open(KEY.hung), flash("hang", 2000))}>
              Gather and hang
            </XpButton>
          </div>
        );
      case 3:
        return (
          <div className="xp-btns">
            <XpButton pressed={kneadAmt >= 1} disabled={kneadAmt >= 1} onClick={() => addKnead(0.26)}>
              Knead
            </XpButton>
            <XpButton primary={kneadAmt >= 1 && !shaped} pressed={shaped} disabled={kneadAmt < 1 || shaped} onClick={() => (a.open(KEY.shaped), flash("shape", 2400))}>
              Shape the discs
            </XpButton>
          </div>
        );
      case 4:
        return (
          <div className="xp-btns">
            <XpButton primary={!syrupDone} pressed={syrupDone || run === "syrup"} disabled={syrupDone || run === "syrup"} onClick={() => wait("syrup", KEY.syrup, 5200, "bubble")}>
              Into the syrup — lid on
            </XpButton>
          </div>
        );
      case 5:
        return (
          <div className="xp-btns">
            <XpButton
              primary={rabdiN < RABDI.length}
              disabled={rabdiN >= RABDI.length || run === "reduce"}
              onClick={() => {
                if (rabdiN === 0) wait("reduce", KEY.rabdi(1), 4200);
                else {
                  a.open(KEY.rabdi(rabdiN + 1));
                  flash(`rabdi-${rabdiN + 1}`, 4200);
                  if (a.audio) chime(rabdiN === 2 ? "rustle" : "pour");
                }
              }}
            >
              {rabdiN < RABDI.length ? RABDI[rabdiN].label : "The saffron milk is ready"}
            </XpButton>
          </div>
        );
      case 6:
        return (
          <div className="xp-btns">
            <XpButton primary={!soaked} pressed={soaked} disabled={soaked} onClick={() => (a.open(KEY.soaked), flash("soak", 2600))}>
              Into the saffron milk
            </XpButton>
          </div>
        );
      default:
        return (
          <>
            <div className="xp-btns" role="group" aria-label="Garnish">
              {GARNISH.map((g) => (
                <XpButton key={g.id} pressed={garnish[g.id]} onClick={() => toggleG(g.id)}>
                  {g.label}
                </XpButton>
              ))}
            </div>
            <div className="xp-btns">
              <XpButton pressed={close} onClick={() => setClose(!close)}>
                {close ? "Step back" : "Look closer"}
              </XpButton>
              <XpButton pressed={real} onClick={() => a.open(KEY.real, !real)}>
                {real ? "Back to the drawing" : "The real thing"}
              </XpButton>
            </div>
          </>
        );
    }
  })();

  const shot = (i: number) => {
    switch (i) {
      case 0:
        return <ShotMilk boiled={boiled} heating={run === "boil"} pick={pick} onPick={(id) => setPick(pick === id ? null : id)} />;
      case 1:
        return <ShotSplit n={lemonN} fresh={fresh} stir={stir} drag={stirDrag} onTap={lemon} />;
      case 2:
        return <ShotStrain poured={poured} rinsed={rinsed} hung={hung} fresh={fresh} />;
      case 3:
        return <ShotKnead k={kneadAmt} shaped={shaped} fresh={fresh} drag={kneadDrag} />;
      case 4:
        return <ShotSyrup running={run === "syrup"} done={syrupDone} />;
      case 5:
        return <ShotRabdi n={rabdiN} running={run === "reduce"} fresh={fresh} />;
      case 6:
        return <ShotSoak soaked={soaked} fresh={fresh} />;
      default:
        return <ShotServe garnish={garnish} close={close} />;
    }
  };

  // Steam over the hot steps, in its own layer.
  const steam =
    step === 0 && (boiled || run === "boil") ? (
      <Steam key="milk" at={[320, 236]} spread={260} n={boiled ? 6 : 3} size={11} o={boiled ? 0.34 : 0.2} />
    ) : step === 4 && (run === "syrup" || syrupDone) ? (
      <Steam key="syrup" at={[320, 226]} spread={250} n={5} size={10} o={0.3} />
    ) : step === 5 && (run === "reduce" || rabdiN >= 1) ? (
      <Steam key="rabdi" at={[320, 238]} spread={280} n={6} size={11} o={0.3} />
    ) : null;

  const photos = [
    { id: "blr-rasmalai" as const, caption: rootsPhotos["blr-rasmalai"].caption, place: rootsPhotos["blr-rasmalai"].place },
    { id: "blr-golden-bowl" as const, caption: rootsPhotos["blr-golden-bowl"].caption, place: rootsPhotos["blr-golden-bowl"].place },
  ];

  return (
    <PhotoSet items={photos} tone="day">
      <Xp
        id="rasmalai"
        kicker="Soft, saffron, cold · time-compressed"
        title={title}
        lead={lead}
        prov="illustration"
        tone="warm"
        className="rm"
        stage={
          <div ref={stageRef} className="by-stage rm-stage" data-step={STEPS[step].id} data-real={(step === 7 && real) || undefined}>
            <svg className="by-svg" viewBox="0 0 640 460" role="img" aria-label={`Rasmalai — ${STEPS[step].label}: ${status}`}>
              <defs>
                <MetalDefs p={P} />
                <RasmalaiDefs />
              </defs>
              {prev !== null && prev !== step && (
                <g className="by-shot by-leave" key={`leave-${prev}`} aria-hidden>
                  {shot(prev)}
                </g>
              )}
              <g className="by-shot by-enter" key={`shot-${step}`}>
                {shot(step)}
              </g>
            </svg>
            {steam}
            {step === 7 && (
              <div className="rm-real" aria-hidden={!real}>
                {photos.map((ph) => (
                  <figure key={ph.id} className="rm-real-photo">
                    <span className="rm-real-frame">
                      <Image src={rootsPhotos[ph.id].src} alt={rootsPhotos[ph.id].alt} fill sizes="(min-width: 1024px) 24vw, 44vw" quality={75} placeholder="blur" style={{ objectFit: "cover" }} />
                    </span>
                    <figcaption>{ph.caption} — my photograph</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        }
        links={[
          { href: "#biryani", label: "The biryani, before it" },
          { href: "#home-city", label: "The sweets counter, in the city" },
          { href: "#home-kitchen", label: "Paati's kitchen" },
        ]}
      >
        <XpSteps steps={STEPS} at={step} done={Math.max(reached, step)} onPick={go} label="The steps of the rasmalai" />
        {controls}
        <XpStatus>{status}</XpStatus>
        <div className="xp-btns by-nav">
          {step < 7 ? (
            <XpButton primary onClick={() => go(step + 1)} disabled={!canNext}>
              Next: {STEPS[step + 1].label} <span aria-hidden>→</span>
            </XpButton>
          ) : (
            <XpButton onClick={again}>Make it again</XpButton>
          )}
        </div>
        <div className="rm-photos">
          <span className="rm-photos-label">The real thing — my photographs</span>
          <div className="rm-photos-row">
            {photos.map((p) => (
              <span key={p.id} className="rm-photo">
                <PhotoButton id={p.id} caption={p.caption} sizes="140px" />
              </span>
            ))}
          </div>
        </div>
        <p className="xp-note">An illustration of how rasmalai is made, time-compressed — not a family recipe.</p>
      </Xp>
    </PhotoSet>
  );
}

/* ------------------------------------------------------------------ shots */

type Box = { x: number; y: number; w: number; h: number };
function Painted({ p, box, fallback, className, style }: { p: Paint; box: Box; fallback?: ReactNode; className?: string; style?: CSSProperties }) {
  const u = usePaint(p);
  if (!u) return <>{fallback ?? null}</>;
  return <image className={`by-img${className ? ` ${className}` : ""}`} href={u} x={box.x} y={box.y} width={box.w} height={box.h} preserveAspectRatio="none" style={style} />;
}
/** A disc at (x, y), its top face's centre; `s` scales it. */
function Disc({ p, x, y, s = 1 }: { p: Paint; x: number; y: number; s?: number }) {
  const w = DISC.w * s;
  const h = DISC.h * s;
  return (
    <g>
      <ellipse cx={x + 3 * s} cy={y + 13 * s} rx={r1(DISC.rx * 1.05 * s)} ry={r1(DISC.ry * 0.9 * s)} fill={`url(#${P}-shadow)`} />
      <Painted p={p} box={{ x: r1(x - w / 2), y: r1(y - h / 2 + 5 * s), w: r1(w), h: r1(h) }} fallback={<ellipse cx={x} cy={y} rx={r1(DISC.rx * s)} ry={r1(DISC.ry * s)} fill="#f6eedb" />} />
    </g>
  );
}
/** The milk's surface where a disc sits in it: a skirt of milk over its lower side, and the meniscus. */
function Submerged({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return (
    <g>
      <path d={`M${r1(x - DISC.rx * 1.08 * s)} ${r1(y + 4 * s)} A${r1(DISC.rx * 1.08 * s)} ${r1(DISC.ry * 0.9 * s)} 0 0 0 ${r1(x + DISC.rx * 1.08 * s)} ${r1(y + 4 * s)} L${r1(x + DISC.rx * 1.08 * s)} ${r1(y + 30 * s)} L${r1(x - DISC.rx * 1.08 * s)} ${r1(y + 30 * s)}Z`} fill={fill} opacity="0.9" />
      <path d={`M${r1(x - DISC.rx * 1.02 * s)} ${r1(y + 5 * s)} A${r1(DISC.rx * 1.02 * s)} ${r1(DISC.ry * 0.86 * s)} 0 0 0 ${r1(x + DISC.rx * 1.02 * s)} ${r1(y + 5 * s)}`} fill="none" stroke="#fffaf0" strokeOpacity="0.55" strokeWidth={r2(1.4 * s)} />
    </g>
  );
}

function Light() {
  return <rect width="640" height="460" fill={`url(#${P}-warm)`} pointerEvents="none" />;
}
/** A heavy steel milk pan, side-on and a little above; the liquid inside clipped to its mouth. */
function Pan({ children, handle = true }: { children?: ReactNode; handle?: boolean }) {
  return (
    <g>
      <ellipse cx="320" cy="398" rx="226" ry="22" fill={`url(#${P}-shadow)`} />
      {handle && (
        <g>
          <path d="M524 262 L616 232 C626 229 632 241 622 246 L530 292Z" fill={`url(#${P}-steel)`} />
          <path d="M530 266 L612 240" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}
      <path d="M106 250 C110 330 186 386 320 390 C454 386 530 330 534 250Z" fill={`url(#${P}-steel)`} />
      <path d="M106 250 C110 330 186 386 320 390 C454 386 530 330 534 250Z" fill={`url(#${P}-pan-shade)`} />
      <path d="M126 300 C200 350 440 350 514 300" stroke="#fff" strokeOpacity="0.16" strokeWidth="3" fill="none" />
      <ellipse cx="320" cy="250" rx="214" ry="84" fill={`url(#${P}-steel)`} />
      <ellipse cx="320" cy="254" rx="199" ry="76" fill={`url(#${P}-steel-in)`} />
      <g clipPath={`url(#${P}-pan)`}>{children}</g>
      <ellipse cx="320" cy="254" rx="199" ry="76" fill="none" stroke="#5d6168" strokeOpacity="0.45" strokeWidth="1.4" />
      <path d="M132 214 C196 176 280 166 344 168" stroke="#fff" strokeOpacity="0.62" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}
/** A wide iron kadai, for reducing the milk: two loop handles. */
function Kadai({ children }: { children?: ReactNode }) {
  return (
    <g>
      <ellipse cx="320" cy="396" rx="236" ry="22" fill={`url(#${P}-shadow)`} />
      <path d="M92 250 C80 236 58 238 56 252 C54 266 76 272 92 262" stroke={`url(#${P}-iron)`} strokeWidth="8" fill="none" />
      <path d="M548 250 C560 236 582 238 584 252 C586 266 564 272 548 262" stroke={`url(#${P}-iron)`} strokeWidth="8" fill="none" />
      <path d="M88 248 C100 322 190 382 320 386 C450 382 540 322 552 248Z" fill={`url(#${P}-iron)`} />
      <ellipse cx="320" cy="248" rx="232" ry="88" fill={`url(#${P}-iron)`} />
      <ellipse cx="320" cy="252" rx="216" ry="80" fill="#26211f" />
      <g clipPath={`url(#${P}-kadai)`}>{children}</g>
      <ellipse cx="320" cy="252" rx="216" ry="80" fill="none" stroke="#000" strokeOpacity="0.5" strokeWidth="1.6" />
      <path d="M120 212 C190 172 276 162 344 164" stroke="#fff" strokeOpacity="0.2" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}
function Flames({ low = false }: { low?: boolean }) {
  return (
    <g className="by-stove" data-low={low || undefined} style={css({ "--fy": "404px" })}>
      <ellipse cx="320" cy="404" rx="170" ry="16" fill={`url(#${P}-glow)`} opacity={low ? 0.45 : 0.8} />
      <g className="by-flames">
        {Array.from({ length: 13 }, (_, i) => {
          const x = 212 + i * 18;
          return <path key={i} className="by-flame" style={css({ "--i": i })} d={`M${x - 6.5} 404 C${x - 6} 393 ${x - 2} 384 ${x} 376 C${x + 2} 384 ${x + 6} 393 ${x + 6.5} 404Z`} fill={`url(#${P}-flame)`} />;
        })}
      </g>
      <rect x="150" y="404" width="340" height="10" rx="3" fill="#1d1a19" />
    </g>
  );
}
/** The minutes, compressed: a dial whose marks light one by one. */
function Clock({ run, done, label, after }: { run: boolean; done: boolean; label: string; after: string }) {
  return (
    <g className="by-clock" data-run={run || undefined} data-done={done || undefined} transform="translate(572 80)">
      <circle r="44" fill="rgba(20,10,6,0.6)" stroke="#f1d38a" strokeOpacity="0.4" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} className="by-tick" style={css({ "--i": i })} d="M0 -38 V-30" stroke="#f1d38a" strokeWidth="3.2" strokeLinecap="round" transform={`rotate(${i * 30})`} />
      ))}
      <text className="by-clock-t" y="0" textAnchor="middle">
        {done ? after : label}
      </text>
      <text className="by-clock-s" y="15" textAnchor="middle">
        {done ? "" : "in seconds"}
      </text>
    </g>
  );
}

function ShotMilk({ boiled, heating, pick, onPick }: { boiled: boolean; heating: boolean; pick: PantryId | null; onPick: (id: PantryId) => void }) {
  const item = (id: PantryId, x: number, y: number, node: ReactNode) => (
    <g className="by-item rm-pantry" data-sel={pick === id || undefined} onClick={() => onPick(id)}>
      <circle className="by-ring" cx={x} cy={y} r="31" />
      {node}
    </g>
  );
  return (
    <g>
      {/* What it is made of, along the back of the counter. */}
      {item(
        "milk",
        66,
        64,
        <g transform="translate(66 66)">
          <ellipse cx="3" cy="30" rx="26" ry="6" fill={`url(#${P}-shadow)`} />
          <path d="M-20 -14 C-22 6 -20 22 -14 28 H14 C20 22 22 6 20 -14Z" fill={`url(#${P}-steel)`} />
          <ellipse cy="-14" rx="20" ry="6" fill={`url(#${P}-steel)`} />
          <ellipse cy="-13" rx="17" ry="4.6" fill={`url(#${P}-milk)`} />
          <path d="M-14 -4 C-15 8 -13 18 -9 24" stroke="#fff" strokeOpacity="0.6" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>,
      )}
      {item(
        "lemon",
        142,
        62,
        <g>
          <ellipse cx="146" cy="76" rx="24" ry="6" fill={`url(#${P}-shadow)`} />
          <Lemon x={138} y={60} s={0.82} />
        </g>,
      )}
      {item(
        "sugar",
        216,
        60,
        <g transform="translate(216 62)">
          <circle r="27" fill={`url(#${P}-steel)`} />
          <circle r="23" fill="#fbfaf6" />
          {SUGAR.map((d, i) => (
            <rect key={i} x={d.x} y={d.y} width="1.8" height="1.8" fill={d.k > 0.7 ? "#ffffff" : "#e6e2d8"} transform={`rotate(${d.a} ${d.x} ${d.y})`} />
          ))}
        </g>,
      )}
      {item(
        "saffron",
        286,
        58,
        <g transform="translate(286 60)">
          <circle r="22" fill={`url(#${P}-steel)`} />
          <circle r="18" fill="#3a2418" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <Thread key={i} x={r1(-8 + (i % 4) * 5)} y={r1(-6 + Math.floor(i / 4) * 9 + (i % 2) * 2)} a={i * 47} s={1.1} />
          ))}
        </g>,
      )}
      {item(
        "cardamom",
        354,
        58,
        <g>
          <Pod x={344} y={58} a={30} s={1.3} />
          <Pod x={360} y={52} a={-20} s={1.3} />
          <Pod x={362} y={68} a={70} s={1.2} />
        </g>,
      )}
      {item(
        "pistachio",
        424,
        58,
        <g>
          {PISTA_HEAP.map(([x, y, a2], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${a2})`}>
              <ellipse rx="8" ry="5" fill="#a0507a" />
              <ellipse rx="6.6" ry="3.8" fill="#9cc25a" />
              <ellipse cx="-1.5" cy="-1" rx="3" ry="1.2" fill="#d8eda2" opacity="0.7" />
            </g>
          ))}
        </g>,
      )}
      {item(
        "almond",
        494,
        58,
        <g>
          {ALMOND_HEAP.map(([x, y, a2], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${a2})`}>
              <path d="M0 -11 C7 -6 7 6 0 11 C-7 6 -7 -6 0 -11Z" fill="#b07a48" />
              <path d="M0 -9 C3 -4 3 4 0 9" stroke="#8a5a30" strokeWidth="0.8" fill="none" />
              <path d="M-2.4 -6 C-3.4 -2 -3.4 2 -2.4 5" stroke="#e2b07c" strokeOpacity="0.7" strokeWidth="1.1" fill="none" />
            </g>
          ))}
        </g>,
      )}
      {item(
        "rose",
        566,
        60,
        <g>
          {ROSE_HEAP.map(([x, y, a2, s], i) => (
            <path key={i} d="M-6 0 C-6 -5 6 -5 6 0 C6 4 -6 4 -6 0Z" fill={i % 2 ? "#c22c56" : "#a81e48"} transform={`translate(${x} ${y}) rotate(${a2}) scale(${s})`} />
          ))}
        </g>,
      )}
      <Flames />
      <Pan>
        <ellipse cx="320" cy="262" rx="194" ry="71" fill={`url(#${P}-milk)`} />
        <ellipse cx="282" cy="236" rx="120" ry="20" fill="#fff" opacity="0.4" />
        <g className="rm-foam" data-on={boiled || undefined} data-heat={heating || undefined}>
          {FOAM.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={r1(2.5 + d.k * 5)} fill="#fffdf8" stroke="#ece6d6" strokeWidth="0.6" style={css({ "--i": i % 9 })} />
          ))}
        </g>
        {(boiled || heating) && (
          <g className="by-bubbles">
            {BOIL.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={r1(2 + d.k * 2.4)} fill="none" stroke="#e6dfcf" strokeWidth="0.9" style={css({ "--i": i % 7 })} />
            ))}
          </g>
        )}
      </Pan>
      <Light />
    </g>
  );
}
const SUGAR = scatter(531, 40, 0, 0, 18, 18);
const PISTA_HEAP = [
  [414, 52, 20],
  [428, 46, -30],
  [436, 58, 60],
  [418, 64, 110],
  [430, 68, -80],
  [424, 57, 160],
] as const;
const ALMOND_HEAP = [
  [484, 52, 30],
  [500, 50, -20],
  [492, 66, 80],
] as const;
const ROSE_HEAP = [
  [556, 52, 20, 1.2],
  [572, 50, -40, 1.1],
  [566, 64, 70, 1.3],
  [552, 66, 120, 1],
  [578, 64, -10, 1.1],
  [564, 58, 200, 0.9],
] as const;

function ShotSplit({ n, fresh, stir, drag, onTap }: { n: number; fresh: string | null; stir: number; drag: ReturnType<typeof useDrag>; onTap: () => void }) {
  const p = n / 3;
  return (
    <g>
      <Pan>
        <ellipse cx="320" cy="262" rx="194" ry="71" fill={`url(#${P}-milk)`} />
        {/* The whey, clearing as the curds gather. */}
        <ellipse cx="320" cy="262" rx="194" ry="71" fill={`url(#${P}-whey)`} className="rm-whey" style={{ opacity: r2(Math.min(1, p * 1.1)) }} />
        <g transform={`translate(320 264) scale(1 ${CURD_FY})`}>
          <g style={{ transform: `rotate(${r1(stir)}deg)`, transition: "transform 0.6s cubic-bezier(.23,1,.32,1)" }}>
            {P_CURDS.map((c, i) => (
              <g key={i} className="rm-curd-stage" style={{ opacity: n >= i + 1 ? 1 : 0 }}>
                <Painted p={c} box={{ x: -CURD_R - 10, y: -CURD_R - 10, w: CURD_R * 2 + 20, h: CURD_R * 2 + 20 }} />
              </g>
            ))}
          </g>
        </g>
        <ellipse cx="292" cy="238" rx="110" ry="15" fill="#fff" opacity="0.2" />
      </Pan>
      {/* The lemon, squeezed over the pan. */}
      <g className="rm-lemon" data-sq={fresh?.startsWith("lemon") || undefined} onClick={onTap}>
        <Lemon x={474} y={96} s={1.3} squeeze={fresh?.startsWith("lemon")} />
        {fresh?.startsWith("lemon") && (
          <g className="rm-drops">
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={466 - i * 6} cy="130" rx="2.4" ry="3.6" fill="#f8f2c0" style={css({ "--i": i })} />
            ))}
          </g>
        )}
      </g>
      <g className="by-wash-hit" {...drag}>
        <ellipse cx="320" cy="262" rx="204" ry="80" fill="transparent" />
      </g>
      <Light />
    </g>
  );
}
const CURD_FY = 0.37;

function ShotStrain({ poured, hung, fresh }: { poured: boolean; rinsed: boolean; hung: boolean; fresh: string | null }) {
  return (
    <g>
      {/* The bowl beneath, catching the whey. */}
      <ellipse cx="300" cy="408" rx="196" ry="20" fill={`url(#${P}-shadow)`} />
      <path d="M118 300 C122 372 200 404 300 406 C400 404 478 372 482 300Z" fill={`url(#${P}-steel)`} />
      <path d="M118 300 C122 372 200 404 300 406 C400 404 478 372 482 300Z" fill={`url(#${P}-pan-shade)`} />
      <ellipse cx="300" cy="300" rx="182" ry="52" fill={`url(#${P}-steel)`} />
      <ellipse cx="300" cy="303" rx="168" ry="44" fill={`url(#${P}-steel-in)`} />
      {poured && <ellipse className="rm-whey-pool" cx="300" cy="318" rx="142" ry="28" fill={`url(#${P}-whey)`} />}
      {/* The muslin: draped over the bowl, then gathered up and hung. */}
      <g className="rm-muslin" data-hung={hung || undefined}>
        <g className="rm-cloth-open">
          <path d={CLOTH} fill={`url(#${P}-muslin)`} />
          <path d={CLOTH} fill={`url(#${P}-weave)`} opacity="0.7" />
          <path d="M120 300 C170 330 240 344 300 346 C360 344 430 330 480 300" stroke="#d6ccb4" strokeOpacity="0.6" strokeWidth="1.2" fill="none" />
          {poured && (
            <g className={fresh === "pour" ? "by-drop" : undefined}>
              <g transform="translate(300 332) scale(0.6 0.17)">
                <Painted p={P_CURDS[2]} box={{ x: -CURD_R - 10, y: -CURD_R - 10, w: CURD_R * 2 + 20, h: CURD_R * 2 + 20 }} />
              </g>
            </g>
          )}
        </g>
        {/* The bundle, hung to drain. */}
        <g className="rm-bundle">
          <path d="M300 30 V112" stroke="#9a8a6a" strokeWidth="2" />
          <path d="M282 112 C276 98 324 98 318 112 C356 140 352 210 300 214 C248 210 244 140 282 112Z" fill={`url(#${P}-muslin)`} />
          <path d="M282 112 C276 98 324 98 318 112 C356 140 352 210 300 214 C248 210 244 140 282 112Z" fill={`url(#${P}-weave)`} opacity="0.7" />
          <path d="M282 112 C276 98 324 98 318 112 C356 140 352 210 300 214 C248 210 244 140 282 112Z" fill={`url(#${P}-bundle-shade)`} />
          <path d="M286 118 C300 128 312 124 316 116 M272 150 C290 170 320 172 334 150" stroke="#cfc4ac" strokeWidth="1.2" fill="none" />
          <g className="rm-drip">
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx="300" cy="222" rx="2.2" ry="3.4" fill="#e3e4ad" style={css({ "--i": i })} />
            ))}
          </g>
        </g>
      </g>
      {/* Pouring, and the cold rinse. */}
      <g className="by-stream rm-stream-pour" data-on={fresh === "pour" || undefined}>
        <path d="M520 26 C500 90 420 180 330 300" stroke="#f1eedc" strokeOpacity="0.85" strokeWidth="12" fill="none" strokeLinecap="round" />
      </g>
      <g className="by-stream rm-stream-rinse" data-on={fresh === "rinse" || undefined}>
        <path d="M210 0 C214 80 250 200 290 300" stroke="#d8e8ee" strokeOpacity="0.8" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M207 0 C211 80 247 200 287 300" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
      <Light />
    </g>
  );
}
const CLOTH = "M96 296 C130 268 220 262 300 262 C380 262 470 268 504 296 C470 362 380 382 300 382 C220 382 130 362 96 296Z";

const DISC_AT = [
  [218, 262],
  [300, 252],
  [384, 254],
  [462, 268],
  [234, 316],
  [318, 308],
  [400, 312],
  [478, 322],
] as const;

function ShotKnead({ k, shaped, fresh, drag }: { k: number; shaped: boolean; fresh: string | null; drag: ReturnType<typeof useDrag> }) {
  return (
    <g>
      {/* A steel plate. */}
      <ellipse cx="326" cy="330" rx="276" ry="106" fill={`url(#${P}-shadow)`} />
      <ellipse cx="320" cy="314" rx="272" ry="104" fill={`url(#${P}-steel)`} />
      <ellipse cx="320" cy="316" rx="244" ry="90" fill={`url(#${P}-steel-in)`} />
      <path d="M90 290 C130 240 230 216 320 214" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {!shaped && (
        <g className="rm-dough" {...drag}>
          {/* Crumbly chenna, giving way to a smooth, soft mass as it is kneaded. */}
          <g style={{ opacity: r2(1 - k) }}>
            <Painted p={P_CRUMBS} box={CRUMB_BOX} fallback={<ellipse cx="320" cy="300" rx="140" ry="44" fill="#f3ecda" />} />
          </g>
          <g style={{ opacity: r2(k) }}>
            <ellipse cx="328" cy="318" rx="150" ry="40" fill={`url(#${P}-shadow)`} />
            <path d="M184 302 C190 262 258 242 320 242 C386 242 452 262 458 302 C452 338 386 354 320 354 C254 354 190 338 184 302Z" fill={`url(#${P}-dough-top)`} />
            <path d="M184 302 C190 262 258 242 320 242 C386 242 452 262 458 302 C452 338 386 354 320 354 C254 354 190 338 184 302Z" fill={`url(#${P}-dough-shade)`} />
            <path d="M214 280 C258 260 330 254 384 262" stroke="#fff" strokeOpacity="0.65" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M236 318 C270 330 330 334 380 326" stroke="#d9cdb0" strokeOpacity="0.5" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
          <ellipse cx="320" cy="300" rx="160" ry="66" fill="transparent" />
        </g>
      )}
      {shaped &&
        DISC_AT.map(([x, y], i) => (
          <g key={i} className={fresh === "shape" ? "rm-disc-in" : undefined} style={css({ "--i": i })}>
            <Disc p={P_DISC_RAW} x={x} y={y} s={0.92} />
          </g>
        ))}
      <Light />
    </g>
  );
}

const SYRUP_AT = [
  [212, 248],
  [300, 236],
  [392, 240],
  [470, 256],
  [252, 296],
  [348, 292],
  [440, 300],
] as const;

function ShotSyrup({ running, done }: { running: boolean; done: boolean }) {
  return (
    <g>
      <Flames />
      <Pan>
        <ellipse cx="320" cy="262" rx="194" ry="71" fill={`url(#${P}-syrup)`} />
        <g className="by-bubbles">
          {SYRUP_BUBBLES.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={r1(2 + d.k * 3)} fill="none" stroke="#fffbe8" strokeWidth="1" style={css({ "--i": i % 7 })} />
          ))}
        </g>
        {SYRUP_AT.map(([x, y], i) => (
          <g key={i} className="rm-bob" data-run={running || undefined} style={css({ "--i": i })}>
            <g className="rm-swell" data-run={running || undefined} data-done={done || undefined} style={css({ "--x": `${x}px`, "--y": `${y}px` })}>
              <Disc p={P_DISC_PUFF} x={x} y={y} s={0.92} />
              <Submerged x={x} y={y} s={0.92} fill="#f2dc9a" />
            </g>
          </g>
        ))}
      </Pan>
      {/* The lid, set ajar on one side. */}
      {running && (
        <g className="rm-lid-ajar">
          <path d="M150 238 C170 186 250 168 330 168 C410 168 470 186 500 226 A190 36 0 0 1 150 238Z" fill={`url(#${P}-steel)`} opacity="0.96" />
          <path d="M190 206 C240 186 300 180 340 180" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <ellipse cx="330" cy="168" rx="20" ry="5" fill={`url(#${P}-steel)`} />
        </g>
      )}
      <Clock run={running} done={done} label="15 min" after="done" />
      <Light />
    </g>
  );
}
const SYRUP_BUBBLES = scatter(509, 30, 320, 268, 196, 60);

const MALAI = Array.from({ length: 18 }, (_, i) => {
  const t = (i / 18) * Math.PI * 2;
  return { x: r1(320 + Math.cos(t) * 196), y: r1(264 + Math.sin(t) * 70), a: Math.round((t * 180) / Math.PI + 90) };
});
const SAFF_THREADS = scatter(511, 12, 320, 262, 150, 46);
const CARD_SPECKS = scatter(513, 46, 320, 262, 170, 54);
const SUGAR_FALL = scatter(533, 34, 320, 262, 130, 36);

function ShotRabdi({ n, running, fresh }: { n: number; running: boolean; fresh: string | null }) {
  const reduced = n >= 1;
  return (
    <g>
      <Flames low />
      <Kadai>
        <g className="rm-level" data-low={reduced || undefined} data-run={running || undefined}>
          <ellipse cx="320" cy="262" rx="208" ry="76" fill={`url(#${P}-milk)`} />
          <ellipse className="rm-cream" cx="320" cy="262" rx="208" ry="76" fill={`url(#${P}-rabdi)`} />
          {n >= 3 && <ellipse className={fresh === "rabdi-3" ? "rm-gold-in" : undefined} cx="320" cy="264" rx="204" ry="72" fill={`url(#${P}-rabdi-gold)`} />}
          {reduced &&
            MALAI.map((m, i) => (
              <path key={i} className="rm-malai" d="M-18 0 C-11 -4 -3 3 4 -2 C10 -5 15 0 18 -1" stroke="#f3e2ba" strokeWidth="4.4" fill="none" strokeLinecap="round" transform={`translate(${m.x} ${m.y}) rotate(${m.a})`} />
            ))}
          {n >= 2 && fresh === "rabdi-2" && (
            <g className="rm-sugar">
              {SUGAR_FALL.map((d, i) => (
                <rect key={i} x={d.x} y={d.y} width="2" height="2" fill="#fff" style={css({ "--i": i % 6 })} />
              ))}
            </g>
          )}
          {n >= 3 && (
            <g className={fresh === "rabdi-3" ? "rm-saffron-in" : undefined}>
              {SAFF_THREADS.map((d, i) => (
                <g key={i}>
                  <ellipse className="rm-plume" cx={d.x} cy={r1(d.y + 3)} rx="30" ry="11" fill={`url(#${P}-plume)`} transform={`rotate(${Math.round(d.a / 6 - 30)} ${d.x} ${r1(d.y + 3)})`} style={css({ "--i": i })} />
                  <Thread x={d.x} y={d.y} a={d.a} s={1.4} />
                </g>
              ))}
            </g>
          )}
          {n >= 4 && (
            <g className={fresh === "rabdi-4" ? "by-drop" : undefined}>
              {CARD_SPECKS.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y} r={r2(0.8 + d.k * 0.7)} fill={d.k > 0.5 ? "#3a2a18" : "#7d8a4a"} opacity="0.8" />
              ))}
            </g>
          )}
          <ellipse cx="288" cy="236" rx="120" ry="16" fill="#fff" opacity="0.18" />
        </g>
      </Kadai>
      <Clock run={running} done={reduced} label="30 min" after="reduced" />
      <Light />
    </g>
  );
}

/** A wide steel bowl (for the soak), or the white bowl it is served in, its gold rim catching the light. */
function Bowl({ children, fine = false }: { children?: ReactNode; fine?: boolean }) {
  const body = "M106 246 C112 330 196 392 320 396 C444 392 528 330 534 246Z";
  return (
    <g>
      <ellipse cx="326" cy="404" rx="226" ry="22" fill={`url(#${P}-shadow)`} />
      <path d={body} fill={fine ? `url(#${P}-porcelain)` : `url(#${P}-steel)`} />
      <path d={body} fill={`url(#${P}-pan-shade)`} opacity={fine ? 0.6 : 1} />
      {fine && <path d="M150 300 C190 356 252 382 320 386" stroke="#fff" strokeOpacity="0.8" strokeWidth="6" fill="none" strokeLinecap="round" />}
      <ellipse cx="320" cy="246" rx="214" ry="82" fill={fine ? `url(#${P}-porcelain-in)` : `url(#${P}-steel)`} />
      <ellipse cx="320" cy="250" rx="200" ry="74" fill={fine ? `url(#${P}-porcelain-in)` : `url(#${P}-steel-in)`} />
      <g clipPath={`url(#${P}-bowl)`}>{children}</g>
      {fine ? (
        <>
          <ellipse cx="320" cy="246" rx="213" ry="81" fill="none" stroke={`url(#${P}-gold-rim)`} strokeWidth="4" />
          <ellipse cx="320" cy="246" rx="207" ry="77" fill="none" stroke="#b08a3a" strokeOpacity="0.35" strokeWidth="1" />
        </>
      ) : (
        <ellipse cx="320" cy="250" rx="200" ry="74" fill="none" stroke="#5d6168" strokeOpacity="0.45" strokeWidth="1.4" />
      )}
      <path d="M134 214 C196 176 280 166 344 168" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}
/** Saffron milk in a bowl: pale gold, deeper where the saffron swirls, a window in its gloss. */
function SaffronMilk() {
  return (
    <g>
      <ellipse cx={BOWL.cx} cy={BOWL.cy} rx={BOWL.rx + 6} ry={BOWL.ry + 4} fill={`url(#${P}-saff-milk)`} />
      {SWIRLS.map((d, i) => (
        <path key={i} d={d} stroke="#e8972e" strokeOpacity="0.32" strokeWidth="5" fill="none" strokeLinecap="round" />
      ))}
      {CARD_SPECKS.slice(0, 26).map((d, i) => (
        <circle key={i} cx={d.x} cy={r1(d.y - 4)} r={r2(0.7 + d.k * 0.6)} fill={d.k > 0.5 ? "#4a3a1e" : "#7d8a4a"} opacity="0.7" />
      ))}
      <path d="M180 220 C216 204 268 198 306 200 C296 210 252 214 214 228Z" fill="#fff" opacity="0.32" />
      <ellipse cx="420" cy="292" rx="70" ry="10" fill="#fff" opacity="0.1" transform="rotate(-8 420 292)" />
    </g>
  );
}
const SWIRLS = [
  "M170 258 C210 236 262 244 296 262 C330 280 378 284 410 266",
  "M210 300 C250 286 300 296 340 306 C380 316 430 308 462 290",
  "M236 222 C270 212 316 216 350 226",
  "M392 228 C420 222 452 228 476 244",
];
const BOWL_AT = [
  [244, 246],
  [342, 234],
  [420, 266],
  [306, 292],
] as const;

function ShotSoak({ soaked, fresh }: { soaked: boolean; fresh: string | null }) {
  return (
    <g>
      <Bowl>
        <SaffronMilk />
        {soaked &&
          BOWL_AT.map(([x, y], i) => (
            <g key={i} className={fresh === "soak" ? "rm-slip" : undefined} style={css({ "--i": i })}>
              <Disc p={P_DISC_SOAK} x={x} y={y} s={1.12} />
              <Submerged x={x} y={y} s={1.12} fill="#f3cf7e" />
            </g>
          ))}
      </Bowl>
      {/* The discs, waiting in their syrup in a steel dish to one side. */}
      {!soaked && (
        <g>
          <ellipse cx="566" cy="134" rx="76" ry="27" fill={`url(#${P}-shadow)`} transform="translate(4 8)" />
          <ellipse cx="562" cy="128" rx="76" ry="27" fill={`url(#${P}-steel)`} />
          <ellipse cx="562" cy="130" rx="66" ry="22" fill={`url(#${P}-syrup)`} />
          <Disc p={P_DISC_PUFF} x={540} y={122} s={0.62} />
          <Disc p={P_DISC_PUFF} x={582} y={128} s={0.62} />
          <Disc p={P_DISC_PUFF} x={558} y={140} s={0.58} />
        </g>
      )}
      <Light />
    </g>
  );
}

function ShotServe({ garnish, close }: { garnish: Record<GarnishId, boolean>; close: boolean }) {
  return (
    <g className="by-serve rm-serve" data-close={close || undefined}>
      <ellipse cx="320" cy="300" rx="320" ry="170" fill={`url(#${P}-glow)`} opacity="0.3" />
      <Bowl fine>
        <SaffronMilk />
        {BOWL_AT.map(([x, y], i) => (
          <g key={i}>
            <Disc p={P_DISC_SOAK} x={x} y={y} s={1.12} />
            <Submerged x={x} y={y} s={1.12} fill="#f3cf7e" />
          </g>
        ))}
        {SERVE_SAFF.map((d, i) => (
          <Thread key={i} x={d.x} y={d.y} a={d.a} s={1.2} />
        ))}
        <g className="rm-garnish" data-on={garnish.almond || undefined}>
          <Painted p={P_ALMOND} box={GARNISH_BOX} />
        </g>
        <g className="rm-garnish" data-on={garnish.pistachio || undefined}>
          <Painted p={P_PISTA} box={GARNISH_BOX} />
        </g>
        <g className="rm-garnish" data-on={garnish.rose || undefined}>
          <Painted p={P_ROSE} box={GARNISH_BOX} />
        </g>
      </Bowl>
      <Light />
    </g>
  );
}
const SERVE_SAFF = scatter(521, 9, 320, 256, 150, 50);

/* ------------------------------------------------------------------ gradients */

function RasmalaiDefs() {
  const lin = (id: string, stops: [number, string, number?][], v = true) => (
    <linearGradient id={`${P}-${id}`} x1="0" y1="0" x2={v ? "0" : "1"} y2={v ? "1" : "0"}>
      {stops.map(([o, c, op], i) => (
        <stop key={i} offset={o} stopColor={c} stopOpacity={op ?? 1} />
      ))}
    </linearGradient>
  );
  const rad = (id: string, stops: [number, string, number?][], cx = 0.42, cy = 0.38, r = 0.7) => (
    <radialGradient id={`${P}-${id}`} cx={cx} cy={cy} r={r}>
      {stops.map(([o, c, op], i) => (
        <stop key={i} offset={o} stopColor={c} stopOpacity={op ?? 1} />
      ))}
    </radialGradient>
  );
  return (
    <>
      {rad("milk", [[0, "#fffefa"], [0.6, "#f9f4e8"], [1, "#e8dec8"]], 0.4, 0.34, 0.78)}
      {rad("whey", [[0, "#eff0c6", 0.9], [0.7, "#e0e3a6", 0.88], [1, "#c8cc86", 0.94]], 0.42, 0.36, 0.75)}
      {rad("syrup", [[0, "#fff8de", 0.8], [0.6, "#f6e3a8", 0.78], [1, "#ddbd70", 0.9]], 0.42, 0.36, 0.78)}
      {rad("rabdi", [[0, "#fff8e6"], [0.6, "#f8ebcc"], [1, "#e8d2a2"]], 0.42, 0.36, 0.78)}
      {rad("rabdi-gold", [[0, "#fde6a8", 0.95], [0.6, "#f6d283", 0.95], [1, "#e6b252", 0.95]], 0.42, 0.36, 0.78)}
      {rad("saff-milk", [[0, "#fdeab0"], [0.55, "#f7d98c"], [0.85, "#eec262"], [1, "#d9a446"]], 0.42, 0.36, 0.72)}
      {lin("thread", [[0, "#9e1408"], [0.5, "#d9301a"], [1, "#f27a2a"]], false)}
      {lin("muslin", [[0, "#fbf8f0", 0.95], [1, "#e7e0cf", 0.95]])}
      {lin("bundle-shade", [[0, "#000", 0], [0.6, "#3a2a10", 0.08], [1, "#3a2a10", 0.28]])}
      <pattern id={`${P}-weave`} width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 0.5 H4 M0 2.5 H4" stroke="#d6ccb6" strokeWidth="0.55" />
        <path d="M0.5 0 V4 M2.5 0 V4" stroke="#e2d8c4" strokeWidth="0.55" />
      </pattern>
      {lin("iron", [[0, "#151312"], [0.3, "#433d3a"], [0.5, "#625a55"], [0.7, "#363130"], [1, "#121010"]], false)}
      {lin("pan-shade", [[0, "#000", 0], [0.5, "#000", 0.08], [1, "#000", 0.36]])}
      {rad("dough-top", [[0, "#fffdf6"], [0.65, "#f6eedb"], [1, "#dccdab"]], 0.4, 0.3, 0.8)}
      {lin("dough-shade", [[0, "#000", 0], [0.6, "#3a2a10", 0.04], [1, "#3a2a10", 0.22]])}
      {lin("porcelain", [[0, "#cfc8bb"], [0.2, "#f4f1ec"], [0.42, "#ffffff"], [0.7, "#e9e4dc"], [1, "#b9b1a3"]], false)}
      {rad("porcelain-in", [[0, "#ffffff"], [0.75, "#f4f1ea"], [1, "#dcd5c8"]], 0.45, 0.3, 0.8)}
      {lin("gold-rim", [[0, "#8a6420"], [0.3, "#e9c76a"], [0.5, "#fff1b8"], [0.7, "#d1a443"], [1, "#7a5418"]], false)}
      {rad("plume", [[0, "#f19a2c", 0.8], [0.45, "#f5b44c", 0.42], [1, "#f9cf80", 0]], 0.5, 0.5, 0.5)}
      {rad("warm", [[0, "#fff1d0", 0.32], [1, "#fff1d0", 0]], 0.3, 0.1, 0.8)}
      {rad("glow", [[0, "#ffd48a", 0.55], [1, "#ffb04a", 0]], 0.5, 0.5, 0.5)}
      {rad("flame", [[0, "#cfe9ff"], [0.5, "#4f8ff0"], [1, "#1f3f9a", 0]], 0.5, 0.7, 0.6)}
      <clipPath id={`${P}-pan`}>
        <ellipse cx="320" cy="254" rx="199" ry="76" />
      </clipPath>
      <clipPath id={`${P}-kadai`}>
        <ellipse cx="320" cy="252" rx="216" ry="80" />
      </clipPath>
      <clipPath id={`${P}-bowl`}>
        <ellipse cx="320" cy="250" rx="200" ry="74" />
      </clipPath>
    </>
  );
}
