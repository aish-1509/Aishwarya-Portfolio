"use client";

import { useEffect, useRef, useState, ViewTransition, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import { LayoutGroup, motion, AnimatePresence } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/content/projects";
import { experience } from "@/content/experience";
import { domains, skills } from "@/content/skills";
import { logos } from "@/content/logos";
import { BrandCover } from "@/components/ui/BrandCover";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { useMediaQuery } from "@/lib/useEnhancedMotion";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
type Arrangement = "time" | "discipline";

/* Verified months: each project's span is the role it was done in (experience.ts). */
const month = (s: string) => {
  const [y, m] = s.split("-").map(Number);
  return y * 12 + m - 1;
};
const SPANS = new Map(
  projects.map((p) => {
    const r = experience.find((x) => x.project === p.slug);
    const a = r ? month(r.start) : 0;
    return [p.slug, { a, b: r ? month(r.end ?? r.start) : a }];
  }),
);
const M0 = Math.min(...[...SPANS.values()].map((s) => s.a));
const M1 = Math.max(...[...SPANS.values()].map((s) => s.b)) + 1;
const pct = (m: number) => `${(((m - M0) / (M1 - M0)) * 100).toFixed(3)}%`;
const YEARS = Array.from({ length: Math.floor(M1 / 12) - Math.ceil(M0 / 12) + 1 }, (_, i) => Math.ceil(M0 / 12) + i).filter((y) => y * 12 > M0);

const ORDER = [...projects].sort((p, q) => SPANS.get(p.slug)!.a - SPANS.get(q.slug)!.a);
const TICKET = 164; // px

/** Lanes for a track `w` px wide: neither tickets nor spans ever overlap within a lane. */
function lanes(w: number) {
  const months = (TICKET + 12) / (w / (M1 - M0));
  const lane = new Map<string, number>();
  const busy: number[] = [];
  ORDER.forEach((p) => {
    const s = SPANS.get(p.slug)!;
    const until = Math.max(s.b + 1, s.a + months);
    let k = busy.findIndex((u) => u <= s.a);
    if (k < 0) k = busy.length;
    busy[k] = until;
    lane.set(p.slug, k);
  });
  return { lane, count: Math.max(...lane.values()) + 1 };
}

/* Disciplines come from each project's own kind. */
const DISCIPLINES = [
  { id: "research", label: "Research", kinds: ["Research", "Research / Human-centred"] },
  { id: "evaluation", label: "AI evaluation", kinds: ["AI Evaluation"] },
  { id: "vision", label: "Computer vision", kinds: ["Computer Vision"] },
  { id: "engineering", label: "Engineering & product", kinds: ["Full-stack", "Engineering", "Product"] },
];

/* The domain lens: a project belongs to a domain when one of that domain's skills was used in it (skills.ts). */
const IN_DOMAIN = new Map(domains.map((d) => [d.id, new Set(skills.filter((s) => s.domain === d.id).flatMap((s) => s.projects))]));
const LENSES = domains.filter((d) => (IN_DOMAIN.get(d.id)?.size ?? 0) > 0);

// Fixed names (locale formatting differs between engines — server and browser must render the same text).
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const label = (m: number) => `${MONTHS[m % 12]} ${Math.floor(m / 12)}`;

function Ticket({ p, arrangement, lane, lit, onPreview, preview, previewable }: { p: Project; arrangement: Arrangement; lane: number; lit: boolean; onPreview: (slug: string) => void; preview: string; previewable: boolean }) {
  const s = SPANS.get(p.slug)!;
  const style =
    arrangement === "time"
      ? vars({ left: pct(s.a), top: `calc(${lane} * var(--lane))`, "--spanf": ((s.b - s.a + 1) / (M1 - M0)).toFixed(4), "--hue": p.accentHue ?? 210 })
      : vars({ "--hue": p.accentHue ?? 210 });
  return (
    <motion.li layout layoutId={`ticket-${p.slug}`} transition={{ type: "spring", stiffness: 260, damping: 30 }} className="wa-ticket-wrap" style={style} data-lit={lit || undefined}>
      <Link
        href={`/work/${p.slug}`}
        className="wa-ticket"
        aria-current={preview === p.slug ? "true" : undefined}
        onPointerEnter={(e) => e.pointerType === "mouse" && onPreview(p.slug)}
        onFocus={() => onPreview(p.slug)}
        onClick={(e) => {
          // Touch: the first tap shows the label, the second opens the case study.
          const pe = e.nativeEvent as unknown as globalThis.PointerEvent;
          if (previewable && pe.pointerType === "touch" && preview !== p.slug) {
            e.preventDefault();
            onPreview(p.slug);
          }
        }}
      >
        {arrangement === "time" && <span className="wa-span" aria-hidden />}
        <span className="wa-ticket-kind">{p.kind}</span>
        <span className="wa-ticket-title">{p.shortTitle}</span>
        <span className="wa-ticket-when tabular-nums">{s.b === s.a ? label(s.a) : `${label(s.a)} – ${label(s.b)}`}</span>
      </Link>
    </motion.li>
  );
}

/**
 * The work, as an exhibition you can rearrange. Lay it out over time — every
 * project as the span it actually ran, so overlaps are visible — or by
 * discipline; shine a domain lens on it to see which projects a skill set ran
 * through. The label beside it reads out whichever piece you're looking at.
 */
export function WorkAtlas() {
  const [arrangement, setArrangement] = useState<Arrangement>("time");
  const [lens, setLens] = useState<string | null>(null);
  const [preview, setPreview] = useState(ORDER[ORDER.length - 1].slug);
  const narrow = useMediaQuery("(max-width: 767px)");
  const [trackW, setTrackW] = useState(1200);
  const trackRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTrackW(el.clientWidth || 1200));
    ro.observe(el);
    return () => ro.disconnect();
  }, [narrow, arrangement]);
  const L = lanes(trackW);
  const p = projects.find((x) => x.slug === preview)!;
  const lit = (slug: string) => !lens || IN_DOMAIN.get(lens)!.has(slug);
  const arr: Arrangement = narrow ? "discipline" : arrangement;

  const onArrangeKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const next = arrangement === "time" ? "discipline" : "time";
    setArrangement(next);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-arrange="${next}"]`)?.focus());
  };

  return (
    <div className="wa">
      <div className="wa-controls">
        {!narrow && (
          <div className="wa-arrange" role="radiogroup" aria-label="Arrange the work" onKeyDown={onArrangeKey}>
            {(["time", "discipline"] as const).map((a) => (
              <button key={a} type="button" role="radio" aria-checked={arrangement === a} tabIndex={arrangement === a ? 0 : -1} data-arrange={a} onClick={() => setArrangement(a)}>
                {arrangement === a && <motion.span layoutId="wa-arrange-pill" className="wa-pill" transition={{ type: "spring", bounce: 0.18, duration: 0.45 }} />}
                <span className="relative">{a === "time" ? "Over time" : "By discipline"}</span>
              </button>
            ))}
          </div>
        )}
        <div className="wa-lens" role="group" aria-label="Shine a skill domain on the work">
          <span className="wa-lens-k" aria-hidden>
            Lens
          </span>
          {LENSES.map((d) => (
            <button key={d.id} type="button" aria-pressed={lens === d.id} style={vars({ "--dom": d.color })} onClick={() => setLens(lens === d.id ? null : d.id)}>
              <span className="wa-dot" aria-hidden />
              {d.label} <span className="wa-count">{IN_DOMAIN.get(d.id)!.size}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="wa-body">
        <LayoutGroup id="wa">
          {arr === "time" ? (
            <div className="wa-field wa-time" style={vars({ "--lanes": L.count })}>
              <div className="wa-axis" aria-hidden>
                {YEARS.map((y) => (
                  <span key={y} className="wa-year" style={{ left: pct(y * 12) }}>
                    {y}
                  </span>
                ))}
              </div>
              <ul ref={trackRef} className="wa-track" aria-label="Projects over time, earliest first">
                {ORDER.map((x) => (
                  <Ticket key={x.slug} p={x} arrangement="time" lane={L.lane.get(x.slug) ?? 0} lit={lit(x.slug)} onPreview={setPreview} preview={preview} previewable={!narrow} />
                ))}
              </ul>
            </div>
          ) : (
            <div className="wa-field wa-columns">
              {DISCIPLINES.map((d) => {
                const list = ORDER.filter((x) => d.kinds.includes(x.kind));
                return (
                  <section key={d.id} className="wa-col" aria-label={d.label}>
                    <h3 className="wa-col-h">
                      {d.label} <span className="wa-count">{list.length}</span>
                    </h3>
                    <ul>
                      {list.map((x) => (
                        <Ticket key={x.slug} p={x} arrangement="discipline" lane={0} lit={lit(x.slug)} onPreview={setPreview} preview={preview} previewable={!narrow} />
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </LayoutGroup>

        <aside className="wa-label" aria-live="polite" aria-label="About this project">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={p.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
              <Link href={`/work/${p.slug}`} className="wa-cover" aria-label={`${p.shortTitle} — open the case study`}>
                <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
                  <div className="wa-cover-frame">
                    <BrandCover slug={p.slug} hue={Number(p.accentHue ?? 210)} plate="clamp(44px, 3.6vw, 60px)" className="aspect-[16/10] w-full" />
                  </div>
                </ViewTransition>
              </Link>
              <p className="wa-label-k">
                <CompanyLogo spec={logos[p.logoKey]} size={22} /> {p.org}
              </p>
              <h3 className="wa-label-title">{p.title}</h3>
              <p className="wa-label-text pretty">{p.summary}</p>
              {p.metrics && (
                <dl className="wa-metrics">
                  {p.metrics.slice(0, 3).map((m) => (
                    <div key={m.label}>
                      <dt>{m.label}</dt>
                      <dd className="tabular-nums">{m.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <Link href={`/work/${p.slug}`} className="wa-open">
                Open the case study <ArrowUpRight size={16} aria-hidden />
              </Link>
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
}
