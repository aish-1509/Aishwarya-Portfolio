"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type MutableRefObject } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowUpRight, ChevronRight, List, Maximize2, Minimize2, Minus, Orbit, Plus, RotateCcw, Route, X } from "lucide-react";
import { domains, skills, domainById } from "@/content/skills";
import { projects, projectBySlug } from "@/content/projects";
import { chapters, chaptersInDomain, chaptersWithSkill } from "@/content/career";
import { useEnhancedMotion, useFinePointer, useMediaQuery } from "@/lib/useEnhancedMotion";
import { countWord } from "@/lib/format";
import { Constellation, type GEdge, type GNode, type Graph } from "@/components/sections/constellation";
import { MAP_PENDING, MAP_SELECT } from "@/components/sections/map-events";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const INTRO_KEY = "map-intro-seen";
const HINT_KEY = "map-hint-seen";

/* ------------------------------------------------------------------ graph */

type V3 = { x: number; y: number; z: number };

/** Even points on a sphere (Fibonacci lattice). */
function sphere(n: number, r: number, twist = 0): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const rad = Math.sqrt(1 - y * y);
    const t = i * 2.399963 + twist;
    return { x: Math.cos(t) * rad * r, y: y * r, z: Math.sin(t) * rad * r };
  });
}
/** A fixed pseudo-random value per node — each one shimmers on its own clock. */
const rnd = (i: number, k: number) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;

function buildGraph(): Graph {
  const nodes: GNode[] = [];
  const hubs = sphere(domains.length, 1.25, 0.6);
  const O = { x: 0, y: 0, z: 0 };
  const life = (i: number) => ({ phase: rnd(i, 1) * Math.PI * 2, rate: 0.5 + rnd(i, 2) * 0.9 });
  domains.forEach((d, i) => nodes.push({ id: `d:${d.id}`, kind: "domain", label: d.label, color: d.color, p: hubs[i], from: hubs[i], group: i, ...life(i) }));
  domains.forEach((d, i) => {
    const own = skills.filter((s) => s.domain === d.id);
    const ring = sphere(own.length, 0.42, i);
    own.forEach((s, k) =>
      nodes.push({
        id: `s:${s.id}`,
        kind: "skill",
        label: s.label,
        color: d.color,
        domain: d.id,
        p: { x: hubs[i].x + ring[k].x, y: hubs[i].y + ring[k].y, z: hubs[i].z + ring[k].z },
        from: hubs[i],
        group: i,
        ...life(nodes.length),
      }),
    );
  });
  const core = sphere(projects.length, 0.48, 1.3);
  projects.forEach((p, i) => nodes.push({ id: `p:${p.slug}`, kind: "project", label: p.shortTitle, color: "#ffffff", p: core[i], from: O, group: 0, ...life(nodes.length) }));

  const index = new Map(nodes.map((n, i) => [n.id, i]));
  const edges: GEdge[] = [];
  for (const s of skills) {
    const si = index.get(`s:${s.id}`)!;
    edges.push({ a: index.get(`d:${s.domain}`)!, b: si, kind: "ds" });
    for (const slug of s.projects) {
      const pi = index.get(`p:${slug}`);
      if (pi !== undefined) edges.push({ a: si, b: pi, kind: "sp" });
    }
  }
  const nbr = nodes.map(() => new Set<number>());
  const inc = nodes.map(() => [] as number[]);
  edges.forEach(({ a, b }, e) => {
    nbr[a].add(b);
    nbr[b].add(a);
    inc[a].push(e);
    inc[b].push(e);
  });
  return { nodes, edges, index, nbr, inc };
}

/** Built once — the content is static. */
const GRAPH = buildGraph();

const skillById = (id: string) => skills.find((s) => s.id === id)!;
const casesOf = (domain: string) => [...new Set(skills.filter((s) => s.domain === domain).flatMap((s) => s.projects))];
const skillsOfCase = (slug: string) => skills.filter((s) => s.projects.includes(slug));
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const labelOf = (id: string) => GRAPH.nodes[GRAPH.index.get(id)!]?.label ?? id;
const colorOf = (id: string | null) => (id ? (id.startsWith("p:") ? "#e9ecf5" : GRAPH.nodes[GRAPH.index.get(id)!].color) : "#5b8cff");
/** Is a node part of a domain's network (its hub, its skills, the case studies they reach)? */
const inDomain = (id: string, domain: string) => {
  const [k, key] = id.split(":");
  if (k === "d") return key === domain;
  if (k === "s") return skillById(key).domain === domain;
  return skillsOfCase(key).some((s) => s.domain === domain);
};

/* ---------------------------------------------------------------- canvas */

type Api = MutableRefObject<Constellation | null>;

/** The glass card that follows a hovered node: what it is, and how far its links reach. */
function TipBody({ id }: { id: string }) {
  const [k, key] = id.split(":");
  if (k === "d") {
    const d = domainById(key);
    const own = skills.filter((s) => s.domain === key);
    return (
      <>
        <span className="uni-tip-k" style={{ color: d.color }}>
          Domain
        </span>
        <b>{d.label}</b>
        <span className="uni-tip-m">
          {plural(own.length, "skill")} · {plural(casesOf(key).length, "case study", "case studies")}
        </span>
      </>
    );
  }
  if (k === "s") {
    const s = skillById(key);
    const d = domainById(s.domain);
    const n = s.projects.length;
    const ch = chaptersWithSkill(s.id).length;
    return (
      <>
        <span className="uni-tip-k">
          <i style={{ background: d.color }} />
          {d.label}
        </span>
        <b>{s.label}</b>
        <span className="uni-tip-m">
          {n ? `Used in ${plural(n, "case study", "case studies")}` : "Not in one of the case studies"}
          {ch ? ` · ${plural(ch, "career chapter")}` : ""}
        </span>
      </>
    );
  }
  const p = projectBySlug(key)!;
  const used = skillsOfCase(key);
  return (
    <>
      <span className="uni-tip-k">Case study · {p.org}</span>
      <b>{p.shortTitle}</b>
      <span className="uni-tip-m">
        Draws on {plural(used.length, "skill")} across {plural(new Set(used.map((s) => s.domain)).size, "domain")}
      </span>
    </>
  );
}

function UniverseCanvas({ apiRef, selected, filter, onSelect, expanded }: { apiRef: Api; selected: string | null; filter: string | null; onSelect: (id: string | null) => void; expanded: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef(onSelect);
  const fine = useFinePointer();
  const [hover, setHover] = useState<string | null>(null);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    selectRef.current = onSelect;
  });

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    let intro = false;
    try {
      intro = !sessionStorage.getItem(INTRO_KEY);
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {}
    let hintTimer = 0;
    const engine = new Constellation(
      c,
      GRAPH,
      {
        onHover: setHover,
        onSelect: (id) => selectRef.current(id),
        onInteract: () => {
          setHint(false);
          try {
            localStorage.setItem(HINT_KEY, "1");
          } catch {}
        },
      },
      { intro },
    );
    apiRef.current = engine;
    engine.setTip(tipRef.current);
    // For the tests and anyone curious: where a node is on screen.
    Object.assign(c, { uniPoint: (id: string) => engine.point(id), uniState: () => engine.state() });
    let seen = true;
    try {
      seen = !!localStorage.getItem(HINT_KEY);
    } catch {}
    const show = requestAnimationFrame(() => {
      if (seen) return;
      setHint(true);
      hintTimer = window.setTimeout(() => setHint(false), 9000);
    });
    return () => {
      cancelAnimationFrame(show);
      clearTimeout(hintTimer);
      engine.destroy();
      apiRef.current = null;
    };
  }, [apiRef]);

  useEffect(() => {
    apiRef.current?.select(selected);
  }, [apiRef, selected]);
  useEffect(() => {
    apiRef.current?.setFilter(filter);
  }, [apiRef, filter]);
  // Expanded on a wide screen, the console floats over the right of the map: compose in the space left of it.
  const wideScreen = useMediaQuery("(min-width: 1024px)");
  useEffect(() => {
    apiRef.current?.setInset(expanded && wideScreen ? Math.min(380, window.innerWidth * 0.34) + 40 : 0);
  }, [apiRef, expanded, wideScreen]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="uni-canvas"
        data-expanded={expanded || undefined}
        tabIndex={0}
        role="img"
        aria-label="Interactive map of skills, domains and case studies. Drag or use the arrow keys to turn it, plus and minus to zoom, 0 for the overview, Escape to clear. The same information is in the panel and the list view."
      />
      <div ref={tipRef} className="uni-tip" aria-hidden>
        {hover && <TipBody id={hover} />}
      </div>
      <AnimatePresence>
        {hint && (
          <motion.p
            className="uni-hint"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {fine ? (
              <>
                <b>Drag</b> to turn it · <b>select</b> a node to trace its links · <b>pinch</b> or ⌘-scroll to zoom
              </>
            ) : (
              <>
                <b>Swipe sideways</b> to turn it · <b>tap</b> a node · <b>pinch</b> to zoom
              </>
            )}
          </motion.p>
        )}
      </AnimatePresence>
    </>
  );
}

/* ----------------------------------------------------------------- panel */

function Chip({ id, onSelect }: { id: string; onSelect: (id: string) => void }) {
  const [k, key] = id.split(":");
  const color = k === "d" ? domainById(key).color : k === "s" ? domainById(skillById(key).domain).color : "#e9ecf5";
  return (
    <button type="button" className="uni-chip" style={vars({ "--c": color })} onClick={() => onSelect(id)}>
      <span className="uni-dot" aria-hidden />
      {labelOf(id)}
    </button>
  );
}

function CaseRow({ slug, onSelect }: { slug: string; onSelect: (id: string) => void }) {
  const p = projectBySlug(slug)!;
  return (
    <li className="uni-row">
      <button type="button" onClick={() => onSelect(`p:${slug}`)}>
        <span className="uni-row-glyph" aria-hidden />
        <span>
          <span className="uni-row-t">{p.shortTitle}</span>
          <span className="uni-row-m">{p.org}</span>
        </span>
      </button>
      <Link href={`/work/${slug}`} className="uni-open" aria-label={`Open the ${p.shortTitle} case study`}>
        <ArrowUpRight size={16} aria-hidden />
      </Link>
    </li>
  );
}

function Trace({ onTrace, what }: { onTrace: () => void; what: string }) {
  return (
    <button type="button" className="uni-trace" onClick={onTrace}>
      <Route size={15} aria-hidden />
      Trace connections
      <span className="uni-trace-m">{what}</span>
    </button>
  );
}

function Panel({ selected, trail, onSelect, onTrace, onClear }: { selected: string | null; trail: string[]; onSelect: (id: string | null) => void; onTrace: () => void; onClear: () => void }) {
  const [kind, id] = selected ? (selected.split(":") as ["d" | "s" | "p", string]) : [null, null];
  let body: React.ReactNode;
  if (kind === "d" && id) {
    const d = domainById(id);
    const own = skills.filter((s) => s.domain === id);
    const cases = casesOf(id);
    const ch = chaptersInDomain(id).length;
    body = (
      <>
        <p className="uni-eyebrow" style={{ color: d.color }}>
          Domain
        </p>
        <h3 className="uni-title">{d.label}</h3>
        <p className="uni-text">{d.blurb}</p>
        <dl className="uni-stats">
          <div>
            <dt>Skills</dt>
            <dd>{own.length}</dd>
          </div>
          <div>
            <dt>Case studies</dt>
            <dd>{cases.length}</dd>
          </div>
          <div>
            <dt>Career chapters</dt>
            <dd>
              <Link href={`/experience#domain-${id}`} className="uni-stat-link">
                {ch}
              </Link>
            </dd>
          </div>
        </dl>
        <p className="uni-meta">Its skills</p>
        <div className="uni-chips">
          {own.map((s) => (
            <Chip key={s.id} id={`s:${s.id}`} onSelect={onSelect} />
          ))}
        </div>
        {cases.length > 0 && (
          <>
            <p className="uni-meta">The case studies they reach</p>
            <ul className="uni-rows">
              {cases.map((slug) => (
                <CaseRow key={slug} slug={slug} onSelect={onSelect} />
              ))}
            </ul>
          </>
        )}
        <Trace onTrace={onTrace} what="domain → skills → case studies" />
      </>
    );
  } else if (kind === "s" && id) {
    const s = skillById(id);
    const d = domainById(s.domain);
    const related = skills.filter((o) => o.id !== s.id && o.projects.some((p) => s.projects.includes(p)));
    const roles = chaptersWithSkill(s.id);
    body = (
      <>
        <button type="button" className="uni-eyebrow uni-eyebrow-btn" style={{ color: d.color }} onClick={() => onSelect(`d:${d.id}`)}>
          <span className="uni-dot" style={vars({ "--c": d.color })} aria-hidden />
          {d.label}
        </button>
        <h3 className="uni-title">{s.label}</h3>
        {s.projects.length ? (
          <>
            <p className="uni-meta">Where it was used</p>
            <ul className="uni-rows">
              {s.projects.map((slug) => (
                <CaseRow key={slug} slug={slug} onSelect={onSelect} />
              ))}
            </ul>
          </>
        ) : (
          <p className="uni-text">Not tied to one of the case studies here{roles.length ? " — it shows up in the roles below." : "."}</p>
        )}
        {roles.length > 0 && (
          <>
            <p className="uni-meta">In the career</p>
            <ul className="uni-rows">
              {roles.map((c) => (
                <li key={c.id} className="uni-row">
                  <Link href={`/experience#chapter-${c.id}`}>
                    <span className="uni-row-glyph uni-row-glyph-role" aria-hidden />
                    <span>
                      <span className="uni-row-t">{c.org}</span>
                      <span className="uni-row-m">
                        {c.title} · {c.period}
                      </span>
                    </span>
                  </Link>
                  <Link href={`/experience#chapter-${c.id}`} className="uni-open" aria-label={`Open the ${c.org} chapter`}>
                    <ArrowUpRight size={16} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {related.length > 0 && (
          <>
            <p className="uni-meta">Used alongside</p>
            <div className="uni-chips">
              {related.slice(0, 10).map((o) => (
                <Chip key={o.id} id={`s:${o.id}`} onSelect={onSelect} />
              ))}
            </div>
          </>
        )}
        <Trace onTrace={onTrace} what={`${d.label} → ${s.label} → ${s.projects.length ? plural(s.projects.length, "case study", "case studies") : "its roles"}`} />
      </>
    );
  } else if (kind === "p" && id) {
    const p = projectBySlug(id)!;
    const used = skillsOfCase(id);
    const ds = [...new Set(used.map((s) => s.domain))];
    body = (
      <>
        <p className="uni-eyebrow">
          {p.kind} · {p.period}
        </p>
        <h3 className="uni-title">{p.shortTitle}</h3>
        <p className="uni-text">{p.summary}</p>
        <p className="uni-meta">Connected domains</p>
        <div className="uni-chips">
          {ds.map((d) => (
            <Chip key={d} id={`d:${d}`} onSelect={onSelect} />
          ))}
        </div>
        <p className="uni-meta">Skills it drew on</p>
        <div className="uni-chips">
          {used.map((s) => (
            <Chip key={s.id} id={`s:${s.id}`} onSelect={onSelect} />
          ))}
        </div>
        {chapters
          .filter((c) => c.projects.includes(id) && c.kind !== "education")
          .map((c) => (
            <p key={c.id} className="uni-from">
              From the chapter{" "}
              <Link href={`/experience#chapter-${c.id}`} className="uni-link">
                {c.org}, {c.period}
              </Link>
            </p>
          ))}
        <div className="uni-actions">
          <Link href={`/work/${id}`} className="uni-primary">
            Open the case study <ArrowUpRight size={16} aria-hidden />
          </Link>
          <Trace onTrace={onTrace} what="case study → skills → domains" />
        </div>
      </>
    );
  } else {
    body = (
      <>
        <p className="uni-eyebrow">How to read it</p>
        <h3 className="uni-title">Domains, skills and the work that joins them.</h3>
        <p className="uni-text">
          {countWord(domains.length)} domains orbit the centre; the {countWord(projects.length).toLowerCase()} case studies sit at the core. A line means a skill was
          used in that project — nothing here is a self-rating.
        </p>
        <dl className="uni-stats">
          <div>
            <dt>Skills</dt>
            <dd>{skills.length}</dd>
          </div>
          <div>
            <dt>Domains</dt>
            <dd>{domains.length}</dd>
          </div>
          <div>
            <dt>Case studies</dt>
            <dd>{projects.length}</dd>
          </div>
        </dl>
        <div className="uni-legend" aria-label="How the map is built: a domain, its skills, the case studies they were used in">
          <span className="uni-lg">
            <i className="uni-lg-hub" aria-hidden />
            Domain
          </span>
          <ChevronRight size={14} aria-hidden className="uni-lg-arrow" />
          <span className="uni-lg">
            <i className="uni-lg-skill" aria-hidden />
            Skill
          </span>
          <ChevronRight size={14} aria-hidden className="uni-lg-arrow" />
          <span className="uni-lg">
            <i className="uni-lg-case" aria-hidden />
            Case study
          </span>
        </div>
        <ul className="uni-how">
          <li>
            <b>Select</b> anything to light up its links — the panel follows.
          </li>
          <li>
            <b>Trace</b> walks them: domain → skill → case study, or back.
          </li>
          <li>
            <b>Double-click</b> to fly into a neighbourhood; <b>0</b> or ↺ for the overview.
          </li>
        </ul>
        <p className="uni-meta">Start with a domain</p>
        <div className="uni-chips">
          {domains.map((d) => (
            <Chip key={d.id} id={`d:${d.id}`} onSelect={onSelect} />
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="uni-panel" style={vars({ "--sel": colorOf(selected) })} data-lenis-prevent>
      <span className="uni-panel-light" aria-hidden />
      {trail.length > 0 && (
        <nav className="uni-trail" aria-label="Your path through the map">
          {trail.map((t, i) => (
            <Fragment key={t}>
              {i > 0 && <ChevronRight size={13} aria-hidden className="uni-trail-sep" />}
              <button type="button" onClick={() => onSelect(t)} aria-current={t === selected ? "step" : undefined} style={vars({ "--c": colorOf(t) })}>
                {labelOf(t)}
              </button>
            </Fragment>
          ))}
          <button type="button" className="uni-trail-x" onClick={onClear} aria-label="Clear the selection and the path">
            <X size={13} aria-hidden />
          </button>
        </nav>
      )}
      <div aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selected ?? "none"}
            initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="uni-body"
          >
            {body}
          </motion.div>
        </AnimatePresence>
      </div>
      <span className="uni-panel-fade" aria-hidden />
    </div>
  );
}

/* ------------------------------------------------------------------ list */

function UniverseList({ filter, onSelect }: { filter: string | null; onSelect: (id: string) => void }) {
  return (
    <div className="uni-list">
      {domains
        .filter((d) => !filter || d.id === filter)
        .map((d) => (
          <section key={d.id} aria-labelledby={`uni-${d.id}`} style={vars({ "--c": d.color })}>
            <h3 id={`uni-${d.id}`} className="uni-list-title">
              <span className="uni-dot" aria-hidden />
              <button type="button" onClick={() => onSelect(`d:${d.id}`)}>
                {d.label}
              </button>
              <span className="uni-list-n">{plural(skills.filter((s) => s.domain === d.id).length, "skill")}</span>
            </h3>
            <ul className="uni-list-rows">
              {skills
                .filter((s) => s.domain === d.id)
                .map((s) => (
                  <li key={s.id} className="uni-list-row">
                    <button type="button" onClick={() => onSelect(`s:${s.id}`)} className="uni-list-skill">
                      {s.label}
                    </button>
                    <span className="uni-list-cases">
                      {s.projects.length
                        ? s.projects.map((slug, i) => (
                            <span key={slug}>
                              {i > 0 && " · "}
                              <Link href={`/work/${slug}`} className="uni-link">
                                {projectBySlug(slug)!.shortTitle}
                              </Link>
                            </span>
                          ))
                        : "Toolkit"}
                    </span>
                  </li>
                ))}
            </ul>
          </section>
        ))}
    </div>
  );
}

/* ---------------------------------------------------------------- section */

/**
 * Signature experience 2 — the intelligence map. A constellation of every
 * skill, the domain it belongs to and the case studies it was used in
 * (constellation.ts: canvas 2D, no WebGL), inside a dark optical-glass stage;
 * a console beside it that follows every selection; filters that turn the
 * whole system toward a domain. Every line is a verified "used in", never a
 * rating. The list view — the default in Focus mode and under reduced motion —
 * carries the same content.
 */
export function IntelligenceUniverse() {
  const enhanced = useEnhancedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const lenis = useLenis();
  const [view, setView] = useState<"map" | "list">("map");
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [trail, setTrail] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const api = useRef<Constellation | null>(null);
  const root = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const expandRef = useRef<HTMLButtonElement>(null);
  const selectedRef = useRef<string | null>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const showMap = enhanced && view === "map";
  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  /** One way to select — the graph, the panel, the trail, the list and ⌘K all come through here. */
  const select = useCallback((id: string | null) => {
    setSelected(id);
    setTrail((t) => {
      if (!id) return [];
      const at = t.indexOf(id);
      return at >= 0 ? t.slice(0, at + 1) : [...t, id].slice(-6);
    });
    // Choosing something outside the filtered domain lets the filter go.
    setFilter((f) => (f && id && !inDomain(id, f) ? null : f));
  }, []);
  const clear = () => {
    select(null);
    api.current?.overview();
  };
  const pickDomain = (d: string | null) => {
    setFilter(d);
    setSelected(d ? `d:${d}` : null);
    setTrail(d ? [`d:${d}`] : []);
    if (!d) api.current?.overview();
  };

  // ⌘K (and other pages) can ask the map to show a node.
  useEffect(() => {
    const bring = (id: string) => {
      if (!GRAPH.index.has(id)) return;
      select(id);
      const el = document.getElementById("skills");
      if (el && lenis) lenis.scrollTo(el);
      else el?.scrollIntoView({ block: "start" });
    };
    const onEvent = (e: Event) => bring((e as CustomEvent<string>).detail);
    window.addEventListener(MAP_SELECT, onEvent);
    let pending: string | null = null;
    try {
      pending = sessionStorage.getItem(MAP_PENDING);
      sessionStorage.removeItem(MAP_PENDING);
    } catch {}
    const t = pending ? window.setTimeout(() => bring(pending!), 400) : 0;
    return () => {
      window.removeEventListener(MAP_SELECT, onEvent);
      clearTimeout(t);
    };
  }, [select, lenis]);

  // Expanded: the same map, the whole screen; Escape (or the button) brings it back.
  useEffect(() => {
    if (!expanded) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    lenis?.stop();
    const btn = expandRef.current;
    root.current?.querySelector<HTMLCanvasElement>(".uni-canvas")?.focus({ preventScroll: true });
    // Escape clears a selection first (the map handles that); with nothing selected, it leaves.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (!(e.target as HTMLElement).closest?.(".uni-canvas") || !selectedRef.current) setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      btn?.focus({ preventScroll: true });
    };
  }, [expanded, lenis]);

  // The filters stay to hand while you explore: once scrolled past, they float just under the navigation.
  // (Read on scroll, not by an observer: a jump — an anchor, a reload mid-page — would skip the crossing.)
  useEffect(() => {
    const s = sentinelRef.current;
    const f = filtersRef.current;
    if (!s || !f) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 64;
      f.toggleAttribute("data-stuck", s.getBoundingClientRect().top < nav + 12);
      f.toggleAttribute("data-overflow", f.scrollWidth > f.clientWidth + 1);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const sel = selected ? GRAPH.nodes[GRAPH.index.get(selected)!] : null;

  return (
    <section ref={root} id="skills" data-section="Intelligence map" className="inverse section uni-section" aria-labelledby="skills-title" data-expanded={expanded || undefined}>
      <div className="uni-glow" aria-hidden />
      <div className="container-wide relative">
        <div className="max-w-4xl">
          <p className="eyebrow mb-4">Intelligence map</p>
          <h2 id="skills-title" className="t-display balance">
            Everything I work with — and where I actually used it.
          </h2>
          <p className="t-lead pretty mt-5 max-w-[56ch]">
            {skills.length} skills across {domains.length} domains, wired to the {projects.length} case studies they came from.
            {enhanced ? " Drag to explore; select anything to follow its links." : ""}
          </p>
        </div>

        <span ref={sentinelRef} className="uni-sentinel" aria-hidden />
        <div ref={filtersRef} className="uni-filters" role="group" aria-label="Filter by domain">
          <button type="button" className="uni-filter uni-filter-all" aria-pressed={!filter} onClick={() => pickDomain(null)}>
            All domains
          </button>
          {domains.map((d) => (
            <button key={d.id} type="button" className="uni-filter" style={vars({ "--c": d.color })} aria-pressed={filter === d.id} onClick={() => pickDomain(filter === d.id ? null : d.id)}>
              <span className="uni-dot" aria-hidden />
              {d.label}
            </button>
          ))}
        </div>

        <div className="uni-grid">
          <div className="uni-stage" data-view={showMap ? "map" : "list"}>
            {showMap ? (
              <>
                <UniverseCanvas apiRef={api} selected={selected} filter={filter} onSelect={select} expanded={expanded} />
                {/* On a phone the console is below: a small card on the map says what's selected. */}
                <AnimatePresence>
                  {sel && !wide && !expanded && (
                    <motion.div className="uni-inspect" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.3 }}>
                      <span className="uni-dot" style={vars({ "--c": colorOf(selected) })} aria-hidden />
                      <span className="uni-inspect-t">{sel.label}</span>
                      <button type="button" className="uni-inspect-go" onClick={() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
                        Details
                      </button>
                      <button type="button" className="uni-inspect-x" onClick={() => select(null)} aria-label="Clear the selection">
                        <X size={14} aria-hidden />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="uni-controls" role="group" aria-label="Map view">
                  <button type="button" className="uni-ctl" onClick={() => api.current?.zoomBy(1.25)} aria-label="Zoom in" title="Zoom in (+)">
                    <Plus size={17} aria-hidden />
                  </button>
                  <button type="button" className="uni-ctl" onClick={() => api.current?.zoomBy(1 / 1.25)} aria-label="Zoom out" title="Zoom out (−)">
                    <Minus size={17} aria-hidden />
                  </button>
                  <button type="button" className="uni-ctl" onClick={clear} aria-label="Reset to the overview" title="Overview (0)">
                    <RotateCcw size={16} aria-hidden />
                  </button>
                  <span className="uni-ctl-sep" aria-hidden />
                  <button ref={expandRef} type="button" className="uni-ctl" onClick={() => setExpanded((v) => !v)} aria-label={expanded ? "Leave the expanded map" : "Expand the map"} aria-pressed={expanded} title={expanded ? "Back (Esc)" : "Expand"}>
                    {expanded ? <Minimize2 size={16} aria-hidden /> : <Maximize2 size={16} aria-hidden />}
                  </button>
                </div>
              </>
            ) : (
              <UniverseList filter={filter} onSelect={select} />
            )}
            {enhanced && !expanded && (
              <button type="button" className="uni-view" onClick={() => setView((v) => (v === "map" ? "list" : "map"))}>
                {view === "map" ? <List size={15} aria-hidden /> : <Orbit size={15} aria-hidden />}
                {view === "map" ? "List view" : "Map view"}
              </button>
            )}
          </div>
          <aside ref={panelRef} className="uni-side" aria-label="Selection details">
            <Panel selected={selected} trail={trail} onSelect={select} onTrace={() => api.current?.trace()} onClear={clear} />
          </aside>
        </div>
      </div>
    </section>
  );
}
