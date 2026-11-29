/**
 * The data behind the Subagents visual (components/visuals/SubagentsStage.tsx).
 *
 * The page says: each subagent works in its own context window, only its final message goes
 * back to the parent, and each subagent spends tokens of its own (so the total rises). The page
 * also says Anthropic's lead agent starts 3 to 5 subagents in parallel, and that there is no
 * fixed price per agent. So the token sizes below are EXAMPLE NUMBERS, not measured values:
 * a task of 3k tokens, 20k tokens of work in each subagent, and a 1k-token summary back.
 * Unit: k tokens (thousands). The chips and the stage take every number from here.
 */

export const TASK_K = 3; // example: the size of the task and its prompt in the lead's context
export const WORK_K = 20; // example: what one subagent reads and writes in its own context
export const SUMMARY_K = 1; // example: the size of the final message that goes back
export const MIN_SUBAGENTS = 1;
export const MAX_SUBAGENTS = 5;
export const DEFAULT_SUBAGENTS = 3;
/** The page: Anthropic's lead agent starts 3 to 5 subagents in parallel. */
export const PAGE_PARALLEL_RANGE: readonly [number, number] = [3, 5];

export function clampSubagents(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : DEFAULT_SUBAGENTS;
  return Math.max(MIN_SUBAGENTS, Math.min(MAX_SUBAGENTS, v));
}

/** The step (0-based) at which the subagents have done their work, and at which summaries arrive. */
export const WORK_STEP = 2;
export const RETURN_STEP = 3;

/** The lead's context at the end: lead_ctx = task + n x summary. */
export function leadContextK(n: number): number {
  return TASK_K + clampSubagents(n) * SUMMARY_K;
}

/** The lead's context at a step: just the task until the summaries come back. */
export function leadK(step: number, n: number): number {
  return step >= RETURN_STEP ? leadContextK(n) : TASK_K;
}

/** The tokens in one subagent's own context at a step. */
export function subK(step: number): number {
  return step >= WORK_STEP ? WORK_K : 0;
}

/** The final total: total = lead_ctx + n x work. */
export function totalTokensK(n: number): number {
  const c = clampSubagents(n);
  return leadContextK(c) + c * WORK_K;
}

/** The tokens spent so far at a step. */
export function totalSoFarK(step: number, n: number): number {
  const c = clampSubagents(n);
  return leadK(step, c) + c * subK(step);
}

/** One agent doing it all: the task and all the work in a single context. */
export function singleAgentK(n: number): number {
  return TASK_K + clampSubagents(n) * WORK_K;
}

/** How many times larger the single agent's context is than the lead's. */
export function contextRatio(n: number): number {
  return Math.round((singleAgentK(n) / leadContextK(n)) * 10) / 10;
}
