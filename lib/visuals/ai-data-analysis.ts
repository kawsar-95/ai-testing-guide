/**
 * The data behind the AI data analysis visual (components/visuals/AiDataAnalysisStage.tsx).
 *
 * The page teaches the flow: CSV, your question, the AI writes code, the code runs, answer and
 * chart, and you check one number by hand. It also says that a chart Gemini inserts in Sheets
 * does not follow later data changes. The page gives NO counts. Every number below is an
 * EXAMPLE (500 rows, 62 failed, a blank suite that the code drops, a new export of 540 rows).
 */

/** Example: rows in results.csv. */
export const ROWS = 500;
/** Example: failed tests in the raw file, as you count them by hand. */
export const FAILED_TOTAL = 62;
/** Example: rows with a blank suite that the AI's code drops. */
export const BLANK_DROPPED = 4;
/** Example: rows in a later export, after the chart was made. */
export const NEW_EXPORT_ROWS = 540;

export type Bar = { id: "a" | "b" | "c" | "blank"; n: number };

/** Example groups that the AI's code returns: failed tests per suite. They sum to 58, not 62. */
export const AI_GROUPS: readonly Bar[] = [
  { id: "a", n: 25 },
  { id: "b", n: 20 },
  { id: "c", n: 13 },
];

export const STEP = { load: 0, ask: 1, write: 2, run: 3, answer: 4, check: 5, spot: 6, stale: 7 } as const;

function sum(bars: readonly Bar[]): number {
  return bars.reduce((total, b) => total + b.n, 0);
}

/** True once the blank suite is fixed: you checked, read the code, and found it. */
export function fixed(step: number, checked: boolean): boolean {
  return checked && step >= STEP.spot;
}

/** The bars of the chart at a step. Empty until the answer arrives. */
export function barsAt(step: number, checked: boolean): readonly Bar[] {
  if (step < STEP.answer) return [];
  return fixed(step, checked) ? [...AI_GROUPS, { id: "blank", n: BLANK_DROPPED }] : AI_GROUPS;
}

/** The sum of the group counts on the chart (0 before the answer). */
export function groupSum(step: number, checked: boolean): number {
  return sum(barsAt(step, checked));
}

/** Your own count of failed tests. Known only after you check by hand. */
export function handCount(step: number, checked: boolean): number | null {
  return checked && step >= STEP.check ? FAILED_TOTAL : null;
}

/** Your count minus the group sum. null if you did not count. */
export function gap(step: number, checked: boolean): number | null {
  const hand = handCount(step, checked);
  return hand === null ? null : hand - groupSum(step, checked);
}

/** Rows added since the chart was made. */
export function newRows(step: number): number {
  return step >= STEP.stale ? NEW_EXPORT_ROWS - ROWS : 0;
}

/** True when the wrong count leaves the lab: the check is off and the answer is shared. */
export function wrongShipped(step: number, checked: boolean): boolean {
  return !checked && step >= STEP.spot && groupSum(step, checked) !== FAILED_TOTAL;
}
