/**
 * The data behind the "How Claude Code works" visual (components/visuals/HowClaudeCodeWorksStage.tsx).
 *
 * The page teaches: for every task Claude works through three phases (gather context, take
 * action, verify results), and a bug fix cycles through them many times. You are part of the
 * loop: Esc stops Claude at once and cancels the running tool call.
 *
 * EXAMPLE NUMBERS (not on the page): 3 failing tests at the start, and a first fix that either
 * clears all of them or leaves 1 red. The chips and the stage take every number from here.
 */

export type Phase = "ask" | "gather" | "act" | "verify" | "done" | "stopped";
export type ToolKind = "none" | "bash" | "read" | "edit" | "cancelled";
export type LinkName = "ask" | "call" | "touch";
export type LinkState = "idle" | "request" | "response";

/** Example: failing tests at the start. */
export const START_FAILING = 3;
/** Example: tests still red when the first fix is not right. */
export const LEFT_AFTER_BAD_FIX = 1;
export const LAST_STEP = 6;

function clamp(step: number): number {
  return Math.max(0, Math.min(step, LAST_STEP));
}

/** Tests still red after the first fix. */
export function failingAfterFix(firstFixWorks: boolean): number {
  return firstFixWorks ? 0 : LEFT_AFTER_BAD_FIX;
}

/** The phase at a step. Step 5 is "done" when green, or back to "gather" when red. */
export function phaseAt(step: number, firstFixWorks: boolean): Phase {
  const s = clamp(step);
  if (s === 0) return "ask";
  if (s <= 2) return "gather";
  if (s === 3) return "act";
  if (s === 4) return "verify";
  if (s === 5) return firstFixWorks ? "done" : "gather";
  return "stopped";
}

/** Failing tests at a step: the verify step (4) is the first one that shows the new result. */
export function failingAt(step: number, firstFixWorks: boolean): number {
  return clamp(step) >= 4 ? failingAfterFix(firstFixWorks) : START_FAILING;
}

/** Loop turns so far: 0 before Claude starts, 1 for the first pass, 2 when verify feeds back into gather. */
export function turnAt(step: number, firstFixWorks: boolean): number {
  const s = clamp(step);
  if (s === 0) return 0;
  if (s >= 5 && !firstFixWorks) return 2;
  return 1;
}

/** Does verify feed back into gather at this step? (only when the first fix fails) */
export function loopsBack(step: number, firstFixWorks: boolean): boolean {
  return clamp(step) === 5 && !firstFixWorks;
}

/** The tool call that runs at a step. The Edit tool asks your permission (page). */
export function toolAt(step: number, firstFixWorks: boolean): ToolKind {
  const s = clamp(step);
  if (s === 1 || s === 4) return "bash";
  if (s === 2) return "read";
  if (s === 3) return "edit";
  if (s === 5) return firstFixWorks ? "none" : "read";
  if (s === 6) return "cancelled";
  return "none";
}

/** Does a tool call ask your permission first? Read: no. Edit, Bash: yes (page). */
export function asksPermission(tool: ToolKind): boolean {
  return tool === "edit" || tool === "bash";
}

export type LinkPlan = {
  ask: LinkState;
  call: LinkState;
  touch: LinkState;
  dot: { link: LinkName; reverse: boolean } | null;
};

/** What each link shows at a step, and which link carries the travelling dot. */
export function linkPlan(step: number, firstFixWorks: boolean): LinkPlan {
  const s = clamp(step);
  if (s === 0) return { ask: "request", call: "idle", touch: "idle", dot: { link: "ask", reverse: false } };
  if (s === 1 || s === 2) return { ask: "idle", call: "request", touch: "request", dot: { link: "call", reverse: false } };
  if (s === 3) return { ask: "idle", call: "request", touch: "request", dot: { link: "touch", reverse: false } };
  if (s === 4) return { ask: "idle", call: "response", touch: "response", dot: { link: "call", reverse: true } };
  if (s === 5) {
    return firstFixWorks
      ? { ask: "response", call: "idle", touch: "idle", dot: { link: "ask", reverse: true } }
      : { ask: "idle", call: "request", touch: "request", dot: { link: "call", reverse: false } };
  }
  return { ask: "idle", call: "idle", touch: "idle", dot: null };
}

/** Index (0 gather, 1 act, 2 verify) of the highlighted phase pill, or -1. */
export function phaseIndex(phase: Phase): number {
  return phase === "gather" ? 0 : phase === "act" ? 1 : phase === "verify" ? 2 : -1;
}
