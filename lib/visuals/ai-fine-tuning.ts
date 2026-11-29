/**
 * The data behind the fine-tuning visual (components/visuals/AiFineTuningStage.tsx).
 *
 * From the page: a QA team sorts bug reports into UI, API, Data, Performance. The prompt
 * baseline is run on 100 old labeled reports and gets 81% right. The team writes 50 more
 * labeled examples and keeps 20 old reports apart as a holdout set. They ship the
 * fine-tuned model only if it beats the prompt on the holdout set.
 *
 * Example numbers (NOT on the page, labelled as examples in the step captions):
 * HONEST_PCT = 90 (the tuned score when the holdout was never in training) and
 * LEAKED_PCT = 99 (the inflated score when the holdout was in training).
 */

export const REPORTS = 100;
export const BASELINE_PCT = 81;
export const EXAMPLES = 50;
export const HOLDOUT = 20;
/** Example number: the tuned score on a holdout kept apart. */
export const HONEST_PCT = 90;
/** Example number: the tuned score when the holdout leaked into training. */
export const LEAKED_PCT = 99;

/** The tuned score on the holdout. `apart` is true when the holdout was kept out of training. */
export function tunedPct(apart: boolean): number {
  return apart ? HONEST_PCT : LEAKED_PCT;
}

/** Points gained over the prompt baseline. */
export function gain(apart: boolean): number {
  return tunedPct(apart) - BASELINE_PCT;
}

/** The page's ship rule: only if tuned beats the prompt, and only a clean holdout counts. */
export function verdict(apart: boolean): "ship" | "untrusted" {
  return apart && tunedPct(apart) > BASELINE_PCT ? "ship" : "untrusted";
}

/** Reports right out of 100 for a percent (the numbers are chosen so they are whole). */
export function rightOf(pct: number): number {
  return Math.round((pct / 100) * REPORTS);
}

/** Step 0-6. Which objects have appeared. */
export function examplesVisible(step: number): boolean {
  return step >= 2;
}
export function holdoutSetApart(step: number): boolean {
  return step >= 3;
}
export function trained(step: number): boolean {
  return step >= 4;
}
export function scored(step: number): boolean {
  return step >= 5;
}
export function decided(step: number): boolean {
  return step >= 6;
}
