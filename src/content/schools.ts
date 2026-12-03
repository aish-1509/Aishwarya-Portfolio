/**
 * The school years in full — everything on Aishwarya's own record for GIIS and
 * NPS International, as she sent it on 8 Nov 2026 (her LinkedIn education and
 * experience entries), grouped for reading but not added to. Each chapter's
 * page (/story?chapter=…) renders its record; profile.ts keeps the one-line
 * summaries the rest of the site uses.
 *
 * Wording is hers, tightened only for grammar; names are as she wrote them
 * (one spelling fixed: the Raja Ravi Varma Club). Nothing here is dated more
 * precisely than the record: GIIS runs Apr 2007 – Apr 2015, kindergarten
 * (K1 and K2) being its first two years.
 */
import type { BrandArtKey } from "@/content/media";

export type Programme = {
  name: string;
  /** Subjects by level — HL first. */
  levels?: { level: string; subjects: string[] }[];
  /** Grades as awarded, best first. */
  grades?: string[];
  note?: string;
};

export type RoleKind = "Founded" | "Led" | "Tutored" | "Took part";

export type SchoolRole = {
  kind: RoleKind;
  title: string;
  org: string;
  points: string[];
  figures?: { value: string; label: string }[];
};

export type Group = { label: string; items: string[] };

/** A logo and what it is. */
export type Mark = { art: BrandArtKey; name: string; note: string };

export type SchoolRecord = {
  programmes?: Programme[];
  roles?: SchoolRole[];
  groups?: Group[];
  /** Skills as her record lists them (not the site's skill graph). */
  skills?: string[];
  /** Every mark that belongs to the chapter, largest first. */
  marks: Mark[];
  /** The next chapter, and how this one led to it. */
  next?: { id: string; line: string };
  /** A sentence about how the record is organised, where it matters. */
  note?: string;
};

const GIIS_MARKS: Mark[] = [
  { art: "giisLockup", name: "Global Indian International School", note: "The school" },
  { art: "giisStacked", name: "Global Indian International School", note: "The school, stacked" },
  { art: "giis", name: "The GIIS swirl", note: "Its mark" },
  { art: "gsg", name: "Global Schools Group", note: "The group GIIS belongs to — how my record lists it" },
  { art: "gsf", name: "Global Schools Foundation", note: "The foundation behind GIIS" },
];

const A_STAR = (n: number) => Array.from({ length: n }, () => "A*");
const A = (n: number) => Array.from({ length: n }, () => "A");

/* ------------------------------------------------- GIIS · kindergarten */

const kindergarten: SchoolRecord = {
  programmes: [{ name: "Kindergarten 1 & 2", note: "Nursery and LKG — the first two of eight years at GIIS, from April 2007." }],
  marks: GIIS_MARKS,
  note: "My record covers all eight GIIS years together, so the studios, sports and clubs are listed once — under Primary.",
  next: { id: "giis-primary", line: "Then Grade 1, at the same school" },
};

/* ------------------------------------------------------ GIIS · primary */

const primary: SchoolRecord = {
  programmes: [{ name: "Primary School, Grades 1–6", note: "A+ in all academic subjects, and an active part of the extracurriculars." }],
  groups: [
    {
      label: "Music",
      items: [
        "GIIS–Shekhar Ravjiani School of Music (exclusive mentorship programme)",
        "Performing arts & music studios",
        "Hindustani vocal",
        "Carnatic vocal",
        "Tabla",
        "Piano",
        "Keyboard",
        "Guitar",
        "Drums",
      ],
    },
    {
      label: "Dance & theatre",
      items: ["Bharatanatyam (classical Indian dance)", "Folk dance", "Contemporary dance", "Theatre Club / Dramatics"],
    },
    {
      label: "Sport & martial arts",
      items: [
        "Basketball",
        "Badminton",
        "Tennis",
        "Table tennis",
        "Volleyball",
        "Swimming",
        "Archery (Archery Club)",
        "Junior athletics / track & field",
        "Yoga & gymnastics",
        "Karate",
        "Taekwondo",
      ],
    },
    {
      label: "Science, maths & ideas",
      items: [
        "Science Club (C V Raman Science Club framework)",
        "Aryabhatta Club (advanced mathematics & logic)",
        "Chess",
        "Design Thinking Club",
        "Aviation Club",
        "Environment Club",
        "Explorers Club",
      ],
    },
    {
      label: "Speaking, writing & media",
      items: [
        "Public Speaking Club / Speech & Debates",
        "Toastmasters International partnership / Youth Leadership",
        "TED-Ed Club",
        "Literary Club (poetry, reading & writing)",
        "Radio and TV Studio (media production & broadcasting)",
        "Radio Jockeying (RJ) Club",
      ],
    },
    {
      label: "Art & craft",
      items: [
        "Ceramics & clay modelling",
        "Folk painting & single-stroke painting",
        "Flower paintings",
        "Origami",
        "Doll making",
        "Bead art",
        "Home décor design",
        "Picasso Club / Art Integration clubs",
        "Raja Ravi Varma Club",
        "Fashion Designing Club",
      ],
    },
    { label: "Language clubs", items: ["Sanskrit", "French", "Mandarin", "Hindi", "Tamil", "Bahasa Melayu"] },
    { label: "Life skills", items: ["GIIS Chef Club / Cooking Without Fire", "Practical Life Skills Club"] },
    {
      label: "Community & heritage",
      items: [
        "Rotary Club of Singapore / Interact Club",
        "Singapore National Cooperative Federation programme",
        "Singapore Kindness Movement initiatives",
        "Sustainable Development Goals (SDG) & Community Connect Club",
        "Heritage Club",
        "The Law Society of Singapore affiliation",
      ],
    },
  ],
  skills: ["Communication"],
  marks: GIIS_MARKS,
  note: "As my record lists them — it ends with “and more clubs”.",
  next: { id: "nps", line: "Then NPS International — IGCSE and the IB Diploma" },
};

/* --------------------------------------------------- NPS International */

const nps: SchoolRecord = {
  programmes: [
    {
      name: "IB Diploma Programme",
      levels: [
        { level: "Higher Level", subjects: ["Mathematics: Analysis & Approaches", "Physics", "Economics"] },
        { level: "Standard Level", subjects: ["English A: Literature", "Chemistry", "French"] },
      ],
    },
    { name: "IGCSE", grades: [...A_STAR(8), ...A(3)], note: "8 A* and 3 A" },
  ],
  roles: [
    {
      kind: "Founded",
      title: "Founder & President",
      org: "Economics and Business Club, NPS International",
      points: [
        "Set up a pioneering club in partnership with the Finance Club — cross-disciplinary collaboration among 200+ student members.",
        "Ran monthly workshops and seminars on economic and business principles; membership grew by 25%.",
      ],
      figures: [
        { value: "200+", label: "student members" },
        { value: "+25%", label: "membership" },
      ],
    },
    {
      kind: "Founded",
      title: "Founder & CEO",
      org: "Erudite Assist — an e-tutoring service",
      points: [
        "300+ hours of personalised instruction for 50+ IGCSE students, across six subjects.",
        "Teaching methods that contributed to an average grade improvement of 15%.",
      ],
      figures: [
        { value: "300+", label: "hours taught" },
        { value: "50+", label: "IGCSE students" },
        { value: "+15%", label: "average grade" },
      ],
    },
    {
      kind: "Led",
      title: "Head Tutor",
      org: "Explorexa.SG",
      points: ["Designed and taught an advanced mathematics curriculum for high-achieving students; 90% of them achieved A grades."],
      figures: [{ value: "90%", label: "of tutees achieved an A" }],
    },
    {
      kind: "Tutored",
      title: "Inter-school tutor",
      org: "Speak n' Learn",
      points: ["Bilingual tutoring for GKV and SSJJ students from Tamil Nadu — English and Mathematics for 40+ students."],
      figures: [{ value: "40+", label: "students" }],
    },
    { kind: "Tutored", title: "Tutor", org: "FILOS", points: ["Tutoring O-Level and N-Level students."] },
    {
      kind: "Led",
      title: "Volunteer & Event Manager",
      org: "Project Ancora",
      points: ["Led a team of 20 volunteers running community events, helping protect and rehome 50+ stray dogs."],
      figures: [
        { value: "20", label: "volunteers led" },
        { value: "50+", label: "stray dogs adopted" },
      ],
    },
    {
      kind: "Led",
      title: "Event Manager",
      org: "11th Hour",
      points: ["Directed climate-change awareness campaigns with 500+ participants."],
      figures: [{ value: "500+", label: "participants" }],
    },
    {
      kind: "Led",
      title: "Head of Journalism",
      org: "Corridor Connections — the school newsletter",
      points: ["Led a team of student journalists publishing a monthly school newsletter."],
    },
    {
      kind: "Led",
      title: "Yearbook Designer",
      org: "The NPSI Yearbook",
      points: ["Curated the content and led the design of the annual yearbook — the year's events and students' achievements."],
    },
    {
      kind: "Led",
      title: "Head of Academics",
      org: "The Bio-Being",
      points: ["Ran a series of biology workshops; club participation rose by 30%."],
      figures: [{ value: "+30%", label: "club participation" }],
    },
    { kind: "Founded", title: "Founder", org: "Project Minerva", points: [] },
    {
      kind: "Took part",
      title: "Member",
      org: "The Interritus Debate Society",
      points: ["15+ debates — team strategy and argument."],
      figures: [{ value: "15+", label: "debates" }],
    },
    { kind: "Took part", title: "Participant", org: "NPSI Hacks Hackathon", points: [] },
  ],
  groups: [
    {
      label: "Service & community",
      items: [
        "Rotary Clubs Singapore Heartlands",
        "NPSI Interact Club",
        "International E-RYLA youth participant (July 2021)",
        "COVID-19 Vaccine Ambassador",
        "Jurong CC CNY Hamper Distribution 2021",
        "Project Smile Walkathon: SMILEATHON",
        "East Coast Beach Plan",
        "Project Cheer Up NCF",
        "Workers’ rights matter",
        "Scratchbac SUTD",
      ],
    },
    { label: "Creative & wellbeing", items: ["Costume Designer for NPSI Annual Day", "(GOLD)Lens", "Hatha Yoga"] },
  ],
  skills: ["Communication", "Python"],
  marks: [
    { art: "npsWordmark", name: "NPS International School", note: "The school" },
    { art: "nps", name: "The NPS flame", note: "Its mark" },
  ],
  next: { id: "ntu", line: "Then NTU — Computer Science, with the MOE Tuition Grant" },
};

export const schools: Record<string, SchoolRecord> = {
  "giis-kindergarten": kindergarten,
  "giis-primary": primary,
  nps,
};

/** How many things a record lists in its groups — counted, never typed in. */
export const countItems = (r: SchoolRecord) => (r.groups ?? []).reduce((n, g) => n + g.items.length, 0);
