/**
 * The data behind the model-evaluation visual (components/visuals/AiModelEvaluationStage.tsx).
 *
 * From the page: pass@k = at least 1 of k trials succeeds, pass^k = all k trials succeed; with a
 * 75% success rate per trial, 3 of 3 passes happen about 42% of the time; the support-bot example
 * has a 95% target for "ticket resolved", 150 tasks with 3 trials each, and a judge checked
 * against 50 human ratings. The formulas are the standard ones for independent trials.
 * EXAMPLE NUMBERS (not on the page): the sample run of eight trials in SAMPLE_RUN.
 */

/** The page's example success rate of one trial. */
export const P = 0.75;
export const K_MIN = 1;
export const K_MAX = 8;
export const K_DEFAULT = 3;
/** The page's target for "the ticket is resolved". */
export const TARGET = 0.95;
export const TASKS = 150;
export const TRIALS_PER_TASK = 3;
export const HUMAN_RATINGS = 50;

/** Example numbers: one sample run of 8 trials of one task (true = pass). */
export const SAMPLE_RUN: readonly boolean[] = [true, true, true, false, true, true, false, true];

export function clampK(k: unknown): number {
  const n = typeof k === "number" && Number.isFinite(k) ? Math.round(k) : K_DEFAULT;
  return Math.max(K_MIN, Math.min(K_MAX, n));
}

/** pass@k: at least 1 of k trials succeeds. */
export function passAtK(k: number, p: number = P): number {
  return 1 - Math.pow(1 - p, k);
}

/** pass^k: all k trials succeed. */
export function passAllK(k: number, p: number = P): number {
  return Math.pow(p, k);
}

/** A percent with one decimal; never shows 100 for a value below 1. */
export function pct(x: number): string {
  const v = x * 100;
  if (x < 1 && v >= 99.95) return "99.9+%";
  return `${(Math.round(v * 10) / 10).toFixed(1)}%`;
}

/** How many trials have run at a step (0 to 6) of the visual, for the chosen k. */
export function trialsAt(step: number, k: unknown): number {
  if (step < 3) return 0;
  if (step === 3) return 1;
  return clampK(k);
}

/** Does the sample run have all of its first n trials passing? */
export function sampleAllPass(n: number): boolean {
  return SAMPLE_RUN.slice(0, n).every(Boolean);
}
