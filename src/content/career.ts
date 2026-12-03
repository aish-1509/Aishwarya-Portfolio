/**
 * The career model — one record per chapter (every role, plus education),
 * joined to the verified skills and case studies it connects to, and to its
 * visual identity (motif + palette). Everything the Experience page shows,
 * links or compares comes from here; nothing is linked that isn't evidenced in
 * src/content/experience.ts, profile.ts, skills.ts or projects.ts.
 */

import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projectBySlug, type Project } from "@/content/projects";
import { schools, countItems, type SchoolRecord } from "@/content/schools";
import { domains, skillById, skills, type Skill } from "@/content/skills";

export type Kind = "industry" | "research" | "leadership" | "education";

export const KIND: Record<Kind, { label: string; color: string }> = {
  industry: { label: "Industry", color: "#5b9bff" },
  research: { label: "Research", color: "#2fd0c4" },
  leadership: { label: "Leadership", color: "#d77cff" },
  education: { label: "Education", color: "#ffb340" },
};

/** Each chapter's interactive visual identity (src/components/career/Motif.tsx). */
export type Motif =
  | "apple"
  | "robotics"
  | "neural"
  | "molecule"
  | "systems"
  | "contours"
  | "vision"
  | "gaze"
  | "venture"
  | "voice"
  | "crowd"
  | "mosaic"
  | "campus"
  | "school"
  | "swirl"
  | "blocks";

export type Fact = { value: string; label: string };

export type Chapter = {
  id: string;
  kind: Kind;
  org: string;
  /** The name the particles spell ("\n" breaks the line). */
  short: string;
  title: string;
  period: string;
  start: string; // YYYY-MM
  end: string | null; // null = present
  location: string;
  engagement?: string;
  summary?: string;
  /** The role's own focus tags (experience.ts). */
  tags?: string[];
  logoKey: string;
  skills: string[];
  projects: string[];
  facts: Fact[];
  /** Verified "what I did" — the linked case study's own contribution list. */
  highlights: string[];
  /** What the particles become when the chapter opens. */
  figure: { text: string; caption: string };
  motif: Motif;
  palette: [string, string, string];
  now?: boolean;
  /** A school's full record — programmes, roles, everything else, every logo (src/content/schools.ts). */
  school?: SchoolRecord;
};

type Identity = Pick<Chapter, "short" | "motif" | "palette" | "figure"> & { facts?: Fact[] };

const IDENTITY: Record<string, Identity> = {
  apple: {
    short: "Apple",
    motif: "apple",
    // White light (its line on the timeline, its card) — the room picks up two of the 1977 colours.
    palette: ["#f5f5f7", "#963d97", "#009ddc"],
    figure: { text: "Now", caption: "The current chapter" },
  },
  schaeffler: {
    short: "Schaeffler",
    motif: "robotics",
    palette: ["#55b995", "#9fddcc", "#347f68"],
    figure: { text: "C", caption: "embedded software tested on industrial sensor hardware" },
  },
  augmentus: {
    short: "Augmentus",
    motif: "robotics",
    palette: ["#19c99c", "#7af2cf", "#0f8f71"],
    figure: { text: "3D", caption: "vision, robotics software and CI/CD tooling" },
  },
  panasonic: {
    short: "Panasonic",
    motif: "neural",
    palette: ["#4f8dff", "#9cc0ff", "#2a5fe0"],
    figure: { text: "35%", caption: "lower peak GPU memory, after profiling a production out-of-memory failure" },
  },
  "ccds-research": {
    short: "NTU CCDS",
    motif: "molecule",
    palette: ["#e07bff", "#ffb3f0", "#9b6bff"],
    figure: { text: "577", caption: "antibody–antigen complexes, evaluated with 10-fold GroupKFold by PDB identity" },
    facts: [{ value: "A", label: "final-year project grade" }],
  },
  misumi: {
    short: "Misumi",
    motif: "venture",
    palette: ["#22c3d6", "#8ce8f2", "#1186a0"],
    figure: { text: "MVP", caption: "LISA 1.0 — a sales-AI MVP built by a student venture team I co-led" },
  },
  dxc: {
    short: "DXC",
    motif: "systems",
    palette: ["#ff8a4c", "#ffc09a", "#8f6bff"],
    figure: { text: "−60%", caption: "QA preparation time, with auto-generated test-case matrices" },
  },
  eos: {
    short: "Earth\nObservatory",
    motif: "contours",
    palette: ["#2fd0c4", "#8ff0e4", "#1a9c8c"],
    figure: { text: "Climate", caption: "risk analytics — React, interactive maps and geospatial drill-downs" },
  },
  wkw: {
    short: "Wee Kim\nWee",
    motif: "gaze",
    palette: ["#ffb340", "#ffd68a", "#ff7a59"],
    figure: { text: "3,148", caption: "respondents in the national Singapore Food Study" },
  },
  inspiraz: {
    short: "Inspiraz",
    motif: "vision",
    palette: ["#7bd85a", "#c3f5a8", "#3fae3a"],
    figure: { text: "99.8%", caption: "character accuracy on printed labels, on a live production line" },
  },
  lcc: {
    short: "NTU LCC",
    motif: "voice",
    palette: ["#9b7bff", "#cbb8ff", "#6a4be0"],
    figure: { text: "Coach", caption: "helping students communicate technical ideas clearly and confidently" },
  },
  scds: {
    short: "SCDS\nClub",
    motif: "mosaic",
    palette: ["#5b9bff", "#a9c9ff", "#3a6fe0"],
    figure: { text: "3 yrs", caption: "of content, video and event design — and Head of Safety, TOP 2025" },
    facts: [
      { value: "3 years", label: "content, video & event design" },
      { value: "TOP 2025", label: "Head of Safety" },
    ],
  },
  "ccds-orientation": {
    short: "NTU CCDS",
    motif: "crowd",
    palette: ["#ff6b5e", "#ffb0a8", "#e0443a"],
    figure: { text: "150+", caption: "participants, with 30+ group leaders and facilitators led" },
    facts: [
      { value: "30+", label: "group leaders & facilitators led" },
      { value: "150+", label: "participants" },
    ],
  },
  ntu: {
    short: "NTU",
    motif: "campus",
    palette: ["#ef4a54", "#ff9aa0", "#5b7bff"],
    figure: { text: "2026", caption: "Class of 2026 — Bachelor of Computing (Honours), MOE Tuition Grant" },
    facts: [
      { value: "MOE", label: "Tuition Grant" },
      { value: "AI", label: "specialisation" },
      { value: "A", label: "final-year project (AAPred)" },
    ],
  },
  nps: {
    short: "NPS",
    motif: "school",
    palette: ["#ffb340", "#ffd98f", "#f07c22"],
    figure: { text: "8 A*", caption: "and 3 A at IGCSE — then the IB Diploma, with three subjects at Higher Level" },
    facts: [
      { value: "8 A* · 3 A", label: "IGCSE results" },
      { value: "IB", label: "Diploma Programme — Mathematics, Physics and Economics at Higher Level" },
      { value: "200+", label: "members — a club I founded and led" },
      { value: "300+ hours", label: "of e-tutoring for 50+ IGCSE students, through a service I founded" },
    ],
  },
  // GIIS in the colours of its swirl: the primary years in its blue light, kindergarten in its green.
  "giis-primary": {
    short: "GIIS\nPrimary",
    motif: "swirl",
    palette: ["#2bb8f2", "#a6ce39", "#f7941d"],
    figure: { text: "A+", caption: "in all academic subjects, Grades 1 to 6 — and almost everything else the school offered" },
  },
  "giis-kindergarten": {
    short: "GIIS\nKindergarten",
    motif: "blocks",
    palette: ["#a6ce39", "#00aeef", "#f7941d"],
    figure: { text: "K1 · K2", caption: "Kindergarten 1 and 2 — where school began, in April 2007" },
    facts: [
      { value: "Apr 2007", label: "Kindergarten 1 begins, at GIIS" },
      { value: "K1 · K2", label: "the first two of eight years there" },
    ],
  },
};

const project = (slug?: string) => (slug ? projectBySlug(slug) : undefined);

const fromRoles: Chapter[] = experience.map((r) => {
  const id = IDENTITY[r.id];
  const p = project(r.project);
  return {
    id: r.id,
    kind: r.lane,
    org: r.org,
    short: id.short,
    title: r.title,
    period: r.period,
    start: r.start,
    end: r.end,
    location: r.location,
    engagement: r.engagement,
    summary: r.summary,
    tags: r.tags,
    logoKey: r.logoKey,
    skills: r.skills,
    projects: r.project ? [r.project] : [],
    facts: [...(p?.metrics ?? []), ...(id.facts ?? [])],
    highlights: p?.contribution ?? [],
    figure: id.figure,
    motif: id.motif,
    palette: id.palette,
    now: r.end === null,
  };
});

const { education: uni, school, primarySchool: giis } = profile;
const giisGroups = schools["giis-primary"].groups ?? [];
const languageClubs = giisGroups.find((g) => g.label === "Language clubs")?.items ?? [];

const fromEducation: Chapter[] = [
  {
    id: "ntu",
    kind: "education",
    org: uni.school,
    title: uni.degree,
    period: uni.period,
    start: uni.start,
    end: uni.end,
    location: profile.location,
    summary: `${uni.specialisation}. ${uni.tuitionGrant}. ${uni.note}.`,
    logoKey: "ntu",
    skills: [],
    projects: ["aapred"], // the final-year project
    highlights: [uni.degree, uni.specialisation, uni.tuitionGrant, "Final-year project: AAPred, graded A"],
    ...IDENTITY.ntu,
    facts: IDENTITY.ntu.facts ?? [],
  },
  {
    id: "nps",
    kind: "education",
    org: school.name,
    title: school.programme,
    period: school.period,
    start: school.start,
    end: school.end,
    location: profile.location,
    summary:
      "IGCSE with 8 A* and 3 A, then the IB Diploma — Mathematics, Physics and Economics at Higher Level — while founding a business club and an e-tutoring service, and leading tutoring, volunteering and student-media teams. The years that got me into NTU.",
    logoKey: "nps",
    skills: ["team-leadership", "mentoring"],
    projects: [],
    highlights: [
      "IB Diploma Programme — Mathematics: Analysis & Approaches, Physics and Economics at Higher Level; English A: Literature, Chemistry and French at Standard Level",
      school.results,
      school.leadership,
      "Founder & CEO, Erudite Assist — 300+ hours of e-tutoring for 50+ IGCSE students",
    ],
    ...IDENTITY.nps,
    facts: IDENTITY.nps.facts ?? [],
    school: schools.nps,
  },
  {
    id: "giis-primary",
    kind: "education",
    org: giis.name,
    title: "Primary School · Grades 1–6",
    period: giis.primary.period,
    start: giis.primary.start,
    end: giis.primary.end,
    location: profile.location,
    summary:
      "Grades 1 to 6 at GIIS — A+ in all academic subjects, and part of almost everything the school offered: music and dance, sport and martial arts, art and craft, science, maths and debate clubs, six language clubs and community programmes.",
    logoKey: "giis",
    skills: [],
    projects: [],
    highlights: [
      "Grades 1 to 6 at Global Indian International School, Singapore",
      giis.results,
      "The GIIS–Shekhar Ravjiani School of Music mentorship programme",
      `${languageClubs.length} language clubs: ${languageClubs.join(", ").replace(/, ([^,]+)$/, " and $1")}`,
    ],
    ...IDENTITY["giis-primary"],
    facts: [
      { value: "A+", label: "in all academic subjects" },
      { value: String(countItems(schools["giis-primary"])), label: "studios, sports, arts and clubs on the record — and more" },
      { value: String(languageClubs.length), label: "language clubs" },
    ],
    school: schools["giis-primary"],
  },
  {
    id: "giis-kindergarten",
    kind: "education",
    org: giis.name,
    title: "Kindergarten 1 & 2",
    period: giis.kindergarten.period,
    start: giis.kindergarten.start,
    end: giis.kindergarten.end,
    location: profile.location,
    summary: "Kindergarten 1 and 2 at Global Indian International School, from April 2007 — the first of eight years at GIIS, and the start of everything after.",
    logoKey: "giis",
    skills: [],
    projects: [],
    highlights: ["Kindergarten 1 & 2 (Nursery and LKG)", "Global Indian International School, Singapore — from April 2007", "Then Grade 1 at the same school"],
    ...IDENTITY["giis-kindergarten"],
    facts: IDENTITY["giis-kindergarten"].facts ?? [],
    school: schools["giis-kindergarten"],
  },
];

const ym = (s: string) => {
  const [y, m] = s.split("-").map(Number);
  return y * 12 + (m - 1);
};

/** Newest first — the current role leads. Ties keep their source order. */
export const chapters: Chapter[] = [...fromRoles, ...fromEducation]
  .map((c, i) => ({ c, i }))
  .sort((a, b) => ym(b.c.start) - ym(a.c.start) || a.i - b.i)
  .map(({ c }) => c);

export const chapterById = (id: string) => chapters.find((c) => c.id === id);

/* ------------------------------------------------------------------ time */

export const month = ym;
export const monthLabel = (m: number) =>
  `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m % 12]} ${Math.floor(m / 12)}`;
/** The latest month the data itself reaches — a deterministic "present" for prerendering. */
export const dataPresentMonth = () => Math.max(...chapters.map((c) => ym(c.end ?? c.start)));
/** "Present" for open-ended roles: this month (client only), never earlier than the data. */
export const presentMonth = (now: Date) => Math.max(now.getFullYear() * 12 + now.getMonth(), dataPresentMonth());
export const endMonth = (c: Chapter, present: number) => (c.end ? ym(c.end) : present);
export const activeAt = (m: number, present: number) =>
  chapters.filter((c) => ym(c.start) <= m && m <= endMonth(c, present));

/* ---------------------------------------------------------------- graph */

export const skillsOf = (c: Chapter): Skill[] => c.skills.map(skillById).filter((s): s is Skill => !!s);
export const projectsOf = (c: Chapter): Project[] => c.projects.map(projectBySlug).filter((p): p is Project => !!p);

/** Skills used in a chapter, or in the case study it led to (education reads through its project). */
export const reachOf = (c: Chapter): Set<string> =>
  new Set([...c.skills, ...skills.filter((s) => s.projects.some((p) => c.projects.includes(p))).map((s) => s.id)]);

export const chaptersWithSkill = (skillId: string) => chapters.filter((c) => c.skills.includes(skillId));
export const chaptersInDomain = (domainId: string) =>
  chapters.filter((c) => skillsOf(c).some((s) => s.domain === domainId));

/** How strongly a chapter sits in each domain (its own skills, else its project's). */
export const domainWeights = (c: Chapter) => {
  const reach = reachOf(c);
  return domains.map((d) => skills.filter((s) => s.domain === d.id && reach.has(s.id)).length);
};

export const sharedSkills = (a: Chapter, b: Chapter) => skillsOf(a).filter((s) => b.skills.includes(s.id));
export const onlyIn = (a: Chapter, b: Chapter) => skillsOf(a).filter((s) => !b.skills.includes(s.id));

/** Verified connections between chapters: shared skills, or a shared case study. */
export type Link = { a: string; b: string; skills: string[]; project?: string };
export const links: Link[] = (() => {
  const out: Link[] = [];
  chapters.forEach((a, i) =>
    chapters.slice(i + 1).forEach((b) => {
      const shared = a.skills.filter((s) => b.skills.includes(s));
      const proj = a.projects.find((p) => b.projects.includes(p));
      if (shared.length || proj) out.push({ a: a.id, b: b.id, skills: shared, project: proj });
    }),
  );
  return out;
})();

export const linksOf = (id: string) => links.filter((l) => l.a === id || l.b === id);
