import type { LogoSpec } from "@/content/logos";
import { brandArt, type BrandArtKey } from "@/content/media";
import { site } from "@/lib/site";
import { LogoTile } from "@/components/ui/LogoTile";

/** Apple's marks only render while `site.features.appleArtwork` is on. */
export const artAllowed = (key: BrandArtKey | undefined): key is BrandArtKey =>
  !!key && (key !== "apple" || site.features.appleArtwork);

/**
 * Company logo tile — the org's real mark (see `LogoTile`), or an original,
 * branded monogram when no artwork is available. Wide wordmarks become pills
 * up to `maxAspect` × size; square marks stay square.
 *
 * Decorative (`aria-hidden`) — always paired with a visible company name.
 */
export function CompanyLogo({
  spec,
  size = 48,
  maxAspect = 2.4,
  className,
}: {
  spec: LogoSpec;
  size?: number;
  maxAspect?: number;
  className?: string;
}) {
  if (artAllowed(spec.art)) {
    return <LogoTile art={brandArt[spec.art]} height={size} maxAspect={maxAspect} className={className} />;
  }

  const radius = Math.round(size * 0.26);
  const marks = spec.mark.length || 1;
  const fontSize = size * (marks >= 3 ? 0.3 : marks === 2 ? 0.42 : 0.5);
  const background = spec.dark
    ? "linear-gradient(145deg, #3a3a3c, #111113)"
    : `linear-gradient(145deg, hsl(${spec.hue} 64% 54%), hsl(${spec.hue} 72% 40%))`;

  return (
    <span
      aria-hidden
      className={className}
      style={{
        display: "inline-grid",
        placeItems: "center",
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: radius,
        background,
        color: "#fff",
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.16)",
      }}
    >
      <span style={{ fontSize, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1 }}>
        {spec.mark}
      </span>
    </span>
  );
}
