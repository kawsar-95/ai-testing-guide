/**
 * The data behind the drift A/B visual (components/visuals/DriftAbNoiseFloorStage.tsx).
 *
 * From the page: the router hashes the user id into one of 100 buckets, a bucket below
 * TRAFFIC_PERCENT (40) goes to the candidate, a difference smaller than the noise floor is not a
 * difference, the candidate that scores 0.02 higher on relevance but refuses three times as many
 * requests is not a win, and a model that wins on 80% of traffic can lose badly on the other 20%.
 *
 * EXAMPLE NUMBERS (not on the page): the scores 0.70 and 0.72, the score spread 0.1, the noise
 * model "floor = 2 x spread / sqrt(n)", the traffic steps, the refusal rates 2% and 6%, and the
 * category gains of +0.04 and -0.06. The page only says to fix the rule before the test.
 */

/** The planned candidate share, as on the page. */
export const TRAFFIC_PERCENT = 40;
export const BUCKETS = 100;

/** Example scores of the two arms (relevance, 0 to 1). The page's gap is 0.02. */
export const SCORE_CONTROL = 0.7;
export const SCORE_CANDIDATE = 0.72;

/** Example: how much one request's score varies. */
export const SPREAD = 0.1;

/** Example traffic per arm (requests), the stops of the slider. */
export const TRAFFIC_STEPS: readonly number[] = [20, 100, 400, 1600, 6400, 20000];

/** Example refusal rates. The page says: three times as many requests refused. */
export const REFUSAL_CONTROL = 0.02;
export const REFUSAL_CANDIDATE = 0.06;
/** Page rule: candidate refusal rate <= control refusal rate + 0.01. */
export const REFUSAL_MARGIN = 0.01;

/** Example categories: A is 80% of traffic, B is 20% (the page's 80% / 20%). Gain = candidate - control. */
export const CATEGORIES = [
  { id: "A", share: 80, gain: 0.04 },
  { id: "B", share: 20, gain: -0.06 },
] as const;

/** Drawing scale: pixels per score unit on the zoomed bar axis (axis starts at AXIS_MIN). */
export const AXIS_MIN = 0.6;
export const PX_PER_UNIT = 1200;

/** Example offsets of five control re-runs, as a fraction of half the noise floor. */
export const RERUN_OFFSETS: readonly number[] = [-0.8, -0.3, 0.1, 0.5, 0.9];

function round(value: number, places: number): number {
  const k = 10 ** places;
  return Math.round(value * k) / k;
}

export function candidateBuckets(): number {
  return TRAFFIC_PERCENT;
}

export function controlBuckets(): number {
  return BUCKETS - TRAFFIC_PERCENT;
}

/** The gap: candidate score minus control score. */
export function gap(): number {
  return round(SCORE_CANDIDATE - SCORE_CONTROL, 4);
}

/** Example noise model: the floor falls with the square root of the traffic. */
export function noiseFloor(n: number): number {
  return round((2 * SPREAD) / Math.sqrt(n), 4);
}

/** The decision rule, written before the test: the gap must beat the noise floor. */
export function isReal(n: number): boolean {
  return Math.round(gap() * 10000) > Math.round(noiseFloor(n) * 10000);
}

/** The first slider index at which the gap beats the noise floor. */
export function firstRealIndex(): number {
  return TRAFFIC_STEPS.findIndex((n) => isReal(n));
}

/** The slider index a step starts at: small traffic up to step 4, more traffic from step 5. */
export function defaultIndex(step: number): number {
  return step >= 5 ? 3 : 0;
}

/** The slider index in force: the reader's choice if there is one, else the step's own. */
export function trafficIndex(step: number, live: unknown): number {
  if (typeof live === "number" && Number.isInteger(live) && live >= 0 && live < TRAFFIC_STEPS.length) return live;
  return defaultIndex(step);
}

export function trafficAt(step: number, live: unknown): number {
  return TRAFFIC_STEPS[trafficIndex(step, live)] ?? TRAFFIC_STEPS[0]!;
}

/** Height in pixels of a bar for a score on the zoomed axis. */
export function barHeight(score: number): number {
  return round((score - AXIS_MIN) * PX_PER_UNIT, 2);
}

export function floorPx(n: number): number {
  return round(noiseFloor(n) * PX_PER_UNIT, 2);
}

/** Scores of five repeat runs of the control model: they move within the noise. */
export function rerunScores(n: number): readonly number[] {
  const half = noiseFloor(n) / 2;
  return RERUN_OFFSETS.map((o) => round(SCORE_CONTROL + o * half, 5));
}

export function refusalRatio(): number {
  return round(REFUSAL_CANDIDATE / REFUSAL_CONTROL, 2);
}

/** The guardrail: true when the candidate's refusal rate is within the margin. */
export function guardrailOk(): boolean {
  return Math.round(REFUSAL_CANDIDATE * 10000) <= Math.round((REFUSAL_CONTROL + REFUSAL_MARGIN) * 10000);
}

/** The traffic-weighted gain over all categories: the average the page warns about. */
export function averageGain(): number {
  return round(CATEGORIES.reduce((sum, c) => sum + (c.share / 100) * c.gain, 0), 4);
}

export function fmtFloor(n: number): string {
  return noiseFloor(n).toFixed(4);
}

export function fmtN(n: number): string {
  return n.toLocaleString("en-US");
}
