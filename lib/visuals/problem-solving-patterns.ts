/**
 * The data behind the problem-solving visual (components/visuals/ProblemSolvingPatternsStage.tsx).
 *
 * The page solves small problems in JavaScript: sort numbers (the default sort() compares strings,
 * a compare function `(a, b) => a - b` fixes it, toSorted() keeps the original), count words in a
 * Map after toLowerCase(), find the first duplicate with a Set, and the code-unit trap of
 * `length` and `split("")`. The numbers [10, 9, 1, 100], the text "Test the test  TEST plan", the
 * list [3, 1, 4, 1, 5, 3] and the letter "কি" (length 2) are the page's own examples.
 * The chips and the stage take every number from these rules.
 */

/** The compare used by sort(): "text" is the default, "numeric" is `(a, b) => a - b`. */
export type SortMode = "text" | "numeric";

/** The page's trap array. */
export const NUMBERS: readonly number[] = [10, 9, 1, 100];

/** sort() on a copy: the default converts the elements to strings and compares those. */
export function sortWith(mode: SortMode, numbers: readonly number[] = NUMBERS): number[] {
  const copy = [...numbers];
  return mode === "numeric" ? copy.sort((a, b) => a - b) : copy.sort();
}

/** Adjacent pairs that are out of order as numbers (the left one is bigger). */
export function outOfOrder(row: readonly number[]): number {
  let n = 0;
  for (let i = 0; i + 1 < row.length; i++) if ((row[i] ?? 0) > (row[i + 1] ?? 0)) n++;
  return n;
}

/** Which scene of the stage a step belongs to. */
export type Scene = "numbers" | "words" | "set" | "units";

export function sceneOf(step: number): Scene {
  if (step <= 3) return "numbers";
  if (step <= 5) return "words";
  if (step === 6) return "set";
  return "units";
}

/** The array and the returned row at a step. sort() works in place (steps 1 and 2); toSorted() returns a copy (step 3). */
export function rowsAt(step: number, mode: SortMode): { array: number[]; copy: number[] | null } {
  if (step === 1 || step === 2) return { array: sortWith(mode), copy: null };
  if (step === 3) return { array: [...NUMBERS], copy: sortWith(mode) };
  return { array: [...NUMBERS], copy: null };
}

/** The row the sorter has produced so far (the input before step 1). */
export function orderAt(step: number, mode: SortMode): number[] {
  const rows = rowsAt(step, mode);
  return rows.copy ?? rows.array;
}

/** The compare example drawn at step 2: 10 - 9 = 1, positive, so 9 goes first. */
export const COMPARE_A = 10;
export const COMPARE_B = 9;
export const COMPARE_DIFF = COMPARE_A - COMPARE_B;

/** The text of the counting problem (note the double space). */
export const TEXT = "Test the test  TEST plan";

/** The words of the text; the empty piece from the double space is skipped, as countWords() does. */
export const WORDS: readonly string[] = TEXT.split(" ").filter((w) => w !== "");

/** The Map of countWords(): word -> count, in first-seen order. */
export function countWords(lower: boolean): [string, number][] {
  const counts = new Map<string, number>();
  for (const raw of WORDS) {
    const word = lower ? raw.toLowerCase() : raw;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts.entries()];
}

/** Map size: the number of distinct words. */
export function distinctWords(lower: boolean): number {
  return countWords(lower).length;
}

/** Whether the lowercase step has been applied at this step (step 5 on). */
export function lowerAt(step: number): boolean {
  return step >= 5;
}

/** The list of the firstDuplicate() example. */
export const ITEMS: readonly number[] = [3, 1, 4, 1, 5, 3];

/** firstDuplicate(): the first item that is already in the Set, with the Set before it. */
export function firstDuplicate(items: readonly number[] = ITEMS): { index: number; value: number; seen: number[] } | null {
  const seen = new Set<number>();
  for (let i = 0; i < items.length; i++) {
    const item = items[i] as number;
    if (seen.has(item)) return { index: i, value: item, seen: [...seen] };
    seen.add(item);
  }
  return null;
}

/** Items checked when the duplicate is found. */
export function checkedCount(): number {
  return (firstDuplicate()?.index ?? ITEMS.length - 1) + 1;
}

/** The letter of the text trap: ক followed by the vowel sign ি. A reader sees one letter. */
export const LETTER = "\u0995\u09BF";
/** What a reader sees: one letter. */
export const VISIBLE_LETTERS = 1;
/** `length` counts UTF-16 code units: 2 for this letter. */
export const LETTER_LENGTH = LETTER.length;
/** split("") cuts by code units. */
export const LETTER_UNITS: readonly string[] = LETTER.split("");
/** split("").reverse().join("") puts the vowel sign first. */
export const LETTER_REVERSED = LETTER.split("").reverse().join("");
