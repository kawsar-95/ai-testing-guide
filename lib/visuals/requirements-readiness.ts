/**
 * The data behind the requirements-readiness visual (components/visuals/RequirementsReadinessStage.tsx).
 *
 * The page's "Is the story ready for test?" checklist has nine points. The page does not say
 * which points a given story fails. EXAMPLE NUMBERS: in this visual the example story fails
 * four points (2, 4, 5 and 7), so it meets five. Each answer from the product owner closes
 * one gap, in the order of CLOSE_ORDER. The stage and the chips take every number from here.
 */

export const TOTAL = 9;

/** Example: the 0-based points that the sample story fails (points 2, 4, 5 and 7). */
export const UNMET_AT_START: readonly number[] = [1, 3, 4, 6];

/** Example: the order in which the owner's answers close the gaps. */
export const CLOSE_ORDER: readonly number[] = [1, 4, 3, 6];

export const MAX_ANSWERS = UNMET_AT_START.length;

/** How many of the nine points have been judged at a step (0 to 7) of the visual. */
const JUDGED = [0, 2, 3, 4, 9, 9, 9, 9];

export function judgedCount(step: number): number {
  return JUDGED[Math.max(0, Math.min(step, JUDGED.length - 1))] ?? 9;
}

export type ItemState = "unjudged" | "met" | "gap";

export function clampAnswers(answered: number): number {
  return Math.max(0, Math.min(MAX_ANSWERS, Math.round(Number.isFinite(answered) ? answered : 0)));
}

export function itemState(index: number, step: number, answered: number): ItemState {
  if (index >= judgedCount(step)) return "unjudged";
  if (!UNMET_AT_START.includes(index)) return "met";
  return CLOSE_ORDER.indexOf(index) < clampAnswers(answered) ? "met" : "gap";
}

export function states(step: number, answered: number): readonly ItemState[] {
  return Array.from({ length: TOTAL }, (_, i) => itemState(i, step, answered));
}

export function metCount(step: number, answered: number): number {
  return states(step, answered).filter((s) => s === "met").length;
}

/** Open gaps: one question for each unmet point (example rule). */
export function gapCount(step: number, answered: number): number {
  return states(step, answered).filter((s) => s === "gap").length;
}

/** The gate is judged once all nine points are judged (step 4). It is READY with no gap left. */
export function gateReady(step: number, answered: number): boolean {
  return judgedCount(step) >= TOTAL && gapCount(step, answered) === 0;
}

export function gateKnown(step: number): boolean {
  return judgedCount(step) >= TOTAL;
}
