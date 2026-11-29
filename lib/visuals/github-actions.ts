/**
 * The data behind the GitHub Actions visual (components/visuals/GithubActionsStage.tsx).
 *
 * From the page: the Action picks its mode from the workflow. No `prompt` input means interactive:
 * Claude waits for `@claude` and the result is a comment on the issue or PR. A `prompt` input
 * means automation: Claude runs without a mention and the result goes to the workflow run log, by
 * default. The Action uses three permissions of the app (Contents, Issues, Pull requests), and the
 * page's test-review workflow sets `--max-turns 10`.
 *
 * EXAMPLE NUMBERS (not on the page): how many turns a run has used at each step (see turnsUsed).
 * The step captions say "example numbers" where they show them.
 */

export type Mode = "interactive" | "automation";

export const TRIGGER_PHRASE = "@claude";
export const SECRET_NAME = "ANTHROPIC_API_KEY";

/** The three app permissions the Action uses, each with read and write. */
export const APP_PERMISSIONS: readonly string[] = ["Contents", "Issues", "Pull requests"];

/** The cap of the page's workflow: `--max-turns 10`. */
export const MAX_TURNS = 10;

/** The number of steps of the visual. */
export const STEP_COUNT = 7;

/** The step where the runner starts, where Claude works, and where the result goes back. */
export const RUNNER_STEP = 3;
export const WORK_STEP = 4;
export const RESULT_STEP = 5;
export const CAP_STEP = 6;

/** The mode of the Action: a `prompt` input means automation, no `prompt` input means interactive. */
export function modeFor(promptSet: boolean): Mode {
  return promptSet ? "automation" : "interactive";
}

/** Interactive waits for the trigger phrase; automation runs on any GitHub event. */
export function needsMention(mode: Mode): boolean {
  return mode === "interactive";
}

/** Where the result goes: a comment on the PR, or the workflow run log (the default). */
export function resultGoesTo(mode: Mode): "PR comment" | "run log" {
  return mode === "interactive" ? "PR comment" : "run log";
}

/** What starts a run, as a short value. */
export function triggerValue(mode: Mode): string {
  return mode === "interactive" ? TRIGGER_PHRASE : "any event";
}

/** Example: turns used by a run at a step (0 before Claude works). */
export function turnsUsed(step: number): number {
  const byStep = [0, 0, 0, 0, 3, 6, 6];
  return byStep[Math.max(0, Math.min(step, byStep.length - 1))] ?? 0;
}

/** True once the runner has started. */
export function runnerOn(step: number): boolean {
  return step >= RUNNER_STEP;
}

/** True once the result has gone back. */
export function resultOn(step: number): boolean {
  return step >= RESULT_STEP;
}
