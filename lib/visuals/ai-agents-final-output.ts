/**
 * The data behind the Final Output visual (components/visuals/AiAgentsFinalOutputStage.tsx).
 *
 * The page's example: a triage agent returns one record. The team's code reads `structured_output`
 * only when the subtype is `success`, `is_error` is false and the field is present; it also checks
 * `stop_reason` for `refusal`. Every other result goes to a "needs review" queue.
 *   run 1  success, structured_output present   -> ticket is updated
 *   run 2  error_max_turns, no result           -> needs review
 *   run 3  stop_reason = refusal                -> needs review
 * That makes four checks in the gate (three conditions on the page, plus the stop_reason check).
 * The page does not give the subtype of run 3, nor `is_error` of run 2. The stage shows these as
 * "not stated" (mark "na"), never as a pass. Nothing here is a measured number.
 */

export type RunId = 1 | 2 | 3;
export const RUNS: readonly RunId[] = [1, 2, 3];

export type Check = "subtype" | "isError" | "structured" | "stopReason";
export const CHECKS: readonly Check[] = ["subtype", "isError", "structured", "stopReason"];

/** ok = the check passes, fail = it fails, na = the page does not state it for this run. */
export type Mark = "ok" | "fail" | "na";

/** The subtype of each run. Run 3's subtype is not on the page, so it is null. */
export const SUBTYPE: Readonly<Record<RunId, string | null>> = { 1: "success", 2: "error_max_turns", 3: null };

/** The extra detail the stage shows on the result message for run 3. */
export const STOP_REASON: Readonly<Record<RunId, string | null>> = { 1: null, 2: null, 3: "refusal" };

export const HANDOFF_AGENT = "Security agent";
export const HANDOFF_TOOL = "transfer_to_security_agent";

/** The marks of each check. `present` is the switch: is `structured_output` there in run 1? */
export function marks(run: RunId, present: boolean): Readonly<Record<Check, Mark>> {
  if (run === 1) return { subtype: "ok", isError: "ok", structured: present ? "ok" : "fail", stopReason: "ok" };
  if (run === 2) return { subtype: "fail", isError: "na", structured: "fail", stopReason: "na" };
  return { subtype: "na", isError: "na", structured: "na", stopReason: "fail" };
}

/** How many of the four checks pass. */
export function checksPassed(run: RunId, present: boolean): number {
  const m = marks(run, present);
  return CHECKS.filter((c) => m[c] === "ok").length;
}

/** A run is accepted only when all four checks pass. Otherwise it goes to review. */
export function accepted(run: RunId, present: boolean): boolean {
  return checksPassed(run, present) === CHECKS.length;
}

/** How many runs the lesson has shown at a step (step 1 shows run 1, step 3 shows all three). */
export function runsSeen(step: number): number {
  return Math.max(0, Math.min(3, step));
}

function seenRuns(step: number): RunId[] {
  return RUNS.slice(0, runsSeen(step));
}

export function acceptedCount(step: number, present: boolean): number {
  return seenRuns(step).filter((r) => accepted(r, present)).length;
}

export function reviewCount(step: number, present: boolean): number {
  return runsSeen(step) - acceptedCount(step, present);
}

/** The run whose result the stage shows in the gate: 0 = none yet; from step 4 the success run, where the switch matters. */
export function focusRun(step: number): 0 | RunId {
  if (step <= 0) return 0;
  return step >= 4 ? 1 : (step as RunId);
}

/** The subtype label of the focus run, or null when there is no run or the page does not state it. */
export function subtypeOf(step: number): string | null {
  const run = focusRun(step);
  return run === 0 ? null : SUBTYPE[run];
}

/** Checks passed by the focus run. */
export function focusChecks(step: number, present: boolean): number {
  const run = focusRun(step);
  return run === 0 ? 0 : checksPassed(run, present);
}

/** The Security agent takes part from step 5 (handoff). */
export function handedOff(step: number): boolean {
  return step >= 5;
}

/** `last_agent` is logged from step 6. */
export function lastAgentLogged(step: number): boolean {
  return step >= 6;
}
