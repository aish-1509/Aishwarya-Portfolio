import type { ReactNode } from "react";

/**
 * Where a thing in the house comes from — said the same way on every card, so a visitor can always tell a
 * tradition shown in general from what she remembers of this house, and both from a photograph:
 *
 * - **Illustration** — a tradition, drawn as it is commonly practised; not a record of any particular day.
 * - **Remembered** — drawn, from her own memory of the house (only what she has told: Paati's rasam, dal
 *   khichdi and dal with jeera rice; hibiscus leaves for the hair wash, kadalai maavu and manjal, saambraani;
 *   Thatha's garden and its flowers for pooja; hot butta; masala puri near the Raghavendra temple).
 * - **Photograph** — her own photograph or video (family photographs shown only with her approval).
 */
export type ProvKind = "illustration" | "remembered" | "photo";

const LABEL: Record<ProvKind, { text: string; title: string }> = {
  illustration: { text: "Illustration", title: "A tradition, drawn as it is commonly practised — not a record of a particular day" },
  remembered: { text: "Remembered", title: "Drawn from my own memory of the house" },
  photo: { text: "Photograph", title: "My own photograph" },
};

export function ProvTag({ kind, text }: { kind: ProvKind; text?: string }) {
  const l = LABEL[kind];
  return (
    <span className="prov-tag" data-prov={kind} title={l.title}>
      {text ?? l.text}
    </span>
  );
}

/** A card in a room, with where it comes from in its corner. */
export function Prov({ id, kind, text, children }: { id?: string; kind: ProvKind; text?: string; children: ReactNode }) {
  return (
    <div id={id} className="prov" data-prov={kind}>
      {children}
      <ProvTag kind={kind} text={text} />
    </div>
  );
}

/** The key, once, where the house begins. */
export function ProvKey() {
  return (
    <ul className="prov-key" aria-label="What the labels on the cards mean">
      {(Object.keys(LABEL) as ProvKind[]).map((k) => (
        <li key={k}>
          <ProvTag kind={k} />
          <span>{k === "illustration" ? "a tradition, drawn" : k === "remembered" ? "my memory of the house, drawn" : "my own, from the house and the city"}</span>
        </li>
      ))}
    </ul>
  );
}
