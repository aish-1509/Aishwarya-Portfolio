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

All seven sit behind one switch, `site.features.appleArtwork` in `src/lib/site.ts`. See
[CONTENT_VERIFICATION.md](CONTENT_VERIFICATION.md#apple-artwork--trademark-check-before-deploying).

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

**Left out:** `20240726_212752.jpg` (Paati at night) — a walking stick in frame and a legible car number plate.

## Roots — the Living Atlas: every photograph (9 Nov 2026)

All 135 roots photographs, re-exported from her originals by `node scripts/photos/roots.cjs` (sharp: upright, no
metadata, Lanczos resampling, a gentle uniform finish — saturation ×1.06, contrast ×1.04, fine sharpening — mozjpeg
q84). **Resolution:** each is exported at up to the long edge shown (most 2400 px, the large ones 2600–3200),
never enlarged beyond its original — the higher resolution she asked for comes from re-exporting the full
originals, not from invented detail. Two downloaded Kamalavalli Nachiyar Kovil photographs (1360 px) and the
Thanjavur photograph (1600 px) are as large as their originals allow. Privacy edits are crops and blurs only, listed
below. The registry with alt text, captions, credit and consent is `src/content/roots-photos.ts`; "the album"
means the photo appears in the whole album at the end of the house (every photograph does).

| Original | Export (`src/assets/images/roots/`) | Long edge | Edits | Id — caption | Where |
|---|---|---|---|---|---|
| `images/20240102_174450.jpg` | `kamalavalli-tank.jpg` | 3200 | — | `kamalavalli-tank` — The temple tank at dusk | the opening (full-bleed), step: woraiyur, map medallion |
| `images/unnamed-2.jpg` | `kamalavalli-gopuram.jpg` | 2400 | no finish | `kamalavalli-gopuram` — The rajagopuram, its gateway marked with the namam | temple doors |
| `images/unnamed.jpg` | `kamalavalli-corridor.jpg` | 2400 | no finish | `kamalavalli-corridor` — Granite pillars, and a kolam on the stone | step: kamalavalli, beside the palm leaves |
| `images/20240102_122020.jpg` | `thiruvanaikaval-gopuram.jpg` | 2600 | — | `thiruvanaikaval-gopuram` — Siva Siva — the gopuram at the end of the stone path | step: srirangam, map medallion |
| `images/20240102_125410.jpg` | `thiruvanaikaval-gopuram-court.jpg` | 2600 | — | `thiruvanaikaval-gopuram-court` — Another gopuram, across the courtyard | step: srirangam |
| `images/20240102_123113.jpg` | `thiruvanaikaval-corridor.jpg` | 3000 | — | `thiruvanaikaval-corridor` — The great pillared corridor, a yali on every pillar | step: srirangam |
| `images/20240102_115539.jpg` | `thiruvanaikaval-garden.jpg` | 2800 | — | `thiruvanaikaval-garden` — The temple garden, and its Nagalinga tree | step: srirangam |
| `images/20240102_115649.jpg` | `thiruvanaikaval-bananas.jpg` | 2400 | — | `thiruvanaikaval-bananas` — Red bananas against the temple wall | step: srirangam |
| `images/IMG_1093.JPG` · family approval | `thanjavur-family.jpg` | 2400 | — | `thanjavur-family` — With my parents, on the steps of the Big Temple | step: thanjavur, family album, map medallion |
| `Bangalore_Pics/20240808_154403.jpg` | `bangalore/hibiscus-garden.jpg` | 2400 | — | `blr-hibiscus-garden` — A red hibiscus, among its leaves | room: garden, little things |
| `Bangalore_Pics/20240811_065845.jpg` | `bangalore/hibiscus-morning.jpg` | 2400 | — | `blr-hibiscus-morning` — An orange hibiscus, early one morning | room: garden |
| `Bangalore_Pics/076E54B2-60C8-4C9A-BAB1-15FE53AB3602.JPG` · family approval | `bangalore/paati-thatha.jpg` | 2400 | crop [0, 0, 0.855, 1]; a security guard at the right edge trimmed off | `blr-paati-thatha` — Paati and Thatha, walking in together | step: bangalore, family album, map medallion |
| `Bangalore_Pics/90B8AA97-6644-47DA-BF7E-9CA3237542F5.JPG` | `bangalore/breakfast.jpg` | 2400 | — | `blr-breakfast` — Breakfast on banana leaf — idli, chutney, and hands reaching in from every side | room: door |
| `Bangalore_Pics/20240731_114117.jpg` | `bangalore/butta.jpg` | 2400 | — | `blr-butta` — Hot butta, the lemons waiting | room: city, little things |
| `Bangalore_Pics/DFC7E0C7-AB52-4134-A450-D53C3BCD1FD5.JPG` | `bangalore/masala-puri.jpg` | 2400 | — | `blr-masala-puri` — Masala puri, and a Limca | room: city |
| `Bangalore_Pics/80ADEDA0-6125-447E-874F-8B609C0E9908.JPG` | `bangalore/streamers.jpg` | 2800 | — | `blr-streamers` — Streamers and lights strung across a street | room: city |
| `Bangalore_Pics/20240727_173153.jpg` | `bangalore/old-building.jpg` | 3000 | — | `blr-old-building` — Old Bangalore, behind its railings and trees | step: bangalore |
| `Bangalore_Pics/20240106_090835.jpg` · family approval | `bangalore/creeper-wall.jpg` | 2400 | crop [0, 0, 1, 0.72]; house number and gate cropped away | `blr-creeper-wall` — A creeper finding its way down a Bangalore wall | step: bangalore |
| `Bangalore_Pics/20240815_111919.jpg` · family approval | `bangalore/anklet.jpg` | 2400 | crop [0, 0.075, 1, 0.925]; his face kept out of frame | `blr-anklet` — Thatha, fastening an anklet | room: night, family album |
| `Bangalore_Pics/20240815_232204.jpg` | `bangalore/mehendi.jpg` | 2400 | — | `blr-mehendi` — Mehendi, dark to the fingertips | room: night |
| `Bangalore_Pics/20240814_083722.jpg` | `bangalore/tricolour.jpg` | 2400 | — | `blr-tricolour` — The tricolour at the railing, the day before Independence Day, 2024 | room: door |
| `Bangalore_Pics/20240814_170301.jpg` | `bangalore/painting.jpg` | 2400 | — | `blr-painting` — A painting of flowers, out in the sun | room: night |
| `Bangalore_Pics/86180B8C-1648-4780-8398-8268B1E24D43.JPG` | `bangalore/fridge.jpg` | 2400 | blurred patches; photo magnets with faces | `blr-fridge` — A fridge door of everywhere — Singapore among them | room: night |
| `Bangalore_Pics/B26B7324-0B44-4FC7-A9DB-F9BB4A2022DE.JPG` | `bangalore/offering.jpg` | 2400 | — | `blr-offering` — An offering of coconut, banana and flowers | room: pooja |
| `bangalore_images1/ (HEIC → JPEG by sips)IMG_0277.jpg` | `bangalore/banana-pot.jpg` | 2400 | — | `blr-banana-pot` — A young banana plant, potted by a gate | room: garden |
| `bangalore_images1/ (HEIC → JPEG by sips)IMG_0278.jpg` | `bangalore/banana-pot-2.jpg` | 2400 | — | `blr-banana-pot-2` — Its leaves, catching the sun | room: garden |
| `bangalore_images1/ (HEIC → JPEG by sips)IMG_0513.jpg` | `bangalore/dosa.jpg` | 2400 | — | `blr-dosa` — A dosa on banana leaf, with chutney | room: door |
| `bangalore_images1/ (HEIC → JPEG by sips)IMG_5305.jpg` | `bangalore/pooja-room.jpg` | 2800 | — | `blr-pooja-room` — The pooja room, its offerings laid out | room: pooja |
| `bangalore_images1/0798DA6E-2BD4-43B0-B1C1-C19BCA83EC8C.JPG` | `bangalore/ring-stall.jpg` | 2400 | — | `blr-ring-stall` — Rings, laid out on red cloth | room: silk |
| `bangalore_images1/1B5938F0-4D88-4B40-A31E-37850E2DF847.JPG` | `bangalore/earring-stall.jpg` | 2400 | — | `blr-earring-stall` — Jhumkas and clips at a street stall | room: silk, jewellery box |
| `bangalore_images1/20231225_174837.jpg` | `bangalore/saree-shop.jpg` | 2400 | — | `blr-saree-shop` — A saree shop, lit for the evening | room: silk |
| `bangalore_images1/20231225_181541.jpg` | `bangalore/market-lane.jpg` | 2400 | — | `blr-market-lane` — A market lane, after dark | room: city |
| `bangalore_images1/20231225_185441.jpg` | `bangalore/silks-shopfront.jpg` | 2800 | — | `blr-silks-shopfront` — Silks and sarees, by the sign's glow | room: silk |
| `bangalore_images1/20231225_185612.jpg` | `bangalore/ethnic-shop.jpg` | 2400 | — | `blr-ethnic-shop` — Mannequins in a row | room: silk |
| `bangalore_images1/20231225_185626.jpg` | `bangalore/street-night.jpg` | 2400 | — | `blr-street-night` — A shopping street at night | room: city |
| `bangalore_images1/20231225_191307.jpg` | `bangalore/pavadai.jpg` | 2400 | — | `blr-pavadai` — Silk pavadais, in every colour | room: silk |
| `bangalore_images1/20231225_191749.jpg` | `bangalore/jeweller-entrance.jpg` | 2400 | — | `blr-jeweller-entrance` — A jeweller's, lit gold | room: silk |
| `bangalore_images1/20240106_131730.jpg` | `bangalore/garden-path.jpg` | 2400 | — | `blr-garden-path` — A garden path, under a pergola | room: garden |
| `bangalore_images1/20240106_141057.jpg` | `bangalore/thali-chapati.jpg` | 2800 | — | `blr-thali-chapati` — A thali — chapati, rice and curries | room: city |
| `bangalore_images1/20240106_141102.jpg` | `bangalore/thali-poori.jpg` | 2800 | — | `blr-thali-poori` — A thali with pooris | room: city |
| `bangalore_images1/20240106_141105.jpg` | `bangalore/thali-meal.jpg` | 2800 | — | `blr-thali-meal` — Lunch out, with steel tumblers | room: city |
| `bangalore_images1/20240106_150113.jpg` | `bangalore/house-garden.jpg` | 3000 | — | `blr-house-garden` — A house behind its garden | room: city |
| `bangalore_images1/20240106_150119.jpg` | `bangalore/house-garden-2.jpg` | 3000 | — | `blr-house-garden-2` — The house, and its trees | room: city |
| `bangalore_images1/20240106_175643.jpg` | `bangalore/tree-bloom.jpg` | 2400 | — | `blr-tree-bloom` — A tree in purple bloom | room: city |
| `bangalore_images1/20240106_175703.jpg` | `bangalore/tree-bloom-2.jpg` | 2800 | — | `blr-tree-bloom-2` — Purple blossom over the street | room: city |
| `bangalore_images1/20240106_175717.jpg` | `bangalore/tree-bloom-3.jpg` | 2800 | — | `blr-tree-bloom-3` — As the sky turns | room: city |
| `bangalore_images1/20240106_190932.jpg` | `bangalore/chaat-stall.jpg` | 2400 | crop [0, 0.32, 1, 0.68]; a seated passer-by at the top trimmed off | `blr-chaat-stall` — A chaat stall, after dark | room: city |
| `bangalore_images1/20240106_191329.jpg` | `bangalore/chaat-bowl.jpg` | 2400 | — | `blr-chaat-bowl` — A bowl of chaat, heaped with sev | room: city |
| `bangalore_images1/20240107_122237.jpg` | `bangalore/auto-lpg.jpg` | 2400 | — | `blr-auto-lpg` — Auto LPG, for the city's autorickshaws | room: city |
| `bangalore_images1/20240107_210446.jpg` | `bangalore/shopfront-night.jpg` | 2400 | — | `blr-shopfront-night` — A shopfront at night | room: city |
| `bangalore_images1/20240726_123710.jpg` · family approval | `bangalore/garden-front.jpg` | 2400 | — | `blr-garden-front` — In the front garden | room: garden, family album |
| `bangalore_images1/20240726_123718.jpg` · family approval | `bangalore/garden-front-2.jpg` | 2400 | — | `blr-garden-front-2` — Pots along the garden wall | room: garden |
| `bangalore_images1/20240726_180208.jpg` | `bangalore/snacks.jpg` | 2400 | — | `blr-snacks` — Banana chips and more, to carry home | room: city |
| `bangalore_images1/20240726_203910.jpg` | `bangalore/dinner-out.jpg` | 2800 | — | `blr-dinner-out` — Dinner out | room: city |
| `bangalore_images1/20240726_203917.jpg` | `bangalore/dinner-out-2.jpg` | 2400 | — | `blr-dinner-out-2` — Heaped, and garnished | room: city |
| `bangalore_images1/20240726_203926.jpg` | `bangalore/dinner-out-3.jpg` | 2400 | — | `blr-dinner-out-3` — A gravy, swirled with cream | room: city |
| `bangalore_images1/20240727_190628.jpg` | `bangalore/jeweller-door.jpg` | 2400 | crop [0, 0, 0.74, 1]; the doorman at the right trimmed off | `blr-jeweller-door` — A jeweller's doorway | room: silk |
| `bangalore_images1/20240727_211722.jpg` | `bangalore/mirror.jpg` | 2800 | — | `blr-mirror` — In a shop's mirror | room: city |
| `bangalore_images1/20240728_165553.jpg` | `bangalore/dessert.jpg` | 2400 | — | `blr-dessert` — Dessert, in a clay pot | room: city |
| `bangalore_images1/20240728_180538.jpg` | `bangalore/chaat-pair.jpg` | 2400 | — | `blr-chaat-pair` — Dahi puri and masala puri | room: city |
| `bangalore_images1/20240728_180543.jpg` | `bangalore/chaat-pair-2.jpg` | 2400 | — | `blr-chaat-pair-2` — Spoons in | room: city |
| `bangalore_images1/20240729_091724.jpg` | `bangalore/snake-plant.jpg` | 2400 | — | `blr-snake-plant` — A snake plant by the gate | room: garden |
| `bangalore_images1/20240730_195756.jpg` | `bangalore/candles.jpg` | 2800 | — | `blr-candles` — Candles on the table | room: night |
| `bangalore_images1/20240730_195807.jpg` | `bangalore/candles-2.jpg` | 2800 | — | `blr-candles-2` — By candlelight | room: night |
| `bangalore_images1/20240730_200642.jpg` · family approval | `bangalore/candlelit-dinner.jpg` | 2800 | — | `blr-candlelit-dinner` — Dinner by candlelight | room: night, family album |
| `bangalore_images1/20240730_200654.jpg` · family approval | `bangalore/candlelit-dinner-2.jpg` | 2800 | — | `blr-candlelit-dinner-2` — At the table, by candlelight | room: night, family album |
| `bangalore_images1/20240730_200700.jpg` | `bangalore/candles-3.jpg` | 2800 | — | `blr-candles-3` — Four candles | room: night |
| `bangalore_images1/20240731_112528.jpg` | `bangalore/sweet-corn.jpg` | 2400 | — | `blr-sweet-corn` — Sweet corn, from a cart | room: city |
| `bangalore_images1/20240731_112532.jpg` | `bangalore/sweet-corn-2.jpg` | 2400 | — | `blr-sweet-corn-2` — One, held up | room: city |
| `bangalore_images1/20240801_094352.jpg` | `bangalore/garden-crotons.jpg` | 2400 | — | `blr-garden-crotons` — Crotons in the garden | room: garden |
| `bangalore_images1/20240802_094935.jpg` | `bangalore/garden-canopy.jpg` | 2400 | — | `blr-garden-canopy` — Under the trees | room: garden |
| `bangalore_images1/20240802_095509.jpg` | `bangalore/hibiscus-leaves.jpg` | 2400 | — | `blr-hibiscus-leaves` — Hibiscus leaves and aloe vera, just picked | hair wash |
| `bangalore_images1/20240802_130342.jpg` · family approval | `bangalore/lunch-table-man.jpg` | 2400 | — | `blr-lunch-table-man` — Lunch at the table | room: kitchen, family album |
| `bangalore_images1/20240802_130740.jpg` | `bangalore/lunch-table.jpg` | 2400 | — | `blr-lunch-table` — Lunch, laid out in steel | room: kitchen |
| `bangalore_images1/20240802_130745.jpg` | `bangalore/lunch-table-2.jpg` | 2400 | — | `blr-lunch-table-2` — Every bowl on the table | room: kitchen |
| `bangalore_images1/20240802_134625.jpg` | `bangalore/hairwash-paste.jpg` | 2800 | — | `blr-hairwash-paste` — Ground into a smooth green wash | hair wash |
| `bangalore_images1/20240802_134630.jpg` | `bangalore/hairwash-paste-2.jpg` | 2800 | — | `blr-hairwash-paste-2` — Ready | room: wash |
| `bangalore_images1/20240802_184755.jpg` | `bangalore/puffed-rice.jpg` | 2400 | — | `blr-puffed-rice` — Puffed rice, on banana leaf and newspaper | room: city |
| `bangalore_images1/20240803_132944.jpg` | `bangalore/appalam.jpg` | 2400 | — | `blr-appalam` — Appalams, just fried, by the stove (was mislabelled "pooris"; corrected 9 Nov) | room: kitchen, kitchen |
| `bangalore_images1/20240803_133106.jpg` | `bangalore/vadam.jpg` | 2400 | — | `blr-vadam` — Fried crisps, piled in steel | room: kitchen |
| `bangalore_images1/20240803_133112.jpg` | `bangalore/lunch-pans.jpg` | 2400 | — | `blr-lunch-pans` — Lunch, still in its pans | room: kitchen |
| `bangalore_images1/20240803_133116.jpg` | `bangalore/tempered-rice.jpg` | 2400 | — | `blr-tempered-rice` — Rice, tempered with curry leaves | room: kitchen |
| `bangalore_images1/20240803_133118.jpg` | `bangalore/sweet-rice.jpg` | 2400 | — | `blr-sweet-rice` — Sweet rice, with cashews | room: kitchen |
| `bangalore_images1/20240803_161248.jpg` | `bangalore/painted-flowers.jpg` | 2800 | — | `blr-painted-flowers` — Two flowers, painted on cloth | room: silk |
| `bangalore_images1/20240803_184444.jpg` | `bangalore/bookshop.jpg` | 2400 | — | `blr-bookshop` — A bookshop's shelves | room: city |
| `bangalore_images1/20240803_184512.jpg` | `bangalore/bookshop-2.jpg` | 2400 | — | `blr-bookshop-2` — Another aisle | room: city |
| `bangalore_images1/20240803_205841.jpg` | `bangalore/spice-dabba.jpg` | 2400 | — | `blr-spice-dabba` — The spice box, open | room: kitchen |
| `bangalore_images1/20240804_095403.jpg` | `bangalore/rasmalai.jpg` | 2400 | — | `blr-rasmalai` — Rasmalai, with saffron and pistachio | room: city |
| `bangalore_images1/20240804_175917.jpg` | `bangalore/shakes.jpg` | 2400 | — | `blr-shakes` — Two milkshakes | room: city |
| `bangalore_images1/20240804_180249.jpg` | `bangalore/pizza.jpg` | 2400 | — | `blr-pizza` — Pizza, on a wooden board | room: city |
| `bangalore_images1/20240804_180310.jpg` | `bangalore/pizza-2.jpg` | 2400 | — | `blr-pizza-2` — And two drinks | room: city |
| `bangalore_images1/20240804_200317.jpg` | `bangalore/mall-night.jpg` | 2800 | — | `blr-mall-night` — A mall at night | room: city |
| `bangalore_images1/20240804_204426.jpg` | `bangalore/momos.jpg` | 2400 | — | `blr-momos` — Momos, and a burger | room: city |
| `bangalore_images1/20240804_204607.jpg` | `bangalore/food-court.jpg` | 2800 | — | `blr-food-court` — A food-court tray | room: city |
| `bangalore_images1/20240804_204611.jpg` | `bangalore/food-court-2.jpg` | 2800 | — | `blr-food-court-2` — Every compartment | room: city |
| `bangalore_images1/20240804_204652.jpg` | `bangalore/food-court-3.jpg` | 2400 | — | `blr-food-court-3` — Two trays | room: city |
| `bangalore_images1/20240807_085721.jpg` · family approval | `bangalore/old-photo.jpg` | 2400 | — | `blr-old-photo` — Me as a baby, with Paati and Thatha | step: bangalore, family album |
| `bangalore_images1/20240807_110047.jpg` | `bangalore/paratha.jpg` | 2400 | — | `blr-paratha` — A paratha, in its foil | room: city |
| `bangalore_images1/20240808_094024.jpg` | `bangalore/ganesha.jpg` | 2400 | — | `blr-ganesha` — A little Ganesha, at a shop | room: pooja |
| `bangalore_images1/20240808_143912.jpg` | `bangalore/lunch-spread.jpg` | 2800 | — | `blr-lunch-spread` — Rice, curry and dal | room: kitchen |
| `bangalore_images1/20240808_143915.jpg` | `bangalore/lunch-spread-2.jpg` | 2800 | — | `blr-lunch-spread-2` — Served | room: kitchen |
| `bangalore_images1/20240808_204430.jpg` | `bangalore/roses.jpg` | 2400 | — | `blr-roses` — Red roses | room: night |
| `bangalore_images1/20240808_204436.jpg` | `bangalore/roses-lilies.jpg` | 2400 | — | `blr-roses-lilies` — Roses and lilies | room: night |
| `bangalore_images1/20240808_214935.jpg` | `bangalore/flowers-table.jpg` | 2800 | — | `blr-flowers-table` — Flowers on the table | room: night |
| `bangalore_images1/20240810_113232.jpg` | `bangalore/bouquet.jpg` | 2400 | — | `blr-bouquet` — Lilies and roses | room: night |
| `bangalore_images1/ (re-saved by sips)20240812_150448.jpg` | `bangalore/thali-north.jpg` | 2800 | — | `blr-thali-north` — A thali with naan | room: city |
| `bangalore_images1/20240812_152842.jpg` | `bangalore/golden-bowl.jpg` | 2400 | — | `blr-golden-bowl` — And rasmalai, to finish | room: city |
| `bangalore_images1/ (re-saved by sips)20240812_153820.jpg` | `bangalore/sweets-counter.jpg` | 2800 | — | `blr-sweets-counter` — The sweets counter | room: city |
| `bangalore_images1/20240813_150556.jpg` | `bangalore/mehendi-cone.jpg` | 2400 | — | `blr-mehendi-cone` — A mehendi cone, from the bangle shop | room: silk |
| `bangalore_images1/20240813_151520.jpg` | `bangalore/rings.jpg` | 2400 | — | `blr-rings` — Rings in a tray | jewellery box |
| `bangalore_images1/20240813_171734.jpg` | `bangalore/crunchy.jpg` | 2400 | — | `blr-crunchy` — Something crunchy, in a steel bowl | room: city |
| `bangalore_images1/20240813_190545.jpg` | `bangalore/tanjore-painting.jpg` | 2400 | — | `blr-tanjore-painting` — A Thanjavur painting — Krishna on a swing | step: thanjavur |
| `bangalore_images1/20240813_190926.jpg` | `bangalore/kuthu-vilakku.jpg` | 2400 | — | `blr-kuthu-vilakku` — A brass kuthu vilakku | room: pooja |
| `bangalore_images1/20240814_140402.jpg` | `bangalore/fabric-shop.jpg` | 2400 | crop [0, 0.47, 1, 0.53]; the face above kept out: hands and fabric only | `blr-fabric-shop` — Block-printed cottons, unfolded | room: silk |
| `bangalore_images1/20240814_140910.jpg` | `bangalore/fabric-bag.jpg` | 2800 | — | `blr-fabric-bag` — Fabrics, bought | room: silk |
| `bangalore_images1/20240814_165656.jpg` | `bangalore/jhumkas.jpg` | 2400 | — | `blr-jhumkas` — Blue jhumkas | jewellery box |
| `bangalore_images1/20240815_085541.jpg` | `bangalore/rangoli.jpg` | 2800 | — | `blr-rangoli` — A rangoli in colour, Independence Day 2024 | room: door |
| `bangalore_images1/20240815_085932.jpg` | `bangalore/rangoli-2.jpg` | 2800 | — | `blr-rangoli-2` — And another, in the tricolour | room: door |
| `bangalore_images1/20240815_232013.jpg` | `bangalore/mehendi-2.jpg` | 2400 | — | `blr-mehendi-2` — Mehendi, in dots and flowers | room: night |
| `bangalore_images1/20240816_174551.jpg` | `bangalore/pooja-lamps.jpg` | 2400 | — | `blr-pooja-lamps` — A pooja, with lamps and marigolds | room: pooja |
| `bangalore_images1/20240816_194424.jpg` | `bangalore/alankaram.jpg` | 2400 | — | `blr-alankaram` — An alankaram of flowers and fruit | room: pooja |
| `bangalore_images1/2E3A63F3-52DF-419C-8D0C-CA665FC3C902.JPG` | `bangalore/fruit-cart.jpg` | 2400 | crop [0, 0, 0.62, 1]; the boy at the cart kept out | `blr-fruit-cart` — A fruit cart | room: city |
| `bangalore_images1/4DBBEB76-07C5-4698-A7AF-DD6F7FCA87BB.JPG` | `bangalore/butta-roasted.jpg` | 2400 | — | `blr-butta-roasted` — Hot butta, charred over coals | room: city |
| `bangalore_images1/66B7802F-160E-40B4-A5F0-928D0009FC23.JPG` | `bangalore/pani-puri.jpg` | 2400 | — | `blr-pani-puri` — Pani puri, in the pani | room: city |
| `bangalore_images1/6B7B12BF-7760-4AA4-B2E2-B1DF0D504159.JPG` | `bangalore/pani-puri-set.jpg` | 2800 | — | `blr-pani-puri-set` — Pani puri, laid out | room: city |
| `bangalore_images1/9F10063F-6F16-455C-8871-3751CFF0F1DE.JPG` | `bangalore/masala-puri-2.jpg` | 2400 | — | `blr-masala-puri-2` — Masala puri, two bowls | room: city |
| `bangalore_images1/D3232E2E-BA2D-42EF-9FB3-2B07A657A0E5.JPG` | `bangalore/cafe-plate.jpg` | 2400 | — | `blr-cafe-plate` — A café plate | room: city |
| `bangalore_images1/EE3E17BF-6AEA-4585-8AB0-2F4FB376F5B7.JPG` | `bangalore/gas-cylinders.jpg` | 2400 | crop [0.18, 0.5, 0.64, 0.5]; cylinders only: no face, no house nameplate | `blr-gas-cylinders` — Gas cylinders, delivered by scooter | room: city |
| `bangalore_images1/IMG_0499.JPG` | `bangalore/chaat-pair-3.jpg` | 2400 | — | `blr-chaat-pair-3` — Over the street | room: city |
| `bangalore_images1/IMG_0501.JPG` | `bangalore/chaat-pair-4.jpg` | 2400 | — | `blr-chaat-pair-4` — Spoons in, again | room: city |
| `bangalore_images1/IMG_0505.JPG` | `bangalore/dessert-2.jpg` | 2400 | — | `blr-dessert-2` — Topped with nuts | room: city |
| `bangalore_images1/IMG_0506.JPG` | `bangalore/dessert-3.jpg` | 2400 | — | `blr-dessert-3` — Closer | room: city |
| (derived) `bangalore/fridge.jpg` | `bangalore/singapore-magnet.jpg` | 356 | a 178 px detail, enlarged 2× — soft at large sizes, so shown small | `blr-singapore-magnet` — Singapore, on the fridge door in Bangalore | step: singapore, map medallion |
| (derived) `bangalore/spice-dabba.jpg` | `bangalore/spice-dabba-top.jpg` | 1351 | the open box from above | `blr-spice-dabba-top` — Seven cups, from above | kitchen (the spice box) |

**The aloe video** — her video, approved "hands only, no sound": `public/media/roots/aloe.mp4` and `aloe.webm`,
8 s, audio removed, framed on her hands only; poster `bangalore/aloe-poster.jpg`. It plays muted and looped.

**Left out:** photographs where a stranger's face, a vehicle number plate or a house number could not be cropped
away without losing the picture, and any family photograph without her approval. **Shop signs** in Kannada or
Tamil script appear in some street photographs — they are photographs of signs, not interface text.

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
