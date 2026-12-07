import frangipani from "@/assets/images/roots/frangipani.webp";
/**
 * Every photograph on /roots — the image-credit registry, in one place. Which temple or place each shows is
 * her word (8 Nov 2026); captions and descriptions say only what can be seen. Her own unless marked: the
 * rajagopuram and the corridor of Kamalavalli Nachiyar Kovil were downloaded, and she has permission to use
 * them (8 Nov) — add their source to `credit` when known. Family photographs carry `consent`: she approved
 * each one for the public page (8 Nov 2026). All re-exported from the originals by scripts/photos/roots.cjs —
 * upright, no metadata, privacy crops and blurs listed there and in docs/IMAGE_MANIFEST.md.
 */
import type { StaticImageData } from "next/image";
import kamalavalliTank from "@/assets/images/roots/kamalavalli-tank.jpg";
import kamalavalliGopuram from "@/assets/images/roots/kamalavalli-gopuram.jpg";
import kamalavalliCorridor from "@/assets/images/roots/kamalavalli-corridor.jpg";
import thiruvanaikavalGopuram from "@/assets/images/roots/thiruvanaikaval-gopuram.jpg";
import thiruvanaikavalGopuramCourt from "@/assets/images/roots/thiruvanaikaval-gopuram-court.jpg";
import thiruvanaikavalCorridor from "@/assets/images/roots/thiruvanaikaval-corridor.jpg";
import thiruvanaikavalGarden from "@/assets/images/roots/thiruvanaikaval-garden.jpg";
import thiruvanaikavalBananas from "@/assets/images/roots/thiruvanaikaval-bananas.jpg";
import thanjavurFamily from "@/assets/images/roots/thanjavur-family.jpg";
import blrHibiscusGarden from "@/assets/images/roots/bangalore/hibiscus-garden.jpg";
import blrHibiscusMorning from "@/assets/images/roots/bangalore/hibiscus-morning.jpg";
import blrPaatiThatha from "@/assets/images/roots/bangalore/paati-thatha.jpg";
import blrBreakfast from "@/assets/images/roots/bangalore/breakfast.jpg";
import blrButta from "@/assets/images/roots/bangalore/butta.jpg";
import blrMasalaPuri from "@/assets/images/roots/bangalore/masala-puri.jpg";
import blrStreamers from "@/assets/images/roots/bangalore/streamers.jpg";
import blrOldBuilding from "@/assets/images/roots/bangalore/old-building.jpg";
import blrCreeperWall from "@/assets/images/roots/bangalore/creeper-wall.jpg";
import blrAnklet from "@/assets/images/roots/bangalore/anklet.jpg";
import blrAnkletDetail from "@/assets/images/roots/bangalore/anklet-detail.jpg";
import blrMehendi from "@/assets/images/roots/bangalore/mehendi.jpg";
import blrTricolour from "@/assets/images/roots/bangalore/tricolour.jpg";
import blrPainting from "@/assets/images/roots/bangalore/painting.jpg";
import blrFridge from "@/assets/images/roots/bangalore/fridge.jpg";
import blrOffering from "@/assets/images/roots/bangalore/offering.jpg";
import blrBananaPot from "@/assets/images/roots/bangalore/banana-pot.jpg";
import blrBananaPot2 from "@/assets/images/roots/bangalore/banana-pot-2.jpg";
import blrDosa from "@/assets/images/roots/bangalore/dosa.jpg";
import blrPoojaRoom from "@/assets/images/roots/bangalore/pooja-room.jpg";
import blrRingStall from "@/assets/images/roots/bangalore/ring-stall.jpg";
import blrEarringStall from "@/assets/images/roots/bangalore/earring-stall.jpg";
import blrSareeShop from "@/assets/images/roots/bangalore/saree-shop.jpg";
import blrMarketLane from "@/assets/images/roots/bangalore/market-lane.jpg";
import blrSilksShopfront from "@/assets/images/roots/bangalore/silks-shopfront.jpg";
import blrEthnicShop from "@/assets/images/roots/bangalore/ethnic-shop.jpg";
import blrStreetNight from "@/assets/images/roots/bangalore/street-night.jpg";
import blrPavadai from "@/assets/images/roots/bangalore/pavadai.jpg";
import blrJewellerEntrance from "@/assets/images/roots/bangalore/jeweller-entrance.jpg";
import blrGardenPath from "@/assets/images/roots/bangalore/garden-path.jpg";
import blrThaliChapati from "@/assets/images/roots/bangalore/thali-chapati.jpg";
import blrThaliPoori from "@/assets/images/roots/bangalore/thali-poori.jpg";
import blrThaliMeal from "@/assets/images/roots/bangalore/thali-meal.jpg";
import blrHouseGarden from "@/assets/images/roots/bangalore/house-garden.jpg";
import blrHouseGarden2 from "@/assets/images/roots/bangalore/house-garden-2.jpg";
import blrTreeBloom from "@/assets/images/roots/bangalore/tree-bloom.jpg";
import blrTreeBloom2 from "@/assets/images/roots/bangalore/tree-bloom-2.jpg";
import blrTreeBloom3 from "@/assets/images/roots/bangalore/tree-bloom-3.jpg";
import blrChaatStall from "@/assets/images/roots/bangalore/chaat-stall.jpg";
import blrChaatBowl from "@/assets/images/roots/bangalore/chaat-bowl.jpg";
import blrAutoLpg from "@/assets/images/roots/bangalore/auto-lpg.jpg";
import blrShopfrontNight from "@/assets/images/roots/bangalore/shopfront-night.jpg";
import blrGardenFront from "@/assets/images/roots/bangalore/garden-front.jpg";
import blrGardenFront2 from "@/assets/images/roots/bangalore/garden-front-2.jpg";
import blrSnacks from "@/assets/images/roots/bangalore/snacks.jpg";
import blrDinnerOut from "@/assets/images/roots/bangalore/dinner-out.jpg";
import blrDinnerOut2 from "@/assets/images/roots/bangalore/dinner-out-2.jpg";
import blrDinnerOut3 from "@/assets/images/roots/bangalore/dinner-out-3.jpg";
import blrJewellerDoor from "@/assets/images/roots/bangalore/jeweller-door.jpg";
import blrMirror from "@/assets/images/roots/bangalore/mirror.jpg";
import blrDessert from "@/assets/images/roots/bangalore/dessert.jpg";
import blrChaatPair from "@/assets/images/roots/bangalore/chaat-pair.jpg";
import blrChaatPair2 from "@/assets/images/roots/bangalore/chaat-pair-2.jpg";
import blrSnakePlant from "@/assets/images/roots/bangalore/snake-plant.jpg";
import blrCandles from "@/assets/images/roots/bangalore/candles.jpg";
import blrCandles2 from "@/assets/images/roots/bangalore/candles-2.jpg";
import blrCandlelitDinner from "@/assets/images/roots/bangalore/candlelit-dinner.jpg";
import blrCandlelitDinner2 from "@/assets/images/roots/bangalore/candlelit-dinner-2.jpg";
import blrCandles3 from "@/assets/images/roots/bangalore/candles-3.jpg";
import blrSweetCorn from "@/assets/images/roots/bangalore/sweet-corn.jpg";
import blrSweetCorn2 from "@/assets/images/roots/bangalore/sweet-corn-2.jpg";
import blrGardenCrotons from "@/assets/images/roots/bangalore/garden-crotons.jpg";
import blrGardenCanopy from "@/assets/images/roots/bangalore/garden-canopy.jpg";
import blrHibiscusLeaves from "@/assets/images/roots/bangalore/hibiscus-leaves.jpg";
import blrLunchTableMan from "@/assets/images/roots/bangalore/lunch-table-man.jpg";
import blrLunchTable from "@/assets/images/roots/bangalore/lunch-table.jpg";
import blrLunchTable2 from "@/assets/images/roots/bangalore/lunch-table-2.jpg";
import blrHairwashPaste from "@/assets/images/roots/bangalore/hairwash-paste.jpg";
import blrHairwashPaste2 from "@/assets/images/roots/bangalore/hairwash-paste-2.jpg";
import blrPuffedRice from "@/assets/images/roots/bangalore/puffed-rice.jpg";
import blrAppalam from "@/assets/images/roots/bangalore/appalam.jpg";
import blrVadam from "@/assets/images/roots/bangalore/vadam.jpg";
import blrLunchPans from "@/assets/images/roots/bangalore/lunch-pans.jpg";
import blrTemperedRice from "@/assets/images/roots/bangalore/tempered-rice.jpg";
import blrSweetRice from "@/assets/images/roots/bangalore/sweet-rice.jpg";
import blrPaintedFlowers from "@/assets/images/roots/bangalore/painted-flowers.jpg";
import blrBookshop from "@/assets/images/roots/bangalore/bookshop.jpg";
import blrBookshop2 from "@/assets/images/roots/bangalore/bookshop-2.jpg";
import blrSpiceDabba from "@/assets/images/roots/bangalore/spice-dabba.jpg";
import blrRasmalai from "@/assets/images/roots/bangalore/rasmalai.jpg";
import blrShakes from "@/assets/images/roots/bangalore/shakes.jpg";
import blrPizza from "@/assets/images/roots/bangalore/pizza.jpg";
import blrPizza2 from "@/assets/images/roots/bangalore/pizza-2.jpg";
import blrMallNight from "@/assets/images/roots/bangalore/mall-night.jpg";
import blrMomos from "@/assets/images/roots/bangalore/momos.jpg";
import blrFoodCourt from "@/assets/images/roots/bangalore/food-court.jpg";
import blrFoodCourt2 from "@/assets/images/roots/bangalore/food-court-2.jpg";
import blrFoodCourt3 from "@/assets/images/roots/bangalore/food-court-3.jpg";
import blrOldPhoto from "@/assets/images/roots/bangalore/old-photo.jpg";
import blrParatha from "@/assets/images/roots/bangalore/paratha.jpg";
import blrGanesha from "@/assets/images/roots/bangalore/ganesha.jpg";
import blrLunchSpread from "@/assets/images/roots/bangalore/lunch-spread.jpg";
import blrLunchSpread2 from "@/assets/images/roots/bangalore/lunch-spread-2.jpg";
import blrRoses from "@/assets/images/roots/bangalore/roses.jpg";
import blrRosesLilies from "@/assets/images/roots/bangalore/roses-lilies.jpg";
import blrFlowersTable from "@/assets/images/roots/bangalore/flowers-table.jpg";
import blrBouquet from "@/assets/images/roots/bangalore/bouquet.jpg";
import blrThaliNorth from "@/assets/images/roots/bangalore/thali-north.jpg";
import blrGoldenBowl from "@/assets/images/roots/bangalore/golden-bowl.jpg";
import blrSweetsCounter from "@/assets/images/roots/bangalore/sweets-counter.jpg";
import blrMehendiCone from "@/assets/images/roots/bangalore/mehendi-cone.jpg";
import blrRings from "@/assets/images/roots/bangalore/rings.jpg";
import blrCrunchy from "@/assets/images/roots/bangalore/crunchy.jpg";
import blrTanjorePainting from "@/assets/images/roots/bangalore/tanjore-painting.jpg";
import blrKuthuVilakku from "@/assets/images/roots/bangalore/kuthu-vilakku.jpg";
import blrFabricShop from "@/assets/images/roots/bangalore/fabric-shop.jpg";
import blrFabricBag from "@/assets/images/roots/bangalore/fabric-bag.jpg";
import blrJhumkas from "@/assets/images/roots/bangalore/jhumkas.jpg";
import blrRangoli from "@/assets/images/roots/bangalore/rangoli.jpg";
import blrRangoli2 from "@/assets/images/roots/bangalore/rangoli-2.jpg";
import blrMehendi2 from "@/assets/images/roots/bangalore/mehendi-2.jpg";
import blrPoojaLamps from "@/assets/images/roots/bangalore/pooja-lamps.jpg";
import blrAlankaram from "@/assets/images/roots/bangalore/alankaram.jpg";
import blrFruitCart from "@/assets/images/roots/bangalore/fruit-cart.jpg";
import blrButtaRoasted from "@/assets/images/roots/bangalore/butta-roasted.jpg";
import blrPaniPuri from "@/assets/images/roots/bangalore/pani-puri.jpg";
import blrPaniPuriSet from "@/assets/images/roots/bangalore/pani-puri-set.jpg";
import blrMasalaPuri2 from "@/assets/images/roots/bangalore/masala-puri-2.jpg";
import blrCafePlate from "@/assets/images/roots/bangalore/cafe-plate.jpg";
import blrGasCylinders from "@/assets/images/roots/bangalore/gas-cylinders.jpg";
import blrChaatPair3 from "@/assets/images/roots/bangalore/chaat-pair-3.jpg";
import blrChaatPair4 from "@/assets/images/roots/bangalore/chaat-pair-4.jpg";
import blrDessert2 from "@/assets/images/roots/bangalore/dessert-2.jpg";
import blrDessert3 from "@/assets/images/roots/bangalore/dessert-3.jpg";
import blrAloePoster from "@/assets/images/roots/bangalore/aloe-poster.jpg";
import blrSingaporeMagnet from "@/assets/images/roots/bangalore/singapore-magnet.jpg";
import blrSpiceDabbaTop from "@/assets/images/roots/bangalore/spice-dabba-top.jpg";

import photoEveningWalk from "@/assets/images/roots/bangalore/evening-walk.webp";

import photoDiningHall from "@/assets/images/roots/bangalore/dining-hall.webp";

import photoBananaDoorway from "@/assets/images/roots/bangalore/banana-doorway.webp";

import photoBananaPot from "@/assets/images/roots/bangalore/banana-pot.webp";

import photoDosaTable from "@/assets/images/roots/bangalore/dosa-table.webp";

import photoHomeShrine from "@/assets/images/roots/bangalore/home-shrine.webp";

export type RootsTheme = "temple" | "family" | "home" | "garden" | "kitchen" | "pooja" | "evening" | "food" | "street" | "city" | "textiles" | "jewellery" | "flowers";
export type RootsPhoto = { src: StaticImageData; alt: string; caption: string; place: string; theme: RootsTheme; own: boolean; credit: string; date?: string; photographer?: string; consent?: string };

const HERS = "Aishwarya Anand";
const FAMILY_OK = "Family approval confirmed by her, 8 Nov 2026";

export const rootsPhotos = {
  "frangipani": { src: frangipani, alt: "White frangipani flowers with yellow centres above broad green leaves.", caption: "Frangipani in the sunlight", place: "Family collection", theme: "flowers", own: true, credit: HERS },
  "blr-home-shrine": { src: photoHomeShrine, alt: "Flowers, fruit and bowls arranged before a brightly painted household shrine.", caption: "Offerings at home", theme: "pooja", place: "Bangalore", own: true, credit: HERS },
  "blr-dosa-table": { src: photoDosaTable, alt: "A folded dosa served on a banana leaf, with cups and bowls on a patterned table.", caption: "Breakfast on a banana leaf", theme: "food", place: "Bangalore", own: true, credit: HERS },
  "blr-banana-pot-sun": { src: photoBananaPot, alt: "A young banana plant in a dark pot beside a painted railing.", caption: "Leaves in the sunlight", theme: "garden", place: "Bangalore", own: true, credit: HERS },
  "blr-banana-doorway": { src: photoBananaDoorway, alt: "A potted banana plant beside a blue wall and stone temple steps.", caption: "Banana plant by the doorway", theme: "garden", place: "Bangalore", own: true, credit: HERS },
  "blr-dining-hall": { src: photoDiningHall, alt: "Shoppers sit and stand at illuminated glass display counters, with jewellery lining the walls.", caption: "At the jewellery counters", theme: "jewellery", place: "Bangalore", own: true, credit: HERS },
  "blr-evening-walk": { src: photoEveningWalk, alt: "Two people standing together on a tree-lined street under amber streetlights.", caption: "On an evening walk", theme: "evening", place: "Bangalore", own: true, credit: HERS },
  "kamalavalli-tank": { src: kamalavalliTank, alt: "The temple tank of Kamalavalli Nachiyar Kovil at dusk: a carved stone mandapam stands in still green water, palms behind, a blue-skinned deity figure at the water's edge", caption: "The temple tank at dusk", place: "Woraiyur", theme: "temple", own: true, credit: HERS },
  "kamalavalli-gopuram": { src: kamalavalliGopuram, alt: "The painted rajagopuram of Kamalavalli Nachiyar Kovil, Woraiyur, its gateway marked with the Vaishnava namam", caption: "The rajagopuram, its gateway marked with the namam", place: "Woraiyur", theme: "temple", own: false, credit: "Used with permission" },
  "kamalavalli-corridor": { src: kamalavalliCorridor, alt: "A corridor of granite pillars inside Kamalavalli Nachiyar Kovil, a kolam drawn in white on the stone floor", caption: "Granite pillars, and a kolam on the stone", place: "Woraiyur", theme: "temple", own: false, credit: "Used with permission" },
  "thiruvanaikaval-gopuram": { src: thiruvanaikavalGopuram, alt: "A towering painted gopuram at Thiruvanaikaval with “Siva Siva” written above its doorway; a man in a white veshti walks the stone path toward it", caption: "Siva Siva — the gopuram at the end of the stone path", place: "Thiruvanaikaval", theme: "temple", own: true, credit: HERS },
  "thiruvanaikaval-gopuram-court": { src: thiruvanaikavalGopuramCourt, alt: "Another gopuram at Thiruvanaikaval at the far end of a long stone courtyard; a woman in a yellow saree walks through its gate", caption: "Another gopuram, across the courtyard", place: "Thiruvanaikaval", theme: "temple", own: true, credit: HERS },
  "thiruvanaikaval-corridor": { src: thiruvanaikavalCorridor, alt: "A long pillared corridor at Thiruvanaikaval, a carved yali on every pillar, worshippers walking its length", caption: "The great pillared corridor, a yali on every pillar", place: "Thiruvanaikaval", theme: "temple", own: true, credit: HERS },
  "thiruvanaikaval-garden": { src: thiruvanaikavalGarden, alt: "The temple garden at Thiruvanaikaval: banana plants and palms beside a pillared hall, a sign naming the Nagalinga tree", caption: "The temple garden, and its Nagalinga tree", place: "Thiruvanaikaval", theme: "temple", own: true, credit: HERS },
  "thiruvanaikaval-bananas": { src: thiruvanaikavalBananas, alt: "A bunch of red bananas hanging from a banana plant against the temple's sandstone wall at Thiruvanaikaval", caption: "Red bananas against the temple wall", place: "Thiruvanaikaval", theme: "temple", own: true, credit: HERS },
  "thanjavur-family": { src: thanjavurFamily, alt: "Aishwarya as a girl in a silk pavadai, sitting on the temple steps between her parents, the Big Temple's great tower rising behind them in Thanjavur", caption: "With my parents, on the steps of the Big Temple", place: "Thanjavur", theme: "family", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-hibiscus-garden": { src: blrHibiscusGarden, alt: "A red hibiscus open among its leaves, in a garden in Bangalore", caption: "A red hibiscus, among its leaves", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-hibiscus-morning": { src: blrHibiscusMorning, alt: "An orange hibiscus held up to the camera on a quiet Bangalore street in the early morning", caption: "An orange hibiscus, early one morning", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-paati-thatha": { src: blrPaatiThatha, alt: "Paati and Thatha seen from behind, walking in together — she in a red and violet saree, he in a white kurta and veshti", caption: "Paati and Thatha, walking in together", place: "Bangalore", theme: "family", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-breakfast": { src: blrBreakfast, alt: "Breakfast at a stainless-steel counter: idli with chutney and sambar, and more plates on banana leaf, hands reaching in from every side", caption: "Breakfast on banana leaf — idli, chutney, and hands reaching in from every side", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-butta": { src: blrButta, alt: "A cob of roasted butta held up, its husk peeled back, the vendor's lemons laid out on the pavement behind", caption: "Hot butta, the lemons waiting", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-masala-puri": { src: blrMasalaPuri, alt: "A bowl of masala puri heaped with sev and onion, a bottle of Limca beside it", caption: "Masala puri, and a Limca", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-streamers": { src: blrStreamers, alt: "Rainbow streamers and strings of bulbs hung across a Bangalore street beneath a concrete overpass", caption: "Streamers and lights strung across a street", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-old-building": { src: blrOldBuilding, alt: "An old colonnaded building with balustraded verandas, half-hidden behind wrought-iron railings and tall trees", caption: "Old Bangalore, behind its railings and trees", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-creeper-wall": { src: blrCreeperWall, alt: "A climbing creeper trailing down an ochre wall between barred windows, under a blue sky", caption: "A creeper finding its way down a Bangalore wall", place: "Bangalore", theme: "home", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-anklet": { src: blrAnklet, alt: "Thatha's hands fastening a gold anklet around Aishwarya's ankle — he in a blue kurta, she in green checked pyjamas", caption: "Thatha, fastening an anklet", place: "Bangalore", theme: "family", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-anklet-detail": { src: blrAnkletDetail, alt: "Close: Thatha's fingers closing the clasp of a gold anklet at Aishwarya's ankle; another fine gold chain already on her other ankle", caption: "Thatha's fingers, at the clasp", place: "Bangalore", theme: "family", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-mehendi": { src: blrMehendi, alt: "Two hands and forearms patterned with deep-red mehendi, held palms up", caption: "Mehendi, dark to the fingertips", place: "Bangalore", theme: "textiles", own: true, credit: HERS },
  "blr-tricolour": { src: blrTricolour, alt: "The Indian tricolour hung at a railing on 14 August 2024, the eve of Independence Day", caption: "The tricolour at the railing, the day before Independence Day, 2024", place: "Bangalore", date: "2024-08-14", theme: "home", own: true, credit: HERS },
  "blr-painting": { src: blrPainting, alt: "A bright painting of flowers in a red pot under a blue sky, propped on a clothes-drying rack outdoors", caption: "A painting of flowers, out in the sun", place: "Bangalore", theme: "home", own: true, credit: HERS },
  "blr-fridge": { src: blrFridge, alt: "A fridge door crowded with travel magnets — Singapore, Bali, Canada, Qatar, Vietnam and more — under a toy steam engine, painted masks on the wall beside it", caption: "A fridge door of everywhere — Singapore among them", place: "Bangalore", theme: "home", own: true, credit: HERS },
  "blr-offering": { src: blrOffering, alt: "An offering basket held out: a coconut, a banana, pink flowers and strings of white flower buds", caption: "An offering of coconut, banana and flowers", place: "Bangalore", theme: "pooja", own: true, credit: HERS },
  "blr-banana-pot": { src: blrBananaPot, alt: "A young banana plant in a grey pot beside a blue pillar and an iron gate, stone steps behind", caption: "A young banana plant, potted by a gate", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-banana-pot-2": { src: blrBananaPot2, alt: "The same young banana plant up close, its leaves catching the sun", caption: "Its leaves, catching the sun", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-dosa": { src: blrDosa, alt: "A golden dosa folded on a banana leaf with green chutney, beside a steel cup and a bowl, on a floral tablecloth", caption: "A dosa on banana leaf, with chutney", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-pooja-room": { src: blrPoojaRoom, alt: "A pooja room at home: framed pictures of gods above, flowers and lamps, and steel vessels of offerings laid out below", caption: "The pooja room, its offerings laid out", place: "Bangalore", theme: "pooja", own: true, credit: HERS },
  "blr-ring-stall": { src: blrRingStall, alt: "Hundreds of rings laid out on a red cloth at a street stall", caption: "Rings, laid out on red cloth", place: "Bangalore", theme: "jewellery", own: true, credit: HERS },
  "blr-earring-stall": { src: blrEarringStall, alt: "Earrings, jhumkas and hair clips hung on a stand at a street stall", caption: "Jhumkas and clips at a street stall", place: "Bangalore", theme: "jewellery", own: true, credit: HERS },
  "blr-saree-shop": { src: blrSareeShop, alt: "A saree shop's tall lit windows at dusk, shoppers at its door", caption: "A saree shop, lit for the evening", place: "Bangalore", theme: "textiles", own: true, credit: HERS },
  "blr-market-lane": { src: blrMarketLane, alt: "A market lane lined with sandals, bags and clothes after dark", caption: "A market lane, after dark", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-silks-shopfront": { src: blrSilksShopfront, alt: "A silks and sarees shop with its sign glowing pink, mannequins in sarees inside", caption: "Silks and sarees, by the sign's glow", place: "Bangalore", theme: "textiles", own: true, credit: HERS },
  "blr-ethnic-shop": { src: blrEthnicShop, alt: "A clothes shop at night, a row of mannequins and lit shelves of fabric", caption: "Mannequins in a row", place: "Bangalore", theme: "textiles", own: true, credit: HERS },
  "blr-street-night": { src: blrStreetNight, alt: "A busy shopping street at night: people, autorickshaws and lit shopfronts under the wires", caption: "A shopping street at night", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-pavadai": { src: blrPavadai, alt: "Children's silk pavadais in pink, orange, green and blue, hung in rows at a shop", caption: "Silk pavadais, in every colour", place: "Bangalore", theme: "textiles", own: true, credit: HERS },
  "blr-jeweller-entrance": { src: blrJewellerEntrance, alt: "The glowing entrance of a jewellery showroom, shoppers walking in", caption: "A jeweller's, lit gold", place: "Bangalore", theme: "jewellery", own: true, credit: HERS },
  "blr-garden-path": { src: blrGardenPath, alt: "A stone path under a yellow pergola, lined with potted plants", caption: "A garden path, under a pergola", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-thali-chapati": { src: blrThaliChapati, alt: "A thali on a steel plate: chapati, rice, curries, raita and onion on banana leaf", caption: "A thali — chapati, rice and curries", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-thali-poori": { src: blrThaliPoori, alt: "A thali with pooris and curries, a hand reaching for a poori", caption: "A thali with pooris", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-thali-meal": { src: blrThaliMeal, alt: "Someone eating a thali at a restaurant, two steel tumblers of water beside", caption: "Lunch out, with steel tumblers", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-house-garden": { src: blrHouseGarden, alt: "A white house with dark-framed windows behind a lush garden of trees and banana plants", caption: "A house behind its garden", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-house-garden-2": { src: blrHouseGarden2, alt: "The same house and garden from another angle", caption: "The house, and its trees", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-tree-bloom": { src: blrTreeBloom, alt: "A tree in full purple bloom against the evening sky, wires crossing above", caption: "A tree in purple bloom", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-tree-bloom-2": { src: blrTreeBloom2, alt: "The flowering tree above the street at dusk", caption: "Purple blossom over the street", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-tree-bloom-3": { src: blrTreeBloom3, alt: "The flowering tree beside the road as the sky turns pink", caption: "As the sky turns", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-chaat-stall": { src: blrChaatStall, alt: "A chaat stall at night: a vendor ladles yellow peas from a large pan, puris in bags beside", caption: "A chaat stall, after dark", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-chaat-bowl": { src: blrChaatBowl, alt: "A yellow bowl of chaat heaped with sev, onion, tomato and coriander, held up", caption: "A bowl of chaat, heaped with sev", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-auto-lpg": { src: blrAutoLpg, alt: "A yellow Auto LPG dispenser at a fuel station, trucks and trees behind", caption: "Auto LPG, for the city's autorickshaws", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-shopfront-night": { src: blrShopfrontNight, alt: "A lit shopfront at night, its logo glowing over a paved forecourt", caption: "A shopfront at night", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-garden-front": { src: blrGardenFront, alt: "An older man in a maroon kurta and white veshti stands in the front garden among potted plants; a woman in a blue saree beyond him, a kolam on the ground", caption: "In the front garden", place: "Bangalore", theme: "garden", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-garden-front-2": { src: blrGardenFront2, alt: "The front garden from the gate: potted plants and flowering pots, the man in maroon by the trees", caption: "Pots along the garden wall", place: "Bangalore", theme: "garden", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-snacks": { src: blrSnacks, alt: "Packets of banana chips, peanuts and other snacks on a shop counter", caption: "Banana chips and more, to carry home", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-dinner-out": { src: blrDinnerOut, alt: "Dinner at a restaurant: a heaped plate of a spiced dish, raita, and a gravy in a copper kadai", caption: "Dinner out", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-dinner-out-2": { src: blrDinnerOut2, alt: "The heaped plate up close, garnished with curry leaves and chilli", caption: "Heaped, and garnished", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-dinner-out-3": { src: blrDinnerOut3, alt: "A gravy finished with a swirl of cream in a copper kadai", caption: "A gravy, swirled with cream", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-jeweller-door": { src: blrJewellerDoor, alt: "The doorway of a jewellery store, its security gate and red carpet, the showroom glowing inside", caption: "A jeweller's doorway", place: "Bangalore", theme: "jewellery", own: true, credit: HERS },
  "blr-mirror": { src: blrMirror, alt: "Aishwarya taking a photo of herself in a shop's mirror", caption: "In a shop's mirror", place: "Bangalore", theme: "family", own: true, credit: HERS },
  "blr-dessert": { src: blrDessert, alt: "A creamy dessert topped with nuts and cream in a black clay pot", caption: "Dessert, in a clay pot", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-chaat-pair": { src: blrChaatPair, alt: "Two bowls held side by side: dahi puri in yogurt, and masala puri with peas", caption: "Dahi puri and masala puri", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-chaat-pair-2": { src: blrChaatPair2, alt: "The same two bowls, spoons in", caption: "Spoons in", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-snake-plant": { src: blrSnakePlant, alt: "A snake plant in a terracotta pot by the gate, a creeper beside it", caption: "A snake plant by the gate", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-candles": { src: blrCandles, alt: "Candles lit in a holder beside a pot of rice on the dining table", caption: "Candles on the table", place: "Bangalore", theme: "evening", own: true, credit: HERS },
  "blr-candles-2": { src: blrCandles2, alt: "The candles and the pot, closer", caption: "By candlelight", place: "Bangalore", theme: "evening", own: true, credit: HERS },
  "blr-candlelit-dinner": { src: blrCandlelitDinner, alt: "Dinner by candlelight: a woman with glasses eats at the table, an older man behind the candles, steel vessels and a laptop between them", caption: "Dinner by candlelight", place: "Bangalore", theme: "evening", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-candlelit-dinner-2": { src: blrCandlelitDinner2, alt: "The same candlelit table, the woman resting her chin on her hand", caption: "At the table, by candlelight", place: "Bangalore", theme: "evening", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-candles-3": { src: blrCandles3, alt: "Four candles in a holder, burning bright", caption: "Four candles", place: "Bangalore", theme: "evening", own: true, credit: HERS },
  "blr-sweet-corn": { src: blrSweetCorn, alt: "Cobs of sweet corn stacked in a steel vessel on a street cart, one held up", caption: "Sweet corn, from a cart", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-sweet-corn-2": { src: blrSweetCorn2, alt: "A cob of sweet corn held up over the cart", caption: "One, held up", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-garden-crotons": { src: blrGardenCrotons, alt: "Crotons and leafy shrubs in the garden", caption: "Crotons in the garden", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-garden-canopy": { src: blrGardenCanopy, alt: "Looking up into the garden's leafy trees", caption: "Under the trees", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-hibiscus-leaves": { src: blrHibiscusLeaves, alt: "A steel bowl of freshly picked hibiscus leaves and pieces of aloe vera, held over the garden's plants", caption: "Hibiscus leaves and aloe vera, just picked", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-lunch-table-man": { src: blrLunchTableMan, alt: "An older man with white hair in an orange kurta at the lunch table, steel bowls of food around him", caption: "Lunch at the table", place: "Bangalore", theme: "kitchen", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-lunch-table": { src: blrLunchTable, alt: "The lunch table from above: rice, sambar, poriyal and more in steel bowls, a steel plate in front", caption: "Lunch, laid out in steel", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-lunch-table-2": { src: blrLunchTable2, alt: "The lunch table laid out in steel vessels on a floral tablecloth", caption: "Every bowl on the table", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-hairwash-paste": { src: blrHairwashPaste, alt: "A white bowl of smooth, frothy green paste — hibiscus leaves, ground", caption: "Ground into a smooth green wash", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-hairwash-paste-2": { src: blrHairwashPaste2, alt: "The green paste in its bowl, from another side", caption: "Ready", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-puffed-rice": { src: blrPuffedRice, alt: "Puffed rice tossed with chutney and onion, on a banana leaf over newspaper", caption: "Puffed rice, on banana leaf and newspaper", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-appalam": { src: blrAppalam, alt: "Appalams, fried pale and blistered, stacked high in a small steel pan on the gas stove", caption: "Appalams, just fried, by the stove", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-vadam": { src: blrVadam, alt: "White fried crisps piled high in a steel vessel", caption: "Fried crisps, piled in steel", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-lunch-pans": { src: blrLunchPans, alt: "A pan of a brown, crumbly dish with its ladle, and a bowl of curd rice", caption: "Lunch, still in its pans", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-tempered-rice": { src: blrTemperedRice, alt: "White rice tempered with curry leaves and mustard seeds in a steel pan, a slotted ladle in it", caption: "Rice, tempered with curry leaves", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-sweet-rice": { src: blrSweetRice, alt: "Sweet brown rice with cashews, served on a steel plate", caption: "Sweet rice, with cashews", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-painted-flowers": { src: blrPaintedFlowers, alt: "Two orange flowers painted on bright blue cloth", caption: "Two flowers, painted on cloth", place: "Bangalore", theme: "textiles", own: true, credit: HERS },
  "blr-bookshop": { src: blrBookshop, alt: "Rows of bookshelves in a bookshop, “Top 30” signs above", caption: "A bookshop's shelves", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-bookshop-2": { src: blrBookshop2, alt: "Another aisle of the bookshop, shelves of fiction", caption: "Another aisle", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-spice-dabba": { src: blrSpiceDabba, alt: "A round steel spice box open from above: peppercorns, mustard seeds, urad dal, chana dal, cumin and fenugreek in its seven cups", caption: "The spice box, open", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-rasmalai": { src: blrRasmalai, alt: "Rasmalai in saffron milk, scattered with pistachio and almond", caption: "Rasmalai, with saffron and pistachio", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-shakes": { src: blrShakes, alt: "Two tall milkshakes, one white and one pink, on a café table", caption: "Two milkshakes", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-pizza": { src: blrPizza, alt: "A paneer pizza on a wooden board at a café", caption: "Pizza, on a wooden board", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-pizza-2": { src: blrPizza2, alt: "The pizza and two drinks across the table", caption: "And two drinks", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-mall-night": { src: blrMallNight, alt: "A shopping mall lit up blue and gold at night, people outside", caption: "A mall at night", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-momos": { src: blrMomos, alt: "A tray with a burger and a box of steamed momos with red chutney", caption: "Momos, and a burger", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-food-court": { src: blrFoodCourt, alt: "A food-court tray: pulao, raita and two chaats", caption: "A food-court tray", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-food-court-2": { src: blrFoodCourt2, alt: "The same tray from another angle", caption: "Every compartment", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-food-court-3": { src: blrFoodCourt3, alt: "Two trays together on a round table", caption: "Two trays", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-old-photo": { src: blrOldPhoto, alt: "An old printed photograph held in a hand: Paati in a purple saree with baby Aishwarya on her lap, Thatha seated behind", caption: "Me as a baby, with Paati and Thatha", place: "Bangalore", theme: "family", own: true, credit: HERS, consent: FAMILY_OK },
  "blr-paratha": { src: blrParatha, alt: "A stuffed paratha in its silver foil", caption: "A paratha, in its foil", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-ganesha": { src: blrGanesha, alt: "A small white-and-gold Ganesha figure held up in a shop", caption: "A little Ganesha, at a shop", place: "Bangalore", theme: "pooja", own: true, credit: HERS },
  "blr-lunch-spread": { src: blrLunchSpread, alt: "Lunch at home from above: rice, a vegetable curry and dal in steel vessels", caption: "Rice, curry and dal", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-lunch-spread-2": { src: blrLunchSpread2, alt: "The same lunch from another angle", caption: "Served", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
  "blr-roses": { src: blrRoses, alt: "A bouquet of red roses with gypsophila", caption: "Red roses", place: "Bangalore", theme: "flowers", own: true, credit: HERS },
  "blr-roses-lilies": { src: blrRosesLilies, alt: "Pink roses and lilies in a bouquet", caption: "Roses and lilies", place: "Bangalore", theme: "flowers", own: true, credit: HERS },
  "blr-flowers-table": { src: blrFlowersTable, alt: "Bouquets of roses and lilies on a table beside a pink teddy bear, brass lamps on the shelf behind", caption: "Flowers on the table", place: "Bangalore", theme: "flowers", own: true, credit: HERS },
  "blr-bouquet": { src: blrBouquet, alt: "White lilies and pink roses in a bouquet on a table", caption: "Lilies and roses", place: "Bangalore", theme: "flowers", own: true, credit: HERS },
  "blr-thali-north": { src: blrThaliNorth, alt: "A thali with naan, dal, paneer, raita and salad", caption: "A thali with naan", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-golden-bowl": { src: blrGoldenBowl, alt: "A rasmalai in a copper-bottomed bowl on a steel thali", caption: "And rasmalai, to finish", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-sweets-counter": { src: blrSweetsCounter, alt: "A sweets counter: trays of rasgulla, laddus, jamuns and more under glass", caption: "The sweets counter", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-mehendi-cone": { src: blrMehendiCone, alt: "A hand holding a mehendi cone at a bangle shop", caption: "A mehendi cone, from the bangle shop", place: "Bangalore", theme: "textiles", own: true, credit: HERS },
  "blr-rings": { src: blrRings, alt: "Stone rings in a display tray", caption: "Rings in a tray", place: "Bangalore", theme: "jewellery", own: true, credit: HERS },
  "blr-crunchy": { src: blrCrunchy, alt: "A steel bowl of crunchy savoury sticks, held in a hand", caption: "Something crunchy, in a steel bowl", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-tanjore-painting": { src: blrTanjorePainting, alt: "A framed Thanjavur painting of Krishna on a swing, in gold leaf and colour", caption: "A Thanjavur painting — Krishna on a swing", place: "Bangalore", theme: "pooja", own: true, credit: HERS },
  "blr-kuthu-vilakku": { src: blrKuthuVilakku, alt: "A tall brass kuthu vilakku on a marble floor, a bird finial at its top", caption: "A brass kuthu vilakku", place: "Bangalore", theme: "pooja", own: true, credit: HERS },
  "blr-fabric-shop": { src: blrFabricShop, alt: "Hands unfolding block-printed cottons on a shop counter", caption: "Block-printed cottons, unfolded", place: "Bangalore", theme: "textiles", own: true, credit: HERS },
  "blr-fabric-bag": { src: blrFabricBag, alt: "Folded printed fabrics in a cloth bag", caption: "Fabrics, bought", place: "Bangalore", theme: "textiles", own: true, credit: HERS },
  "blr-jhumkas": { src: blrJhumkas, alt: "Blue enamel jhumkas with pearl drops on their card, held in a hand", caption: "Blue jhumkas", place: "Bangalore", theme: "jewellery", own: true, credit: HERS },
  "blr-rangoli": { src: blrRangoli, alt: "A colourful rangoli on a tiled floor: a pink, blue and green lotus pattern with a white border", caption: "A rangoli in colour, Independence Day 2024", place: "Bangalore", date: "2024-08-15", theme: "home", own: true, credit: HERS },
  "blr-rangoli-2": { src: blrRangoli2, alt: "A second rangoli with a tricolour design, petals scattered round it", caption: "And another, in the tricolour", place: "Bangalore", theme: "home", own: true, credit: HERS },
  "blr-mehendi-2": { src: blrMehendi2, alt: "Mehendi dots and flowers on a palm, another hand beside", caption: "Mehendi, in dots and flowers", place: "Bangalore", theme: "textiles", own: true, credit: HERS },
  "blr-pooja-lamps": { src: blrPoojaLamps, alt: "A pooja dressed with banana leaves, marigolds and roses, two lamps either side of a small wooden shrine", caption: "A pooja, with lamps and marigolds", place: "Bangalore", theme: "pooja", own: true, credit: HERS },
  "blr-alankaram": { src: blrAlankaram, alt: "A goddess's image dressed in garlands, with fruit and offerings laid on a red cloth", caption: "An alankaram of flowers and fruit", place: "Bangalore", theme: "pooja", own: true, credit: HERS },
  "blr-fruit-cart": { src: blrFruitCart, alt: "Bananas, papaya and other fruit on a street cart", caption: "A fruit cart", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-butta-roasted": { src: blrButtaRoasted, alt: "A roasted corn cob, charred and spiced, on a steel plate", caption: "Hot butta, charred over coals", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-pani-puri": { src: blrPaniPuri, alt: "A filled puri dropped into a bowl of green pani", caption: "Pani puri, in the pani", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-pani-puri-set": { src: blrPaniPuriSet, alt: "Pani puri laid out: puris on a steel plate, bowls of pani and filling on a floral cloth", caption: "Pani puri, laid out", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-masala-puri-2": { src: blrMasalaPuri2, alt: "Two bowls of masala puri topped with sev", caption: "Masala puri, two bowls", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-cafe-plate": { src: blrCafePlate, alt: "A plate of buttered toast with a spiced vegetable mash and a cup of curry", caption: "A café plate", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-gas-cylinders": { src: blrGasCylinders, alt: "Red gas cylinders strapped to a delivery scooter", caption: "Gas cylinders, delivered by scooter", place: "Bangalore", theme: "city", own: true, credit: HERS },
  "blr-chaat-pair-3": { src: blrChaatPair3, alt: "Dahi puri and masala puri, held over the street", caption: "Over the street", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-chaat-pair-4": { src: blrChaatPair4, alt: "The two bowls once more, spoons in", caption: "Spoons in, again", place: "Bangalore", theme: "street", own: true, credit: HERS },
  "blr-dessert-2": { src: blrDessert2, alt: "The clay-pot dessert, topped with nuts", caption: "Topped with nuts", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-dessert-3": { src: blrDessert3, alt: "The clay-pot dessert, closer", caption: "Closer", place: "Bangalore", theme: "food", own: true, credit: HERS },
  "blr-aloe-poster": { src: blrAloePoster, alt: "Hands peeling a leaf of aloe vera over a steel bowl", caption: "Aloe vera, peeled by hand", place: "Bangalore", theme: "garden", own: true, credit: HERS },
  "blr-singapore-magnet": { src: blrSingaporeMagnet, alt: "A Singapore fridge magnet — a rainbow, the Merlion, a plane and Marina Bay Sands — on the fridge door in Bangalore", caption: "Singapore, on the fridge door in Bangalore", place: "Bangalore", theme: "home", own: true, credit: HERS },
  "blr-spice-dabba-top": { src: blrSpiceDabbaTop, alt: "The open steel spice box from above: seven cups of peppercorns, mustard seeds, urad dal, chana dal, cumin and fenugreek", caption: "Seven cups, from above", place: "Bangalore", theme: "kitchen", own: true, credit: HERS },
} satisfies Record<string, RootsPhoto>;

/** A roots photograph's key. */
export type RootsPhotoId = keyof typeof rootsPhotos;
export const rootsPhotoIds = Object.keys(rootsPhotos) as RootsPhotoId[];
