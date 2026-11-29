/**
 * The data behind the stop-check visual (components/visuals/AiAgentsStopCheckStage.tsx).
 *
 * From the page: a turn is one round trip. The loop goes on until a response has no tool calls.
 * max_turns must count one extra turn for the final text-only response; if not, the run ends
 * with error_max_turns and no final answer. The budget is checked after each response, so spend
 * can pass the cap by up to one response. A Stop hook can block the stop; after 8 stop-hook
 * continuations in a row, Claude Code ends the turn.
 *
 * EXAMPLE NUMBERS (not on the page): the tool-turn counts and the cost of each response below.
 * The page's example uses --max-turns 20 and --max-budget-usd 3.00; those two come from the page.
 * Money is kept in cents so that no sum has a rounding error.
 */

export type Exit = "success" | "error_max_turns" | "error_max_budget_usd";
export type RunId = "run1" | "run2" | "run3";

export const MIN_TURNS = 1;
export const MAX_TURNS_SLIDER = 30;
/** The page's example: claude -p --max-turns 20 --max-budget-usd 3.00. */
export const DEFAULT_MAX_TURNS = 20;
export const BUDGET_CENTS = 300;
/** The page: after 8 stop-hook continuations in a row, Claude Code ends the turn. */
export const HOOK_CAP = 8;

type RunSpec = { toolTurns: number; centsPerTurn: number };
/** Example numbers. run1: tests, fix, tests, then the answer. run2: can never pass. run3: big refactor. */
export const RUNS: Readonly<Record<RunId, RunSpec>> = {
  run1: { toolTurns: 3, centsPerTurn: 12 },
  run2: { toolTurns: Number.POSITIVE_INFINITY, centsPerTurn: 8 },
  run3: { toolTurns: Number.POSITIVE_INFINITY, centsPerTurn: 80 },
};

/** Turns a run needs to succeed: its tool turns plus one final text-only turn. */
export function neededTurns(run: RunId): number {
  return RUNS[run].toolTurns + 1;
}

export type RunResult = { turns: number; cents: number; exit: Exit | null; toolTurns: number };

/**
 * Play a run with a turn cap. A turn past max_turns is not allowed (error_max_turns).
 * The budget is checked after each response, so the last response can pass the cap.
 */
export function simulate(run: RunId, maxTurns: number, stopAfter = Number.POSITIVE_INFINITY): RunResult {
  const spec = RUNS[run];
  let cents = 0;
  let turns = 0;
  const limit = Math.min(stopAfter, 1000);
  while (turns < limit) {
    if (turns + 1 > maxTurns) return { turns, cents, exit: "error_max_turns", toolTurns: turns };
    turns += 1;
    cents += spec.centsPerTurn;
    if (turns > spec.toolTurns) return { turns, cents, exit: "success", toolTurns: spec.toolTurns };
    if (cents > BUDGET_CENTS) return { turns, cents, exit: "error_max_budget_usd", toolTurns: turns };
  }
  return { turns, cents, exit: null, toolTurns: turns };
}

export function clampTurns(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : DEFAULT_MAX_TURNS;
  return Math.max(MIN_TURNS, Math.min(MAX_TURNS_SLIDER, v));
}

export function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export type Scene = {
  /** Which run the stage shows, or null at step 0. */
  run: RunId | null;
  turns: number;
  cents: number;
  toolTurns: number;
  exit: Exit | null;
  /** Stop-hook continues so far (0 to 8). */
  hook: number;
  /** stop_hook_active is true. */
  hookActive: boolean;
  /** The Stop hook runs only when the agent finishes with a final answer. */
  hookReached: boolean;
  /** The step where the hook cube is lit. */
  hookStep: boolean;
};

/** What the stage shows at a step (0 to 7), for a given max_turns. */
export function sceneFor(step: number, maxTurns: number): Scene {
  const s = Math.max(0, Math.min(step, 7));
  const base: Scene = { run: null, turns: 0, cents: 0, toolTurns: 0, exit: null, hook: 0, hookActive: false, hookReached: false, hookStep: false };
  if (s === 0) return base;
  if (s === 1) return { ...base, run: "run1", ...simulate("run1", maxTurns) };
  if (s === 2) return { ...base, run: "run2", ...simulate("run2", maxTurns, 10) };
  if (s === 3) return { ...base, run: "run2", ...simulate("run2", maxTurns) };
  if (s === 4) return { ...base, run: "run3", ...simulate("run3", maxTurns) };
  // Steps 5 to 7: run 1 again, now with a Stop hook that blocks while the tests fail.
  const r = simulate("run1", maxTurns);
  const reached = r.exit === "success";
  if (!reached) return { ...base, run: "run1", ...r, hookStep: true };
  const hook = s === 5 ? 1 : s === 6 ? 1 : HOOK_CAP;
  return { ...base, run: "run1", ...r, exit: s === 7 ? "success" : null, hook, hookActive: s >= 6, hookReached: true, hookStep: true };
}
