"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { rootsPhotoIds, rootsPhotos, type RootsPhoto, type RootsPhotoId } from "@/content/roots-photos";
import { exhibitionChapter, exhibitionLabels, exhibitionThemes, photoSequences, selectedPhotos } from "@/content/exhibition";
import { useViewer } from "./Viewer";

const subjects = exhibitionThemes.filter((subject) => subject.id !== "all");
const sequenceByPhoto = new Map(photoSequences.flatMap((sequence) =>
  sequence.ids.map((id) => [id, sequence] as const)
));

export function PhotoCollection() {
  const [curated, setCurated] = useState(false);
  const [subject, setSubject] = useState("");
  const [query, setQuery] = useState("");

  const sections = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const collection = curated ? selectedPhotos : rootsPhotoIds;
    return subjects.filter(({ id }) => !subject || id === subject).map(({ id: theme, label }) => {
      const ids = collection.filter((id) => {
        const p: RootsPhoto = rootsPhotos[id];
        if (p.theme !== theme) return false;
        const text = [id, p.caption, p.alt, p.place, p.theme, label, p.date, exhibitionChapter(id), sequenceByPhoto.get(id)?.title].join(" ").toLowerCase();
        return words.every((word) => text.includes(word));
      });
      return { theme, label, ids };
    }).filter(({ ids }) => ids.length);
  }, [curated, subject, query]);

  const items = sections.flatMap(({ ids }) => ids.map((id) => ({
    id, caption: rootsPhotos[id].caption, place: rootsPhotos[id].place,
  })));
  const viewer = useViewer(items, "night");

  function photo(id: RootsPhotoId) {
    const p: RootsPhoto = rootsPhotos[id];
    return (
      <figure id={id} key={id} className="archive-print">
        <a href={p.src.src} aria-label={"Open photograph · " + p.caption} onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          event.preventDefault();
          viewer.open(viewer.indexOf(id), event.currentTarget);
        }}>
          <Image src={p.src} alt={p.alt} sizes="(max-width:580px) 90vw, (max-width:980px) 44vw, (min-width:1400px) 395px, 28vw" />
        </a>
        <figcaption>
          <strong>{p.caption}</strong>
          <small>{p.place} · {exhibitionLabels[exhibitionChapter(id)]}{p.date && <> · <time dateTime={p.date}>{p.date}</time></>}</small>
          <small>{p.photographer ? "Photograph by " + p.photographer : p.own ? p.credit + " collection" : p.credit}</small>
        </figcaption>
      </figure>
    );
  }

  return (
    <div className="archive-library">
      <div className="archive-controls">
        <div className="archive-modes" role="group" aria-label="Collection">
          <button aria-pressed={curated} onClick={() => setCurated(true)}>Curated collection · {selectedPhotos.length}</button>
          <button aria-pressed={!curated} onClick={() => setCurated(false)}>Full archive · {rootsPhotoIds.length}</button>
        </div>
        <label>Search photographs<input type="search" value={query} placeholder="Caption, place, chapter or object" onChange={(e) => setQuery(e.target.value)} /></label>
        <label><span id="archive-subject-label">Subject</span>
          <select aria-labelledby="archive-subject-label" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">All subjects</option>
            {subjects.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
          </select>
        </label>
      </div>
      <p className="archive-total" role="status">{items.length} {items.length === 1 ? "entry" : "entries"}{query.trim() && " matching your search"}</p>
      {!items.length && <button className="archive-reset" onClick={() => { setSubject(""); setQuery(""); }}>Clear filters</button>}
      {sections.map(({ theme, label, ids }) => (
        <section key={theme} id={theme} className="archive-section">
          <h2>{label}</h2>
          <div className="archive-grid">
            {ids.map((id) => {
              const sequence = sequenceByPhoto.get(id);
              if (!sequence) return photo(id);
              const group = sequence.ids.filter((item) => ids.includes(item));
              if (group.length === 1) return photo(id);
              if (group[0] !== id) return null;
              return (
                <article className="archive-stack" key={id}>
                  {photo(id)}
                  <details>
                    <summary>{sequence.title} · {group.length} views</summary>
                    {group.slice(1).map(photo)}
                  </details>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      {viewer.node}
    </div>
  );
}
