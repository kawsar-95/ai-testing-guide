/**
 * The data behind the requirements visual (components/visuals/RequirementsStage.tsx).
 *
 * The page turns "Students can watch course videos" into a measurable target: on admission
 * day, 2,000 students stream at the same time; for 95% of plays the video starts in less than
 * 3 seconds; only enrolled students can open a video link. The bad example is "as fast as
 * possible": nobody can say whether a release passes. The numbers 2,000, 3 s and 95% are the
 * page's. The number of plays in the load test (2,000) and the slider's start value (90%) are
 * EXAMPLE numbers, not from the page.
 */

/** The measurable target from the page's example. */
export const VIEWERS = 2000;
export const START_SECONDS = 3;
export const SHARE_TARGET = 95;

/** EXAMPLE: the load test counts 2,000 plays (one for each viewer). Not from the page. */
export const PLAYS = 2000;

/** The slider: the measured share of plays that start in under 3 s. EXAMPLE range. */
export const SHARE_MIN = 80;
export const SHARE_MAX = 100;
export const SHARE_STEP = 1;
export const SHARE_DEFAULT = 90;

export type Verdict = "pass" | "fail" | "unknown";

export const QUESTIONS = 3;

/** The last step (0-based) of the visual. */
export const LAST_STEP = 6;

/** At the last step the target is the bad one: "as fast as possible". */
export function isVague(step: number): boolean {
  return step >= LAST_STEP;
}

/** How many of the three questions (how many, how fast, who) are answered at a step. */
export function answered(step: number): number {
  if (isVague(step)) return 0;
  return Math.max(0, Math.min(step, QUESTIONS));
}

/** True once the target is written with numbers (step 4) and not the vague one. */
export function isMeasurable(step: number): boolean {
  return step >= 4 && !isVague(step);
}

export function clampShare(share: number): number {
  if (!Number.isFinite(share)) return SHARE_DEFAULT;
  return Math.max(SHARE_MIN, Math.min(SHARE_MAX, Math.round(share)));
}

/** Plays out of PLAYS that start in under 3 s, at a measured share. */
export function passingPlays(share: number): number {
  return Math.round((PLAYS * clampShare(share)) / 100);
}

/** The verdict of the load test. A vague target gives no verdict. */
export function verdict(share: number, vague: boolean): Verdict {
  if (vague) return "unknown";
  return clampShare(share) >= SHARE_TARGET ? "pass" : "fail";
}

/** The load test runs from step 5. */
export function testRuns(step: number): boolean {
  return step >= 5;
}

/** Thousands with a comma, the same in Node and the browser (no locale). */
export function fmt(n: number): string {
  const s = `${Math.round(n)}`;
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
