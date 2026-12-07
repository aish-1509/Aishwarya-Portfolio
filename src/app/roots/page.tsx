import { MemoryScene } from "@/components/roots/MemoryScene";
import { pageMetadata } from "@/lib/page-metadata";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Draw } from "@/components/roots/Draw";
import { ExhibitionGuide } from "@/components/roots/ExhibitionGuide";
import { RootsHero } from "@/components/roots/RootsHero";
import { EMBLEMS } from "@/components/roots/Emblems";
import { Hibiscus, KolamMedallion, Lotus, TileBand, ZariBorder } from "@/components/roots/Ornaments";
import { ChapterRail } from "@/components/roots/ChapterRail";
import { BirthMoment } from "@/components/roots/BirthMoment";
import { LittleThings } from "@/components/roots/LittleThings";
import { LifeTimeline } from "@/components/roots/LifeTimeline";
import { Thread } from "@/components/roots/Thread";
import { ThreadLink } from "@/components/roots/ThreadLink";
import { PhotoButton, PhotoSet } from "@/components/roots/Viewer";
import { AtlasProvider } from "@/components/roots/atlas/state";
import { Atlas } from "@/components/roots/atlas/Atlas";
import { AtlasStep, AtlasZone } from "@/components/roots/atlas/AtlasStep";
import { GlobeSection } from "@/components/roots/atlas/GlobeSection";
import { TempleDoors } from "@/components/roots/home/TempleDoors";
import { HibiscusBloom, LotusBloom } from "@/components/roots/home/Bloom";
import { LampLight } from "@/components/roots/home/LampLight";
import { HairWash, LeafBranch } from "@/components/roots/home/HairWash";
import { Ambience } from "@/components/roots/home/Ambience";
import { Prov, ProvKey } from "@/components/roots/home/Prov";
import { BathBowl, Saambraani } from "@/components/roots/home/Bath";
import { FlowerBasket, FlowerPicker, FlowerTray, FlowersAhead, PoojaBell } from "@/components/roots/home/Pooja";
import { AppalamFry, IdliSteamer, SambarPot, SpiceDabba } from "@/components/roots/home/Kitchen";
import { FilterCoffee, JeeraRiceDal, KhichdiBowl, OmapodiPress, RasamPot, TemperingPan } from "@/components/roots/home/Meals";
import { BakeryCase, MasalaPuriPlate } from "@/components/roots/home/Street";
import { MonsoonWindow, MorningWindow } from "@/components/roots/home/Window";
import { FamilyAlbum, MemoryShelf } from "@/components/roots/home/Keepsakes";
import { KolamTrace } from "@/components/roots/home/Kolam";
import { Album, PhotoWall } from "@/components/roots/home/Album";
import { DayBar } from "@/components/roots/home/DayBar";
import { Alankaram } from "@/components/roots/xp/Alankaram";
import { rootsPhotos, type RootsPhotoId } from "@/content/media";
import { roots } from "@/content/roots";
import { birthLabel } from "@/content/roots-birth";
import { PLACES, LINK_KIND, type LinkKind } from "@/content/atlas";
import "./roots.css";
import "./atlas.css";
import "./home.css";
import "./home-meals.css";
import "./home-street.css";
import "./home-keepsakes.css";
import "./xp.css";
import "./xp-avenue.css";
import "./xp-festival.css";
import "./xp-pooja.css";
import "./xp-alankaram.css";
import "./xp-banana.css";
import "./xp-anklet.css";
import "./xp-mehendi.css";
import "./xp-tea.css";
import "./xp-panipuri.css";
import "./xp-butta.css";
import "./xp-silk.css";
import "./xp-biryani.css";
import "./xp-rasmalai.css";
import "./xp-kaveri.css";
import "./wide.css";
import "./exhibition.css";

export const metadata = pageMetadata(
  "/roots", "Roots — Woraiyur, Bangalore and Singapore",
  "Before the work: Aishwarya Anand's family roots in Woraiyur, Tiruchirappalli, and the places around it — Srirangam, Kumbakonam, Thanjavur — the beginning of her own story in Bangalore, and Singapore, where she grew up.",
);

const { hero, leaves, temples, journey: J, beginnings, birth, belonging, home: H, becoming, closing, credit } = roots;
const [feature, ...shrines] = temples.list;
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** The hours of the house, in order — and whether each is lit by day or by lamplight. */
const ROOMS = (["door", "garden", "wash", "kitchen", "city", "silk", "pooja", "night"] as const).map((id) => ({
  id,
  ...H.rooms[id],
  tone: (["city", "silk", "pooja", "night"] as string[]).includes(id) ? ("night" as const) : ("day" as const),
}));
const room = (id: (typeof ROOMS)[number]["id"]) => ROOMS.find((r) => r.id === id) as (typeof ROOMS)[number];

/** One photograph, large, with its caption — tap to see it whole. */
function Plate({ id, sizes, className, tone = "night", priority }: { id: RootsPhotoId; sizes: string; className?: string; tone?: "day" | "night"; priority?: boolean }) {
  const ph = rootsPhotos[id];
  return (
    <PhotoSet items={[{ id, caption: ph.caption, place: ph.place }]} tone={tone}>
      <figure className={`plate${className ? ` ${className}` : ""}`} style={vars({ "--a": (ph.src.width / ph.src.height).toFixed(3) })}>
        <span className="plate-frame">
          <PhotoButton id={id} caption={ph.caption} sizes={sizes} priority={priority} />
        </span>
        <figcaption className="plate-cap">{ph.caption}</figcaption>
      </figure>
    </PhotoSet>
  );
}

/** A photograph on a card, among the touchable things of a room. */
function PhotoCard({ id, note, tone = "day" }: { id: RootsPhotoId; note: string; tone?: "day" | "night" }) {
  const ph = rootsPhotos[id];
  return (
    <PhotoSet items={[{ id, caption: ph.caption, place: ph.place }]} tone={tone}>
      <figure className="home-card photo-card">
        <span className="photo-card-frame" style={vars({ "--a": (ph.src.width / ph.src.height).toFixed(3) })}>
          <PhotoButton id={id} caption={ph.caption} sizes="(min-width: 1024px) 24vw, 90vw" />
        </span>
        <figcaption className="tray-cap">
          <span className="bath-title">{ph.caption}</span>
          <span className="bath-note">{note}</span>
        </figcaption>
      </figure>
    </PhotoSet>
  );
}

/** A room of the house: its hour, its name and a line, then everything in it. */
function Room({ id, children }: { id: (typeof ROOMS)[number]["id"]; children: ReactNode }) {
  const r = room(id);
  return (
    <section id={`home-${id}`} className="room" data-room={id} data-tone={r.tone} aria-labelledby={`room-${id}`}>
      <div className="container-wide">
        <header className="room-head">
          <p className="room-time">{r.time}</p>
          <h3 id={`room-${id}`} className="room-title">
            {r.title}
          </h3>
          <p className="room-text">{r.text}</p>
        </header>
        {children}
      </div>
    </section>
  );
}

const LEGEND: { kind: LinkKind; label: string }[] = [
  { kind: "sacred", label: LINK_KIND.sacred.label },
  { kind: "maternal", label: LINK_KIND.maternal.label },
  { kind: "cultural", label: LINK_KIND.cultural.label },
  { kind: "family", label: LINK_KIND.family.label },
  { kind: "journey", label: LINK_KIND.journey.label },
];

/**
 * Roots — one story, on one map. Woraiyur first and most: the tank at dusk and the palm leaves; then the
 * Earth, which lights the family's places in the order she tells them and narrows to Woraiyur. From there
 * the same map follows the story beside it — the temple doors, Srirangam across the Kaveri, the shrines, the
 * family's branches to Kumbakonam, the Chola world of Thanjavur — on to Bangalore and the beginning. Then a
 * day at Paati and Thatha's, from the kolam at dawn to candlelight, everything in it touchable and every
 * photograph on the walls; then Singapore, and the hand-on to the portfolio. Scroll the story and the map
 * moves; choose a place on the map and the story goes there. No Tamil or Kannada script; nothing private.
 */
export default function RootsPage() {
  return (
    <AtlasProvider>
      <div className="roots">
        <ChapterRail />
        <Atlas />

        {/* ================================================================ 01 · Roots */}
        <div id="roots" className="r-chapter">
          <AtlasZone mode="off" step="woraiyur">
            <RootsHero>
              <div className="r-hero-frame" aria-hidden />
              <div className="r-hero-body container-wide" data-tone="night">
                <p className="r-kicker r-rise" style={vars({ "--rise": 0 })}>
                  <Lotus className="r-kicker-lotus" water={false} />
                  En Vergal · My Roots · A personal heritage exhibition
                </p>
                <p className="r-hero-place r-rise" style={vars({ "--rise": 1 })}>
                  Woraiyur · Bangalore · Singapore
                </p>
                <h1 id="r-title" className="r-hero-title">
                  The places that made me.
                </h1>
                <p className="r-hero-lead r-rise" style={vars({ "--rise": 3 })}>
                  Family photographs and the places I return to, from the temple tank at Woraiyur to my grandparents’ garden in Bangalore and my life in Singapore.
                </p>
                <nav className="exhibit-chapters" aria-label="Enter a chapter">
                  <a href="#r-story-title">Roots</a><a href="#beginnings">Beginnings</a><a href="#belonging">Belonging</a><a href="#becoming">Becoming</a>
                </nav>
                <Link className="exhibit-archive-link" href="/roots/photos">Browse the photograph collection →</Link>
              </div>
              <ZariBorder id="hero" className="r-zari r-hero-zari" />
            </RootsHero>

            {/* The story, on palm leaves — with the temple stones close beside it. */}
            <section className="r-day r-story" aria-labelledby="r-story-title" data-tone="day">
              <div className="container-wide r-story-grid">
                <div className="r-story-main">
                  <Draw className="r-ornament">
                    <KolamMedallion className="r-medallion" />
                  </Draw>
                  <Reveal as="p" className="r-kicker r-kicker-ink">
                    {hero.kicker} · {hero.place}
                  </Reveal>
                  <Reveal as="h2" id="r-story-title" className="r-h2 r-h2-ink" delay={60}>
                    {hero.title}
                  </Reveal>
                  <p className="r-leaf-text">{hero.lead}</p>
                  <div className="r-leaves">
                    {leaves.map((t, i) => (
                      <Reveal key={i} className="r-leaf" delay={120 + i * 140} style={vars({ "--n": i })}>
                        <span className="r-leaf-hole" aria-hidden />
                        <span className="r-leaf-hole r-leaf-hole-r" aria-hidden />
                        <p className="r-leaf-text">{t}</p>
                      </Reveal>
                    ))}
                    <span className="r-leaves-knot" aria-hidden />
                  </div>
                </div>
                <div className="r-story-side" aria-hidden>
                  {(["kamalavalli-corridor", "thiruvanaikaval-corridor", "thiruvanaikaval-bananas"] as const).map((id, i) => (
                    <Reveal key={id} className="r-story-photo" delay={200 + i * 140} style={vars({ "--i": i })}>
                      <Image src={rootsPhotos[id].src} alt="" fill sizes="(min-width: 1200px) 22vw, 30vw" placeholder="blur" quality={75} style={{ objectFit: "cover" }} />
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
          </AtlasZone>

          {/* The Earth, lit place by place, as she tells it. */}
          <GlobeSection />

          {/* The atlas journey: the map beside the story, from Woraiyur outward. */}
          <div className="aj aj-night" data-tone="night">
            <AtlasStep id="woraiyur" className="aj-step aj-woraiyur" tone="night">
              <span id="woraiyur-step" className="aj-anchor" aria-hidden />
              <p className="r-kicker">{J.woraiyur.kicker}</p>
              <h2 className="aj-title">{J.woraiyur.title}</h2>
              {J.woraiyur.lines.map((l, i) => (
                <p key={i} className="aj-line">
                  {l}
                </p>
              ))}
              <Plate id="kamalavalli-tank" sizes="(min-width: 1024px) 50vw, 100vw" className="aj-plate-wide" />
              <ul className="aj-chips" aria-label="Its three temples">
                {J.woraiyur.temples.map((t, i) => (
                  <li key={t}>
                    <span className="aj-chip-n" aria-hidden>
                      {i + 1}
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </AtlasStep>

            {/* The temple itself: the map steps aside and the whole screen is its entrance. */}
            <AtlasStep id="kamalavalli" mode="off" className="aj-step aj-kamalavalli aj-grand" tone="night">
              <header className="tg-head">
                <p className="r-kicker">{J.kamalavalli.kicker}</p>
                <h2 className="aj-title tg-title">{feature.name}</h2>
                <p className="r-badge">
                  <span>{feature.tag}</span>
                </p>
              </header>
              <div className="tg-stage">
                <div className="tg-words">
                  {feature.lines.map((l, i) => (
                    <p key={i} className="aj-line">
                      {l}
                    </p>
                  ))}
                </div>
                <TempleDoors label={J.kamalavalli.doors} closeLabel={J.kamalavalli.close} grand />
                <div className="tg-lotus">
                  <LotusBloom caption={J.kamalavalli.lotus} />
                </div>
              </div>
              <Plate id="kamalavalli-corridor" sizes="100vw" className="aj-plate-wide tg-corridor" />
              <Ambience
                sources={[
                  { when: "kamalavalli-doors", kind: "lamp", at: ".tg-portal" },
                  { when: "kamalavalli-doors", kind: "window", at: ".tg-portal" },
                ]}
              />
            </AtlasStep>

            <AtlasStep id="srirangam" className="aj-step aj-srirangam" tone="night">
              <p className="r-kicker">{J.srirangam.kicker}</p>
              <h2 className="aj-title">{J.srirangam.title}</h2>
              <p className="aj-line">{J.srirangam.lines[0]}</p>
              <blockquote className="aj-tradition">
                <p>{J.srirangam.lines[1]}</p>
              </blockquote>
              <p className="aj-line">{J.srirangam.lines[2]}</p>
              <Plate id="thiruvanaikaval-corridor" className="aj-plate-wide" sizes="(min-width: 1024px) 47vw, 90vw" />
              <PhotoWall ids={["thiruvanaikaval-gopuram", "thiruvanaikaval-gopuram-court", "thiruvanaikaval-garden", "thiruvanaikaval-bananas"]} tone="night" size="lg" />
              {/* Last, so it adds no space: the place the Kaveri's "Srirangam, in my story" link lands. */}
              <span id="srirangam-step" className="aj-anchor" aria-hidden />
            </AtlasStep>

            <AtlasStep id="shrines" className="aj-step aj-shrines" tone="night">
              <p className="r-kicker">{J.shrines.kicker}</p>
              <h2 className="aj-title">{J.shrines.title}</h2>
              <div className="aj-shrine-row">
                {shrines.map((t) => {
                  const Emblem = EMBLEMS[t.emblem];
                  return (
                    <article key={t.id} className="r-temple r-shrine" id={t.id} aria-labelledby={`r-${t.id}`}>
                      <Draw className="r-niche">
                        <Emblem className="r-niche-art" />
                      </Draw>
                      <h3 id={`r-${t.id}`} className="r-temple-name">
                        {t.name}
                      </h3>
                      <p className="r-badge">
                        <span>{t.tag}</span>
                      </p>
                      {t.lines.map((l, k) => (
                        <p key={k} className="r-temple-line">
                          {l}
                        </p>
                      ))}
                      {t.emblemNote && <p className="r-emblem-note">{t.emblemNote}</p>}
                    </article>
                  );
                })}
              </div>
              <LampLight label={J.shrines.lamp} litLabel={J.shrines.lampLit} note={J.shrines.lampNote} />
              <Ambience sources={[{ when: "lamp", kind: "lamp", at: ".lamplight" }]} />
            </AtlasStep>

            <AtlasStep id="branches" className="aj-step aj-branches" tone="night">
              <p className="r-kicker">{J.branches.kicker}</p>
              <h2 className="aj-title">{J.branches.title}</h2>
              <p className="aj-line">{J.branches.lead}</p>
              <ol className="aj-lineage">
                {J.branches.cards.map((c) => (
                  <li key={c.id} className="aj-branch" data-branch={c.id}>
                    <span className="aj-branch-label">{c.label}</span>
                    <span className="aj-branch-place">{c.place}</span>
                    <span className="aj-branch-text">{c.text}</span>
                  </li>
                ))}
              </ol>
              <ul className="aj-legend" aria-label="What the lines on the map mean">
                {LEGEND.map((l) => (
                  <li key={l.kind} data-kind={l.kind}>
                    <svg viewBox="0 0 48 8" aria-hidden>
                      <path d="M2 4 H46" />
                    </svg>
                    {l.label}
                  </li>
                ))}
              </ul>
            </AtlasStep>

            <AtlasStep id="kumbakonam" className="aj-step aj-kumbakonam" tone="night">
              <p className="r-kicker">{J.kumbakonam.kicker}</p>
              <h2 className="aj-title">{J.kumbakonam.title}</h2>
              {J.kumbakonam.lines.map((l, i) => (
                <p key={i} className="aj-line">
                  {l}
                </p>
              ))}
              <figure className="aj-street">
                <StreetDrawing />
                <figcaption className="plate-cap">{J.kumbakonam.drawn}</figcaption>
              </figure>
              {PLACES.kumbakonam.details?.map((d) => (
                <details key={d.label} className="aj-detail">
                  <summary>{d.label}</summary>
                  <p>{d.text}</p>
                </details>
              ))}
            </AtlasStep>

            <AtlasStep id="thanjavur" className="aj-step aj-thanjavur" tone="night">
              <p className="r-kicker">{J.thanjavur.kicker}</p>
              <h2 className="aj-title">{J.thanjavur.title}</h2>
              {J.thanjavur.lines.map((l, i) => (
                <p key={i} className="aj-line">
                  {l}
                </p>
              ))}
              <PhotoWall ids={["thanjavur-family", "blr-tanjore-painting"]} tone="night" size="lg" />
            </AtlasStep>

            {/* The Kaveri: the map steps aside and the river takes the whole width — the bridge from the Tamil Nadu of the
                family's roots back up to Karnataka, where it rises, and Bangalore. */}
            <AtlasZone mode="off" step="thanjavur" className="kv-zone">
              <MemoryScene id="kaveri" title="The Kaveri, from the hills to the sea" description="The river runs from Talakaveri in Karnataka past Srirangam and Woraiyur, through the delta to the Bay of Bengal." />
            </AtlasZone>
          </div>
        </div>

        {/* ================================================================ 02 · Beginnings */}
        <div id="beginnings" className="r-chapter">
          <div className="aj aj-dusk" data-tone="night">
            <AtlasStep id="bangalore" className="aj-step aj-bangalore" tone="night">
              <Draw className="b-ornament aj-ornament">
                <Hibiscus className="b-hibiscus" />
              </Draw>
              <p className="r-kicker">{beginnings.kicker}</p>
              <h2 className="aj-title">{J.bangalore.title}</h2>
              <p className="aj-line aj-line-lg">{beginnings.title}</p>
              {beginnings.lines.map((l, i) => (
                <p key={i} className="aj-line">
                  {l}
                </p>
              ))}
              <Plate id="blr-old-photo" className="exhibit-original" sizes="(min-width: 1024px) 45vw, 90vw" />
              <PhotoWall ids={["thanjavur-family", "blr-paati-thatha"]} tone="night" size="lg" />
              <details className="aj-detail"><summary>Bangalore streets from the album</summary><PhotoWall ids={["blr-old-building", "blr-creeper-wall"]} tone="night" /></details>
              {PLACES.bangalore.details?.map((d) => (
                <details key={d.label} className="aj-detail">
                  <summary>{d.label}</summary>
                  <p>{d.text}</p>
                </details>
              ))}
            </AtlasStep>
          </div>

          {/* The beginning: the two strands gather into one point of light, over Bangalore on the map. */}
          <AtlasZone mode="dock" step="born" className="r-birth">
            <div className="r-birth-dusk">
              <span className="r-tone r-tone-top" data-tone="night" aria-hidden />
              <span className="r-tone r-tone-bottom" data-tone="night" aria-hidden />
              <Thread className="r-thread-gold" d={["M47 0 V100", "M53 0 V100"]} dNarrow={["M4 0 V100", "M6 0 V100"]} offset={["start 0.8", "end 0.8"]} head={false} />
            </div>
            <BirthMoment kicker={<p className="r-birth-kick">{birth.place}</p>}>
              <h2 id="r-birth-title" className="r-birth-title">
                <span className="r-birth-line">{birth.line}</span>
                <span className="r-birth-year" data-long={birthLabel.length > 4 || undefined}>
                  {birthLabel}
                </span>
              </h2>
              <p className="r-birth-body">{birth.body}</p>
            </BirthMoment>
            <div className="r-birth-dawn">
              <span className="r-tone r-tone-top" data-tone="night" aria-hidden />
              <span className="r-tone r-tone-bottom" data-tone="day" aria-hidden />
              <Thread className="r-thread-gold" d="M50 0 V100" dNarrow="M50 0 C50 45 5 55 5 100" offset={["start 0.85", "end 0.6"]} head={false} />
            </div>
          </AtlasZone>
        </div>

        {/* ================================================================ 03 · Belonging — a day at home */}
        <div id="belonging" className="r-chapter home" data-tone="day">
          <AtlasZone mode="dock" step="home" tone="day">
            <header className="home-head container-wide">
              <div className="home-head-main">
                <p className="b-kicker">{belonging.kicker}</p>
                <h2 className="b-h2">{belonging.title}</h2>
                {belonging.lines.map((l, i) => (
                  <p key={i} className="b-lead">
                    {l}
                  </p>
                ))}
              </div>
              <div className="home-head-side">
                <p className="home-kicker">{H.kicker}</p>
                <p className="home-title">{H.title}</p>
                <p className="home-lead">{H.lead}</p>
                <ProvKey />
              </div>
            </header>

            {/* The little things: a garland, and the index of the house. */}
            <div className="home-little container-wide">
              <ExhibitionGuide place="house" />
              <h3 className="b-h3">{belonging.littleTitle}</h3>
              <p className="b-sub">{belonging.littleLead}</p>
              <LittleThings />
            </div>

            <div className="home-rooms">
              <DayBar rooms={ROOMS.map(({ id, time, title, tone }) => ({ id, time, title, tone }))} />

              <Room id="door">
                <div className="room-grid">
                  <Prov kind="illustration">
                    <KolamTrace title="Trace the kolam" note="One line, round every dot, until it closes." />
                  </Prov>
                  <Prov kind="illustration">
                    <MorningWindow title="Morning, through the window" note="Open the shutters and let the light in." />
                  </Prov>
                  <Prov kind="illustration">
                    <FilterCoffee title="Filter coffee" note="Poured between tumbler and davara until it froths." />
                  </Prov>
                  <Prov kind="illustration">
                    <IdliSteamer title="Idlis, steaming" note="Lift the lid." />
                  </Prov>
                </div>
                <PhotoWall ids={["blr-breakfast", "blr-dosa", "blr-rangoli", "blr-rangoli-2", "blr-tricolour"]} size="lg" />
                <Ambience
                  sources={[
                    { when: "morning-window", kind: "window", at: ".window-morning" },
                    { when: "idli", kind: "steam", at: ".idli" },
                    { when: "coffee-poured", kind: "steam", at: ".meal-coffee" },
                  ]}
                />
              </Room>

              <Room id="garden">
                <PhotoWall ids={["blr-garden-front", "blr-hibiscus-garden", "frangipani"]} size="lg" />
                <div className="room-grid room-grid-garden">
                  <Prov kind="remembered">
                    <HibiscusBloom caption="Thatha's hibiscus — touch the bud." />
                  </Prov>
                  <Prov kind="remembered">
                    <LeafBranch title="Hibiscus leaves, for the hair wash" note="Pick a few into the steel bowl — they are ground on the stone later in the day." ahead="On the grinding stone, in the hair wash" />
                  </Prov>
                  <Prov kind="remembered">
                    <div className="home-card room-flowers">
                      <FlowerBasket />
                      <p className="bath-title">Flowers for the pooja</p>
                      <p className="bath-note">Pick a few — they will be waiting on the pooja tray, this evening.</p>
                      <FlowerPicker label="Pick flowers for the pooja" />
                      <FlowersAhead href="#home-pooja" label="On the pooja tray, at dusk" />
                    </div>
                  </Prov>
                </div>
                <MemoryScene id="banana-plant" title="One plant, from root to leaf" description="Explore the banana plant and the ways its leaves and fruit are used at home." />
                <PhotoWall ids={["blr-garden-front-2", "blr-hibiscus-garden", "blr-garden-crotons", "blr-garden-canopy", "blr-garden-front", "blr-snake-plant", "blr-hibiscus-morning", "blr-banana-pot", "blr-banana-pot-2", "blr-garden-path"]} />
                <Ambience dapple sources={[]} />
              </Room>

              <Room id="wash">
                <h4 className="wall-title">From garden leaves to the wash bowl</h4>
                <PhotoWall ids={["blr-hibiscus-leaves", "blr-aloe-poster", "blr-hairwash-paste"]} />
                <HairWash
                  labels={{
                    grind: "Grind them on the stone",
                    grindBtn: "Grind",
                    ready: "That morning's leaves, and the wash",
                    picked: "Picked in the morning",
                    paste: "Ground by the afternoon",
                    from: "{n} leaves from Thatha's garden, picked this morning.",
                    none: "No leaves picked yet —",
                    noneLink: "pick some in Thatha's garden, or grind a handful.",
                  }}
                />
                <div className="room-grid">
                  <Prov kind="photo" text="My video">
                  <figure className="home-card aloe">
                    <video
                      className="aloe-video"
                      controls
                      muted
                      playsInline
                      preload="none"
                      poster={getImageProps({ src: rootsPhotos["blr-aloe-poster"].src, alt: "", width: 384, quality: 75 }).props.src}
                      aria-label="Hands peeling a leaf of aloe vera over a steel bowl"
                    >
                      <source src="/media/roots/aloe.webm" type="video/webm" />
                      <source src="/media/roots/aloe.mp4" type="video/mp4" />
                    </video>
                    <figcaption className="tray-cap">
                      <span className="bath-title">Aloe vera, peeled by hand</span>
                      <span className="bath-note">Picked with the hibiscus leaves that morning.</span>
                    </figcaption>
                  </figure>
                  </Prov>
                  <Prov kind="remembered">
                    <BathBowl title="Kadalai maavu and manjal" note="Gram flour and turmeric, a little water — for bathing." />
                  </Prov>
                  <Prov kind="remembered">
                    <Saambraani title="Saambraani" note="Its fragrant smoke, after bathing." />
                  </Prov>
                  <Prov kind="photo">
                    <PhotoCard id="blr-hairwash-paste-2" note="The hibiscus wash, ground and ready." />
                  </Prov>
                </div>
                <Ambience sources={[{ when: "saambraani", kind: "smoke", at: ".smoke" }]} />
              </Room>

              <Room id="kitchen">
                <div className="room-grid">
                  <Prov kind="photo">
                    <SpiceDabba title="The spice box" />
                  </Prov>
                  <Prov kind="illustration">
                    <TemperingPan title="The tempering" note="Mustard seeds, urad dal and curry leaves into hot oil — the sizzle kept small." />
                  </Prov>
                  <Prov kind="illustration">
                    <SambarPot title="Sambar on the boil" note="Drag round the pot to stir." />
                  </Prov>
                  <Prov kind="remembered">
                    <RasamPot title="Paati's rasam" note="Thin, peppery and tamarind-sour. Lift the ladle and let it pour back." />
                  </Prov>
                  <Prov kind="remembered">
                    <KhichdiBowl title="Paati's dal khichdi" note="Rice and dal, cooked soft together. Lift the lid." />
                  </Prov>
                  <Prov kind="remembered">
                    <JeeraRiceDal title="Dal and jeera rice" note="Rice with cumin, dal beside it — from Paati's kitchen." />
                  </Prov>
                  <Prov kind="illustration">
                    <AppalamFry title="Appalam" note="A thin disc into hot oil — in seconds it blisters, crisps and grows." />
                  </Prov>
                  <Prov kind="illustration">
                    <OmapodiPress title="Omapodi" note="Gram-flour dough with omam (carom seeds), pressed into hot oil." />
                  </Prov>
                </div>
                <MemoryScene id="ginger-tea" title="Ginger, sukku and clove tea" description="Fresh and dried ginger, cloves and cardamom, boiled together and strained." />
                <MemoryScene id="biryani" title="A vegetable biryani, from scratch" description="Basmati washed until the water runs clear, whole spices bloomed in ghee, the layers sealed for the dum — then the lid lifted." />
                <MemoryScene id="rasmalai" title="Rasmalai" description="Milk split into soft chenna, shaped into discs, swollen in syrup and soaked in saffron milk — then the real thing." />
                <Prov kind="illustration">
                  <MemoryScene id="banana-leaf" title="A banana-leaf meal" description="A traditional vegetarian meal — not a record of one particular day. The sambar and rasam you cook above are served here." />
                </Prov>
                <PhotoWall ids={["blr-lunch-table-man", "blr-lunch-table", "blr-lunch-spread", "blr-lunch-table-2", "blr-lunch-spread-2", "blr-lunch-pans", "blr-tempered-rice", "blr-sweet-rice", "blr-vadam", "blr-appalam", "blr-spice-dabba"]} />
                <Plate id="blr-breakfast" tone="day" className="exhibit-original" sizes="(min-width: 1024px) 52vw, 90vw" />
                <Ambience sources={[{ when: "khichdi-lid", kind: "steam", at: ".meal-khichdi" }]} />
              </Room>

              <Room id="city">
                <ExhibitionGuide place="city" />
                <MemoryScene id="butta" title="Hot butta" description="Roasted on the coals, rubbed with lemon and chilli — a Bangalore taste I remember." />
                <div className="room-grid room-grid-fit room-grid-city">
                  <Prov kind="remembered">
                    <MasalaPuriPlate title="Masala puri" note="Bangalore-style, built up layer by layer — the inexpensive local food I remember from near the Raghavendra temple." />
                  </Prov>
                  <Prov kind="illustration">
                    <BakeryCase title="An Iyengar bakery's glass case" note="The kind of bakery Bangalore is known for, not any one shop." />
                  </Prov>
                </div>
                <MemoryScene id="pani-puri" title="Pani puri" description="A crisp shell, filling and pani, with photographs of the street-food stall." />
                <h4 className="wall-title" id="street-food">Street food</h4>
                <PhotoWall
                  tone="night"
                  ids={["blr-butta-roasted", "blr-butta", "blr-masala-puri", "blr-masala-puri-2", "blr-chaat-pair", "blr-chaat-pair-2", "blr-pani-puri-set", "blr-pani-puri", "blr-chaat-stall", "blr-chaat-bowl", "blr-sweet-corn", "blr-sweet-corn-2", "blr-puffed-rice", "blr-chaat-pair-3", "blr-chaat-pair-4", "blr-fruit-cart"]}
                />
                <MemoryScene id="flowering-avenue" title="Purple blossom over the street" description="I photographed this tree in Bangalore in January, bare of leaves and covered in purple flowers." />
                <h4 id="festival-street" className="wall-title">Festival lights and the streets of Bangalore</h4>
                <PhotoWall
                  tone="night"
                  ids={["blr-street-night", "blr-streamers", "blr-market-lane", "blr-tree-bloom", "blr-tree-bloom-2", "blr-tree-bloom-3", "blr-house-garden", "blr-house-garden-2", "blr-bookshop", "blr-bookshop-2", "blr-mall-night", "blr-shopfront-night", "blr-auto-lpg", "blr-gas-cylinders"]}
                />
                <h4 id="city-everyday" className="wall-title">Eating out</h4>
                <PhotoWall
                  tone="night"
                  size="sm"
                  ids={["blr-thali-chapati", "blr-thali-poori", "blr-thali-meal", "blr-thali-north", "blr-golden-bowl", "blr-dinner-out", "blr-dinner-out-2", "blr-dinner-out-3", "blr-rasmalai", "blr-sweets-counter", "blr-dessert", "blr-dessert-2", "blr-dessert-3", "blr-pizza", "blr-pizza-2", "blr-shakes", "blr-momos", "blr-food-court", "blr-food-court-2", "blr-food-court-3", "blr-paratha", "blr-cafe-plate", "blr-snacks", "blr-crunchy", "blr-mirror"]}
                />
              </Room>

              <Room id="silk">
                <MemoryScene id="saree-shop" title="A saree shop I remember" description="Patterns, woven borders and the movement of cloth, alongside photographs from Bangalore." />
                <MemoryScene id="jhumkas" title="Jhumkas" description="Bell-shaped earrings from the jewellery shops I remember. Explore their shapes, materials and movement." />
                <h4 className="wall-title">From the shops</h4>
                <PhotoWall
                  tone="night"
                  ids={["blr-pavadai", "blr-saree-shop", "blr-silks-shopfront", "blr-ethnic-shop", "blr-fabric-shop", "blr-fabric-bag", "blr-painted-flowers", "blr-mehendi-cone", "blr-jeweller-entrance", "blr-jeweller-door", "blr-ring-stall", "blr-earring-stall"]}
                />
              </Room>

              <Room id="pooja">
                <Plate id="blr-alankaram" className="exhibit-original" sizes="(min-width: 1024px) 52vw, 90vw" />
                <nav className="exhibit-object-links" aria-label="Explore the pooja room"><a href="#pooja-light">Brass lamp</a><a href="#pooja-flowers">Flowers</a><a href="#offering">Offering</a><a href="#pooja-bell">Brass bell</a></nav>
                <Alankaram />
                <div className="room-grid">
                  <Prov id="pooja-light" kind="illustration">
                    <LampLight id="pooja-lamp" label="Light the lamp" litLabel="Lit" note="The tall brass lamp of the pooja room." />
                  </Prov>
                  <Prov id="pooja-flowers" kind="remembered">
                    <FlowerTray title="Flowers from the garden" empty="Pick flowers in Thatha's garden — or here." />
                  </Prov>
                  <Prov id="pooja-bell" kind="illustration">
                    <PoojaBell title="A brass bell" note="Rung as the pooja begins." />
                  </Prov>
                </div>
                <MemoryScene id="pooja-tray" title="The pooja tray" description="Vibhuti, kungumam, manjal, chandanam and akshatai sit in boxes on a brass tray." />
                <MemoryScene id="offering" title="An offering" description="Coconut, bananas, betel and flowers on a brass plate. Families arrange their offerings in different ways." />
                <MemoryScene id="ganesha" title="Bringing Ganesha home" description="I remember choosing a little Ganesha in a shop. The shelves held figures in clay, painted clay, brass and wood." />
                <PhotoWall tone="night" ids={["blr-pooja-room", "blr-pooja-lamps", "blr-alankaram", "blr-kuthu-vilakku"]} size="lg" />
                <Ambience
                  sources={[
                    { when: "pooja-lamp", kind: "lamp", at: ".lamplight" },
                    { when: "alankaram-lamps", kind: "lamp", at: ".alk-altar-stage" },
                  ]}
                />
              </Room>

              <Room id="night">
                <MemoryScene id="mehendi" title="Mehendi" description="Henna leaves, the paste and the patterns that stain the skin." />
                {/* The window and the album side by side, then the night's photographs across the whole width. */}
                <div className="room-split room-split-window room-split-night">
                  <Prov kind="illustration">
                    <MonsoonWindow title="Monsoon, at the window" note="Bangalore rain — clear, drizzle or downpour, as you like." />
                  </Prov>
                  <Prov kind="photo" text="Family photographs">
                    <FamilyAlbum title="The family album" note="Only photographs my family has approved — touch one for where it was taken." />
                  </Prov>
                </div>
                {/* Ordered, with its row height (wall-night), so every row is full at 1280, 1440 and 2560. */}
                <PhotoWall
                  tone="night"
                  className="wall-night"
                  ids={["blr-candles", "blr-candlelit-dinner", "blr-candlelit-dinner-2", "blr-candles-2", "blr-candles-3", "blr-painting", "blr-roses", "blr-flowers-table", "blr-roses-lilies", "blr-bouquet", "blr-mehendi", "blr-mehendi-2", "blr-anklet", "blr-fridge"]}
                />
                <MemoryShelf title="The memory shelf" note="Everything you've opened in the house, kept for this visit — nothing to collect, nothing to finish." />
                <Ambience
                  sources={[
                    { when: "monsoon-open", kind: "rain", at: ".window-monsoon" },
                    { when: "monsoon-tea", kind: "lamp", at: ".rwin-tea-cup" },
                  ]}
                />
                <p className="room-back">
                  <a href="#woraiyur-step" className="room-back-link">
                    Back to the map — Woraiyur <span aria-hidden>↑</span>
                  </a>
                </p>
              </Room>
            </div>

          </AtlasZone>

          {/* The return, and every photograph: the map steps away so nothing sits over them. */}
          <AtlasZone mode="off" step="home" tone="night" className="home-after">
            <section id="family-keepsake" className="exhibit-keepsake container-wide">
              <Plate id="blr-anklet" className="exhibit-original" sizes="(min-width: 850px) 43vw, 94vw" />
              <div><p className="r-kicker">Family album · Bangalore</p><h3>Thatha, at the clasp.</h3>
              <p>Of all the things I carry from Paati and Thatha’s home, there is this small moment. Thatha is fastening my anklet. The photograph brings me back to his hands.</p></div>
            </section>
            <MemoryScene id="anklet-memory" title="Thatha tying my anklet" description="A memory of my grandfather tying my anklet." />
            <div className="home-return container-wide">
              <Reveal className="b-return-wrap">
                <article className="b-return" aria-labelledby="b-return-title">
                  <TileBand id="return" className="b-return-eave" />
                  <p className="b-return-when">{belonging.returnVisit.when}</p>
                  <h3 id="b-return-title" className="b-return-title">
                    {belonging.returnVisit.title}
                  </h3>
                  {belonging.returnVisit.lines.map((l, i) => (
                    <p key={i} className="b-return-line">
                      {l}
                    </p>
                  ))}
                </article>
              </Reveal>
            </div>

            <div className="home-album container-wide">
              <Album title="From the family archive" lead="A selection from the four chapters." />
              <p className="home-illustrative">{H.illustrative}</p>
            </div>
          </AtlasZone>
        </div>

        {/* ================================================================ 04 · Becoming */}
        <div id="becoming" className="r-chapter b-become">
          <div className="b-become-dusk">
            <span className="r-tone r-tone-top" data-tone="night" aria-hidden />
            <span className="r-tone r-tone-bottom" data-tone="night" aria-hidden />
          </div>
          <div className="b-become-body inverse" data-tone="night">
            <div className="aj aj-singapore">
              <AtlasStep id="singapore" className="aj-step aj-step-singapore" tone="night">
                <p className="eyebrow b-become-kicker">{becoming.kicker}</p>
                <h2 id="b-become-title" className="t-display balance b-become-title">
                  {becoming.title}
                </h2>
                {becoming.lines.map((l, i) => (
                  <p key={i} className="b-become-lead">
                    {l}
                  </p>
                ))}
                <Plate id="blr-singapore-magnet" sizes="(min-width: 1024px) 26vw, 70vw" className="aj-plate-small" />
              </AtlasStep>
            </div>

            <AtlasZone mode="off" className="b-become-rest">
              <div className="container-wide">
                <div className="b-tl-wrap">
                  <header className="b-tl-head">
                    <Reveal as="h3" className="b-tl-title">
                      {becoming.timelineTitle}
                    </Reveal>
                    <Reveal as="p" className="b-tl-lead" delay={60}>
                      {becoming.timelineLead}
                    </Reveal>
                  </header>
                  <LifeTimeline born={birthLabel} />
                </div>
              </div>

              <div className="b-handoff-in">
                <Thread className="r-thread-cool" d="M96 0 V46 H50 V100" dNarrow="M5 0 V46 H50 V100" offset={["start 0.85", "end 0.55"]} head={false} />
              </div>

              <div className="container-wide b-close">
                <p className="r-kicker">Epilogue · Becoming</p>
                <h3 className="exhibit-epilogue">My roots are in India. My life has grown in Singapore.</h3>
                {becoming.close.map((l, i) => (
                  <Reveal key={i} as="p" className={i ? "b-close-b" : "b-close-a"} delay={i * 120}>
                    {l}
                  </Reveal>
                ))}

                <div className="b-carry">
                  <Draw className="b-carry-marks">
                    <Lotus className="b-carry-lotus" water={false} />
                    <span className="b-carry-thread" aria-hidden />
                    <Hibiscus className="b-carry-hibiscus" />
                  </Draw>
                  <Reveal as="p" className="b-carry-line">
                    {closing}
                  </Reveal>
                </div>

                <nav className="b-next" aria-label="Continue to the portfolio">
                  {becoming.next.map((n, i) => (
                    <ThreadLink key={n.href} href={n.href} className={i ? "b-next-link" : "b-next-link b-next-main"}>
                      <span className="b-next-kicker">{n.kicker}</span>
                      <span className="b-next-label">{n.label}</span>
                      <span className="b-next-note">{n.note}</span>
                      <ArrowRight className="b-next-arrow" size={i ? 18 : 22} aria-hidden />
                    </ThreadLink>
                  ))}
                </nav>

                <p className="b-credit">{credit}</p>
                <Link href="/about" className="b-back">
                  <ArrowLeft size={16} aria-hidden /> Back to About
                </Link>
              </div>
            </AtlasZone>
          </div>
        </div>
      </div>
    </AtlasProvider>
  );
}

/** Kumbakonam's kind of street, drawn: old houses with tiled roofs, pillared thinnai verandas, a kolam at each door. */
function StreetDrawing() {
  return (
    <svg className="aj-street-art" viewBox="0 0 640 260" role="img" aria-label="A drawing of an old street of houses with tiled roofs and pillared verandas">
      <defs>
        <linearGradient id="street-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1f0f14" />
          <stop offset="0.7" stopColor="#4a1c16" />
          <stop offset="1" stopColor="#5e2a18" />
        </linearGradient>
        <pattern id="street-tiles" width="14" height="10" patternUnits="userSpaceOnUse">
          <rect width="14" height="10" fill="#7c2f1b" />
          <path d="M0 9 a7 7 0 0 0 14 0" fill="none" stroke="#c46a3a" strokeWidth="1.4" />
        </pattern>
        <linearGradient id="street-lamp" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="640" height="260" fill="url(#street-sky)" />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 12 + i * 126;
        return (
          <g key={i} className="street-house">
            <path d={`M${x - 4} 106 L${x + 58} 62 L${x + 120} 106Z`} fill="url(#street-tiles)" stroke="#e9c46a" strokeOpacity="0.45" />
            <rect x={x + 4} y="106" width="108" height="110" fill="#3a1d14" stroke="#e9c46a" strokeOpacity="0.3" />
            <rect x={x + 44} y="132" width="28" height="84" rx="13" fill="#1d0d09" stroke="#e9c46a" strokeOpacity="0.5" />
            <rect x={x + 46} y="134" width="24" height="82" rx="12" fill="url(#street-lamp)" opacity={i % 2 ? 0.9 : 0.4} />
            {[14, 30, 86, 102].map((dx) => (
              <path key={dx} d={`M${x + dx} 120 V206`} stroke="#e9c46a" strokeOpacity="0.55" strokeWidth="3" />
            ))}
            <rect x={x} y="206" width="116" height="10" fill="#5a2c1a" />
            {[0, 1, 2].map((k) => (
              <circle key={k} cx={x + 46 + k * 12} cy="234" r="1.6" fill="#f7efdf" />
            ))}
            <path d={`M${x + 40} 234 C${x + 46} 226 ${x + 52} 242 ${x + 58} 234 C${x + 64} 226 ${x + 70} 242 ${x + 76} 234`} stroke="#f7efdf" strokeWidth="1" fill="none" />
          </g>
        );
      })}
      <path d="M0 246 H640" stroke="#e9c46a" strokeOpacity="0.3" />
    </svg>
  );
}
