const COUNT_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

/** 7 → "Seven" — for headlines, so copy never drifts from the data it counts. */
export const countWord = (n: number) => COUNT_WORDS[n] ?? String(n);
