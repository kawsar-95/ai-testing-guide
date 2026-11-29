/**
 * The data behind the DevOps loop visual (components/visuals/DevopsLifecycleLoopStage.tsx).
 *
 * From the page: the lifecycle is plan, develop, deliver, operate, and monitoring sends insights
 * back to the next cycle. Small, frequent updates make each deployment less risky, and the team
 * can find the last deployment that caused an error. The DORA metrics used here are deployment
 * frequency, change lead time and change fail rate.
 *
 * The numbers below are EXAMPLE NUMBERS, not from the page: 30 commits a week, a pipeline that
 * takes 60 minutes, a commit every 80 minutes, and one bad commit (the 18th) in the week. The
 * page gives no such model. The chips and the stage take every number from these rules.
 */

export type NodeKey = "plan" | "develop" | "deliver" | "operate";

/** The four phases, in order. Monitoring sends insight from "operate" back to "plan". */
export const NODES: readonly NodeKey[] = ["plan", "develop", "deliver", "operate"];

/** Example: commits made in one week. */
export const COMMITS_PER_WEEK = 30;
/** Example: minutes a deployment takes to go through build, test and release. */
export const PIPELINE_MIN = 60;
/** Example: minutes between two commits (30 commits a week). */
export const COMMIT_GAP_MIN = 80;
/** Example: the index (0-based) of the one bad commit of the week. It is the 18th commit. */
export const BAD_COMMIT = 17;

export const MIN_BATCH = 1;
export const MAX_BATCH = COMMITS_PER_WEEK;
export const DEFAULT_BATCH = 10;

/** The 8 steps of the visual. */
export const STEP_COUNT = 8;

/** Which phase is in focus at a step. */
const ACTIVE_BY_STEP: readonly number[] = [0, 1, 2, 3, 3, 1, 3, 3];
export function activeNode(step: number): number {
  return ACTIVE_BY_STEP[Math.max(0, Math.min(step, STEP_COUNT - 1))] ?? 0;
}

/** Which ring link (0 = plan to develop, ... 3 = operate to plan) carries the dot at a step, or -1. */
const TRAVEL_BY_STEP: readonly number[] = [-1, 0, 1, 2, 3, 1, 2, 3];
export function travelLink(step: number): number {
  return TRAVEL_BY_STEP[Math.max(0, Math.min(step, STEP_COUNT - 1))] ?? -1;
}

/** How many of the four ring links have been used at a step (the insight link is the fourth). */
export function linksUsed(step: number): number {
  if (step <= 0) return 0;
  if (step === 1) return 1;
  if (step === 2) return 2;
  if (step === 3) return 3;
  return 4;
}

/** A value from the slider, or anything else, as a valid batch size. */
export function clampBatch(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : DEFAULT_BATCH;
  return Math.max(MIN_BATCH, Math.min(MAX_BATCH, n));
}

/** Deployment frequency: deployments in one week when every deployment holds `batch` commits. */
export function deploysPerWeek(batch: number): number {
  return Math.ceil(COMMITS_PER_WEEK / clampBatch(batch));
}

/** Change lead time: minutes from commit to production, on average. A commit waits for its batch to fill. */
export function leadMinutes(batch: number): number {
  const b = clampBatch(batch);
  return PIPELINE_MIN + ((b - 1) * COMMIT_GAP_MIN) / 2;
}

/** The lead time as text, in hours, with one decimal at most ("1 h", "20.3 h"). */
export function leadLabel(batch: number): string {
  const hours = Math.round((leadMinutes(batch) / 60) * 10) / 10;
  return `${hours} h`;
}

/** The deployment (group) a commit goes out in. */
export function groupOf(commit: number, batch: number): number {
  return Math.floor(commit / clampBatch(batch));
}

/** Suspects per failure: the commits in the one deployment that holds the bad commit. */
export function suspects(batch: number): number {
  const b = clampBatch(batch);
  const start = groupOf(BAD_COMMIT, b) * b;
  return Math.min(b, COMMITS_PER_WEEK - start);
}

/** Change fail rate: the one failed deployment, as a percent of the week's deployments. */
export function failRatePercent(batch: number): number {
  return Math.round(100 / deploysPerWeek(batch));
}

/** True if the commit is in the deployment that fails (a suspect). */
export function isSuspect(commit: number, batch: number): boolean {
  return groupOf(commit, batch) === groupOf(BAD_COMMIT, batch);
}
