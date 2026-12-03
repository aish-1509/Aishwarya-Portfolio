/**
 * The atlas of her roots — one map, one story (/roots). Every place has a role in the story and a kind of
 * relationship to it; every line between places says what kind of connection it is, and journey lines are
 * drawn only for moves that happened (Singapore, about 2006; the return of 2026). Nothing here is a route
 * invented to join two pins.
 *
 * Her words (8 Nov 2026) for the family: both sides from Woraiyur; her maternal grandfather from Kumbakonam
 * (his early family history on Solaiyappan Street, near the Viswanathar temple — shown in the detail view, as
 * she approved); her mother grew up in Bangalore, her father worked there; her maternal grandfather's earlier
 * Bangalore areas (detail view, approved). Places still being verified are kept out of this file entirely (it
 * ships to the browser) and listed in docs/CONTENT_VERIFICATION.md; a new place needs only an entry here and
 * a link. Temple lines are her researched wording, tradition kept apart from documented history.
 */
import type { RootsPhotoId } from "@/content/media";

export type PlaceId = "woraiyur" | "srirangam" | "thiruvanaikaval" | "kumbakonam" | "thanjavur" | "bangalore" | "singapore";

/** What a place is to the story — this decides its marker, never its size on the map. */
export type PlaceRole = "heart" | "sacred" | "maternal" | "cultural" | "birthplace" | "upbringing";

/** The kinds of connection the map draws, each in its own line. */
export type LinkKind = "ancestral" | "maternal" | "sacred" | "cultural" | "family" | "journey";

export type Verification = "confirmed" | "to-verify";

export type Place = {
  id: PlaceId;
  name: string;
  region: string;
  role: PlaceRole;
  /** One line on the map's card. */
  tagline: string;
  /** What it is to her family — kept public-safe. */
  family?: "shared" | "maternal" | "paternal";
  /** The medallion beside its pin: a photograph, or a drawn emblem where there is none. */
  photo?: RootsPhotoId;
  emblem?: "gopuram" | "street" | "lamp";
  /** The step of the story this place opens. */
  step: StepId;
  /** Secondary places stay small and appear only when the map is close. */
  secondary?: boolean;
  /** An optional detail view, approved by her for the public page. */
  details?: { label: string; text: string }[];
};

export type Link = { a: PlaceId; b: PlaceId; kind: LinkKind; label: string; verification: Verification; since?: string };

export const LINK_KIND: Record<LinkKind, { label: string; note: string }> = {
  ancestral: { label: "Family roots", note: "Where both sides of my family come from" },
  maternal: { label: "Maternal branch", note: "My mother's side" },
  family: { label: "Family life", note: "Where the family's story continued" },
  sacred: { label: "Temple tradition", note: "A religious and cultural connection" },
  cultural: { label: "Heritage landscape", note: "The history and art around the family's home ground" },
  journey: { label: "A journey I made", note: "Moves that happened, and when" },
};

export const PLACES: Record<PlaceId, Place> = {
  woraiyur: {
    id: "woraiyur",
    name: "Woraiyur",
    region: "Tiruchirappalli, Tamil Nadu",
    role: "heart",
    tagline: "The heart of it — where both sides of my family come from.",
    family: "shared",
    photo: "kamalavalli-tank",
    step: "woraiyur",
  },
  srirangam: {
    id: "srirangam",
    name: "Srirangam",
    region: "Tiruchirappalli, Tamil Nadu",
    role: "sacred",
    tagline: "Lord Ranganatha's Srirangam, joined to Woraiyur by temple tradition.",
    emblem: "gopuram",
    step: "srirangam",
  },
  thiruvanaikaval: {
    id: "thiruvanaikaval",
    name: "Thiruvanaikaval",
    region: "Tiruchirappalli, Tamil Nadu",
    role: "sacred",
    tagline: "The Jambukeswarar Temple, on the same island.",
    photo: "thiruvanaikaval-gopuram",
    step: "srirangam",
    secondary: true,
  },
  kumbakonam: {
    id: "kumbakonam",
    name: "Kumbakonam",
    region: "Thanjavur district, Tamil Nadu",
    role: "maternal",
    tagline: "My maternal grandfather's town.",
    family: "maternal",
    emblem: "street",
    step: "kumbakonam",
    details: [{ label: "Family detail", text: "His early family history is associated with Solaiyappan Street, near the town's Viswanathar temple." }],
  },
  thanjavur: {
    id: "thanjavur",
    name: "Thanjavur",
    region: "Tamil Nadu",
    role: "cultural",
    tagline: "The Chola world around the family's home ground — and a family visit to the Big Temple.",
    photo: "thanjavur-family",
    step: "thanjavur",
  },
  bangalore: {
    id: "bangalore",
    name: "Bangalore",
    region: "Karnataka",
    role: "birthplace",
    tagline: "Where my mother grew up, my father worked — and where I was born.",
    family: "maternal",
    photo: "blr-paati-thatha",
    step: "bangalore",
    details: [{ label: "Family detail", text: "My maternal grandfather's earlier Bangalore years are tied to Vyalikaval, Jayamahal, Indiranagar and New Thippasandra." }],
  },
  singapore: {
    id: "singapore",
    name: "Singapore",
    region: "",
    role: "upbringing",
    tagline: "Where I grew up, learned, and began building my future.",
    photo: "blr-singapore-magnet",
    step: "singapore",
  },
};

/** The connections, each with its kind. Journey lines only for moves that happened. */
export const LINKS: Link[] = [
  { a: "woraiyur", b: "srirangam", kind: "sacred", label: "Kamalavalli Nachiyar and Lord Ranganatha — the festival tradition", verification: "confirmed" },
  { a: "srirangam", b: "thiruvanaikaval", kind: "sacred", label: "One island in the Kaveri", verification: "confirmed" },
  { a: "woraiyur", b: "kumbakonam", kind: "maternal", label: "My maternal grandfather's roots", verification: "confirmed" },
  { a: "woraiyur", b: "thanjavur", kind: "cultural", label: "The Chola landscape", verification: "confirmed" },
  { a: "woraiyur", b: "bangalore", kind: "family", label: "The family's story, continuing in Bangalore", verification: "confirmed" },
  { a: "bangalore", b: "singapore", kind: "journey", label: "Singapore, home from about 2006", verification: "confirmed", since: "about 2006" },
];

/** Where the map looks: a centre (lon, lat) and the span (degrees) that must fit. */
export type CameraId = "woraiyur" | "srirangam" | "region" | "delta" | "south" | "bangalore" | "dock" | "wide";
export const CAMERAS: Record<CameraId, { lon: number; lat: number; span: number }> = {
  woraiyur: { lon: 78.684, lat: 10.842, span: 0.16 },
  srirangam: { lon: 78.692, lat: 10.848, span: 0.09 },
  /** The Kaveri country, out to the coast: Woraiyur, Kumbakonam and Thanjavur together. */
  region: { lon: 79.15, lat: 10.9, span: 1.9 },
  delta: { lon: 79.08, lat: 10.88, span: 1.15 },
  south: { lon: 78.4, lat: 11.9, span: 4.4 },
  bangalore: { lon: 77.6, lat: 12.97, span: 2.6 },
  /** The small map in the corner, through the house: South India, Bangalore lit. */
  dock: { lon: 78.2, lat: 11.6, span: 7.5 },
  wide: { lon: 90.2, lat: 7.2, span: 30 },
};

export type StepId = "woraiyur" | "kamalavalli" | "srirangam" | "shrines" | "branches" | "kumbakonam" | "thanjavur" | "bangalore" | "born" | "home" | "singapore";

/** The story's steps, in order — each tells the map where to look, what is active and which lines to draw. */
export const STEPS: { id: StepId; camera: CameraId; place: PlaceId; links: LinkKind[]; chapter: "roots" | "beginnings" | "belonging" | "becoming" }[] = [
  { id: "woraiyur", camera: "woraiyur", place: "woraiyur", links: [], chapter: "roots" },
  { id: "kamalavalli", camera: "woraiyur", place: "woraiyur", links: [], chapter: "roots" },
  { id: "srirangam", camera: "srirangam", place: "srirangam", links: ["sacred"], chapter: "roots" },
  { id: "shrines", camera: "woraiyur", place: "woraiyur", links: ["sacred"], chapter: "roots" },
  { id: "branches", camera: "region", place: "woraiyur", links: ["sacred", "maternal", "cultural"], chapter: "roots" },
  { id: "kumbakonam", camera: "delta", place: "kumbakonam", links: ["maternal"], chapter: "roots" },
  { id: "thanjavur", camera: "delta", place: "thanjavur", links: ["cultural", "maternal"], chapter: "roots" },
  { id: "bangalore", camera: "south", place: "bangalore", links: ["family", "maternal", "cultural", "sacred"], chapter: "beginnings" },
  { id: "born", camera: "bangalore", place: "bangalore", links: ["family"], chapter: "beginnings" },
  { id: "home", camera: "bangalore", place: "bangalore", links: [], chapter: "belonging" },
  { id: "singapore", camera: "wide", place: "singapore", links: ["family", "journey"], chapter: "becoming" },
];

/** The globe's order of light — her narrative, place by place. */
export const GLOBE_LINES: { places: PlaceId[]; text: string }[] = [
  { places: ["woraiyur"], text: "My roots reach back to Woraiyur, in the historic heart of Tiruchirappalli." },
  { places: ["srirangam", "thiruvanaikaval"], text: "Around those roots lie generations of family history and the sacred traditions of Srirangam," },
  { places: ["kumbakonam", "thanjavur"], text: "connections to Kumbakonam, and the wider Chola landscape of Thanjavur." },
  { places: ["bangalore"], text: "Bangalore became part of my family's story, and was where I was born in 2003." },
  { places: ["singapore"], text: "Singapore became the place where I grew up, learned, and began building my future." },
];
