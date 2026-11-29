/**
 * The data behind the evals visual (components/visuals/EvalsStage.tsx).
 *
 * From the page: a golden set of real tasks (20-50 to start; the example has 30, ten of them
 * traps), each task runs 5 times, a normal task passes 90 % of the time, and
 * pass@k = at least one of k trials passes, pass^k = all k pass. The page's own sum is
 * 0.75^3, about 42 %.
 * Example numbers (not on the page): the pass-rate slider (50 to 100 %) and the pass@5 and
 * pass^5 values it gives. They are plain maths on the page's formulas, not measured results.
 */

export const TASKS = 30;
export const TRAPS = 10;
export const RUNS = 5;
/** The page's pass rate of a normal task on the first run. */
export const NORMAL_PASS_PCT = 90;

export const DEFAULT_P = 90;
export const MIN_P = 50;
export const MAX_P = 100;
export const STEP_P = 5;

export function clampP(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? value : DEFAULT_P;
  return Math.max(MIN_P, Math.min(MAX_P, Math.round(n)));
}

/** pass@k in percent: the chance that at least one of k trials passes, 1 - (1 - p)^k. */
export function passAtK(pPct: number, k: number): number {
  return (1 - Math.pow(1 - pPct / 100, k)) * 100;
}

/** pass^k in percent: the chance that all k trials pass, p^k. */
export function passAllK(pPct: number, k: number): number {
  return Math.pow(pPct / 100, k) * 100;
}

export function pct(x: number): number {
  return Math.round(x);
}

/** Every trial of the run: each task runs RUNS times. */
export const TOTAL_TRIALS = TASKS * RUNS;

/** The trials done so far at a step of the visual (0 to 7). */
export function trialsSoFar(step: number): number {
  if (step < 2) return 0;
  if (step < 4) return 1;
  return TOTAL_TRIALS;
}

/** How many of the three boxes (harness, agent, grader) the run has reached at a step (0 to 3). */
export function reachedBoxes(step: number): number {
  return Math.max(0, Math.min(step, 3));
}

/** The result bars show from the report step on. */
export function barsVisible(step: number): boolean {
  return step >= 5;
}

export type Bars = { atOne: number; atFive: number; allFive: number };

export function bars(pPct: number): Bars {
  return { atOne: pct(passAtK(pPct, 1)), atFive: pct(passAtK(pPct, RUNS)), allFive: pct(passAllK(pPct, RUNS)) };
}
