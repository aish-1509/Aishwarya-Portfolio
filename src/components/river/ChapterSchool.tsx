"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { brandArt, type BrandArt } from "@/content/media";
import { countItems, type Mark, type RoleKind, type SchoolRecord, type SchoolRole } from "@/content/schools";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const KINDS: RoleKind[] = ["Founded", "Led", "Tutored", "Took part"];

/**
 * Every logo that belongs to a school chapter — the school's own marks and the
 * group and foundation behind it — each on its own white plate, at a shared
 * height so wide lockups and tall ones sit together, and named underneath.
 */
export function SchoolMarks({ marks }: { marks: Mark[] }) {
  return (
    <section className="ch-sec" data-enter>
      <h3 className="ch-h">The logos</h3>
      <ul className="ch-marks">
        {marks.map((m) => {
          const art: BrandArt = brandArt[m.art];
          const pad = (art.pad ?? 8) / 100;
          const aspect = Math.max(0.9, Math.min(2.3, (art.src.width / art.src.height) * (1 - 2 * pad) + 2 * pad));
          return (
            <li key={m.art} className="ch-mark" style={vars({ "--ar": aspect.toFixed(3) })}>
              <span className="ch-mark-plate" style={{ background: art.bg }}>
                <span className="ch-mark-art" style={{ inset: `${pad * 100}% ${(pad / aspect) * 100}%` }}>
                  <Image src={art.src} alt="" fill quality={90} sizes="(min-width: 1024px) 420px, 60vw" style={{ objectFit: "contain" }} />
                </span>
              </span>
              <span className="ch-mark-name">{m.name}</span>
              <span className="ch-mark-note">{m.note}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Programmes({ record }: { record: SchoolRecord }) {
  const list = record.programmes ?? [];
  if (!list.length) return null;
  return (
    <section className="ch-sec" data-enter>
      <h3 className="ch-h">{list.length > 1 ? "Programmes & results" : "The programme"}</h3>
      <div className="ch-progs">
        {list.map((pg) => (
          <article key={pg.name} className="ch-prog">
            <h4 className="ch-prog-name">{pg.name}</h4>
            {pg.levels?.map((lv) => (
              <div key={lv.level} className="ch-level" data-hl={lv.level.startsWith("Higher") || undefined}>
                <p className="ch-level-k">{lv.level}</p>
                <ul className="ch-level-list">
                  {lv.subjects.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
            {pg.grades && (
              <ul className="ch-grades" role="img" aria-label={`${pg.name}: ${pg.note ?? pg.grades.join(", ")}`}>
                {pg.grades.map((g, i) => (
                  <li key={i} data-star={g === "A*" || undefined} style={vars({ "--i": i })} aria-hidden>
                    {g}
                  </li>
                ))}
              </ul>
            )}
            {pg.note && <p className="ch-prog-note">{pg.note}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}

function Role({ r }: { r: SchoolRole }) {
  return (
    <li className="ch-role" data-kind={r.kind}>
      <p className="ch-role-kind">{r.kind}</p>
      <h4 className="ch-role-title">{r.title}</h4>
      <p className="ch-role-org">{r.org}</p>
      {r.points.length > 0 && (
        <ul className="ch-role-points">
          {r.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
      )}
      {!!r.figures?.length && (
        <dl className="ch-role-figs">
          {r.figures.map((f) => (
            <div key={f.label}>
              <dd>{f.value}</dd>
              <dt>{f.label}</dt>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
}

/** The roles, founded first — and a row of filters to read one kind at a time. */
function Roles({ roles }: { roles: SchoolRole[] }) {
  const [only, setOnly] = useState<RoleKind | null>(null);
  const sorted = [...roles].sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
  const kinds = KINDS.filter((k) => roles.some((r) => r.kind === k));
  const shown = only ? sorted.filter((r) => r.kind === only) : sorted;
  return (
    <section className="ch-sec" data-enter>
      <h3 className="ch-h">What I founded, led and taught</h3>
      <div className="ch-filter" role="group" aria-label="Show the roles of one kind">
        <button type="button" aria-pressed={only === null} onClick={() => setOnly(null)}>
          All <span>{roles.length}</span>
        </button>
        {kinds.map((k) => (
          <button key={k} type="button" data-kind={k} aria-pressed={only === k} onClick={() => setOnly(only === k ? null : k)}>
            {k} <span>{roles.filter((r) => r.kind === k).length}</span>
          </button>
        ))}
      </div>
      <ul key={only ?? "all"} className="ch-roles">
        {shown.map((r) => (
          <Role key={`${r.title}|${r.org}`} r={r} />
        ))}
      </ul>
    </section>
  );
}

/**
 * Everything else on the record, by group: a row per group with its count —
 * a bar in one colour when there are enough groups for the lengths to say
 * something — and every item beneath it.
 */
function Groups({ record, title }: { record: SchoolRecord; title: string }) {
  const groups = record.groups ?? [];
  if (!groups.length) return null;
  const total = countItems(record);
  const max = Math.max(...groups.map((g) => g.items.length));
  const bars = groups.length >= 3;
  return (
    <section className="ch-sec" data-enter>
      <h3 className="ch-h">{title}</h3>
      <p className="ch-groups-total">
        <b>{total}</b> on the record{record.note ? ` · ${record.note}` : ""}
      </p>
      <ul className="ch-groups" data-bars={bars || undefined}>
        {groups.map((g) => (
          <li key={g.label} className="ch-group">
            <div className="ch-group-head">
              <span className="ch-group-label">{g.label}</span>
              {bars ? (
                // The count rides the bar's tip; the longest bar leaves room for it.
                <span className="ch-group-bar">
                  <span className="ch-group-fill" aria-hidden style={{ width: `calc((100% - 2.8em) * ${(g.items.length / max).toFixed(3)})` }} />
                  <span className="ch-group-n">{g.items.length}</span>
                </span>
              ) : (
                <span className="ch-group-n">{g.items.length}</span>
              )}
            </div>
            <ul className="ch-group-items">
              {g.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A school chapter's record in full: programmes and results, roles, and everything else. */
export function SchoolDetail({ record }: { record: SchoolRecord }) {
  return (
    <>
      <Programmes record={record} />
      {!!record.roles?.length && <Roles roles={record.roles} />}
      <Groups record={record} title={record.roles?.length ? "Also on the record" : "Everything I took part in"} />
      {!record.groups?.length && record.note && (
        <p className="ch-note pretty" data-enter>
          {record.note}
        </p>
      )}
    </>
  );
}
