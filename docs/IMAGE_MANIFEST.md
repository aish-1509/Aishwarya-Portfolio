# Image Manifest

Every file in the `/images` drop folder, what was done to it, and where it appears on the
site. The site never reads `/images` directly: processed copies live in
`src/assets/images/` and are registered once in `src/content/media.ts`, so Next.js can size,
optimise (WebP) and blur-load them.

`/images` itself is git-ignored — see [Non-image files](#non-image-files) for why.

## Portrait (1)

| Original | Asset | Processing | Appears in |
|---|---|---|---|
| `IMG_9766.jpg` | `portrait.jpg` | Copied as-is. Checked first: no GPS or camera metadata. | Hero portrait (the LCP image, preloaded) · About page portrait · Contact page profile chip · contact-finale avatar · Open Graph share card |

## Apple artwork (7)

| Original | Asset | Processing | Appears in |
|---|---|---|---|
| `apple-logo-3840x2160-16996.jpg` | `apple/eclipse-landscape.jpg` | 3840 → 3200 px wide, JPEG q88 | "06 — Now" eclipse scene, wide viewports |
| `Eclipse-Apple-Logo-Dark-950x1689.jpg` | `apple/eclipse-portrait.jpg` | Copied as-is | "06 — Now" eclipse scene, tall/mobile viewports (art direction via one `<picture>`) · Experience "Now" chapter (the pointer-lit frame) |
| `Apple-50th-anniversary-wallpaper_Black_Mac.jpg` | `apple/fifty-years.jpg` | 5120 → 3200 px wide, JPEG q88 | "Apple at 50" timeline — *2026 · Fifty years* |
| `Apple_Computer_Logo_rainbow.svg.webp` | `apple/rainbow-1977.webp` | Copied as-is (transparent) | "Apple at 50" — *1977 · Six colours* · the Apple logo tile (hero badge, logo marquee) |
| `yJaNqkw6JPf2QuXiYobcY3.jpg` | `apple/glass-2019.jpg` | Copied as-is | "Apple at 50" — *2019 · Layers of glass* |
| `images-4.jpeg` | `apple/store-sign.jpg` | Copied as-is (739 px wide, so it's kept small on screen) | "Apple at 50" — photo beside the heading |
| `p-1-91118042-apple-share-buyback-largest-in-us-history.jpg.jxl` | `apple/blue-band.jpg` | **JPEG XL → JPEG** (decoded with `sips`, q90); only Safari can display JXL | "Apple at 50" — *1998 · One colour* |

## Logos (21)

Wordmarks whose canvas carried large margins were trimmed with `sharp` and given a uniform
border, so tile padding (not the file) controls visual size. Tile backgrounds are sampled from
each file so the tile edge disappears (`bg` in `media.ts`).

| Original | Asset | Processing | Appears in |
|---|---|---|---|
| `images.png` | `logos/ntu.png` | Copied as-is | NTU tile — marquee, The Path orbit, project cards, Experience (NTU, Wee Kim Wee, LCC), About |
| `ntu-placeholder-d.jpg` | `logos/ntu-padded.jpg` | Copied as-is (its whitespace is the point) | Foundations — university card banner |
| `2026-10-01-165303.661248EOS_NTU_logo_horizontal.png` | `logos/ntu-eos-lockup.png` | 3000 → 2400 px, trimmed | Climate-Risk Analytics cover plate |
| `images-5.jpeg` | `logos/eos.jpg` | Copied as-is | Earth Observatory tile — marquee, orbit, Experience |
| `images-2.jpeg` | `logos/ccds-light.jpg` | Copied as-is | CCDS tile — Research showcase, orbit, Impact, Experience, About |
| `images-2.png` | `logos/ccds-navy.png` | Copied as-is | Foundations CCDS card · AAPred cover plate · marquee |
| `Inspiraz-01.png` | `logos/inspiraz.png` | 8434 → 2400 px, trimmed | Production OCR cover plate · Inspiraz tile (marquee, orbit, Impact, Experience) |
| `Panasonic_logo_(Blue).svg.webp` | `logos/panasonic.webp` | Copied as-is (transparent) | LLM Evaluation cover plate · tile (marquee, orbit, Impact, Experience) |
| `SFA_logo.webp` | `logos/sfa.webp` | Copied as-is (transparent) | Food Research cover plate · tile (marquee, orbit, Impact) |
| `dxc-technology_dxc-technology-custom-software-development-services_1785404819219.jpg` | `logos/dxc.jpg` | 3584 → 2400 px, trimmed | QA Automation cover plate · tile (marquee, orbit, Impact, Experience) |
| `facebook_cover_photo_2_ccfbc778-f2d0-427b-abbe-32e6160c74d2.png` | `logos/misumi-kaizen.png` | Trimmed (mark filled ~¼ of the canvas) | LISA 1.0 cover plate · tile (marquee, orbit, Experience) |
| `images-3.jpeg` | `logos/nps-flame.jpg` | Trimmed | NPS tile — orbit, Experience list and cards, the NPS chapter's logo wall, About |
| `nps_logo-min.png` | `logos/nps.png` | Copied as-is (transparent) | The NPS chapter's logo wall · /experience education stack (IB, IGCSE) |
| `images.jpeg` | `logos/scds-club.jpg` | Copied as-is | SCDS Club — Foundations card, marquee, orbit, Experience, About |
| `images-3.png` | `logos/augmentus-icon.png` | Copied as-is | Augmentus tile — orbit, Experience |
| `og-image.png` (Augmentus's share card) | `logos/augmentus-wordmark.png` | Trimmed on its own near-black | Marquee |
| `GIIS_ No-Tagline.png.webp` (added 8 Nov) | `logos/giis-mark.png` | The swirl alone: the left half of the lockup, trimmed and squared on transparent (900 px) | GIIS tile — Experience list rows, river cards, chapter heroes, My story's Foundations orbit, About (learning path, logo strip), /experience nodes |
| `GIIS_ No-Tagline.png.webp` | `logos/giis.png` | Trimmed, transparent, 2146 → 1800 px | GIIS chapters — the logo wall · /experience education stack (Primary, Kindergarten) |
| `c5swsjltzthp8aupjhnk.webp` (the stacked GIIS lockup) | `logos/giis-stacked.png` | Trimmed on its white and given a white border, 2968 → 1400 px tall | GIIS chapters — the logo wall |
| `gsg-logo.png` | `logos/gsg.png` | Trimmed, transparent, 2048 → 1800 px | GIIS chapters — the logo wall · education stack · About logo strip |
| `GSF+Logo+Black.png.webp` | `logos/gsf.png` | Trimmed, transparent, uniform border | GIIS chapters — the logo wall · education stack · About logo strip |

## Roots (9) — added 8 Nov 2026

Re-encoded upright with **no metadata** (sharp, no `withMetadata`); none of the originals carried GPS.
Which temple each shows is her answer (8 Nov 2026).

| Original | Asset | Processing | Appears in |
|---|---|---|---|
| `20240102_174450.jpg` (hers, 2 Jan 2024) | `roots/kamalavalli-tank.jpg` | 4000 → 2800 px, q84 | /roots opening (full-bleed) · Kamalavalli arch · gallery · About's Roots card |
| `unnamed-2.jpg` (downloaded; **used with permission** — her word, 8 Nov; source pending) | `roots/kamalavalli-gopuram.jpg` | Re-encoded, q84 | Kamalavalli feature, inside the gopuram outline · gallery |
| `unnamed.jpg` (downloaded; **used with permission** — her word, 8 Nov; source pending) | `roots/kamalavalli-corridor.jpg` | Re-encoded, q84 | Kamalavalli arch · gallery |
| `20240102_122020.jpg` (hers) | `roots/thiruvanaikaval-gopuram.jpg` | 4000 → 1600 px tall | Gallery — Thiruvanaikaval |
| `20240102_125410.jpg` (hers) | `roots/thiruvanaikaval-gopuram-court.jpg` | 4000 → 1600 px tall | Gallery |
| `20240102_123113.jpg` (hers) | `roots/thiruvanaikaval-corridor.jpg` | 4000 → 2800 px | Gallery |
| `20240102_115539.jpg` (hers) | `roots/thiruvanaikaval-garden.jpg` | 4000 → 2600 px | Gallery |
| `20240102_115649.jpg` (hers) | `roots/thiruvanaikaval-bananas.jpg` | 4000 → 1500 px tall | Gallery |
| `IMG_1093.JPG` (hers — her family; shown with her consent) | `roots/thanjavur-family.jpg` | Re-encoded | Gallery — Thanjavur |

The credit registry is `media.ts` itself: every roots photo carries `own`, `credit` and, for family photographs, `consent`.

## Roots — Bangalore (15) — added 8 Nov 2026

From `Bangalore_Pics/` (hers). Re-encoded upright with **no metadata**; privacy edits checked by eye. The Samsung
files are dated by their names (6 Jan 2024; 26 Jul – 15 Aug 2024); the iPhone files carry no date, so no caption
claims one. Family photographs shown with her approval (8 Nov): `consent` in `media.ts`.

| Original | Asset | Processing | Appears in |
|---|---|---|---|
| `20240727_173153.jpg` | `roots/bangalore/old-building.jpg` | → 2400 px | Beginnings |
| `20240106_090835.jpg` (family approval) | `roots/bangalore/creeper-wall.jpg` | Cropped to the top 72% — the house number and gate removed; never captioned as anyone's home | Beginnings |
| `076E54B2-….JPG` (family approval) | `roots/bangalore/paati-thatha.jpg` | Cropped to 85.5% width — a security guard at the right edge removed | Belonging · Out together |
| `90B8AA97-….JPG` | `roots/bangalore/breakfast.jpg` | → 1600 px | Out together |
| `20240731_114117.jpg` | `roots/bangalore/butta.jpg` | → 1500 px | The little things (Hot butta) · On the street |
| `DFC7E0C7-….JPG` | `roots/bangalore/masala-puri.jpg` | → 1600 px | On the street |
| `80ADEDA0-….JPG` | `roots/bangalore/streamers.jpg` | → 2200 px | On the street |
| `20240815_111919.jpg` (family approval) | `roots/bangalore/anklet.jpg` | Top 7.5% cropped — his face out of frame | At home |
| `20240815_232204.jpg` | `roots/bangalore/mehendi.jpg` | → 1400 px | At home |
| `B26B7324-….JPG` | `roots/bangalore/offering.jpg` | → 1600 px | At home |
| `86180B8C-….JPG` | `roots/bangalore/fridge.jpg` | Three photo magnets with faces blurred | At home |
| `20240814_083722.jpg` | `roots/bangalore/tricolour.jpg` | → 1400 px (no plates visible — checked) | Small moments |
| `20240814_170301.jpg` | `roots/bangalore/painting.jpg` | → 1400 px | Small moments |
| `20240811_065845.jpg` | `roots/bangalore/hibiscus-morning.jpg` | → 1500 px | Small moments |
| `20240808_154403.jpg` | `roots/bangalore/hibiscus-garden.jpg` | → 1500 px | The little things (Hibiscus leaves) |

The owner approved the complete supplied family collection for public display on 4 December 2026. The [photo index](https://aishwarya-portfolio-tau.vercel.app/roots/photos) includes the photographs previously available only within individual activities and seven additional, metadata-stripped WebP photographs. The additions show an evening walk, a dining hall, two views of banana plants, a dosa, the household shrine and frangipani. The existing video edit and photo credits still apply.

## Non-image files

Two files in `/images` are not images and are **not used**:

| File | What it is | Handling |
|---|---|---|
| `[internal file — name withheld]` | An internal employer work page (title withheld). | Excluded — the site never describes Apple work. `/images` is git-ignored so it can't be committed by accident. |
| `aishwarya-portfolio.zip` | A 1 Nov 2026 zip of this project's own source. | Not an image; not used. |

## Adding or swapping an image

1. Put the processed file in `src/assets/images/` (resize anything wider than ~3200 px).
2. Import it in `src/content/media.ts` — as a `brandArt` entry for logos (set `fit`, `bg`,
   `pad`, `light`), or into `portrait` / `appleArt`.
3. Logos for an organisation: point its `art` key in `src/content/logos.ts` at the new entry.
