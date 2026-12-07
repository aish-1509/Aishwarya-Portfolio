"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { exhibitionThemes, selectedPhotos } from "@/content/exhibition";
import { rootsPhotos, rootsPhotoIds, type RootsPhotoId, type RootsTheme } from "@/content/roots-photos";
import { PhotoSet, useViewerFor, type ViewItem } from "@/components/roots/Viewer";

/**
 * Photographs, hung edge to edge in justified rows: each keeps its own shape, every row fills the width (all
 * its photos one height), and the last row settles near the others' height rather than stretching. Any photo
 * opens the viewer for its wall.
 */
export function PhotoWall({
  ids,
  className,
  size = "md",
  captions = true,
  tone = "day",
  groupAlternates = true,
}: {
  ids: readonly RootsPhotoId[];
  className?: string;
  size?: "sm" | "md" | "lg";
  captions?: boolean;
  groupAlternates?: boolean;
  /** The viewer opens on the morning paper or the night, as the room around the wall. */
  tone?: "day" | "night";
}) {
  const items: ViewItem[] = useMemo(() => ids.map((id) => ({ id, caption: rootsPhotos[id].caption, place: rootsPhotos[id].place })), [ids]);
  const featured = ids.filter((id) => selectedPhotos.includes(id));
  const first = groupAlternates && ids.length > 6 ? (featured.length ? featured : ids.slice(0, 3)) : ids;
  const extra = ids.filter((id) => !first.includes(id));
  const wall = (photos: readonly RootsPhotoId[]) => (
    <ul className={`wall wall-${size}${photos.length <= 6 ? " wall-few" : ""}${className ? ` ${className}` : ""}`}>
      {photos.map((id) => <WallTile key={id} id={id} captions={captions} />)}
    </ul>
  );
  return (
    <PhotoSet items={items} tone={tone}>
      {wall(first)}
      {!!extra.length && <details className="exhibit-more"><summary>More from this album · {extra.length} views</summary>{wall(extra)}</details>}
    </PhotoSet>
  );
}

function WallTile({ id, captions }: { id: RootsPhotoId; captions: boolean }) {
  const ph = rootsPhotos[id];
  const ratio = ph.src.width / ph.src.height;
  const shape = ratio < 0.8 ? "tall" : ratio > 1.45 ? "wide" : "square";
  const open = useViewerFor(id);
  return (
    <li className="wall-tile" data-shape={shape} style={{ "--a": ratio.toFixed(3) } as CSSProperties}>
      <button type="button" className="wall-btn" onClick={(e) => open(e.currentTarget)} data-cursor="View" aria-label={`View larger: ${ph.caption}`}>
        {/* No blur placeholder on the walls: they load lazily, well below the fold, and a placeholder for each of the
            ~270 tiles was 418 KB of the page's HTML. The tile's own warm ground shows until the photo arrives. */}
        <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 1200px) 22vw, (min-width: 700px) 33vw, 50vw" quality={75} style={{ objectFit: "cover" }} />
        {captions && <span className="wall-cap">{ph.caption}</span>}
      </button>
    </li>
  );
}

/** The exhibition selection, with a link to every archive entry. */
export function Album({ title, lead }: { title: string; lead: string }) {
  const [theme, setTheme] = useState<RootsTheme | "all">("all");
  const ids = selectedPhotos.filter((id) => theme === "all" || rootsPhotos[id].theme === theme);
  return (
    <div className="album">
      <header className="album-head">
        <h3 className="album-title">{title}</h3>
        <p className="album-lead">
          {lead} <span className="album-count" aria-live="polite">{ids.length} selected</span> · <Link href="/roots/photos">Full archive · {rootsPhotoIds.length} entries →</Link>
        </p>
        <div className="album-chips" role="group" aria-label="Photograph subjects">
          {exhibitionThemes.filter((t) => t.id === "all" || selectedPhotos.some((id) => rootsPhotos[id].theme === t.id)).map((t) => (
            <button key={t.id} type="button" aria-pressed={theme === t.id} className="album-chip" onClick={() => setTheme(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </header>
      <PhotoWall key={theme} ids={ids} groupAlternates={false} size="sm" tone="night" />
    </div>
  );
}
