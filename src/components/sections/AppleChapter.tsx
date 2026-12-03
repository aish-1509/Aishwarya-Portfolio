import Image from "next/image";
import eclipse from "@/assets/images/eclipse.webp";
import spectrum from "@/assets/images/optics/spectrum.webp";
import ribbon from "@/assets/images/optics/ribbon.webp";
import glass from "@/assets/images/optics/glass.webp";
import light from "@/assets/images/optics/light.webp";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";
import { EclipseScene } from "@/components/sections/EclipseScene";

const studies = [
  { year: "1977", title: "Six colours", image: spectrum, alt: "A stack of translucent blades splits white light into six colours", tone: "light" },
  { year: "1998", title: "One colour", image: ribbon, alt: "A polished silver ribbon twists across a cobalt field", tone: "dark" },
  { year: "2019", title: "Layers of glass", image: glass, alt: "Overlapping glass prisms refract green, blue and violet light", tone: "light" },
  { year: "2026", title: "Fifty years", image: light, alt: "A continuous thread of rainbow light curls against black", tone: "dark" },
] as const;

export function AppleChapter() {
  return (
    <>
      <EclipseScene />
      <section className="section" style={{ background: "var(--bg-2)" }} aria-labelledby="apple-fifty-title">
        <div className="container-wide">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeader
                eyebrow="Apple at 50"
                title={<span id="apple-fifty-title">Fifty years in colour and light.</span>}
                lead="My contract at Apple began in September 2026, the year of its fiftieth anniversary. These four original studies interpret that visual history through colour, glass and light."
              />
            </div>
            <Reveal className="lg:col-span-5" delay={120}>
              <figure className="apple-store w-full max-w-[460px] lg:ml-auto">
                <div className="relative aspect-[16/9] overflow-hidden rounded-[24px]">
                  <Image src={eclipse} alt="" fill placeholder="blur" sizes="(min-width: 640px) 460px, 92vw" className="scale-150 object-cover" />
                </div>
              </figure>
            </Reveal>
          </div>
          <ol className="mt-14 grid gap-4 sm:grid-cols-2 md:mt-20 lg:grid-cols-4 lg:gap-5">
            {studies.map((study, index) => (
              <Reveal as="li" key={study.year} delay={index * 90}>
                <figure className={`apple-tile apple-tile-${study.tone}`}>
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image src={study.image} alt={study.alt} fill placeholder="blur" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 46vw, 92vw" className="apple-tile-img object-cover" />
                  </div>
                  <figcaption className="apple-tile-caption">
                    <span className="apple-tile-year">{study.year}</span>
                    <span>{study.title}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
