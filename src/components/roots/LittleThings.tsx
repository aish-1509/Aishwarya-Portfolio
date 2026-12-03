"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import { Draw } from "@/components/roots/Draw";
import { LittleIcon } from "@/components/roots/Ornaments";
import { PhotoButton, PhotoSet, type ViewItem } from "@/components/roots/Viewer";
import { Thread } from "@/components/roots/Thread";
import { rootsPhotos } from "@/content/media";
import { roots } from "@/content/roots";

const ITEMS = roots.belonging.little;
const n = ITEMS.length;
/** The garland's string: a curve hung across the width (in the thread's 0–100 box), each little thing strung on it. */
const STRING = "M0 15 Q50 115 100 15";
const at = (t: number) => ({ x: 100 * t, y: 15 + 200 * t * (1 - t) });
const beads = ITEMS.map((_, i) => at((i + 0.5) / n));
const buds = Array.from({ length: n - 1 }, (_, i) => at((i + 1) / n));
const PHOTOS: ViewItem[] = ITEMS.flatMap((t) => t.photos.map((id) => ({ id, caption: rootsPhotos[id].caption, place: `Bangalore · ${t.name}` })));

/**
 * The little things of Paati and Thatha's home, strung on the thread like a garland — each bead her own
 * photograph of it. Each is a tab: click, tap or arrow along the garland and its panel opens beneath — her
 * photographs of it, large, what it is, and the way to the room of the house it belongs to. Where there is no
 * photograph yet, the bead and the panel are drawn, and say so. The garland inks in as it arrives; in calm modes
 * it is simply there.
 */
export function LittleThings() {
  const [sel, setSel] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const item = ITEMS[sel];
  const [hero, ...rest] = item.photos;

  const go = (k: number) => {
    const next = (k + n) % n;
    setSel(next);
    return next;
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key === "ArrowRight" ? sel + 1 : e.key === "ArrowLeft" ? sel - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (k === null) return;
    e.preventDefault();
    tabs.current[go(k)]?.focus();
  };

  return (
    <PhotoSet items={PHOTOS}>
      <div className="r-little">
        <div className="r-garland">
          <Thread className="r-thread-brass" d={STRING} offset={["start 0.95", "end 0.6"]} head={false} />
          <Draw className="r-garland-beads">
            {buds.map((b, i) => (
              <span key={i} className="r-bud" style={{ left: `${b.x}%`, top: `${b.y}%`, "--i": i } as CSSProperties} aria-hidden />
            ))}
            <div className="r-garland-tabs" role="tablist" aria-label="The little things" onKeyDown={onKey}>
              {ITEMS.map((t, i) => (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`little-tab-${t.id}`}
                  aria-selected={i === sel}
                  aria-controls="little-panel"
                  tabIndex={i === sel ? 0 : -1}
                  className="r-bead"
                  data-photo={t.photos.length > 0 || undefined}
                  style={{ left: `${beads[i].x}%`, top: `${beads[i].y}%`, "--i": i } as CSSProperties}
                  onClick={() => setSel(i)}
                >
                  <span className="r-bead-flower" aria-hidden>
                    {t.photos[0] ? (
                      <Image src={rootsPhotos[t.photos[0]].src} alt="" fill sizes="(min-width: 1024px) 160px, 64px" quality={75} style={{ objectFit: "cover" }} />
                    ) : (
                      <LittleIcon id={t.id} className="r-bead-icon" />
                    )}
                  </span>
                  <span className="r-bead-name">{t.name}</span>
                </button>
              ))}
            </div>
          </Draw>
        </div>

        <div id="little-panel" role="tabpanel" aria-labelledby={`little-tab-${item.id}`} className="r-little-card" data-photo={hero ? "" : undefined}>
          <div key={item.id} className="r-little-body">
            <div className="r-little-media">
              {hero ? (
                <>
                  <span className="r-little-hero" style={{ "--a": (rootsPhotos[hero].src.width / rootsPhotos[hero].src.height).toFixed(3) } as CSSProperties}>
                    <PhotoButton id={hero} caption={rootsPhotos[hero].caption} sizes="(min-width: 1024px) 34vw, 92vw" />
                  </span>
                  {rest.length > 0 && (
                    <ul className="r-little-strip" aria-label={`More of ${item.name}`}>
                      {rest.map((id) => (
                        <li key={id}>
                          <PhotoButton id={id} caption={rootsPhotos[id].caption} sizes="(min-width: 1024px) 16vw, 44vw" />
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <div className="r-little-drawn">
                  <LittleIcon id={item.id} className="r-little-icon" />
                  <p className="r-little-drawn-note">Drawn — there is no photograph of this here yet.</p>
                </div>
              )}
            </div>
            <div className="r-little-text">
              <p className="r-little-count" aria-hidden>
                {String(sel + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </p>
              <h4 className="r-little-name">{item.name}</h4>
              <p className="r-little-gloss">{item.gloss}</p>
              <p className="r-little-more">{item.more}</p>
              <div className="r-little-nav">
                <a className="r-little-go" href={`#home-${item.room}`}>
                  Find it in the house <span aria-hidden>↓</span>
                </a>
                <button type="button" className="r-little-next" onClick={() => go(sel + 1)} aria-label={`Next: ${ITEMS[(sel + 1) % n].name}`}>
                  Next <span aria-hidden>→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PhotoSet>
  );
}
