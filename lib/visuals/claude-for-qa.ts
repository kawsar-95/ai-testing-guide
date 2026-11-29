/**
 * The data behind the "claude-for-qa" visual (components/visuals/ClaudeForQaStage.tsx).
 *
 * From the page: Claude works in a loop of gather context, take action, verify results. A turn is
 * one pass through the loop, and the loop ends when Claude replies with no tool calls. The context
 * window does not reset between turns, and Claude Code sends the whole context again with every
 * request. In plan mode Claude proposes changes without editing source files; in default mode it
 * only reads without asking; in auto mode a classifier reviews actions. A checkpoint cannot undo
 * a write to a shared database.
 *
 * EXAMPLE NUMBERS: the page gives no token counts. The sizes below (5000 tokens at the start,
 * what each tool result adds) are made-up examples that show the shape: the context only grows.
 */

export type Mode = "plan" | "default" | "auto";
export const MODES: readonly Mode[] = ["plan", "default", "auto"];

export type Phase = "gather" | "act" | "verify" | "end";

export type Turn = {
  phase: Phase;
  /** The tool this request ends with (null: Claude replies with no tool call). */
  tool: "Bash" | "Read" | "Edit" | null;
  /** Example size, in tokens, of the context sent with this request. */
  sent: number;
};

/** Example size of the context before the first request (CLAUDE.md, memory, tool names, the prompt). */
export const START_TOKENS = 5000;

const GATHER_RUN: Turn = { phase: "gather", tool: "Bash", sent: 5000 }; // run the suite
const GATHER_READ: Turn = { phase: "gather", tool: "Read", sent: 8000 }; // + test output 3000
const ACT: Turn = { phase: "act", tool: "Edit", sent: 10000 }; // + source file 2000
const VERIFY: Turn = { phase: "verify", tool: "Bash", sent: 10500 }; // + edit 500
const END: Turn = { phase: "end", tool: null, sent: 12000 }; // + second test run 1500

/** The turns of one run. Plan mode blocks the edit, so Claude answers with a plan and the loop ends. */
export function turnsFor(mode: Mode): readonly Turn[] {
  if (mode === "plan") return [GATHER_RUN, GATHER_READ, { phase: "end", tool: null, sent: 10000 }];
  return [GATHER_RUN, GATHER_READ, ACT, VERIFY, END];
}

/** How many requests have been made at a step (0 to 6) of the visual. */
export function turnsDone(step: number, mode: Mode): number {
  const byStep = [0, 2, 3, 4, 5, 5, 5];
  return Math.min(byStep[Math.max(0, Math.min(step, 6))] ?? 5, turnsFor(mode).length);
}

export function totalTurns(mode: Mode): number {
  return turnsFor(mode).length;
}

/** The context sent with the latest request, or the start size before any request. */
export function contextSent(step: number, mode: Mode): number {
  const n = turnsDone(step, mode);
  return n === 0 ? START_TOKENS : (turnsFor(mode)[n - 1]?.sent ?? START_TOKENS);
}

/** Tokens billed so far: the sum of the context sent with each request. */
export function billedSoFar(step: number, mode: Mode): number {
  return turnsFor(mode)
    .slice(0, turnsDone(step, mode))
    .reduce((sum, t) => sum + t.sent, 0);
}

export function billedTotal(mode: Mode): number {
  return turnsFor(mode).reduce((sum, t) => sum + t.sent, 0);
}

/** Is the edit blocked? Only plan mode blocks it. Default asks first; auto lets the classifier check. */
export function editBlocked(mode: Mode): boolean {
  return mode === "plan";
}

/** What the gate says about a risky action, such as an edit or a write to a shared database. */
export function gate(mode: Mode): "blocked" | "asks" | "checked" {
  return mode === "plan" ? "blocked" : mode === "default" ? "asks" : "checked";
}

/** Does a write to the shared database stay written? Not in plan mode; otherwise a checkpoint cannot undo it. */
export function dbStaysWritten(mode: Mode): boolean {
  return mode !== "plan";
}

/** Nodes of the loop that run at a step: the phases of the turns done so far. */
export function phasesRun(step: number, mode: Mode): readonly Phase[] {
  return turnsFor(mode)
    .slice(0, turnsDone(step, mode))
    .map((t) => t.phase);
}

/** Format tokens: 5000 -> "5k", 12500 -> "12.5k". */
export function k(tokens: number): string {
  return `${Math.round(tokens / 100) / 10}k`;
}
