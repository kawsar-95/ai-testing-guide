/**
 * The data behind the synthetic data visual (components/visuals/SyntheticDataDspyStage.tsx).
 *
 * The page names the pipeline: source documents, generate questions, generate answers (a second
 * model), VERIFY the answers with three checks (supported, answerable, distinct), then the golden
 * dataset. It ends with a human sample of "a few dozen". The page gives NO counts.
 * EXAMPLE NUMBERS (not from the page, shown as examples in a step caption):
 * 20 documents x 5 questions = 100 generated; supported keeps 85, answerable keeps 78,
 * distinct keeps 52; a human sample of 30 finds 2 wrong (verification on) or 14 wrong
 * (verification off, where all 100 items stay and 48 of them are wrong or duplicates).
 */

export const CHECKS = ["supported", "answerable", "distinct"] as const;
export type CheckId = (typeof CHECKS)[number];

/** Example: documents and questions per document. */
export const DOCUMENTS = 20;
export const PER_DOCUMENT = 5;
export const GENERATED = DOCUMENTS * PER_DOCUMENT;

/** Example: items left after each check, in order. */
export const KEPT_AFTER: Readonly<Record<CheckId, number>> = { supported: 85, answerable: 78, distinct: 52 };

/** Example: the human sample ("a few dozen") and the wrong items it finds with verification on. */
export const SAMPLE = 30;
export const SAMPLE_BAD_VERIFIED = 2;

/** Items the three checks remove: with no verification these stay in the set. */
export const REJECTED = GENERATED - KEPT_AFTER.distinct;

/** Wrong items a sample of SAMPLE finds when nothing was verified (same share as REJECTED). */
export const SAMPLE_BAD_UNVERIFIED = Math.round((SAMPLE * REJECTED) / GENERATED);

export const LAST_STEP = 7;

/** How many of the three checks have run at a step (steps 3, 4, 5 run one each). */
export function checksDone(step: number, verify: boolean): number {
  if (!verify) return 0;
  return Math.max(0, Math.min(3, step - 2));
}

/** Items in the set at a step: 0 before the questions exist, then GENERATED, then what the checks keep. */
export function itemsAt(step: number, verify: boolean): number {
  if (step < 1) return 0;
  const done = checksDone(step, verify);
  if (done === 0) return GENERATED;
  return KEPT_AFTER[CHECKS[done - 1]];
}

/** The size of the final set when every check has run (or none ran). */
export function finalSet(verify: boolean): number {
  return verify ? KEPT_AFTER.distinct : GENERATED;
}

/** The bar of one check row: how many items it keeps, shown from the step that runs it. */
export function rowKept(row: number, verify: boolean): number {
  if (row === 0) return GENERATED;
  return verify ? KEPT_AFTER[CHECKS[row - 1]] : GENERATED;
}

/** The first step at which a bar row (0 = generated, 1..3 = checks) is drawn. */
export function rowStep(row: number): number {
  return row === 0 ? 1 : row + 2;
}

/** Wrong or duplicate items left in the set when verification is off. */
export function badInSet(verify: boolean): number {
  return verify ? 0 : REJECTED;
}

export function sampleBad(verify: boolean): number {
  return verify ? SAMPLE_BAD_VERIFIED : SAMPLE_BAD_UNVERIFIED;
}

/** Error rate of the human sample, 0 to 1. */
export function errorRate(verify: boolean): number {
  return sampleBad(verify) / SAMPLE;
}

export function errorPercent(verify: boolean): string {
  return `${(errorRate(verify) * 100).toFixed(1)}%`;
}

/** Items the human has read at a step. */
export function sampleRead(step: number): number {
  return step >= 6 ? SAMPLE : 0;
}
