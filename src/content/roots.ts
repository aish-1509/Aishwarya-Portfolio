/**
 * Roots (/roots) — her life story before the work, in four chapters: Roots (Woraiyur, Trichy),
 * Beginnings (Bangalore, and her birth there), Belonging (the Bangalore home she kept returning to) and
 * Becoming (Singapore, where she grew up), which hands on to the rest of the portfolio.
 *
 * Every fact is hers (8 Nov 2026): both sides of the family from Woraiyur; her mother grew up in
 * Bangalore, her father worked there; born in Bangalore in 2003; grew up in Singapore; Paati and Thatha's
 * Bangalore home; the little things and places she named and approved; the March–April 2026 return.
 * Temple and history lines use the wording she checked (docs/CONTENT_VERIFICATION.md, "Roots"), keeping
 * tradition apart from documented history. English and romanized words only — no Tamil or Kannada script.
 * Nothing private: no address, no hospital, no birth time, no relatives' records; the full birth date only
 * when `site.features.fullBirthDate` is on (and then from roots-birth.ts, which never ships to the browser).
 */
import type { RootsPhotoId } from "@/content/media";

export type ChapterId = "roots" | "beginnings" | "belonging" | "becoming";

export type Temple = {
  id: "kamalavalli" | "panchavarneswarar" | "vekkali";
  name: string;
  tag: string;
  lines: string[];
  photos?: RootsPhotoId[];
  /** The drawn emblem for a temple without a photograph here. */
  emblem: "lotus" | "five" | "sky";
  emblemNote?: string;
};

export type LittleThing = {
  id: string;
  name: string;
  gloss: string;
  /** A line more, from what she has told of it. */
  more: string;
  /** Her photographs of it, the first the largest. None yet for some — those stay drawn, and say so. */
  photos: readonly RootsPhotoId[];
  /** The room of the house it belongs to. */
  room: string;
};

/** Where she was born, and the year. (The full date lives server-side only: src/content/roots-birth.ts.) */
const born = { city: "Bangalore", country: "India", year: "2003" } as const;

export const roots = {
  place: { name: "Woraiyur", city: "Tiruchirappalli", short: "Trichy" },
  born,

  /** The chapter rail: where you are in the story, and a way back to any part of it. */
  chapters: [
    { id: "roots", n: "01", label: "Roots", place: "Woraiyur" },
    { id: "beginnings", n: "02", label: "Beginnings", place: "Bangalore" },
    { id: "belonging", n: "03", label: "Belonging", place: "Bangalore" },
    { id: "becoming", n: "04", label: "Becoming", place: "Singapore" },
  ] satisfies readonly { id: ChapterId; n: string; label: string; place: string }[],

  /* ---------------------------------------------------------- 01 · Roots */
  hero: {
    kicker: "Chapter one · Roots",
    place: "Woraiyur · Tiruchirappalli",
    title: "Before my story began, there was Woraiyur.",
    lead: "Both sides of my family trace their roots to this historic part of Trichy — Woraiyur, also called Uraiyur, once a capital of the Early Cholas.",
  },

  // Three palm leaves, tied together.
  leaves: [
    "On my mother's side and on my father's, our roots are in one place: Woraiyur, in Tiruchirappalli.",
    "Generations of family history, tradition and belonging trace back here — long before my own story began.",
    "Woraiyur is not only a place on a map. It is ancestry and memory, devotion and belonging: the temples that anchor our family's faith, and the part of me that was here before I was.",
  ],

  temples: {
    kicker: "The temples of Woraiyur",
    title: "The temples that anchor us.",
    lead: "Three shrines of one old town, each holding a part of who we are.",
    list: [
      {
        id: "kamalavalli",
        name: "Kamalavalli Nachiyar Kovil",
        tag: "The Thirukkozhi Divya Desam · one of the 108",
        lines: [
          "According to the temple's sacred tradition, Kamalavalli Nachiyar — daughter of the Chola king Nanda Chola — married Lord Ranganatha, and this is her shrine.",
          "Woraiyur is traditionally regarded as the birthplace of Thiruppaan Alvar, one of the twelve Alvars.",
        ],
        photos: ["kamalavalli-gopuram", "kamalavalli-corridor", "kamalavalli-tank"],
        emblem: "lotus",
      },
      {
        id: "panchavarneswarar",
        name: "Panchavarneswarar Temple",
        tag: "Shiva, the Lord of five colours",
        lines: [
          "In this historic temple, Shiva is worshipped as Panchavarneswarar — the Lord of five colours. Its stone halls hold centuries of Woraiyur's memory, quiet and unhurried, the way a place is when it has outlasted kings.",
        ],
        emblem: "five",
        emblemNote: "Five colours, one light — drawn for the name the temple carries.",
      },
      {
        id: "vekkali",
        name: "Vekkali Amman Temple",
        tag: "A sanctum open to the sky",
        lines: [
          "Vekkali Amman's sanctum is famously open to the sky, without a roof above the goddess. Local legend gives its own reason; however it is told, she stands beneath the same sun and rain as the town around her.",
        ],
        emblem: "sky",
        emblemNote: "A shrine open to the sky, its lamp lit under the stars.",
      },
    ] satisfies readonly Temple[],
  },

  /* ----------------------------------------------------- 02 · Beginnings */
  beginnings: {
    kicker: "Chapter two · Beginnings",
    title: "Bangalore was part of our family's story before it became part of mine.",
    lines: ["My mother grew up here. My father worked here. And through my grandparents, Bangalore became a place of familiarity and family."],
  },

  /** The milestone: the thread gathers into one point of light — over Bangalore, on the map. */
  birth: {
    place: born.city,
    line: "Where my own story began.",
    body: "My family's story reaches back through generations in Woraiyur, Trichy. My own story began in Bangalore.",
  },

  /* ------------------------------------------------------- 03 · Belonging */
  belonging: {
    kicker: "Chapter three · Belonging",
    title: "I grew up elsewhere. But Bangalore never became just another city.",
    lines: [
      "It remained a place I returned to — where family, familiarity and everyday moments meant more than any landmark.",
    ],
    littleTitle: "The little things",
    littleLead: "Paati is my grandmother, Thatha my grandfather. Home, in their house, is made of things like these.",
    little: [
      { id: "hibiscus", name: "Hibiscus leaves", gloss: "for homemade hair washes", more: "Picked in Thatha's garden, with a little aloe vera, for homemade hair washes.", photos: ["blr-hibiscus-leaves", "blr-hairwash-paste-2", "blr-hibiscus-garden"], room: "wash" },
      { id: "kadalai", name: "Kadalai maavu and manjal", gloss: "gram flour and turmeric, for bathing", more: "Gram flour and turmeric, a little water — for bathing.", photos: [], room: "wash" },
      { id: "saambraani", name: "Saambraani", gloss: "its fragrant smoke, after bathing", more: "Lit after bathing, for its fragrant smoke.", photos: [], room: "wash" },
      { id: "cooking", name: "Paati's cooking", gloss: "familiar, home-cooked food", more: "Her dal khichdi, dal with jeera rice and rasam — and lunch laid out in steel.", photos: ["blr-lunch-table", "blr-lunch-spread", "blr-lunch-pans"], room: "kitchen" },
      { id: "garden", name: "Thatha's garden", gloss: "and its flowers for pooja", more: "Hibiscus and crotons, pots along the wall — and the flowers it gives for pooja.", photos: ["blr-garden-front-2", "blr-hibiscus-morning", "blr-garden-crotons"], room: "garden" },
      { id: "butta", name: "Hot butta", gloss: "roasted corn, with lemon and chilli", more: "Roasted on the coals, rubbed with lemon and chilli — a Bangalore taste I remember.", photos: ["blr-butta-roasted", "blr-butta", "blr-sweet-corn"], room: "city" },
    ] satisfies readonly LittleThing[],
    /** A callback, told here in the story; on the timeline it sits in its own place, 2026. */
    returnVisit: {
      when: "March–April 2026",
      title: "A return",
      lines: [
        "Years passed, and my everyday life went on in Singapore. But in March 2026 I went back — to Paati and Thatha, and to the city I know: Indiranagar, MG Road, rides on the Metro, the shelves of Blossom Book House.",
        "I flew back to Singapore in April. Some places stay with you, even when you are far away.",
      ],
    },
  },

  /* -------------------------------------------------------- 04 · Becoming */
  becoming: {
    kicker: "Chapter four · Becoming",
    title: "I was born in Bangalore, but I grew up in Singapore.",
    lines: [
      "Singapore has been home almost all my life. It was here that curiosity became education, questions became experiments, and interests became the work I do today.",
    ],
    timelineTitle: "A life, to scale",
    timelineLead: "From the year I was born to now — every school and role, each one a way into its full story.",
    close: [
      "Different places shaped different parts of my story.",
      "Together, they shaped how I see the world, the questions I ask, and the work I choose to pursue.",
    ],
    next: [
      { href: "/story#path", kicker: "Continue", label: "The work that followed", note: "My story — from the schools that shaped me to now" },
      { href: "/story#career", kicker: "Experience", label: "Every role and school", note: "The career river, chapter by chapter" },
      { href: "/lab/instruments#skills", kicker: "The intelligence map", label: "Every skill, and where I used it", note: "Connections across the work" },
    ],
  },

  /* ------------------------------------------------- the atlas: one map, one story */
  globe: {
    kicker: "The atlas of my roots",
    title: "One family, many places — and one place at the heart of it.",
    hint: "Press and hold the Earth",
    hintTouch: "Touch and hold the Earth",
    button: "Light every place",
    begin: "Begin in Woraiyur",
  },
  journey: {
    woraiyur: {
      kicker: "The heart · Woraiyur, Tiruchirappalli",
      title: "Woraiyur — the ground both sides of my family stand on.",
      lines: [
        "Woraiyur, also called Uraiyur, was once a capital of the Early Cholas — the historic heart of Tiruchirappalli.",
        "Three temples anchor it, and each of them anchors us.",
      ],
      temples: ["Kamalavalli Nachiyar Kovil", "Panchavarneswarar Temple", "Vekkali Amman Temple"],
    },
    kamalavalli: {
      kicker: "Woraiyur · Kamalavalli Nachiyar Kovil",
      title: "Open the doors.",
      doors: "Open the temple doors",
      close: "Close the doors",
      lotus: "Kamala means lotus — and the lotus is in her name.",
    },
    srirangam: {
      kicker: "Srirangam · across the Kaveri",
      title: "Woraiyur and Srirangam: one sacred landscape.",
      lines: [
        "According to the temple's sacred tradition, Kamalavalli Nachiyar married Lord Ranganatha — whose great temple stands at Srirangam, on an island in the Kaveri, a few kilometres from Woraiyur.",
        "In an annual festival tradition, Namperumal — Lord Ranganatha's festival image — travels from Srirangam to Woraiyur, to Kamalavalli Nachiyar. It is a temple tradition, not a story of my family's — but part of the world my family belongs to.",
        "On the same island stands the Jambukeswarar Temple at Thiruvanaikaval — the water element among the Pancha Bhoota Sthalams of Shiva. These are its stones, its corridors and its garden, in my photographs.",
      ],
    },
    shrines: {
      kicker: "Woraiyur · two more shrines",
      title: "The Lord of five colours, and a goddess under the sky.",
      lamp: "Light the lamp",
      lampLit: "Lit",
      lampNote: "A kuthu vilakku — the tall brass lamp of South Indian homes and temples, its wicks facing every way.",
    },
    branches: {
      kicker: "The family's branches",
      title: "From Woraiyur, the family's branches reach out.",
      lead: "Not a family tree of names and dates — just where each side of the family belongs, and how the places join.",
      cards: [
        { id: "shared", label: "Shared roots", place: "Woraiyur", text: "Both sides of my family trace their roots here." },
        { id: "maternal", label: "My mother's side", place: "Kumbakonam · Bangalore", text: "My maternal grandfather's roots are in Kumbakonam. My mother grew up in Bangalore, in my grandparents' home." },
        { id: "paternal", label: "My father's side", place: "Woraiyur · Trichy", text: "My father's roots are in Woraiyur and the Trichy region." },
      ],
    },
    kumbakonam: {
      kicker: "Kumbakonam · my mother's side",
      title: "Kumbakonam, my maternal grandfather's town.",
      lines: [
        "My maternal grandfather is from Kumbakonam — a temple town on the Kaveri, in Thanjavur district, a branch of my mother's family running east from Woraiyur.",
        "Kumbakonam belongs to Thanjavur district, but it is its own town: Thanjavur city is about 34 km away.",
      ],
      drawn: "Drawn, not photographed — an old street of the kind the town is known for.",
    },
    thanjavur: {
      kicker: "Thanjavur · the Chola world",
      title: "Thanjavur, and the world of the Cholas around us.",
      lines: [
        "The Brihadisvara Temple — the Big Temple — was commissioned by Rajaraja Chola I and consecrated around 1010 CE. It belongs to the later Cholas, whose world spread across this delta; the Early Cholas had ruled from Woraiyur.",
        "The Thanjavur style of painting — gold leaf, gesso and colour — comes from the same land. One of Krishna on a swing is in my photographs from Bangalore.",
      ],
    },
    bangalore: {
      kicker: "Bangalore · the story continues",
      title: "The roots remained in Trichy. But another city became part of our family's story.",
    },
  },

  /* ------------------------------------------------- a day at home (Belonging) */
  home: {
    kicker: "A day at Paati and Thatha's",
    title: "Bangalore, from morning to night.",
    lead: "Not one particular day — the things that make the house what it is, from the kolam at the door to dinner by candlelight. Touch anything that glows.",
    rooms: {
      door: { time: "Early morning", title: "Morning, at the door", text: "A kolam at the threshold, the shutters opened to the light, coffee poured and idlis lifted from the steamer." },
      garden: { time: "Morning", title: "Thatha's garden", text: "Hibiscus and crotons, pots along the wall — and the flowers it gives for pooja." },
      wash: { time: "Late morning", title: "The hair wash", text: "Hibiscus leaves for homemade hair washes, kadalai maavu and manjal for bathing, and saambraani after." },
      kitchen: { time: "Afternoon", title: "Paati's kitchen", text: "Familiar, home-cooked food — Paati's dal khichdi, dal with jeera rice, rasam — and lunch laid out in steel." },
      city: { time: "Late afternoon", title: "Out in the city", text: "Indiranagar and MG Road, the Metro, bookshops — hot butta with lemon and chilli, masala puri near the Raghavendra temple, and everything else on the way home." },
      silk: { time: "Evening", title: "Silk and gold", text: "Silk pavadais in every colour, sarees in lit windows, jhumkas on their card." },
      pooja: { time: "Dusk", title: "The pooja room", text: "Lamps, flowers and offerings — and the quiet of the pooja room as the day ends." },
      night: { time: "Night", title: "By lamplight and candlelight", text: "Flowers on the table, mehendi on the hands, rain at the window — and, one night in July 2024, dinner by candlelight." },
    },
    illustrative: "Drawn interactions show traditions as they are commonly practised — illustrations, not records of any particular day.",
  },

  /** Said once, under the lamp at the very end. */
  closing: "My roots are in Woraiyur. My story began in Bangalore. I carry both with me.",
  credit:
    "Photographs: my own — from Woraiyur, Thiruvanaikaval, Thanjavur and Bangalore, shared with my family's blessing — and two of Kamalavalli Nachiyar Kovil, used with permission.",
} as const;
