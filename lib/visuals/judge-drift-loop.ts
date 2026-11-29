/**
 * The data behind the judge-drift visual (components/visuals/JudgeDriftLoopStage.tsx).
 *
 * The page names the pipeline (build, call, parse, record), the three causes of drift and their
 * fixes (a binary rubric, a pinned judge model id, a judge test with a low temperature), and the
 * judge test. It gives no run counts, so EVERY number below is an EXAMPLE:
 *  - 10 runs of one output, a vague rubric flips about 30% of the time, a binary rubric with a
 *    pinned model and a low temperature flips about 2% (so none of the 10 runs flips here);
 *  - a judge test of 20 known outputs (the page's tip: 10 good and 10 bad), with a bar of 95%;
 *  - the vague judge sorts 15 of 20 right, the pinned judge 19 of 20.
 * `pinned` is the control: false = vague rubric, true = binary rubric + pinned id + low temperature.
 */

export const RUNS = 10;
export const CASES = 20;
export const BAR_PERCENT = 95;
export const FIXES_TOTAL = 3;
export const VAGUE_FLIP_PERCENT = 30;
export const PINNED_FLIP_PERCENT = 2;

/** The verdict (true = PASS) of each of the 10 runs on the same output. Example data. */
const VAGUE_VERDICTS: readonly boolean[] = [true, true, false, true, false, true, true, false, true, true];
const PINNED_VERDICTS: readonly boolean[] = [true, true, true, true, true, true, true, true, true, true];

export function verdicts(pinned: boolean): readonly boolean[] {
  return pinned ? PINNED_VERDICTS : VAGUE_VERDICTS;
}

/** How many runs have been made at a step (0 to 7) of the visual. */
export function runsShown(step: number): number {
  const byStep = [0, 1, 1, 3, 10, 10, 10, 10];
  return byStep[Math.max(0, Math.min(step, 7))] ?? 10;
}

export function passesSoFar(step: number, pinned: boolean): number {
  return verdicts(pinned).slice(0, runsShown(step)).filter(Boolean).length;
}

/** Times the verdict changed from one run to the next, among the runs made so far. */
export function flipsSoFar(step: number, pinned: boolean): number {
  const v = verdicts(pinned).slice(0, runsShown(step));
  let flips = 0;
  for (let i = 1; i < v.length; i++) if (v[i] !== v[i - 1]) flips++;
  return flips;
}

export function fixesApplied(pinned: boolean): number {
  return pinned ? FIXES_TOTAL : 0;
}

/** Known cases the judge sorted right, out of CASES. Example numbers. */
export function casesRight(pinned: boolean): number {
  return pinned ? 19 : 15;
}

export function accuracyPercent(pinned: boolean): number {
  return Math.round((casesRight(pinned) * 100) / CASES);
}

/** The judge test passes when accuracy on the known set reaches the bar. */
export function judgeTestPasses(pinned: boolean): boolean {
  return casesRight(pinned) * 100 >= BAR_PERCENT * CASES;
}

/** One model call for each judged run; the judge test adds one call for each known case. */
export function callsSoFar(step: number): number {
  return runsShown(step) + (step >= 6 ? CASES : 0);
}
