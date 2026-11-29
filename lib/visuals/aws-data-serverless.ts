/**
 * The data behind the AWS Lambda visual (components/visuals/AwsDataServerlessStage.tsx).
 *
 * From the page: Lambda runs the function in an execution environment. The Init phase (start
 * extensions, bootstrap the runtime, run the static code) is limited to 10 seconds. The timeout
 * (default 3 seconds) limits the Invoke phase. After a call Lambda keeps the environment for
 * some time. A new environment for a call is a cold start. For each concurrent request Lambda
 * provisions a separate instance of the environment. If a function times out in the Invoke phase,
 * Lambda resets the environment. The execution role grants the permission to reach other services.
 *
 * EXAMPLE NUMBERS (not on the page, not measured): the run of 0.5 s, the slow run of 4 s, the
 * burst size of the slider (1 to 8) and the one environment that stayed warm from step 3.
 * The chips and the stage take every number from these rules.
 */

/** The Init phase limit of the page, in seconds. */
export const INIT_LIMIT_S = 10;
/** The default timeout of the page, in seconds. */
export const TIMEOUT_S = 3;
/** The default account limit of the page, for concurrent executions in a Region. */
export const ACCOUNT_LIMIT = 1000;
/** Example number: a normal run of the handler, in seconds. */
export const RUN_S = 0.5;
/** Example number: a slow run that goes past the timeout, in seconds. */
export const SLOW_RUN_S = 4;
/** Example number: environments that stayed warm after the first call (step 3). */
export const WARM_POOL = 1;
/** Example numbers: the range and the start value of the slider (events at the same time). */
export const MIN_BURST = 1;
export const MAX_BURST = 8;
export const DEFAULT_BURST = 3;

export type SlotState = "empty" | "init" | "busy" | "warm" | "reset";

export function clampBurst(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : DEFAULT_BURST;
  return Math.max(MIN_BURST, Math.min(MAX_BURST, v));
}

/** Events that arrive at the same time at a step. Only the two burst steps (4 and 5) send n. */
export function eventsAt(step: number, burst: number): number {
  return step === 4 || step === 5 ? clampBurst(burst) : 1;
}

/** The state of each of the MAX_BURST environment slots at a step. */
export function slotStates(step: number, burst: number): readonly SlotState[] {
  const n = clampBurst(burst);
  return Array.from({ length: MAX_BURST }, (_, i): SlotState => {
    if (step <= 0) return "empty";
    if (step === 1) return i === 0 ? "init" : "empty";
    if (step === 2) return i === 0 ? "busy" : "empty";
    if (step === 3) return i === 0 ? "warm" : "empty";
    if (i >= n) return "empty";
    if (step === 4) return i < WARM_POOL ? "busy" : "init";
    if (step === 5) return "busy";
    if (step === 6) return i === 0 ? "reset" : "warm";
    return i === 0 ? "busy" : "warm";
  });
}

/** Execution environments that exist at a step. */
export function envsAt(step: number, burst: number): number {
  return slotStates(step, burst).filter((s) => s !== "empty" && s !== "reset").length;
}

/** Calls at this step that had to build a new environment (cold starts). */
export function newColdStarts(step: number, burst: number): number {
  const n = clampBurst(burst);
  if (step === 1) return 1;
  if (step === 4) return Math.max(0, n - WARM_POOL);
  return 0;
}

/** Calls at this step that an existing environment served (warm hits). */
export function warmHits(step: number, burst: number): number {
  const n = clampBurst(burst);
  if (step === 4) return Math.min(WARM_POOL, n);
  if (step === 5) return n;
  return 0;
}

/** Seconds the handler runs at a step, or null when no handler runs. */
export function runSeconds(step: number): number | null {
  if (step === 2) return RUN_S;
  if (step === 6) return SLOW_RUN_S;
  return null;
}

/** True when the run is longer than the timeout, so Lambda cuts it. */
export function timedOut(seconds: number): boolean {
  return seconds > TIMEOUT_S;
}

/** The link from the function to the table: working, quiet, or refused (the role lacks permission). */
export function writeState(step: number): "ok" | "idle" | "denied" {
  if (step === 2 || step === 4 || step === 5) return "ok";
  if (step === 7) return "denied";
  return "idle";
}
