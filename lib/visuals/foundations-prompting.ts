/**
 * The data behind the prompting visual (components/visuals/FoundationsPromptingStage.tsx).
 *
 * The page gives a prompt checklist (its own, not an official formula): context, scope,
 * constraints, verification, and an optional role. This model counts the four main items.
 * Which items the prompt holds at each step is an example scenario (example numbers), not a
 * measured value. The page's point: a check Claude can run gates the end of the task, so
 * "looks done" is not "done". The chips and the stage take every number from these rules.
 */

export type ItemId = "context" | "scope" | "constraints" | "verification";

/** The four main checklist items. The role is optional on the page, so it is not counted. */
export const ITEMS: readonly ItemId[] = ["context", "scope", "constraints", "verification"];
export const ITEM_COUNT = ITEMS.length;
export const LAST_STEP = 6;

export type CheckStatus = "none" | "red" | "green";
export type Verdict = "none" | "unchecked" | "keep-going" | "verified";
export type PromptKey = "vague" | "specific" | "with-check" | "no-hardcode";

function clampStep(step: number): number {
  return Math.max(0, Math.min(Math.trunc(step) || 0, LAST_STEP));
}

/** The checklist items the prompt holds at a step. `gate` = the prompt asks for a check. */
export function givenItems(step: number, gate: boolean): readonly ItemId[] {
  const s = clampStep(step);
  if (s < 2) return [];
  if (s === 2 || !gate) return ["context", "scope", "constraints"];
  return ITEMS;
}

/** guesses = checklist items - items given. */
export function guesses(step: number, gate: boolean): number {
  return ITEM_COUNT - givenItems(step, gate).length;
}

/** Claude says "done" from step 1 on, in every case. */
export function doneClaimed(step: number): boolean {
  return clampStep(step) >= 1;
}

/** The check exists and Claude runs it only when the prompt asks for it (step 3 on). */
export function checkActive(step: number, gate: boolean): boolean {
  return gate && clampStep(step) >= 3;
}

/** Step 3 is the first run and it is red. From step 4 Claude has iterated until green. */
export function checkStatus(step: number, gate: boolean): CheckStatus {
  if (!checkActive(step, gate)) return "none";
  return clampStep(step) === 3 ? "red" : "green";
}

/** done_verified = the check is on AND its run is green. */
export function doneVerified(step: number, gate: boolean): boolean {
  return checkStatus(step, gate) === "green";
}

export function verdict(step: number, gate: boolean): Verdict {
  const s = clampStep(step);
  if (s === 0) return "none";
  const status = checkStatus(s, gate);
  if (status === "red") return "keep-going";
  if (status === "green") return "verified";
  return "unchecked";
}

/** Which prompt text the stage shows above the laptop. */
export function promptKey(step: number, gate: boolean): PromptKey {
  const s = clampStep(step);
  if (s <= 1) return "vague";
  if (s >= 5) return "no-hardcode";
  if (s >= 3 && gate) return "with-check";
  return "specific";
}

/** The second, fresh session appears at the last step. */
export function reviewerShown(step: number): boolean {
  return clampStep(step) >= LAST_STEP;
}
