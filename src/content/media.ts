/**
 * Image registry — every photo, logo and artwork on the site is imported here,
 * once, so Next.js can size, optimise and blur-load it. Files live in
 * `src/assets/images/` (processed copies of the originals in `/images`; the
 * full source → asset → usage map is in docs/IMAGE_MANIFEST.md).
 */
import type { StaticImageData } from "next/image";

import portraitImg from "@/assets/images/portrait.jpg";


import ntu from "@/assets/images/logos/ntu.png";
import ntuPadded from "@/assets/images/logos/ntu-padded.jpg";
import ntuEos from "@/assets/images/logos/ntu-eos-lockup.png";
import eos from "@/assets/images/logos/eos.jpg";
import ccdsLight from "@/assets/images/logos/ccds-light.jpg";
import ccdsNavy from "@/assets/images/logos/ccds-navy.png";
import inspiraz from "@/assets/images/logos/inspiraz.png";
import panasonic from "@/assets/images/logos/panasonic.webp";
import sfa from "@/assets/images/logos/sfa.webp";
import dxc from "@/assets/images/logos/dxc.jpg";
import misumi from "@/assets/images/logos/misumi-kaizen.png";
import npsFlame from "@/assets/images/logos/nps-flame.jpg";
import npsWordmark from "@/assets/images/logos/nps.png";
import giisMark from "@/assets/images/logos/giis-mark.png";
import giisLockup from "@/assets/images/logos/giis.png";
import giisStacked from "@/assets/images/logos/giis-stacked.png";
import gsg from "@/assets/images/logos/gsg.png";
import gsf from "@/assets/images/logos/gsf.png";
import scds from "@/assets/images/logos/scds-club.jpg";
import augmentusIcon from "@/assets/images/logos/augmentus-icon.png";
import augmentusWordmark from "@/assets/images/logos/augmentus-wordmark.png";

export const portrait = {
  src: portraitImg,
  alt: "Aishwarya Anand smiling, in a navy blazer and white shirt, against a grey studio backdrop",
};

/**
 * A logo or mark as it sits on a tile. `bg` is sampled from the artwork's own
 * background so the tile edge disappears; `contain` marks get `pad` (% of the
 * tile's shorter side) of breathing room, `cover` marks are full-bleed squares.
 */
export type BrandArt = {
  src: StaticImageData;
  fit: "contain" | "cover";
  bg: string;
  pad?: number;
  /** Logos on white need a hairline so the tile doesn't dissolve into a white page. */
  light?: boolean;
};

export const brandArt = {
  panasonic: { src: panasonic, fit: "contain", bg: "#ffffff", pad: 14, light: true },
  augmentus: { src: augmentusIcon, fit: "cover", bg: "#13bc93" },
  augmentusWordmark: { src: augmentusWordmark, fit: "contain", bg: "#06110d", pad: 6 },
  inspiraz: { src: inspiraz, fit: "contain", bg: "#ffffff", pad: 10, light: true },
  ntu: { src: ntu, fit: "contain", bg: "#ffffff", pad: 12, light: true },
  ntuPadded: { src: ntuPadded, fit: "cover", bg: "#ffffff", light: true },
  ntuEos: { src: ntuEos, fit: "contain", bg: "#ffffff", pad: 8, light: true },
  ccds: { src: ccdsLight, fit: "cover", bg: "#ffffff", light: true },
  ccdsNavy: { src: ccdsNavy, fit: "cover", bg: "#181c65" },
  eos: { src: eos, fit: "cover", bg: "#f5f5f5", light: true },
  sfa: { src: sfa, fit: "contain", bg: "#ffffff", pad: 12, light: true },
  dxc: { src: dxc, fit: "contain", bg: "#ffffff", pad: 12, light: true },
  misumi: { src: misumi, fit: "contain", bg: "#ffffff", pad: 10, light: true },
  nps: { src: npsFlame, fit: "contain", bg: "#ffffff", pad: 10, light: true },
  npsWordmark: { src: npsWordmark, fit: "contain", bg: "#ffffff", pad: 10, light: true },
  // GIIS: the swirl alone for small tiles (cut from the wide lockup); the lockups where there's room to read them.
  giis: { src: giisMark, fit: "contain", bg: "#ffffff", pad: 12, light: true },
  giisLockup: { src: giisLockup, fit: "contain", bg: "#ffffff", pad: 10, light: true },
  giisStacked: { src: giisStacked, fit: "contain", bg: "#ffffff", pad: 8, light: true },
  gsg: { src: gsg, fit: "contain", bg: "#ffffff", pad: 10, light: true },
  gsf: { src: gsf, fit: "contain", bg: "#ffffff", pad: 10, light: true },
  scds: { src: scds, fit: "cover", bg: "#d9d9d9" },
} satisfies Record<string, BrandArt>;

export type BrandArtKey = keyof typeof brandArt;

/** Photographs for /roots live in their own registry (src/content/roots-photos.ts). */
export { rootsPhotos, type RootsPhoto, type RootsPhotoId } from "@/content/roots-photos";
