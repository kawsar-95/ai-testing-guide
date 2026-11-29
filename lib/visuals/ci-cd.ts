/**
 * The data behind the CI/CD visual (components/visuals/CiCdStage.tsx).
 *
 * The page names these parts: a push (the event) starts a workflow; the workflow runs jobs, each on
 * its own runner; jobs run in parallel by default; a job that needs another job waits for it; a
 * matrix runs the same job several times (for example on Ubuntu, Windows and macOS); the result
 * shows in the pull request; and if a job fails or is skipped, every job that needs it is skipped.
 *
 * EXAMPLE NUMBERS (not on the page): job times of 2 min (unit), 6 min (e2e) and 1 min (report),
 * and "enough runners for every job". The page only says that each runner runs one job at a time.
 * The page names the three operating systems; the 1 to 4 versions are an example choice.
 */

export const OS_NAMES = ["Ubuntu", "Windows", "macOS"] as const;
export const OS_COUNT = OS_NAMES.length;

export const MIN_VERSIONS = 1;
export const MAX_VERSIONS = 4;
export const DEFAULT_VERSIONS = 2;

/** Example minutes for each job. */
export const UNIT_MIN = 2;
export const E2E_MIN = 6;
export const REPORT_MIN = 1;

/** The step (0-based) where each idea shows up. */
export const STEP_PUSH = 0;
export const STEP_RUNNERS = 1;
export const STEP_PARALLEL = 2;
export const STEP_NEEDS = 3;
export const STEP_MATRIX = 4;
export const STEP_GREEN = 5;
export const STEP_RED = 6;
export const STEP_RERUN = 7;
export const LAST_STEP = 7;

export type JobState = "idle" | "running" | "waiting" | "passed" | "failed" | "skipped";
export type Verdict = "none" | "running" | "ready" | "blocked";

/** Clamp a value of the slider to 1..4, a whole number; anything else gives the default. */
export function versionsFrom(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : DEFAULT_VERSIONS;
  return Math.max(MIN_VERSIONS, Math.min(MAX_VERSIONS, n));
}

/** Matrix jobs = operating systems x versions. */
export function matrixJobs(versions: number): number {
  return OS_COUNT * versionsFrom(versions);
}

/** How many `unit` jobs exist at a step: one before the matrix, one for each OS x version after it. */
export function unitJobs(step: number, versions: number): number {
  return step >= STEP_MATRIX ? matrixJobs(versions) : 1;
}

export function reportShown(step: number): boolean {
  return step >= STEP_NEEDS;
}

/** The report job needs unit and e2e. It runs only when both pass (it is skipped at the red step). */
export function reportRuns(step: number): boolean {
  return reportShown(step) && step !== STEP_RED;
}

/** Jobs started at once, with no needs: all the unit jobs and the e2e job. */
export function startedJobs(step: number, versions: number): number {
  return step < STEP_RUNNERS ? 0 : unitJobs(step, versions) + 1;
}

/** Wall time = the longest job, plus the job that waits for it. Same for 1 or 12 unit jobs. */
export function wallMin(step: number, versions: number): number {
  if (step < STEP_PARALLEL) return 0;
  void versions;
  return Math.max(UNIT_MIN, E2E_MIN) + (reportRuns(step) ? REPORT_MIN : 0);
}

/** The time if the jobs ran one after another: the sum of all job times. */
export function sequentialMin(step: number, versions: number): number {
  if (step < STEP_PARALLEL) return 0;
  return unitJobs(step, versions) * UNIT_MIN + E2E_MIN + (reportRuns(step) ? REPORT_MIN : 0);
}

export function unitState(step: number, index: number, versions: number): JobState {
  if (step < STEP_RUNNERS) return "idle";
  if (step < STEP_GREEN) return "running";
  if (step === STEP_RED) return index === unitJobs(step, versions) - 1 ? "failed" : "passed";
  return "passed";
}

export function e2eState(step: number): JobState {
  if (step < STEP_RUNNERS) return "idle";
  return step < STEP_GREEN ? "running" : "passed";
}

export function reportState(step: number): JobState {
  if (!reportShown(step)) return "idle";
  if (step < STEP_GREEN) return "waiting";
  return step === STEP_RED ? "skipped" : "passed";
}

export function verdict(step: number): Verdict {
  if (step < STEP_RUNNERS) return "none";
  if (step < STEP_GREEN) return "running";
  return step === STEP_RED ? "blocked" : "ready";
}

/** Checks of the pull request: every job is one check. At the red step 1 fails and the report is skipped. */
export function checks(step: number, versions: number): { passed: number; total: number } {
  const total = unitJobs(step, versions) + 1 + (reportShown(step) ? 1 : 0);
  if (step < STEP_GREEN) return { passed: 0, total };
  return { passed: step === STEP_RED ? total - 2 : total, total };
}
