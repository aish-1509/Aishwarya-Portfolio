# Part III — the living world (plan, 9 Nov 2026)

Her brief "THE ULTIMATE HERITAGE WORLD: PART III" (items 51–85) adds food, festivals, flowers, jewellery and
family memories to /roots. It is an addition: nothing already built is removed. Her own photographs are the
references and the payoffs — nothing is fetched from the web (the sandbox blocks it, and her photos are better).

## Her photographs that anchor it (all already in `src/content/roots-photos.ts`)

| Photo id | What it is (her word or what can be seen) | Used by |
|---|---|---|
| `blr-alankaram` | The Varalakshmi alankaaram, 16 Aug 2024 (the file's date; Varalakshmi Vratham fell on 16 Aug that year) | Alankaaram explorer |
| `blr-pooja-lamps` | Same day: the shrine dressed with banana plants, marigolds, two silver lamps | Alankaaram, banana plant |
| `blr-anklet` | Thatha fastening an anklet on her ankle (consent recorded; his face cropped out) | Anklet memory |
| `blr-mehendi`, `blr-mehendi-2`, `blr-mehendi-cone` | Her mehendi (15 Aug 2024, night) and the cone | Mehendi |
| `blr-offering` | Offering basket: coconut, banana, pink flowers, strings of buds | Offering tray |
| `blr-ganesha` | A small Ganesha held up at a shop | Bringing Ganesha home |
| `blr-saree-shop` | Shubhamay's lit windows (the sign reads "Shubhamay") | Saree shop |
| `blr-jhumkas`, `blr-earring-stall`, `blr-rings` | Enamel jhumkas with pearl drops; a stall | Jhumkas |
| `blr-pani-puri`, `blr-pani-puri-set`, `blr-chaat-stall` | Pani puri, the plate of puris with two panis and filling | Pani puri |
| `blr-butta`, `blr-butta-roasted`, `blr-sweet-corn*` | Roasted butta; boiled sweet corn | Butta |
| `blr-rasmalai` | Rasmalai with pistachio and saffron | Rasmalai |
| `blr-tree-bloom*` | A tree in purple bloom over a Bangalore street (species not identified) | Flowering avenue |
| `blr-streamers`, `blr-street-night` | A lane hung with streamers and string lights | Festival street |
| `blr-pooris` | **Appalam** puffed in the kadai (she corrected: appalam, not poori) | Kitchen |
| `blr-banana-pot*`, `thiruvanaikaval-bananas`, `blr-snacks` (banana chips), `blr-fruit-cart` | Banana plant, red bananas, chips | Banana plant |
| `blr-lunch-spread*` | Home-style rice with whole spices and curries — **not** to be called biryani | Biryani (reference only) |

## Where everything goes (the house's hours)

| Room | New |
|---|---|
| garden | **Banana plant** `#banana-plant` |
| kitchen | **Ginger, sukku and clove tea** `#ginger-tea`; **Veg biryani** `#biryani`; **Rasmalai** `#rasmalai`; appalam (was "poori") |
| city | **Pani puri** `#pani-puri`; **Hot butta** elevated `#butta`; **Flowering avenue** `#flowering-avenue`; **Festival street** `#festival-street` |
| silk | **Shubhamay — the saree shop** `#saree-shop`; **Jhumkas and jimikkis** `#jhumkas` |
| pooja | **Varalakshmi alankaaram** `#alankaram`; **Pooja tray** (vibhuti, kungumam, manjal, chandanam, akshatai) `#pooja-tray`; **Offering** `#offering`; **Bringing Ganesha home** `#ganesha` |
| night | **Mehendi** `#mehendi`; the tea cup at the monsoon window (from `#ginger-tea`) |
| after the house (map stepped aside) | **Thatha, fastening my anklet** `#anklet-memory` |
| atlas, Srirangam step | **The Kaveri** `#kaveri` — real river data (World Data Bank II + GSHHG reservoirs) |

Existing anchors to link to: `#banana-leaf` (the meal), `#home-garden`, `#home-wash`, `#home-kitchen`, `#home-city`,
`#home-silk`, `#home-pooja`, `#home-night`, `#kamalavalli-doors`, `#woraiyur-step`.

## Shared pieces

- `src/components/roots/xp/Xp.tsx` + `src/app/roots/xp.css`: the frame (`Xp`), steps (`XpSteps`), buttons
  (`XpButton`), status (`XpStatus`), connections (`XpLinks`), `useDrag`. Tones: warm, play, reverent, quiet,
  botanical, silk — each scene keeps its own motion.
- State: `useAtlas()` — `open(id, v)` / `opened[id]` persist for the visit; `explore(id)` puts a thing on the
  memory shelf (labels added to `KEEP` in Keepsakes.tsx). Sound only through `chime()` when `a.audio` is on.
- Provenance on every experience: Illustration / Remembered / Photograph.

## Rules (from every brief, unchanged)

No Tamil or Kannada script; "Bangalore"; vegetarian food only; no invented family events, dialogue or voices;
deity photographs never animated, warped or drawn over the face; sacred objects never handled disrespectfully;
pooja is not scored or gamified; no points or rewards anywhere; botanical, culinary and geographic facts only when
sure — otherwise said generally or left out; the real photographs are never altered (crop, pan and zoom only).
