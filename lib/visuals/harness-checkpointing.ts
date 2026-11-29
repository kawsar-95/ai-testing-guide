/**
 * Rules of the "save, break, rewind" lesson (content/harness/checkpointing.mdx).
 *
 * From the page: Claude Code saves the state of the code before each prompt that starts a turn, keeps file
 * snapshots for the 100 most recent checkpoints, and /rewind can restore code and conversation, only the
 * conversation, or only the code. A file changed only by Bash, and remote systems (a database), are not tracked.
 *
 * EXAMPLE numbers (not on the page): the sample session has 5 prompts, each followed by one tracked edit.
 * Prompt 5 makes the bad edit, runs a Bash command that creates a file, and writes one row to a remote database.
 */

/** From the page: file snapshots are kept for this many recent checkpoints. */
export const KEEP_MAX = 100;
/** Example: prompts in the sample session. */
export const SESSION_PROMPTS = 5;
/** Example: the stage starts with the rewind point on the last (bad) prompt. */
export const DEFAULT_PICK = 5;
/** Example: the changes that a checkpoint cannot undo (the Bash-only file and the database row). */
export const UNTRACKED_COUNT = 2;

/** The step where each part of the story happens. */
export const STEP_EDIT = 1;
export const STEP_MORE_PROMPTS = 2;
export const STEP_BAD = 3;
export const STEP_MENU = 4;
export const STEP_RESTORED = 5;
export const STEP_BASH = 6;
export const STEP_DB = 7;

/** Clamp the slider value to a checkpoint number from 1 to SESSION_PROMPTS. */
export function normalizePick(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : DEFAULT_PICK;
  return Math.min(SESSION_PROMPTS, Math.max(1, n));
}

/** Prompts sent so far (each one saves a checkpoint). */
export function promptsSoFar(step: number): number {
  if (step < STEP_MORE_PROMPTS) return 1;
  if (step === STEP_MORE_PROMPTS) return SESSION_PROMPTS - 1;
  return SESSION_PROMPTS;
}

/** Checkpoints kept: the most recent ones, up to KEEP_MAX. */
export function checkpointsKept(step: number): number {
  return Math.min(promptsSoFar(step), KEEP_MAX);
}

/** Tracked edits made to the files so far. Prompt k makes edit k, from step STEP_EDIT on. */
export function editsSoFar(step: number): number {
  if (step < STEP_EDIT) return 0;
  return promptsSoFar(step);
}

/** Tracked edits that a rewind to checkpoint `pick` undoes: the edits of prompts pick..last. */
export function editsUndone(pick: number): number {
  return SESSION_PROMPTS - normalizePick(pick) + 1;
}

/** Tracked edits still in the files after the rewind. */
export function editsLeft(pick: number): number {
  return SESSION_PROMPTS - editsUndone(pick);
}

/** Prompts that stay in the conversation after the rewind. */
export function promptsKept(pick: number): number {
  return normalizePick(pick) - 1;
}

/** Untracked changes that exist at this step: the Bash-only file and the database row. */
export function untrackedSoFar(step: number): number {
  return step >= STEP_BAD ? UNTRACKED_COUNT : 0;
}

/** The edits that the files hold at this step, for a rewind point. */
export function filesEditCount(step: number, pick: number): number {
  return step >= STEP_RESTORED ? editsLeft(pick) : editsSoFar(step);
}

/** The untracked changes after the rewind are the same as before it: a rewind does not touch them. */
export function untrackedAfterRewind(pick: number): number {
  void pick;
  return UNTRACKED_COUNT;
}
