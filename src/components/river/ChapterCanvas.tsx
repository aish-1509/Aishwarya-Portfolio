"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { animate, AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Link2, X } from "lucide-react";
import { chapterById, KIND, linksOf, projectsOf, skillsOf, type Chapter } from "@/content/career";
import { domainById, skillById } from "@/content/skills";
import { logos } from "@/content/logos";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { BrandCover } from "@/components/ui/BrandCover";
import { Motif } from "@/components/career/Motif";
import { toast } from "@/components/fx/Toaster";
import { LO, N, NEWEST, ORDER, datesOf, duration, indexOf, kickerOf, precisionOf, spanOf } from "@/components/river/time";
import { chapterHref, useRiver } from "@/components/river/store";
import { SchoolDetail, SchoolMarks } from "@/components/river/ChapterSchool";
import { useLowPower } from "@/lib/useEnhancedMotion";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const SHARED = ["logo", "kicker", "title", "org"] as const;
const SCROLL_KEY = "river-canvas-scroll";
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
const SURFACE = { type: "spring" as const, visualDuration: 0.62, bounce: 0 };

type Phase = "in" | "open" | "out";

const readScroll = (): Record<string, number> => {
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_KEY) || "{}");
  } catch {
    return {};
  }
};

/* ------------------------------------------------------- the page */

function MiniTime({ c, present, hi }: { c: Chapter; present: number; hi: number }) {
  const W = 1000;
  const x = (m: number) => ((m - LO) / (hi - LO)) * W;
  const me = spanOf(c, present);
  const years: number[] = [];
  for (let y = Math.ceil(LO / 12); y * 12 <= hi; y++) years.push(y);
  return (
    <figure className="ch-mini">
      <svg viewBox={`0 0 ${W} 64`} preserveAspectRatio="none" aria-hidden>
        {years.map((y) => (
          <line key={y} x1={x(y * 12)} x2={x(y * 12)} y1="6" y2="46" className="ch-mini-tick" vectorEffect="non-scaling-stroke" />
        ))}
        {ORDER.map((o, k) => {
          const s = spanOf(o, present);
          const on = o.id === c.id;
          return (
            <line
              key={o.id}
              x1={x(s.a)}
              x2={Math.max(x(s.b), x(s.a) + 4)}
              y1={10 + (k % 7) * 5}
              y2={10 + (k % 7) * 5}
              className={on ? "ch-mini-on" : "ch-mini-off"}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
        <rect x={x(me.a)} width={Math.max(4, x(me.b) - x(me.a))} y="4" height="46" className="ch-mini-band" />
      </svg>
      <div className="ch-mini-years" aria-hidden>
        {years
          // Every other year, counted back from this one, so the newest is always labelled and labels never crowd.
          .filter((y) => (years[years.length - 1] - y) % 2 === 0)
          .map((y) => (
            <span key={y} style={{ left: `${(x(y * 12) / W) * 100}%` }}>
              {y}
            </span>
          ))}
      </div>
      <figcaption className="sr-only">
        {c.org}, {datesOf(c)}, shown among all {N} chapters from {Math.ceil(LO / 12)} to now.
      </figcaption>
    </figure>
  );
}

function Page({ c, present, hi, onGo }: { c: Chapter; present: number; hi: number; onGo: (id: string) => void }) {
  const k = indexOf(c.id);
  const older = k > 0 ? ORDER[k - 1] : null;
  const newer = k < NEWEST ? ORDER[k + 1] : null;
  const dur = duration(c, present);
  const skills = skillsOf(c);
  const byDomain = [...new Set(skills.map((s) => s.domain))].map((d) => ({ d: domainById(d), list: skills.filter((s) => s.domain === d) }));
  const related = linksOf(c.id).map((l) => ({ other: chapterById(l.a === c.id ? l.b : l.a)!, link: l }));
  const projects = projectsOf(c);
  return (
    <article className="ch-page" aria-labelledby="ch-title">
      <section className="ch-hero">
        <span className="ch-logo" data-shared="logo">
          <CompanyLogo spec={logos[c.logoKey]} size={76} maxAspect={2.4} />
        </span>
        <p className="ch-kicker tabular-nums" data-shared="kicker">
          <span className="rv-dot" aria-hidden />
          {kickerOf(c)}
        </p>
        <h2 id="ch-title" className="ch-title" data-shared="title" tabIndex={-1}>
          {c.title}
        </h2>
        <p className="ch-org" data-shared="org">
          {c.org}
        </p>
        {c.engagement && (
          <p className="ch-eng" data-enter>
            {c.engagement}
          </p>
        )}
        {!!c.tags?.length && (
          <ul className="ch-tags" aria-label="Focus" data-enter>
            {c.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="ch-figure" data-enter aria-label="Headline">
        <p className="ch-figure-n tabular-nums">{c.figure.text}</p>
        <p className="ch-figure-cap">{c.figure.caption}</p>
      </section>

      <dl className="ch-glance" data-enter>
        <div>
          <dt>Dates</dt>
          <dd className="tabular-nums">{datesOf(c)}</dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd className="tabular-nums">
            {dur.long}
            {precisionOf(c) === "year" && <small> — dated to the year</small>}
          </dd>
        </div>
        <div>
          <dt>Where</dt>
          <dd>{c.location}</dd>
        </div>
        <div>
          <dt>Kind</dt>
          <dd>{KIND[c.kind].label}</dd>
        </div>
        <div>
          <dt>Chapter</dt>
          <dd className="tabular-nums">
            {k + 1} of {N}
          </dd>
        </div>
      </dl>

      {c.summary && (
        <p className="ch-summary pretty" data-enter>
          {c.summary}
        </p>
      )}

      {c.school && <SchoolMarks marks={c.school.marks} />}

      {(c.highlights.length > 0 || c.facts.length > 0) && (
        <div className="ch-grid" data-enter>
          {c.highlights.length > 0 && (
            <section className="ch-sec">
              <h3 className="ch-h">{c.kind === "education" ? "Highlights" : "What I did"}</h3>
              <ol className="ch-list">
                {c.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ol>
            </section>
          )}
          {c.facts.length > 0 && (
            <section className="ch-sec">
              <h3 className="ch-h">{c.school ? "On the record" : "Verified results"}</h3>
              <dl className="ch-facts">
                {c.facts.map((f) => (
                  <div key={f.label}>
                    <dd className="tabular-nums">{f.value}</dd>
                    <dt>{f.label}</dt>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      )}

      {c.school && <SchoolDetail record={c.school} />}

      {(byDomain.length > 0 || !!c.school?.skills?.length) && (
        <section className="ch-sec" data-enter>
          <h3 className="ch-h">Skills &amp; methods</h3>
          <div className="ch-skills">
            {byDomain.map(({ d, list }) => (
              <div key={d.id} className="ch-skill-group" style={vars({ "--dom": d.color })}>
                <p className="ch-skill-domain">{d.label}</p>
                <ul>
                  {list.map((s) => (
                    <li key={s.id}>
                      <Link href={`/experience#skill-${s.id}`} className="ch-skill" title={`Every chapter that used ${s.label}`}>
                        {s.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {!!c.school?.skills?.length && (
              <div className="ch-skill-group" style={vars({ "--dom": c.palette[0] })}>
                <p className="ch-skill-domain">As my record lists them</p>
                <ul>
                  {c.school.skills.map((s) => (
                    <li key={s}>
                      <span className="ch-skill">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {projects.map((p) => (
        <section key={p.slug} className="ch-sec" data-enter>
          <h3 className="ch-h">{c.kind === "education" ? "Final-year project" : "Case study"}</h3>
          <Link href={`/work/${p.slug}`} className="ch-case" data-cursor="Read">
            <BrandCover slug={p.slug} hue={Number(p.accentHue ?? 220)} className="ch-case-cover" plate="clamp(40px, 5vw, 60px)" />
            <span className="ch-case-text">
              <span className="ch-case-kind">{p.kind}</span>
              <span className="ch-case-title">{p.shortTitle}</span>
              <span className="ch-case-tag">{p.tagline}</span>
              {!!p.metrics?.length && (
                <span className="ch-case-metrics">
                  {p.metrics.slice(0, 3).map((m) => (
                    <span key={m.label}>
                      <b className="tabular-nums">{m.value}</b> {m.label}
                    </span>
                  ))}
                </span>
              )}
              <span className="ch-case-cta">
                Read the case study <ArrowUpRight size={16} aria-hidden />
              </span>
            </span>
          </Link>
        </section>
      ))}

      <section className="ch-sec" data-enter>
        <h3 className="ch-h">Where it sits in time</h3>
        <MiniTime c={c} present={present} hi={hi} />
      </section>

      {related.length > 0 && (
        <section className="ch-sec" data-enter>
          <h3 className="ch-h">Related</h3>
          <ul className="ch-related">
            {related.map(({ other, link }) => (
              <li key={other.id}>
                <button type="button" onClick={() => onGo(other.id)} style={vars({ "--kind": KIND[other.kind].color })}>
                  <CompanyLogo spec={logos[other.logoKey]} size={28} maxAspect={2.2} />
                  <span>
                    <b>{other.short.replace("\n", " ")}</b>
                    <small>{link.skills.length ? link.skills.map((s) => skillById(s)?.label).join(" · ") : "the same final-year project"}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="ch-pager" aria-label="Neighbouring chapters" data-enter>
        {older ? (
          <button type="button" onClick={() => onGo(older.id)} className="ch-pager-btn">
            <span className="ch-pager-dir">
              <ArrowLeft size={16} aria-hidden /> Older
            </span>
            <span className="ch-pager-name">{older.org}</span>
            <span className="ch-pager-meta tabular-nums">{datesOf(older)}</span>
          </button>
        ) : (
          <span />
        )}
        {newer ? (
          <button type="button" onClick={() => onGo(newer.id)} className="ch-pager-btn ch-pager-next">
            <span className="ch-pager-dir">
              Newer <ArrowRight size={16} aria-hidden />
            </span>
            <span className="ch-pager-name">{newer.org}</span>
            <span className="ch-pager-meta tabular-nums">
              {c.school?.next?.id === newer.id ? `${c.school.next.line} · ${datesOf(newer)}` : datesOf(newer)}
            </span>
          </button>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}

/* ---------------------------------------------------- the canvas */

/**
 * "Inspect the chapter": the card becomes the chapter. A clip window grows
 * from the card's rectangle to the screen; inside it the card's own surface
 * (a clone, so the first frame is the card exactly) fades into the chapter's
 * atmosphere while its logo, kicker, title and organisation fly to their
 * places at their new size — their line measures matched in em, so the words
 * break the same way in flight. The rest of the page arrives behind them.
 * Closing reverses it into whichever chapter's card you're on now.
 *
 * A dialog: focus moves in and is trapped, the page behind is inert, Escape
 * and Back close it, the URL (/story?chapter=…) opens it directly.
 */
export function ChapterCanvas() {
  const r = useRiver();
  const { open, arrival, origin, closeChapter, openChapter, recede, calm, present, hi, go } = r;
  const lenis = useLenis();
  const lowPower = useLowPower();

  // `shown` lags `open` while the canvas is closing.
  const [shown, setShown] = useState<string | null>(open);
  const [phase, setPhase] = useState<Phase>("in");
  const [dir, setDir] = useState(1);
  const [prev, setPrev] = useState(open);
  if (open !== prev) {
    setPrev(open);
    if (open && !shown) {
      setShown(open);
      setPhase("in");
    } else if (open && shown && open !== shown) {
      setDir(indexOf(open) >= indexOf(shown) ? 1 : -1);
      setShown(open);
    } else if (open && shown && open === shown && phase === "out") setPhase("in");
    else if (!open && shown) setPhase("out");
  }

  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const pendingFocus = useRef<HTMLElement | null>(null);
  const [motifOn, setMotifOn] = useState(false);
  const c = shown ? chapterById(shown) : null;

  /* ---- the page behind: inert, still, not scrollable ---- */
  const active = !!shown;
  useEffect(() => {
    if (!active) return;
    const marked: Element[] = [];
    [...document.body.children].forEach((el) => {
      if (el === root.current?.parentElement || el.contains(root.current) || el.classList.contains("cursor-layer") || el.tagName === "SCRIPT") return;
      if (!el.hasAttribute("inert")) {
        el.setAttribute("inert", "");
        marked.push(el);
      }
    });
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    html.setAttribute("data-canvas-open", "");
    lenis?.stop();
    return () => {
      marked.forEach((el) => el.removeAttribute("inert"));
      html.style.overflow = prevOverflow;
      html.removeAttribute("data-canvas-open");
      lenis?.start();
      const f = pendingFocus.current;
      pendingFocus.current = null;
      f?.focus({ preventScroll: true });
    };
  }, [active, lenis]);

  const cardFor = (id: string) => document.querySelector<HTMLElement>(`.rv-card[data-chapter="${CSS.escape(id)}"]`);
  const viewport = () => ({ w: window.innerWidth, h: window.innerHeight });
  const insetOf = (rect: DOMRect, radius: number) => {
    const { w, h } = viewport();
    return `inset(${rect.top.toFixed(1)}px ${(w - rect.right).toFixed(1)}px ${(h - rect.bottom).toFixed(1)}px ${rect.left.toFixed(1)}px round ${radius}px)`;
  };
  const FULL = "inset(0px 0px 0px 0px round 0px)";

  /** A copy of the card's surface and the parts of it that don't fly — so its first (and last) frame is the card. */
  const makeGhost = (card: HTMLElement) => {
    const rect = card.getBoundingClientRect();
    const g = card.cloneNode(true) as HTMLElement;
    g.removeAttribute("data-k");
    g.removeAttribute("data-chapter");
    g.removeAttribute("data-canvas");
    g.setAttribute("aria-hidden", "true");
    g.setAttribute("inert", "");
    g.classList.add("ch-ghost");
    // The card's size comes from its gallery's variables; outside the gallery the copy needs it stated.
    Object.assign(g.style, { transform: "none", left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, opacity: "1", visibility: "visible", zIndex: "1" });
    g.querySelectorAll<HTMLElement>("[data-shared]").forEach((el) => (el.style.visibility = "hidden"));
    g.querySelector<HTMLElement>(".rv-card-tilt")?.style.setProperty("transform", "none");
    g.querySelector(".rv-card-shadow")?.remove();
    sheet.current?.insertBefore(g, scroller.current);
    return g;
  };

  /** Per shared element: where it is on the card, where it is on the page, and the scale between. */
  const pairs = (card: HTMLElement) =>
    SHARED.map((key) => {
      const src = card.querySelector<HTMLElement>(`[data-shared="${key}"]`);
      const dst = root.current?.querySelector<HTMLElement>(`.ch-page [data-shared="${key}"]`);
      return src && dst ? { key, src, dst } : null;
    }).filter((p): p is { key: (typeof SHARED)[number]; src: HTMLElement; dst: HTMLElement } => !!p);

  const scaleOf = (key: string, src: HTMLElement, dst: HTMLElement, sr: DOMRect, dr: DOMRect) =>
    key === "logo" ? sr.height / Math.max(1, dr.height) : parseFloat(getComputedStyle(src).fontSize) / Math.max(1, parseFloat(getComputedStyle(dst).fontSize));

  /* ---- transitions: each runs to its end; only a newer one (or unmounting) interrupts it ---- */
  const running = useRef<{ stop: () => void; finished?: Promise<unknown> }[]>([]);
  const ghostRef = useRef<HTMLElement | null>(null);
  const gen = useRef(0);
  const stopAll = () => {
    running.current.forEach((a) => a.stop()); // Motion commits the current value, so the next flight starts from here
    running.current = [];
    ghostRef.current?.remove();
    ghostRef.current = null;
  };
  useEffect(() => () => stopAll(), []);
  /** Resolve when the flights that define the transition have landed — or after `ms`, whichever is first. */
  const whenLanded = (key: { finished?: Promise<unknown> }[], ms: number, then: () => void) => {
    const g = ++gen.current;
    let fired = false;
    const fire = () => {
      if (fired || g !== gen.current) return;
      fired = true;
      then();
    };
    Promise.all(key.map((a) => a.finished)).then(fire, fire);
    window.setTimeout(fire, ms);
  };
  const track = <T extends { stop: () => void }>(a: T) => {
    running.current.push(a);
    return a;
  };

  /* ---- arriving ---- */
  useLayoutEffect(() => {
    if (!shown || phase !== "in") return;
    const el = root.current;
    const sh = sheet.current;
    if (!el || !sh) return;
    stopAll();
    if (!el.contains(document.activeElement)) restoreFocus.current = (document.activeElement as HTMLElement | null) ?? null;
    const card = arrival === "card" ? origin.current ?? cardFor(shown) : null;
    const enter = [...el.querySelectorAll<HTMLElement>(".ch-page [data-enter], .ch-bar")];
    // A previous flight may have been interrupted: start from rest.
    el.querySelectorAll<HTMLElement>(".ch-page [data-shared], .ch-page > *, .ch-page [data-enter], .ch-bar").forEach((n) => {
      n.style.transform = "";
      n.style.opacity = "";
    });
    if (!calm) enter.forEach((n) => (n.style.opacity = "0"));
    const done = () => {
      setPhase("open");
      setMotifOn(true);
      requestAnimationFrame(() => el.querySelector<HTMLElement>("#ch-title")?.focus({ preventScroll: true }));
    };

    if (calm || !card) {
      // Deep link, Back/Forward, or calm: the canvas fades in where it is.
      const saved = readScroll()[shown];
      if (scroller.current && saved && arrival === "fade") scroller.current.scrollTop = saved;
      sh.style.clipPath = FULL;
      // Arriving by URL: the night veil is already up, so the sheet is simply there and only its words arrive.
      const veiled = document.documentElement.getAttribute("data-deeplink") === "chapter";
      document.documentElement.removeAttribute("data-deeplink");
      if (backdrop.current) backdrop.current.style.opacity = "1";
      if (calm) {
        el.style.opacity = "1";
        done();
        return;
      }
      const key = [veiled ? null : track(animate(el, { opacity: [0, 1] }, { duration: 0.32, ease: EASE_OUT }))].filter((a): a is NonNullable<typeof a> => !!a);
      if (veiled) el.style.opacity = "1";
      enter.forEach((n, i) =>
        i < 6 ? track(animate(n, { opacity: [0, 1], y: [10, 0] }, { duration: 0.45, delay: 0.05 + i * 0.04, ease: EASE_OUT })) : (n.style.opacity = ""),
      );
      whenLanded(key, 420, done);
      return;
    }

    // From the card.
    card.querySelector<HTMLElement>(".rv-card-tilt")?.style.setProperty("transform", "none");
    const cardRect = card.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(card.querySelector(".rv-card-surface") ?? card).borderTopLeftRadius) || 26;
    // Match each flying text's line measure (in em) to the card's, so it wraps identically in flight.
    const ps = pairs(card);
    ps.forEach(({ key, src, dst }) => {
      if (key === "logo") return;
      const em = src.getBoundingClientRect().width / parseFloat(getComputedStyle(src).fontSize);
      dst.style.maxWidth = `${(em + 0.05).toFixed(2)}em`;
      if (key === "title") {
        dst.style.fontSize = "";
        const avail = (scroller.current?.querySelector(".ch-hero")?.clientWidth ?? window.innerWidth) - 2;
        const base = parseFloat(getComputedStyle(dst).fontSize);
        dst.style.fontSize = `${Math.min(base, avail / (em + 0.05)).toFixed(1)}px`;
      }
    });
    const ghost = makeGhost(card);
    ghostRef.current = ghost;
    card.setAttribute("data-canvas", "");
    sh.style.clipPath = insetOf(cardRect, radius);
    el.style.opacity = "1";

    const key: { stop: () => void; finished?: Promise<unknown> }[] = [];
    ps.forEach(({ key: k, src, dst }) => {
      const sr = src.getBoundingClientRect();
      const dr = dst.getBoundingClientRect();
      const sc = scaleOf(k, src, dst, sr, dr);
      dst.style.transformOrigin = "0 0";
      key.push(track(animate(dst, { x: [sr.left - dr.left, 0], y: [sr.top - dr.top, 0], scale: [sc, 1] }, SURFACE)));
    });
    key.push(track(animate(sh, { clipPath: [insetOf(cardRect, radius), FULL] }, SURFACE)));
    const fade = track(animate(ghost, { opacity: [1, 0] }, { duration: 0.26, ease: EASE_OUT }));
    fade.finished.then(() => {
      if (ghostRef.current === ghost) {
        ghost.remove();
        ghostRef.current = null;
      }
    });
    if (backdrop.current) track(animate(backdrop.current, { opacity: [0, 1] }, { duration: 0.45, ease: EASE_OUT }));
    track(animate(recede, 1, { type: "spring", stiffness: 150, damping: 26 }));
    enter.forEach((n, i) => track(animate(n, { opacity: [0, 1], y: [18, 0] }, { duration: 0.5, delay: 0.2 + Math.min(i, 7) * 0.045, ease: EASE_OUT })));
    whenLanded(key, 1100, done);
    // Runs once per arrival; everything else is read live.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown && phase === "in" ? shown : null]);

  /* ---- leaving ---- */
  useLayoutEffect(() => {
    if (!shown || phase !== "out") return;
    const el = root.current;
    const sh = sheet.current;
    if (!el || !sh) return;
    // Interrupting an arrival? Its flights stop where they are and fly home from there.
    stopAll();
    setMotifOn(false);
    try {
      const all = readScroll();
      all[shown] = scroller.current?.scrollTop ?? 0;
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify(all));
    } catch {}
    const card = cardFor(shown);
    const finish = () => {
      ghostRef.current?.remove();
      ghostRef.current = null;
      document.querySelectorAll(".rv-card[data-canvas]").forEach((n) => n.removeAttribute("data-canvas"));
      setShown(null);
      setPhase("in");
      // Focus returns to where the story was left: this chapter's card, else whatever opened it.
      const back = restoreFocus.current;
      const own = card && card.getBoundingClientRect().width > 0 ? card.querySelector<HTMLElement>(".rv-inspect") : null;
      // Focused once the page behind is no longer inert (see the effect above) — not before, or it can't take focus.
      pendingFocus.current = own ?? (back && back.isConnected && back.offsetParent !== null ? back : document.querySelector<HTMLElement>(".rv-stage"));
    };
    const visible = card && card.getBoundingClientRect().width > 0;
    if (calm || !visible) {
      if (calm) {
        recede.set(0);
        finish();
        return;
      }
      const key = [track(animate(el, { opacity: 0 }, { duration: 0.24, ease: EASE_OUT }))];
      track(animate(recede, 0, { duration: 0.3 }));
      whenLanded(key, 320, finish);
      return;
    }

    // The gallery is already at this chapter (the canvas moves it); hide its card and fly home.
    document.querySelectorAll(".rv-card[data-canvas]").forEach((n) => n !== card && n.removeAttribute("data-canvas"));
    card.setAttribute("data-canvas", "");
    card.querySelector<HTMLElement>(".rv-card-tilt")?.style.setProperty("transform", "none");
    const cardRect = card.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(card.querySelector(".rv-card-surface") ?? card).borderTopLeftRadius) || 26;
    const ps = pairs(card);
    ps.forEach(({ key: k, src, dst }) => {
      if (k === "logo") return;
      const em = src.getBoundingClientRect().width / parseFloat(getComputedStyle(src).fontSize);
      dst.style.maxWidth = `${(em + 0.05).toFixed(2)}em`;
    });
    const ghost = makeGhost(card);
    ghostRef.current = ghost;
    ghost.style.opacity = "0";
    el.querySelectorAll<HTMLElement>(".ch-page [data-enter], .ch-bar, .ch-page > :not(.ch-hero)").forEach((n) => track(animate(n, { opacity: 0 }, { duration: 0.16, ease: EASE_OUT })));
    const key: { stop: () => void; finished?: Promise<unknown> }[] = [];
    ps.forEach(({ key: k, src, dst }) => {
      // From where the page element is now — scrolled, or mid-flight: undo its current transform to find its resting box.
      const sr = src.getBoundingClientRect();
      const dr = dst.getBoundingClientRect();
      const t = getComputedStyle(dst).transform;
      const m = new DOMMatrixReadOnly(t === "none" ? undefined : t);
      const restLeft = dr.left - m.e;
      const restTop = dr.top - m.f;
      const restH = dr.height / (m.a || 1);
      const sc = k === "logo" ? sr.height / Math.max(1, restH) : parseFloat(getComputedStyle(src).fontSize) / Math.max(1, parseFloat(getComputedStyle(dst).fontSize));
      dst.style.transformOrigin = "0 0";
      key.push(track(animate(dst, { x: sr.left - restLeft, y: sr.top - restTop, scale: sc }, SURFACE)));
    });
    const clipNow = getComputedStyle(sh).clipPath;
    key.push(track(animate(sh, { clipPath: [clipNow === "none" ? FULL : clipNow, insetOf(cardRect, radius)] }, SURFACE)));
    track(animate(ghost, { opacity: [0, 1] }, { duration: 0.3, delay: 0.26, ease: EASE_OUT }));
    if (backdrop.current) track(animate(backdrop.current, { opacity: 0 }, { duration: 0.5, delay: 0.1, ease: EASE_OUT }));
    track(animate(recede, 0, { type: "spring", stiffness: 150, damping: 26 }));
    whenLanded(key, 1100, finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown && phase === "out" ? shown : null]);

  /* ---- moving between chapters inside the canvas ---- */
  const goTo = (id: string) => {
    if (id === shown) return;
    openChapter(id);
    scroller.current?.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  };
  useEffect(() => {
    if (!shown || phase !== "open") return;
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("#ch-title")?.focus({ preventScroll: true }));
  }, [shown, phase]);

  /* ---- keys: Escape closes, ←/→ move, Tab stays inside ---- */
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (e.key === "Escape") {
        e.preventDefault();
        closeChapter();
      } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !t?.closest("input, textarea, select")) {
        const k = indexOf(shown) + (e.key === "ArrowRight" ? 1 : -1);
        if (k >= 0 && k <= NEWEST) {
          e.preventDefault();
          goTo(ORDER[k].id);
        }
      } else if (e.key === "Tab" && root.current) {
        const f = [...root.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((n) => n.offsetParent !== null);
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !root.current.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !root.current.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // goTo reads live state; re-binding per chapter is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, closeChapter]);

  // If the gallery isn't settled on this chapter (e.g. a deep link), put it there — closing lands on its card.
  useEffect(() => {
    if (shown) go(indexOf(shown), { instant: true });
  }, [shown, go]);

  // The motif is the chapter's opening scene: as the page scrolls on, it gives way to the words over it.
  useEffect(() => {
    const sc = scroller.current;
    const el = root.current;
    if (!shown || !sc || !el) return;
    const onScroll = () => el.style.setProperty("--ch-read", Math.min(1, sc.scrollTop / (window.innerHeight * 0.5)).toFixed(3));
    onScroll();
    sc.addEventListener("scroll", onScroll, { passive: true });
    return () => sc.removeEventListener("scroll", onScroll);
  }, [shown]);

  // The motif sits behind the page; hand it the pointer so it still responds.
  const forward = (type: string, e: { clientX: number; clientY: number; pointerType: string }) => {
    const host = root.current?.querySelector(".ch-motif");
    if (!host || e.pointerType === "touch") return;
    host.dispatchEvent(new PointerEvent(type, { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType }));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + chapterHref(shown!));
      toast("Link to this chapter copied");
    } catch {
      toast("Couldn’t copy — the address bar has the link");
    }
  };

  if (!c || typeof document === "undefined") return null;
  const k = indexOf(c.id);
  return createPortal(
    <div
      ref={root}
      onPointerMove={(e) => forward("pointermove", e)}
      onPointerLeave={(e) => forward("pointerleave", e)}
      className="ch-root"
      data-chapter={c.id}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ch-title"
      data-phase={phase}
      data-calm={calm || undefined}
      style={vars({ "--ch-c0": c.palette[0], "--ch-c1": c.palette[1], "--ch-c2": c.palette[2], "--kind": KIND[c.kind].color, opacity: 0 })}
    >
      <div ref={backdrop} className="ch-backdrop" aria-hidden />
      <div ref={sheet} className="ch-sheet">
        <div className="ch-atmos" aria-hidden>
          <span className="ch-orb" />
          <span className="ch-orb ch-orb-2" />
          {motifOn && !calm && !lowPower && (
            <div className="ch-motif" data-motif={c.motif}>
              <Motif kind={c.motif} palette={c.palette} className="ch-motif-canvas" />
            </div>
          )}
          <span className="ch-grain" />
        </div>
        <div ref={scroller} className="ch-scroll" data-lenis-prevent>
          <header className="ch-bar">
            <button type="button" className="ch-back" onClick={closeChapter}>
              <ArrowLeft size={16} aria-hidden /> Back to the river
            </button>
            <p className="ch-where tabular-nums" aria-hidden>
              <span>{k + 1}</span> of {N} · {KIND[c.kind].label}
            </p>
            <div className="ch-bar-actions">
              <button type="button" className="ch-icon" onClick={copy} aria-label="Copy a link to this chapter" data-cursor="Copy">
                <Link2 size={16} aria-hidden />
              </button>
              <button type="button" className="ch-icon" onClick={() => goTo(ORDER[k - 1].id)} disabled={k === 0} aria-label={k > 0 ? `Older chapter: ${ORDER[k - 1].org}` : "No older chapter"}>
                <ArrowLeft size={16} aria-hidden />
              </button>
              <button type="button" className="ch-icon" onClick={() => goTo(ORDER[k + 1].id)} disabled={k === NEWEST} aria-label={k < NEWEST ? `Newer chapter: ${ORDER[k + 1].org}` : "No newer chapter"}>
                <ArrowRight size={16} aria-hidden />
              </button>
              <button type="button" className="ch-icon ch-close" onClick={closeChapter} aria-label="Close the chapter (Escape)">
                <X size={17} aria-hidden />
              </button>
            </div>
          </header>
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div
              key={c.id}
              className="ch-page-wrap"
              custom={dir}
              initial={calm ? { opacity: 0 } : { opacity: 0, x: dir * 36 }}
              animate={{ opacity: 1, x: 0, transition: { duration: calm ? 0.15 : 0.42, ease: EASE_OUT } }}
              exit={calm ? { opacity: 0, transition: { duration: 0.1 } } : { opacity: 0, x: dir * -28, transition: { duration: 0.16, ease: EASE_OUT } }}
            >
              <Page c={c} present={present} hi={hi} onGo={goTo} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>,
    document.body,
  );
}
