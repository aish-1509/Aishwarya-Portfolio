import { ViewTransition, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/content/profile";
import { experience } from "@/content/experience";
import { projects, type Project } from "@/content/projects";
import { domains, skills } from "@/content/skills";
import { logos } from "@/content/logos";
import { brandArt, rootsPhotos } from "@/content/media";
import { KIND, type Kind } from "@/content/career";
import { ORDER, N, dataPresent, spanOf } from "@/components/river/time";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { BrandCover } from "@/components/ui/BrandCover";
import { ThreadLink } from "@/components/roots/ThreadLink";
import { Reveal } from "@/components/motion/Reveal";
import { stable } from "@/lib/stable";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const apple = experience.find((r) => r.id === "apple")!;
const since = `${MONTHS[Number(apple.start.slice(5, 7)) - 1]} ${apple.start.slice(0, 4)}`;

/** My story's six chapters, in their own colours (Narrative.tsx); Now is the six colours of the 1977 mark. */
const HUES = ["#2997ff", "#2fd0c4", "#7bd85a", "#ffb340", "#d77cff"];
const chapterLabel = (kicker: string) => kicker.split(" — ")[1] ?? kicker;

/** Go-arrow in a tile's corner. */
function Go() {
  return (
    <span className="ov-go" aria-hidden>
      <ArrowUpRight size={18} />
    </span>
  );
}

/* ------------------------------------------------------------------ now */
function NowTile() {
  return (
    <Link href="/story#now" className="ov-tile ov-dark ov-now" data-cursor="Open">
      <span className="ov-now-glow" aria-hidden />
      <span className="ov-k">
        <span className="ov-now-dot" aria-hidden />
        Now
      </span>
      <span className="ov-now-mark" aria-hidden>
        <Image src={brandArt.apple.src} alt="" sizes="160px" style={{ width: "100%", height: "auto" }} />
      </span>
      <span className="ov-foot">
        <span className="ov-title">{apple.title}</span>
        <span className="ov-sub">
          Apple · {apple.engagement} · {apple.location} · since {since}
        </span>
      </span>
      <Go />
    </Link>
  );
}

/* ---------------------------------------------------------------- roots */
function RootsTile() {
  return (
    <ThreadLink href="/roots" className="ov-tile ov-roots" data-cursor="Open">
      <span className="ov-roots-img" aria-hidden>
        <Image src={rootsPhotos["kamalavalli-tank"].src} alt="" fill placeholder="blur" sizes="(min-width: 1180px) 26vw, (min-width: 720px) 50vw, 100vw" style={{ objectFit: "cover" }} />
      </span>
      <span className="ov-foot">
        <span className="ov-k ov-roots-k">Woraiyur · Bangalore · Singapore</span>
        <span className="ov-title">Before the work — my roots</span>
      </span>
      <Go />
    </ThreadLink>
  );
}

/* ---------------------------------------------------------------- story */
function StoryTile() {
  return (
    <Link href="/story#chapter-rings" className="ov-tile ov-dark ov-story" data-cursor="Open">
      <span className="ov-k">My story · Chapter rings</span>
      <span className="ov-story-title">From studying intelligence to measuring whether it can be trusted.</span>
      <ol className="ov-chapters" aria-label="Six chapters">
        {profile.narrative.map((b, i) => (
          <li key={b.id} className={b.id === "now" ? "ov-chapter ov-chapter-now" : "ov-chapter"} style={vars({ "--c": HUES[i] ?? "#f5f5f7" })}>
            <span className="ov-chapter-n">{String(i + 1).padStart(2, "0")}</span>
            <span className="ov-chapter-t">{chapterLabel(b.kicker)}</span>
          </li>
        ))}
      </ol>
      <Go />
    </Link>
  );
}

/* --------------------------------------------------------------- career */
const LANES: Kind[] = ["industry", "research", "leadership", "education"];
const present = dataPresent();
const spans = ORDER.map((c) => ({ c, ...spanOf(c, present) }));
const A0 = Math.min(...spans.map((s) => s.a));
const B1 = Math.max(...spans.map((s) => s.b));
/* Two scales, and the axis says so (a break between them): the school years, 2007 to 2021, take the first
   quarter; 2022 on — when the roles begin — the rest, so the work isn't crushed into a sliver at the end. */
const M0 = 2022 * 12;
const SPLIT = 0.26;
const t = (m: number) => (m < M0 ? (SPLIT * (m - A0)) / (M0 - A0) : SPLIT + ((1 - SPLIT) * (m - M0)) / (B1 - M0));
const pct = (m: number) => stable(t(m) * 100, 3);
const firstYear = Math.floor(A0 / 12);
const YEARS = [2008, 2012, 2016, 2022, 2023, 2024, 2025, 2026].filter((y) => y * 12 >= A0 && y * 12 < B1);
/** Each kind's chapters packed into as few rows as they need (overlapping roles side by side, not on top). */
const lanes = LANES.map((k) => {
  const rows: number[] = [];
  const items = spans
    .filter((s) => s.c.kind === k)
    .sort((x, y) => x.a - y.a)
    .map((s) => {
      let r = rows.findIndex((end) => end <= s.a);
      if (r < 0) r = rows.push(0) - 1;
      rows[r] = s.b;
      return { ...s, row: r };
    });
  return { k, rows: rows.length, items };
});
/** Every organisation once, newest first (several NTU roles share one mark). */
const logoKeys = [...new Map([...ORDER].reverse().map((c) => [logos[c.logoKey]?.art ?? c.logoKey, c.logoKey])).values()];

function CareerTile() {
  return (
    <Link href="/story#career" className="ov-tile ov-career" data-cursor="Open">
      <span className="ov-career-head">
        <span className="ov-k">Experience</span>
        <span className="ov-title">
          Every role and school — {N} of them, {firstYear} to now
        </span>
        <span className="ov-lanes-key" aria-hidden>
          {LANES.map((k) => (
            <span key={k} style={vars({ "--c": KIND[k].color })}>
              {KIND[k].label}
            </span>
          ))}
        </span>
      </span>
      <span className="ov-chart" aria-hidden style={vars({ "--split": `${SPLIT * 100}%` })}>
        {lanes.map(({ k, rows, items }) => (
          <span key={k} className="ov-lane" style={vars({ "--rows": rows })}>
            {items.map((s) => (
              <span
                key={s.c.id}
                className={s.c.now ? "ov-bar ov-bar-now" : "ov-bar"}
                style={vars({ "--x": `${pct(s.a)}%`, "--w": `${Math.max(0.8, pct(s.b) - pct(s.a))}%`, "--r": s.row, "--c": KIND[k].color })}
                title={`${s.c.org} — ${s.c.period}`}
              />
            ))}
          </span>
        ))}
        <span className="ov-years">
          {YEARS.map((y) => (
            <span key={y} className={[2012, 2016, 2023, 2025].includes(y) ? "ov-year-minor" : undefined} style={vars({ "--x": `${pct(y * 12)}%` })}>
              {y}
            </span>
          ))}
        </span>
        <span className="ov-break" />
      </span>
      <span className="ov-logos" aria-hidden>
        {logoKeys.map((key) => (
          <CompanyLogo key={key} spec={logos[key]} size={30} maxAspect={2.2} />
        ))}
      </span>
      <Go />
    </Link>
  );
}

/* ------------------------------------------------------------- projects */
function ProjectTile({ p, size }: { p: Project; size: "lg" | "sm" }) {
  const metric = p.metrics?.[0];
  const hue = Number(p.accentHue ?? 220);
  return (
    <Link href={`/work/${p.slug}`} className={`ov-tile ov-proj ov-proj-${size}`} data-cursor="Open">
      <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
        <span className="ov-proj-cover">
          <BrandCover slug={p.slug} hue={hue} live={size === "lg"} plate={size === "lg" ? "clamp(56px, 5.4vw, 112px)" : "clamp(44px, 3.6vw, 80px)"} className="ov-proj-art" />
        </span>
      </ViewTransition>
      <span className="ov-proj-body">
        <span className="ov-meta">
          <span className="chip">{p.kind}</span>
          <span>{p.period}</span>
        </span>
        <ViewTransition name={`title-${p.slug}`} share="morph" default="none">
          <span className="ov-proj-title">{p.shortTitle}</span>
        </ViewTransition>
        <span className="ov-proj-line">{p.tagline}</span>
        {metric && (
          <span className="ov-metric">
            <b>{metric.value}</b>
            <span>{metric.label}</span>
          </span>
        )}
        <span className="ov-org">
          <CompanyLogo spec={logos[p.logoKey]} size={24} maxAspect={2.4} />
          <span>{p.org}</span>
        </span>
      </span>
      <Go />
    </Link>
  );
}

/* ------------------------------------------------------------------ lab */
/** The lab's dial: the context lengths the LLM evaluation actually covered (32K–128K), the needle at 64K. */
function Dial() {
  const ticks = Array.from({ length: 25 }, (_, i) => i);
  const at = (t: number, r: number) => {
    const a = Math.PI * (1 - t);
    return { x: stable(150 + r * Math.cos(a), 2), y: stable(150 - r * Math.sin(a), 2) };
  };
  const needle = at(1 / 3, 104);
  return (
    <svg className="ov-dial" viewBox="0 0 300 168" aria-hidden>
      <path d="M 22 150 A 128 128 0 0 1 278 150" className="ov-dial-track" />
      <path d="M 22 150 A 128 128 0 0 1 86 39.15" className="ov-dial-fill" />
      {ticks.map((i) => {
        const a = at(i / 24, 116);
        const b = at(i / 24, i % 6 === 0 ? 100 : 108);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="ov-dial-tick" />;
      })}
      {["32K", "64K", "96K", "128K"].map((l, i) => {
        const p = at(i / 3, 86);
        return (
          <text key={l} x={p.x} y={p.y} className="ov-dial-label" textAnchor="middle">
            {l}
          </text>
        );
      })}
      <line x1={150} y1={150} x2={needle.x} y2={needle.y} className="ov-dial-needle" />
      <circle cx={150} cy={150} r={7} className="ov-dial-hub" />
    </svg>
  );
}

function LabTile() {
  return (
    <Link href="/lab" className="ov-tile ov-dark ov-lab" data-cursor="Try it">
      <span className="ov-copy">
        <span className="ov-k">Intelligence Lab</span>
        <span className="ov-title-lg">How do you know an AI system actually works?</span>
        <span className="ov-sub">Run a retrieval query, inspect attention weights or downsample a 3D scan.</span>
      </span>
      <Dial />
      <Go />
    </Link>
  );
}

/* ------------------------------------------------------------------ map */
/** The intelligence map in small: its domains in their colours, each skill a point beside its domain. */
function Constellation() {
  const cx = 160;
  const cy = 120;
  const pts = domains.map((d, i) => {
    const a = ((-90 + (i * 360) / domains.length) * Math.PI) / 180;
    return { d, x: cx + 112 * Math.cos(a), y: cy + 84 * Math.sin(a), a };
  });
  return (
    <svg className="ov-const" viewBox="0 0 320 240" aria-hidden>
      {pts.map(({ d, x, y }) => (
        <line key={`l-${d.id}`} x1={cx} y1={cy} x2={stable(x)} y2={stable(y)} stroke={d.color} className="ov-const-spoke" />
      ))}
      {pts.map(({ d, x, y, a }) =>
        skills
          .filter((s) => s.domain === d.id)
          .map((s, j, all) => {
            const t = a + ((j - (all.length - 1) / 2) * 0.32);
            const r = 22 + (j % 3) * 9;
            const sx = stable(x + r * Math.cos(t));
            const sy = stable(y + r * Math.sin(t));
            return (
              <g key={s.id}>
                <line x1={stable(x)} y1={stable(y)} x2={sx} y2={sy} stroke={d.color} className="ov-const-twig" />
                <circle cx={sx} cy={sy} r={2.1} fill={d.color} />
              </g>
            );
          }),
      )}
      {pts.map(({ d, x, y }) => (
        <circle key={`d-${d.id}`} cx={stable(x)} cy={stable(y)} r={6} fill={d.color} className="ov-const-node" />
      ))}
      <circle cx={cx} cy={cy} r={11} className="ov-const-core" />
    </svg>
  );
}

function MapTile() {
  return (
    <Link href="/lab/instruments#skills" className="ov-tile ov-dark ov-map" data-cursor="Explore">
      <span className="ov-copy">
        <span className="ov-k">Intelligence map</span>
        <span className="ov-title-lg">Everything I work with — and where I actually used it.</span>
        <span className="ov-sub">
          {skills.length} skills across {domains.length} domains, wired to the {projects.length} case studies they came from.
        </span>
      </span>
      <Constellation />
      <Go />
    </Link>
  );
}

/**
 * The homepage after the opening: everything at a glance, as one grid of tiles — now, roots, the story, every role
 * and school on one timeline, the seven projects with the number each proved, the Proof lab and the intelligence
 * map. Each tile opens its whole part (on /story), its case study or /roots. Every fact comes from the verified
 * content (experience, projects, skills, profile); nothing is drawn as data that isn't data.
 */
export function Overview() {
  const signatures = ["llm-evaluation-panasonic", "aapred", "human-centred-food-research"];
  const selected = signatures.map((slug) => projects.find((p) => p.slug === slug)!);
  return (
    <section id="overview" data-section="At a glance" className="ov" aria-labelledby="ov-title">
      <div className="container-wide">
        <header className="ov-head">
          <Reveal as="h2" id="ov-title" className="ov-h">Experience and education</Reveal>
          <p className="ov-lead">AI evaluation at Apple and Panasonic R&amp;D. Computer science at NTU. Engineering at DXC.</p>
        </header>
        <div className="ov-grid ov-credentials"><NowTile /><CareerTile /></div>
        <section id="work" className="ov-group" aria-labelledby="signature-title">
          <h3 id="signature-title">Three signature projects</h3>
          <div className="ov-grid ov-signatures">{selected.map((p) => <ProjectTile key={p.slug} p={p} size="lg" />)}</div>
        </section>
        <div className="ov-grid ov-destinations">
          <LabTile />
          <Link href="/research" className="ov-tile ov-reading">
            <span className="ov-k">Research</span><span className="ov-title-lg">What survives a stricter test?</span>
            <span className="ov-sub">Read the AAPred thesis results and the separate GEPBind manuscript record, with the evaluation protocol for each.</span><Go />
          </Link>
          <Link href="/about" className="ov-tile ov-reading">
            <span className="ov-k">About me</span><span className="ov-title-lg">How I approach a problem</span>
            <span className="ov-sub">From defining the first benchmark to teaching someone else how to reproduce it.</span><Go />
          </Link>
          <RootsTile />
        </div>
        <section className="ov-group" aria-labelledby="index-title">
          <h3 id="index-title">Explore the full portfolio</h3>
          <div className="ov-grid ov-remaining">
            <StoryTile /><MapTile />
            {projects.filter((p) => !signatures.includes(p.slug)).map((p) => <ProjectTile key={p.slug} p={p} size="sm" />)}
          </div>
        </section>
      </div>
    </section>
  );
}
