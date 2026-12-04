import Image from "next/image";
import Link from "next/link";
import { rootsPhotoIds, rootsPhotos } from "@/content/roots-photos";
import { pageMetadata } from "@/lib/page-metadata";
import "../../notebook.css";
export const metadata = pageMetadata(
  "/roots/photos",
  "The Roots photograph collection",
  "Browse the complete Roots photograph collection by subject, with captions, places and credits.",
);
export default function Gallery() {
  const themes = [...new Set(rootsPhotoIds.map((id) => rootsPhotos[id].theme))];
  return (
    <div className="nb">
      <header className="nb-head">
        <Link href="/roots">← Roots exhibition</Link>
        <p className="eyebrow mt-6">Where I come from</p>
        <h1>The photograph collection</h1>
        <p>
          {rootsPhotoIds.length} photographs from the heritage landscape and
          everyday life. Choose a subject or browse in order.
        </p>
        <nav className="nb-tags" aria-label="Photograph subjects">
          {themes.map((t) => (
            <a href={"#" + t} key={t}>
              {t}
            </a>
          ))}
        </nav>
      </header>
      {themes.map((t) => (
        <section key={t} id={t} className="nb-section">
          <h2 style={{ textTransform: "capitalize" }}>{t}</h2>
          <div className="nb-grid">
            {rootsPhotoIds
              .filter((id) => rootsPhotos[id].theme === t)
              .map((id) => {
                const p = rootsPhotos[id];
                return (
                  <figure key={id} id={id}>
                    <a
                      href={p.src.src}
                      aria-label={"Open photograph · " + p.caption}
                    >
                      <Image
                        src={p.src}
                        alt={p.alt}
                        sizes="(max-width:680px) 92vw, (max-width:1000px) 44vw, 330px"
                        style={{
                          width: "100%",
                          height: "auto",
                          aspectRatio: "4/3",
                          objectFit: "cover",
                          borderRadius: 8,
                        }}
                      />
                    </a>
                    <figcaption className="my-3">
                      <strong>{p.caption}</strong>
                      <br />
                      {p.place} · {p.credit}
                    </figcaption>
                  </figure>
                );
              })}
          </div>
        </section>
      ))}
    </div>
  );
}
