import Image from "next/image";
import Link from "next/link";
import { PhotoCollection } from "@/components/roots/PhotoCollection";
import { rootsPhotoIds, rootsPhotos } from "@/content/roots-photos";
import { pageMetadata } from "@/lib/page-metadata";
import "../roots.css";
import "../exhibition.css";

export const metadata = pageMetadata(
  "/roots/photos", "The Roots photograph collection",
  "Explore the family archive by place, chapter, subject and photographic sequence.",
);

export default function Gallery() {
  const cover = rootsPhotos["blr-old-photo"];
  return (
    <div className="archive-page">
      <header className="archive-heading">
        <div>
          <Link href="/roots">← Roots exhibition</Link>
          <p className="archive-eyebrow">The photograph collection</p>
          <h1>The family archive.</h1>
          <p>{rootsPhotoIds.length} entries from the heritage landscape and everyday life, including alternate views, detail crops and a film still.</p>
        </div>
        <div className="archive-cover">
          <Image src={cover.src} alt={cover.alt} preload sizes="(max-width:650px) 80vw, 360px" />
          <span>{cover.caption} · {cover.place}</span>
        </div>
      </header>
      <PhotoCollection />
      <footer><Link href="/roots">Return to the exhibition</Link> · <Link href="/">Portfolio home</Link></footer>
    </div>
  );
}
