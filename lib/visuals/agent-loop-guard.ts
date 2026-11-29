/**
 * The data behind the agent-loop-guard visual (components/visuals/AgentLoopGuardStage.tsx).
 *
 * The page says: an agent that searches, finds nothing and searches again can loop until the
 * recursion limit (the maximum number of steps the graph takes before it gives up), and a looping
 * agent is a billing incident, so a test should count model calls as well as tool calls.
 *
 * EXAMPLE NUMBERS (not on the page): the default limit of 10, the slider range 3 to 25, the
 * price of 1 cent per model call, and the 100-step window shown for "no limit". The visual also
 * counts one graph step for each node visit: the model node, then the tool node, and so on.
 */

/** The slider range of the recursion limit (example). 26 on the slider means "no limit". */
export const MIN_LIMIT = 3;
export const MAX_LIMIT = 25;
export const NO_LIMIT = 26;
export const DEFAULT_LIMIT = 10;

/** Example price of one model call, in cents. */
export const PRICE_CENTS = 1;

/** Example: how many steps an agent with no limit has taken when we look at it. */
export const FREE_RUN_WINDOW = 100;

/** The recovery run of step 5: model, failing tool, model that tells the user (example). */
export const RECOVERY_STEPS = 3;

export type Mode = "loop" | "recover" | "free";

export type Scene = {
  mode: Mode;
  /** The recursion limit in force, or null for none. */
  limit: number | null;
  /** Graph steps (node visits) taken so far. */
  visits: number;
  modelCalls: number;
  toolCalls: number;
  costCents: number;
  /** True once the run has hit the limit and the graph gave up. */
  stopped: boolean;
  /** True when the number is only a window onto a run that has not ended. */
  open: boolean;
  /** What the tool returned so far: nothing yet, an empty result, or an error. */
  toolResult: "none" | "empty" | "error";
  /** True when the router has sent the run back to the model. */
  routedBack: boolean;
};

/** The slider value as a limit: a whole number from 3 to 25, or null for "no limit". */
export function limitFromLive(live: unknown): number | null {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_LIMIT;
  const n = Math.round(live);
  if (n >= NO_LIMIT) return null;
  return Math.max(MIN_LIMIT, Math.min(MAX_LIMIT, n));
}

/** Steps a free-running loop has taken at each visual step 0 to 3 (model, tool, back, model, tool). */
const LOOP_VISITS = [1, 2, 2, 4];

export function modelCallsFor(visits: number): number {
  return Math.ceil(visits / 2);
}

export function toolCallsFor(visits: number): number {
  return Math.floor(visits / 2);
}

export function costCents(modelCalls: number): number {
  return modelCalls * PRICE_CENTS;
}

/** The state of the run at a step (0 to 6) with the limit from the slider (null = none). */
export function sceneFor(step: number, liveLimit: number | null): Scene {
  const s = Math.max(0, Math.min(step, 6));
  let mode: Mode = "loop";
  let limit = liveLimit;
  let visits: number;
  let stopped = false;
  let open = false;
  if (s === 6) {
    mode = "free";
    limit = null;
    visits = FREE_RUN_WINDOW;
    open = true;
  } else if (s === 5) {
    mode = "recover";
    visits = RECOVERY_STEPS;
  } else if (s === 4) {
    if (limit === null) {
      visits = FREE_RUN_WINDOW;
      open = true;
    } else {
      visits = limit;
      stopped = true;
    }
  } else {
    visits = LOOP_VISITS[s] ?? 4;
    if (limit !== null) visits = Math.min(visits, limit);
  }
  const modelCalls = modelCallsFor(visits);
  const toolCalls = toolCallsFor(visits);
  const toolResult = mode === "recover" ? (s >= 5 ? "error" : "none") : s >= 1 ? "empty" : "none";
  return {
    mode,
    limit,
    visits,
    modelCalls,
    toolCalls,
    costCents: costCents(modelCalls),
    stopped,
    open,
    toolResult,
    routedBack: s >= 2,
  };
}

/** "$0.05" from cents. */
export function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
