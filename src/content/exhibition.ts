import { rootsPhotos, type RootsPhotoId, type RootsTheme } from "./roots-photos";
import type { ChapterId } from "./roots";

export const selectedPhotos: readonly RootsPhotoId[] = [
  "kamalavalli-tank", "thiruvanaikaval-corridor", "thiruvanaikaval-gopuram", "kamalavalli-corridor",
  "blr-old-photo", "thanjavur-family", "blr-paati-thatha", "blr-garden-front", "blr-hibiscus-garden",
  "frangipani", "blr-hibiscus-leaves", "blr-hairwash-paste", "blr-spice-dabba", "blr-appalam",
  "blr-breakfast", "blr-alankaram", "blr-kuthu-vilakku", "blr-tanjore-painting", "blr-offering",
  "blr-streamers", "blr-market-lane", "blr-butta", "blr-chaat-stall", "blr-fabric-shop", "blr-pavadai",
  "blr-mehendi", "blr-jhumkas", "blr-candles", "blr-candlelit-dinner", "blr-anklet", "blr-fridge",
];

type Sequence = { title: string; ids: readonly RootsPhotoId[] };
export const photoSequences: readonly Sequence[] = [
  { title: "An evening of chaat", ids: ["blr-chaat-pair", "blr-chaat-pair-2", "blr-chaat-pair-3", "blr-chaat-pair-4"] },
  { title: "The banana plant", ids: ["blr-banana-pot", "blr-banana-pot-2", "blr-banana-pot-sun"] },
  { title: "Hibiscus wash", ids: ["blr-hibiscus-leaves", "blr-hairwash-paste", "blr-hairwash-paste-2"] },
  { title: "In the front garden", ids: ["blr-garden-front", "blr-garden-front-2"] },
  { title: "The flowering avenue", ids: ["blr-tree-bloom", "blr-tree-bloom-2", "blr-tree-bloom-3"] },
  { title: "Pizza at the table", ids: ["blr-pizza", "blr-pizza-2"] },
  { title: "At the food court", ids: ["blr-food-court", "blr-food-court-2", "blr-food-court-3"] },
  { title: "Dessert in a clay pot", ids: ["blr-dessert", "blr-dessert-2", "blr-dessert-3"] },
  { title: "The bookshop aisles", ids: ["blr-bookshop", "blr-bookshop-2"] },
  { title: "Dinner by candlelight", ids: ["blr-candlelit-dinner", "blr-candlelit-dinner-2"] },
  { title: "Four candles", ids: ["blr-candles", "blr-candles-2", "blr-candles-3"] },
  { title: "Thatha at the clasp", ids: ["blr-anklet", "blr-anklet-detail"] },
  { title: "The spice box", ids: ["blr-spice-dabba", "blr-spice-dabba-top"] },
  { title: "The fridge door", ids: ["blr-fridge", "blr-singapore-magnet"] },
];
export function exhibitionChapter(id: RootsPhotoId): ChapterId {
  if (["blr-old-photo", "thanjavur-family", "blr-paati-thatha"].includes(id)) return "beginnings";
  if (id === "blr-singapore-magnet" || id === "blr-fridge") return "becoming";
  return rootsPhotos[id].theme === "temple" ? "roots" : "belonging";
}
export const exhibitionLabels: Record<ChapterId, string> = {
  roots: "Roots", beginnings: "Beginnings", belonging: "Belonging", becoming: "Becoming",
};

export const exhibitionThemes: { id: RootsTheme | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "temple", label: "Temples" },
  { id: "family", label: "Family" },
  { id: "home", label: "Home" },
  { id: "garden", label: "The garden" },
  { id: "pooja", label: "Pooja" },
  { id: "kitchen", label: "Paati's kitchen" },
  { id: "evening", label: "Evenings" },
  { id: "street", label: "Street food" },
  { id: "food", label: "Eating out" },
  { id: "city", label: "The city" },
  { id: "textiles", label: "Silk & mehendi" },
  { id: "jewellery", label: "Jewellery" },
  { id: "flowers", label: "Flowers" },
];
