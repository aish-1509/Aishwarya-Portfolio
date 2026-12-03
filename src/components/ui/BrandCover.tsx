import type { CSSProperties } from "react";
import { brandArt, type BrandArtKey } from "@/content/media";
import { Cover, motifForSlug } from "@/components/ui/Cover";
import { LogoTile } from "@/components/ui/LogoTile";
import { CoverLife } from "@/components/ui/CoverLife";

/** Which mark sits on each project's cover plate — presentation, kept out of the data files. */
const coverArtForSlug: Record<string, BrandArtKey> = {
  aapred: "ccdsNavy",
  "llm-evaluation-panasonic": "panasonic",
  "production-ocr": "inspiraz",
  "climate-risk-dashboard": "ntuEos",
  "dxc-qa-automation": "dxc",
  "lisa-sales-ai": "misumi",
  "human-centred-food-research": "sfa",
};

/**
 * Project cover: the generative motif (abstract, conceptual — see `Cover`)
 * with the organisation's real logo floating on a plate at its centre.
 * `plate` is the plate height as any CSS length; `live` brings the drawing to
 * life (see `CoverLife`) where motion is welcome.
 */
export function BrandCover({
  slug,
  hue,
  plate = "clamp(54px, 7vw, 84px)",
  live = false,
  className,
  style,
}: {
  slug: string;
  hue: number;
  plate?: string;
  live?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const key = coverArtForSlug[slug];
  return (
    <div className={`brand-cover relative overflow-hidden ${className ?? ""}`} style={style} aria-hidden>
      <Cover
        motif={motifForSlug[slug] ?? "graph"}
        hue={hue}
        rounded={false}
        className="cover-zoom absolute inset-0"
      />
      {live && <CoverLife slug={slug} hue={hue} />}
      {key && (
        <div className="brand-plate">
          <LogoTile art={brandArt[key]} height={plate} pxHint={84} maxAspect={3.6} radiusRatio={0.24} />
        </div>
      )}
    </div>
  );
}
