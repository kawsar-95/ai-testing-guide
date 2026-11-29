/**
 * The data behind the vibe coding loop visual (components/visuals/VibeCodingLoopStage.tsx).
 *
 * The page teaches a short loop (describe, the AI writes and runs code, preview, you try the
 * flow, describe the next change) and three safety nets: checkpoints, version control (a commit
 * after each working step) and a check to run. "An agent stops when the work looks done. With no
 * check, you become the test suite."
 *
 * EXAMPLE NUMBERS (not on the page): the build has exactly one hidden bug, the page's own
 * example "the export button gives an empty file". With no check, you find it by trying the
 * flow and a second round fixes it. With a check, the agent's test command fails first and the
 * agent fixes it inside round 1. The chips and the stage take every number from these rules.
 */

/** The bug of the example. The words are the page's own example. */
export const BUG = "the export button gives an empty file";
/** How many hidden bugs the example build has (example number). */
export const HIDDEN_BUGS = 1;
/** The last step of the visual (0-based). */
export const LAST_STEP = 6;

/** Loop rounds the agent has finished at a step. A round ends when the preview appears (step 3). */
export function roundsDone(step: number, check: boolean): number {
  if (step < 3) return 0;
  if (step < 5) return 1;
  return check ? 1 : 2;
}

/** Rounds the whole example needs: the check saves one. */
export function totalRounds(check: boolean): number {
  return roundsDone(LAST_STEP, check);
}

/** Bugs the test command found by step 2 (only when the agent has a test command). */
export function caughtByCheck(step: number, check: boolean): number {
  return check && step >= 2 ? HIDDEN_BUGS : 0;
}

/** Bugs you found by trying the flow at step 4 (only when there was no check). */
export function caughtByYou(step: number, check: boolean): number {
  return !check && step >= 4 ? HIDDEN_BUGS : 0;
}

/** True while the bug sits in a preview that looks fine: no check, preview shown, not yet found. */
export function bugHiddenInPreview(step: number, check: boolean): boolean {
  return !check && step >= 3 && step < 4;
}

/** True once a bug is known and not yet fixed in the next round (no check, steps 4 to 5). */
export function bugOpen(step: number, check: boolean): boolean {
  return !check && step >= 4 && step < 5;
}

/** Commits made so far: one commit after the working step (the last step). */
export function commitsAt(step: number): number {
  return step >= LAST_STEP ? 1 : 0;
}

/** Bugs that reach the final working step: always 0 once the loop ends. */
export function bugsLeft(step: number, check: boolean): number {
  return HIDDEN_BUGS - caughtByCheck(step, check) - (check ? 0 : step >= 5 ? HIDDEN_BUGS : 0);
}
