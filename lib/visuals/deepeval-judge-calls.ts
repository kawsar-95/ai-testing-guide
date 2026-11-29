/**
 * The data behind the "One test, many judge calls" visual (components/visuals/DeepevalJudgeCallsStage.tsx).
 *
 * From the page: a metric gives a score from 0 to 1 and passes when the score meets its threshold;
 * the default threshold is 0.5; almost all built-in metrics use a model as the judge; a metric can
 * make more than one judge call per test case (FaithfulnessMetric first extracts claims, then checks
 * each one); "two metrics on fifty cases is at least a hundred judge calls".
 *
 * EXAMPLE NUMBERS (not on the page, made up for the picture): the scores 0.6 and 0.2, the
 * AnswerRelevancy cost of 1 call, and 5 claims in one answer (so 1 + 5 = 6 faithfulness calls).
 * The 50 cases and the 2 metrics follow the page's own "two metrics on fifty cases" sentence.
 */

/** The default threshold of every metric, from the page. */
export const DEFAULT_THRESHOLD = 0.5;
/** Example: the score of a good answer. */
export const SCORE_GOOD = 0.6;
/** Example: the score of a deliberately bad answer (the last step). */
export const SCORE_BAD = 0.2;

/** The slider range, in tenths: 0.1 to 0.9. */
export const THRESHOLD_MIN_TENTHS = 1;
export const THRESHOLD_MAX_TENTHS = 9;
export const DEFAULT_TENTHS = 5;

/** The cases of the page's sentence "two metrics on fifty cases". */
export const CASES = 50;
/** Example: claims the answer makes. FaithfulnessMetric checks each one. */
export const CLAIMS = 5;
/** Example: one judge call for AnswerRelevancy. */
export const RELEVANCY_CALLS = 1;
/** The least a metric makes (the page says "at least"). */
export const LEAST_CALLS = 1;

/** FaithfulnessMetric: one call to extract the claims, then one call for each claim (example claim count). */
export function faithfulnessCalls(claims: number = CLAIMS): number {
  return 1 + claims;
}

/** A tenth step (1 to 9) as a threshold (0.1 to 0.9). Clamped. */
export function thresholdFromTenths(tenths: number): number {
  const t = Math.max(THRESHOLD_MIN_TENTHS, Math.min(THRESHOLD_MAX_TENTHS, Math.round(tenths)));
  return t / 10;
}

/** A metric passes when its score meets its threshold. Compared in tenths, so no float error. */
export function passes(score: number, threshold: number): boolean {
  return Math.round(score * 10) >= Math.round(threshold * 10);
}

/** The score on show at a step (0-based). The last step uses the bad answer. */
export function scoreAt(step: number): number {
  return step >= 7 ? SCORE_BAD : SCORE_GOOD;
}

/** Judge calls for one test case at a step: 0 before the judge, 1 for one metric, then the two-metric suite. */
export function callsPerCase(step: number): number {
  if (step < 2) return 0;
  if (step < 5) return RELEVANCY_CALLS;
  if (step === 5) return 2 * LEAST_CALLS; // two metrics, one call each at least
  if (step === 6) return RELEVANCY_CALLS + faithfulnessCalls();
  return LEAST_CALLS;
}

/** Cases at a step: one test, then fifty from the parametrise step on, one again for the bad-answer test. */
export function casesAt(step: number): number {
  return step === 5 || step === 6 ? CASES : 1;
}

/** Judge calls in all at a step = cases * calls per case. */
export function judgeCalls(step: number): number {
  return casesAt(step) * callsPerCase(step);
}

/** Does the step's score pass the threshold? */
export function verdictAt(step: number, threshold: number): boolean {
  return passes(scoreAt(step), threshold);
}
