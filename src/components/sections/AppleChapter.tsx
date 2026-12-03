import Image from "next/image";
import { appleArt } from "@/content/media";
import { site } from "@/lib/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";
import { EclipseScene } from "@/components/sections/EclipseScene";

/**
 * "Apple at 50" — four of Apple's marks as a dated timeline, beside a photo
 * of the logo in store. Captions are public facts about the marks only.
 */
function AppleGallery() {
  return (
    <section className="section" style={{ background: "var(--bg-2)" }} aria-labelledby="apple-fifty-title">
      <div className="container-wide">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader
              eyebrow="Apple at 50"
              title={<span id="apple-fifty-title">One mark, fifty years.</span>}
              lead="Apple turned fifty on 1 April 2026; that September my contract role there began. Four of its marks, from six colours to fifty years."
            />
          </div>
          <Reveal className="lg:col-span-5" delay={120}>
            <figure className="apple-store w-full max-w-[460px] lg:ml-auto">
              <div className="relative aspect-[16/9] overflow-hidden rounded-[24px]">
                <Image
                  src={appleArt.store.src}
                  alt={appleArt.store.alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 640px) 460px, 92vw"
                  className="object-cover"
                />
              </div>
            </figure>
          </Reveal>
        </div>

        <ol className="mt-14 grid gap-4 sm:grid-cols-2 md:mt-20 lg:grid-cols-4 lg:gap-5">
          {appleArt.timeline.map((m, i) => (
            <Reveal as="li" key={m.key} delay={i * 90}>
              <figure className={`apple-tile ${m.tone === "dark" ? "apple-tile-dark" : "apple-tile-light"}`}>
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={m.src}
                    alt={m.alt}
                    fill
                    placeholder={m.fit === "cover" ? "blur" : "empty"}
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 46vw, 92vw"
                    className={`apple-tile-img ${m.fit === "contain" ? "object-contain p-[18%]" : "object-cover"}`}
                  />
                </div>
                <figcaption className="apple-tile-caption">
                  <span className="apple-tile-year">{m.year}</span>
                  <span>{m.title}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The Apple chapter — hidden entirely when `site.features.appleArtwork` is off. */
export function AppleChapter() {
  if (!site.features.appleArtwork) return null;
  return (
    <>
      <EclipseScene />
      <AppleGallery />
    </>
  );
}
