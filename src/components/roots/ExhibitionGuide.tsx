import Image from "next/image";
import { rootsPhotos, type RootsPhotoId } from "@/content/roots-photos";

type Stop = { href: string; name: string; photo: RootsPhotoId; note: string };

const rooms: Stop[] = [
  { href: "#home-garden", name: "The garden", photo: "blr-garden-front", note: "Hibiscus, frangipani and the morning wash" },
  { href: "#home-kitchen", name: "Paati’s kitchen", photo: "blr-spice-dabba", note: "From the spice box to the shared table" },
  { href: "#home-pooja", name: "The pooja room", photo: "blr-alankaram", note: "Lamps, flowers and offerings" },
  { href: "#home-night", name: "The evening", photo: "blr-candlelit-dinner", note: "A meal by candlelight" },
  { href: "#family-keepsake", name: "Family memories", photo: "blr-anklet", note: "Thatha fastening my anklet" },
];
const city: Stop[] = [
  { href: "#festival-street", name: "The old city", photo: "blr-streamers", note: "Market lanes, trees and familiar streets" },
  { href: "#home-silk", name: "The markets", photo: "blr-fabric-shop", note: "Silks, block prints and blue jhumkas" },
  { href: "#street-food", name: "Street food", photo: "blr-chaat-stall", note: "Chaat stalls and corn over coals" },
  { href: "#city-everyday", name: "The everyday", photo: "blr-shakes", note: "Cafés, restaurants and bookshops" },
];

export function ExhibitionGuide({ place }: { place: "house" | "city" }) {
  const house = place === "house";
  return <nav className="exhibit-guide" aria-label={house ? "Explore the family home" : "Explore Bangalore"}>
    <h3>{house ? "A day at Paati and Thatha’s" : "Bangalore, beyond the front door"}</h3>
    {house && <p>A walk through the day, from the front garden to dinner by candlelight.</p>}
    <div className="exhibit-stops">{(house ? rooms : city).map((s) => <a key={s.href} href={s.href} aria-label={s.name + " · " + s.note}>
      <Image src={rootsPhotos[s.photo].src} alt={rootsPhotos[s.photo].alt} sizes="(max-width: 640px) 42vw, 18vw" />
      <strong>{s.name}</strong><span>{s.note}</span>
    </a>)}</div>
  </nav>;
}
