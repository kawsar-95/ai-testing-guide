/**
 * Rules of the "early defects cost less" visual. The page says: a requirement mistake found in a
 * design review costs minutes, the same bug found after release can need a major code rewrite and
 * a deployment rollback; a defect removed early causes no later defects in the work products that
 * come from it. It gives no numbers, so every number here is an EXAMPLE: the cost doubles at each
 * stage, starting at 1 unit.
 */

export type Text = { en: string; bn: string };

export type StageId = "requirements" | "design" | "code" | "test" | "release";

export const STAGES: readonly { id: StageId; name: Text }[] = [
  { id: "requirements", name: { en: "Requirements", bn: "চাহিদা" } },
  { id: "design", name: { en: "Design", bn: "ডিজাইন" } },
  { id: "code", name: { en: "Code", bn: "কোড" } },
  { id: "test", name: { en: "Test", bn: "টেস্ট" } },
  { id: "release", name: { en: "Release", bn: "রিলিজ" } },
];

export const STAGE_COUNT = STAGES.length;
export const LAST_STAGE = STAGE_COUNT - 1;
/** The slider starts at the design review, the page's own example. */
export const DEFAULT_FOUND = 1;
/** Example number: the fix costs 1 unit when the defect is found in the requirements. */
export const BASE_COST = 1;
/** Example number: the cost doubles at each later stage. */
export const COST_FACTOR = 2;

/** The step where the defect runs and the user sees a failure. */
export const FAILURE_STEP = 5;

/** Example cost units to fix the defect when it is found at stage `index`. */
export function fixCost(index: number): number {
  return BASE_COST * COST_FACTOR ** clampStage(index);
}

/** Example: work products after the first one that the missed defect reached (the page: early removal stops them). */
export function laterHit(index: number): number {
  return clampStage(index);
}

export function clampStage(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_FOUND;
  return Math.max(0, Math.min(LAST_STAGE, Math.round(value)));
}

/** The stage where the defect is found, from the slider. On the failure step nobody found it before release. */
export function foundFor(step: number, live: unknown): number {
  if (step >= FAILURE_STEP) return LAST_STAGE;
  return typeof live === "number" ? clampStage(live) : DEFAULT_FOUND;
}

/** The stage of the error: the requirements. */
export const ORIGIN = 0;

/** The chain of the page: error, defect, failure. How many of the three are reached at this step. */
export function chainReached(step: number): number {
  return step >= FAILURE_STEP ? 3 : step >= 1 ? 2 : 1;
}

/** Cost that is drawn as a bar, at the ceiling of the tallest bar. */
export const MAX_COST = fixCost(LAST_STAGE);
