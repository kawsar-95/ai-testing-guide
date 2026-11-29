import type { Chip } from "./chips.ts";
import { checkedCount, distinctWords, ITEMS, LETTER_LENGTH, lowerAt, orderAt, outOfOrder, sceneOf, VISIBLE_LETTERS, WORDS, type SortMode } from "./problem-solving-patterns.ts";

/** The live numbers of each step. `live` is the compare switch ("text" or "numeric"); the stage starts with "text". */
export function problemSolvingPatternsChips(step: number, live: unknown): readonly Chip[] {
  const mode: SortMode = live === "numeric" ? "numeric" : "text";
  const compare: Chip = { label: { en: "Compare", bn: "তুলনা" }, value: mode === "numeric" ? "a - b" : "text" };
  const scene = sceneOf(step);
  if (scene === "numbers") {
    const row = orderAt(step, mode);
    return [
      { label: { en: "Order", bn: "ক্রম" }, value: row.join(", ") },
      { label: { en: "Out of order", bn: "ক্রমহীন জোড়া" }, value: `${outOfOrder(row)}` },
      compare,
    ];
  }
  if (scene === "words") {
    return [
      { label: { en: "Distinct words", bn: "আলাদা শব্দ" }, value: `${distinctWords(lowerAt(step))}` },
      { label: { en: "Words", bn: "মোট শব্দ" }, value: `${WORDS.length}` },
      compare,
    ];
  }
  if (scene === "set") {
    return [
      { label: { en: "Checked", bn: "দেখা হয়েছে" }, value: `${checkedCount()} / ${ITEMS.length}` },
      compare,
    ];
  }
  return [
    { label: { en: "length", bn: "length মান" }, value: `${LETTER_LENGTH}` },
    { label: { en: "Letters seen", bn: "দেখা অক্ষর" }, value: `${VISIBLE_LETTERS}` },
    compare,
  ];
}
