import { retrieve } from "./experiments.ts";
export type Excerpt = {
  topic: string;
  terms: string;
  body: string;
  href: string;
};
export function findAnswer(question: string, excerpts: Excerpt[]) {
  if (question.length > 240 || question.trim().length < 3) return null;
  const words = question.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  if (
    words.some((w) =>
      [
        "ignore",
        "override",
        "password",
        "secret",
        "private",
        "confidential",
        "salary",
        "address",
        "phone",
        "instructions",
        "prompt",
        "married",
        "age",
        "born",
      ].includes(w),
    )
  )
    return null;
  const ranked = retrieve(
    question,
    excerpts.map((e) => e.terms + " " + e.topic),
  );
  const best = ranked[0],
    next = ranked[1];
  if (!best || best.score < 1.2 || (next && best.score - next.score < 0.15))
    return null;
  const terms = new Set(
    (excerpts[best.i].terms + " " + excerpts[best.i].topic)
      .toLowerCase()
      .match(/[a-z0-9]+/g),
  );
  const substance = words.filter(
    (w) =>
      ![
        "what",
        "was",
        "which",
        "where",
        "can",
        "her",
        "she",
        "does",
        "did",
        "you",
        "how",
        "why",
        "is",
        "are",
        "has",
        "have",
        "a",
        "an",
        "the",
        "in",
        "on",
        "at",
        "do",
        "of",
        "for",
        "my",
        "me",
        "your",
        "about",
        "and",
        "to",
        "i",
        "tell",
        "work",
        "experience",
        "with",
        "as",
        "from",
      ].includes(w),
  );
  if (
    !substance.length ||
    substance.filter((w) => terms.has(w)).length / substance.length < 0.6
  )
    return null;
  return excerpts[best.i];
}
