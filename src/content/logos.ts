/**
 * Company & institution logos. Every org renders a consistent logo tile using
 * its real mark from `src/content/media.ts` (`art`). An org without artwork —
 * or Apple, when `site.features.appleArtwork` is off — falls back to an
 * original colour-coded monogram, so a tile always renders.
 */
import type { BrandArtKey } from "@/content/media";

export type LogoSpec = {
  key: string;
  name: string; // full, for accessibility/labels
  shortName: string; // compact label for the logo wall
  mark: string; // monogram fallback
  hue: number;
  dark?: boolean; // graphite monogram tile
  art?: BrandArtKey;
};

export const logos: Record<string, LogoSpec> = {
  schaeffler: { key: "schaeffler", name: "Schaeffler Hub for Advanced Research", shortName: "Schaeffler", mark: "S", hue: 155 },
  apple: { key: "apple", name: "Apple", shortName: "Apple", mark: "A", hue: 220, dark: true },
  panasonic: { key: "panasonic", name: "Panasonic R&D Center Singapore", shortName: "Panasonic", mark: "Pa", hue: 218, art: "panasonic" },
  augmentus: { key: "augmentus", name: "Augmentus Robotics", shortName: "Augmentus", mark: "Au", hue: 160, art: "augmentus" },
  inspiraz: { key: "inspiraz", name: "Inspiraz Technology (VizCam)", shortName: "Inspiraz", mark: "In", hue: 100, art: "inspiraz" },
  ntu: { key: "ntu", name: "Nanyang Technological University", shortName: "NTU", mark: "NTU", hue: 232, art: "ntu" },
  ccds: { key: "ccds", name: "NTU College of Computing and Data Science", shortName: "NTU CCDS", mark: "CC", hue: 236, art: "ccds" },
  dxc: { key: "dxc", name: "DXC Technology", shortName: "DXC", mark: "DXC", hue: 20, art: "dxc" },
  misumi: { key: "misumi", name: "Misumi Kaizen OÜ Group", shortName: "Misumi Kaizen", mark: "MK", hue: 186, art: "misumi" },
  eos: { key: "eos", name: "Earth Observatory of Singapore", shortName: "Earth Observatory", mark: "EOS", hue: 210, art: "eos" },
  sfa: { key: "sfa", name: "Singapore Food Agency", shortName: "Singapore Food Agency", mark: "SFA", hue: 24, art: "sfa" },
  // NTU schools and centres without their own artwork use the university crest.
  wkw: { key: "wkw", name: "Wee Kim Wee School, NTU", shortName: "Wee Kim Wee", mark: "WKW", hue: 34, art: "ntu" },
  lcc: { key: "lcc", name: "NTU Language & Communication Centre", shortName: "NTU LCC", mark: "LCC", hue: 198, art: "ntu" },
  scds: { key: "scds", name: "NTU Students' Computing and Data Science Club", shortName: "SCDS Club", mark: "SC", hue: 214, art: "scds" },
  nps: { key: "nps", name: "NPS International School, Singapore", shortName: "NPS International", mark: "NPS", hue: 28, art: "nps" },
  giis: { key: "giis", name: "Global Indian International School, Singapore", shortName: "GIIS", mark: "GIIS", hue: 205, art: "giis" },
  // The group and the foundation behind GIIS — her LinkedIn lists the school under the group.
  gsg: { key: "gsg", name: "Global Schools Group", shortName: "Global Schools Group", mark: "GSG", hue: 212, art: "gsg" },
  gsf: { key: "gsf", name: "Global Schools Foundation", shortName: "Global Schools Foundation", mark: "GSF", hue: 0, art: "gsf" },
};

/**
 * The homepage marquee — two rows, industry above, education & research below.
 * Each entry names the artwork variant that reads best at marquee size.
 */
export const marqueeRows: { key: string; art: BrandArtKey }[][] = [
  [
    { key: "panasonic", art: "panasonic" },
    { key: "augmentus", art: "augmentusWordmark" },
    { key: "inspiraz", art: "inspiraz" },
    { key: "dxc", art: "dxc" },
    { key: "misumi", art: "misumi" },
  ],
  [
    { key: "ntu", art: "ntu" },
    { key: "ccds", art: "ccdsNavy" },
    { key: "eos", art: "eos" },
    { key: "sfa", art: "sfa" },
    { key: "scds", art: "scds" },
    { key: "nps", art: "npsWordmark" },
  ],
];
