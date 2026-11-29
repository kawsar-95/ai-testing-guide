/**
 * The data behind the test-charters visual (components/visuals/AgenticQaTestChartersStage.tsx).
 *
 * The page's rules: confidence is High when two independent sources agree, Medium for one
 * source, Low when inferred from a name or a comment. Every rule starts as "to confirm", and
 * only a stakeholder's answer makes it an expected result. A rule that only the code supports
 * is a question. The page's own examples: R1 (minimum cash out 10 Tk: code and seed rule,
 * High) and R6 (no balance returns HTTP 208: code only, Medium, suspected defect).
 * The 45 min time box is on the page. The elapsed minutes at each step are example numbers.
 */

export type Confidence = "none" | "low" | "medium" | "high";
export type Status = "none" | "to-confirm" | "confirmed" | "suspected-defect";

/** The time box of the charter, in minutes (from the page). */
export const TIME_BOX_MIN = 45;

/** Example numbers: the minutes of the session that have passed at each of the 7 steps. */
export const ELAPSED_MIN: readonly number[] = [0, 5, 15, 27, 33, 38, 43];

export const LAST_STEP = 6;

/** The rule at stake. `codeOnly` picks R6 (only the code supports it) instead of R1. */
export function ruleFor(codeOnly: boolean): { id: string; short: string } {
  return codeOnly ? { id: "R6", short: "R6 · HTTP 208" } : { id: "R1", short: "R1 · min 10 Tk" };
}

function clampStep(step: number): number {
  return Math.max(0, Math.min(step, LAST_STEP));
}

/** Independent sources that back the rule at a step: the code from step 2, the seed data from step 3 (R1 only). */
export function sourcesAt(step: number, codeOnly: boolean): number {
  const s = clampStep(step);
  if (s < 2) return 0;
  if (s < 3) return 1;
  return codeOnly ? 1 : 2;
}

/** Low = 0 sources (a guess from a name), Medium = 1, High = 2 or more. No rule yet at step 0. */
export function confidenceAt(step: number, codeOnly: boolean): Confidence {
  if (clampStep(step) < 1) return "none";
  const n = sourcesAt(step, codeOnly);
  return n >= 2 ? "high" : n === 1 ? "medium" : "low";
}

/** Every rule starts "to confirm". From step 5 the business answer decides; a code-only rule stays a question. */
export function statusAt(step: number, codeOnly: boolean): Status {
  const s = clampStep(step);
  if (s < 1) return "none";
  if (s < 5) return "to-confirm";
  return codeOnly ? "suspected-defect" : "confirmed";
}

/** Only a confirmed rule is an expected result. */
export function isExpectedResult(step: number, codeOnly: boolean): boolean {
  return statusAt(step, codeOnly) === "confirmed";
}

export function confirmedCount(step: number, codeOnly: boolean): number {
  return isExpectedResult(step, codeOnly) ? 1 : 0;
}

export function timeLeftMin(step: number): number {
  return TIME_BOX_MIN - (ELAPSED_MIN[clampStep(step)] ?? 0);
}
