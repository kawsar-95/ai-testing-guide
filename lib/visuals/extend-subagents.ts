/**
 * The data behind the subagents visual (components/visuals/ExtendSubagentsStage.tsx).
 *
 * From the page: a subagent runs in its own context window and sends back only a summary.
 * By default at most 20 subagents run at the same time; one more fails with
 * "Concurrent subagent limit reached". A subagent can spawn subagents up to three layers
 * below the main conversation. Many detailed results can use a lot of the main context,
 * so ask each subagent for a short report.
 *
 * EXAMPLE NUMBERS (not on the page): the token counts below (BASE_TOKENS, REPORT_TOKENS,
 * READ_TOKENS) are sample values to show the size difference. The chips and the stage take
 * every number from these rules.
 */

/** Default limit of subagents that run at the same time (page). */
export const LIMIT = 20;
/** Default depth: layers of subagents below the main conversation (page). */
export const DEPTH = 3;
/** The slider range. 21 and 22 show the failure. */
export const MIN_N = 1;
export const MAX_N = 22;
export const DEFAULT_N = 3;
/** The page's QA example sends one subagent to each of 3 files; the stage draws up to 3 cubes. */
export const CUBES = 3;

/** Example numbers, in tokens. */
export const BASE_TOKENS = 2000;
export const REPORT_TOKENS = 500;
export const READ_TOKENS = 20000;
/** The largest "read" total the stage can show (all 20 running): the scale of the bars. */
export const SCALE_TOKENS = LIMIT * READ_TOKENS;

/** Steps of the visual. */
export const STEP = { task: 0, spawn: 1, own: 2, reports: 3, combine: 4, depth: 5, limit: 6 } as const;

export function clampN(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : DEFAULT_N;
  return Math.max(MIN_N, Math.min(MAX_N, v));
}

/** Subagents that run: the first 20. */
export function running(n: number): number {
  return Math.min(clampN(n), LIMIT);
}

/** Subagents that fail with "Concurrent subagent limit reached". */
export function failed(n: number): number {
  return Math.max(0, clampN(n) - LIMIT);
}

/** Cubes drawn on the stage for n subagents. */
export function shownCubes(n: number): number {
  return Math.min(clampN(n), CUBES);
}

/** Subagents running at a step. None before the spawn step. */
export function runningAt(step: number, n: number): number {
  return step >= STEP.spawn ? running(n) : 0;
}

/** Tokens the subagents have read in their own contexts. They never enter the main context. */
export function readTokens(step: number, n: number): number {
  return step >= STEP.own ? runningAt(step, n) * READ_TOKENS : 0;
}

/** Tokens in the main context: the base, plus one short report for each running subagent. */
export function mainTokens(step: number, n: number): number {
  return step >= STEP.reports ? BASE_TOKENS + running(n) * REPORT_TOKENS : BASE_TOKENS;
}

/** Failed subagents shown at a step: only at the last step. */
export function failedAt(step: number, n: number): number {
  return step >= STEP.limit ? failed(n) : 0;
}

/** Layers of nesting shown at a step. */
export function depthAt(step: number): number {
  return step >= STEP.depth ? DEPTH : 0;
}

/** What the main context would hold if the subagents' reads came back whole (the bad case). */
export function floodTokens(step: number, n: number): number {
  return BASE_TOKENS + readTokens(step, n);
}
