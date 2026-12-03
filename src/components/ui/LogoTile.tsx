import Image from "next/image";
import type { CSSProperties } from "react";
import type { BrandArt } from "@/content/media";

/**
 * A logo on a tile whose background matches the artwork's own, so the edge
 * disappears. `height` may be a number (px) or any CSS length (e.g. a clamp);
 * width follows from the mark's aspect ratio, capped at `maxAspect` × height.
 *
 * Decorative by default (`alt=""`) — always pair with a visible name, or pass
 * `alt` when the tile stands alone.
 */
export function LogoTile({
  art,
  height,
  pxHint,
  maxAspect = 1,
  alt = "",
  radiusRatio = 0.26,
  className,
  style,
}: {
  art: BrandArt;
  height: number | string;
  /** Largest rendered height in px when `height` is a CSS expression — drives `sizes`. */
  pxHint?: number;
  maxAspect?: number;
  alt?: string;
  radiusRatio?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const imgAspect = art.src.width / art.src.height;
  const p = (art.pad ?? 0) / 100;
  const natural = art.fit === "cover" ? imgAspect : imgAspect * (1 - 2 * p) + 2 * p;
  const aspect = Math.max(1, Math.min(maxAspect, natural));
  const h = typeof height === "number" ? `${height}px` : height;
  const hPx = typeof height === "number" ? height : (pxHint ?? 96);

  return (
    <span
      className={`logo-tile${art.light ? " logo-tile-light" : ""}${className ? ` ${className}` : ""}`}
      style={{
        height: h,
        aspectRatio: aspect,
        borderRadius: `calc(${h} * ${radiusRatio})`,
        background: art.bg,
        ...style,
      }}
    >
      <span
        className="absolute"
        style={{ inset: art.fit === "contain" ? `${p * 100}% ${(p / aspect) * 100}%` : 0 }}
      >
        <Image
          src={art.src}
          alt={alt}
          fill
          quality={90}
          sizes={`${Math.round(hPx * aspect)}px`}
          style={{ objectFit: art.fit }}
        />
      </span>
    </span>
  );
}
