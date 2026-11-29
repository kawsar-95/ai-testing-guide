/**
 * The data behind the headless CI visual (components/visuals/HeadlessCiStage.tsx).
 *
 * From the page "Headless & CI": a CI job pipes a test log into `claude -p` (stdin is capped at
 * 10 MB), `--bare` makes the run repeatable, `--permission-mode dontAsk` denies every call that
 * would prompt, and a call that an allow rule covers (here `Bash(npm test)`) still runs. The
 * answer can be JSON; the exit code is 0 on success and non-zero when the run fails.
 *
 * Example numbers (not on the page): EXAMPLE_LOG_MB. The page does not say which exit code a
 * denied call gives, so the stage does not tie them together.
 */

/** Piped stdin is capped at 10 MB (page). */
export const STDIN_LIMIT_MB = 10;
/** EXAMPLE number: the size of a log that is too big for stdin. */
export const EXAMPLE_LOG_MB = 14;
/** The scoped allow rule of the page's CI example. */
export const ALLOW_RULE = "Bash(npm test)";
/** The exit code of a successful run (page). A failed run gives a non-zero code. */
export const EXIT_OK = 0;

export type Outcome = "run" | "denied";

/** With dontAsk, a call without an allow rule would prompt, so it is denied. */
export function outcome(hasAllowRule: boolean): Outcome {
  return hasAllowRule ? "run" : "denied";
}

export function logFits(mb: number): boolean {
  return mb <= STDIN_LIMIT_MB;
}

export const LAST_STEP = 7;

export type StageState = {
  /** Step 0: the log goes into claude -p. */
  logIn: boolean;
  /** Steps 1 to 6: --bare is on. */
  bare: boolean;
  /** Steps 2 to 6: the permission gate (dontAsk) is in place. */
  gate: boolean;
  /** Steps 3 to 6: Claude has asked to run npm test. */
  asked: boolean;
  /** The gate's decision, once the call is asked. */
  decision: Outcome | null;
  /** Steps 5 and 6: the JSON answer. */
  json: boolean;
  /** Step 6: the exit code. */
  exit: boolean;
  /** Step 7: the log is over the limit. */
  big: boolean;
};

export function stageAt(step: number, hasAllowRule: boolean): StageState {
  const asked = step >= 3 && step <= 6;
  return {
    logIn: step <= 6,
    bare: step >= 1 && step <= 6,
    gate: step >= 2 && step <= 6,
    asked,
    decision: asked ? outcome(hasAllowRule) : null,
    json: step === 5 || step === 6,
    exit: step === 6,
    big: step === 7,
  };
}

export function callsAsked(step: number): number {
  return stageAt(step, true).asked ? 1 : 0;
}

export function callsRun(step: number, hasAllowRule: boolean): number {
  return stageAt(step, hasAllowRule).decision === "run" ? 1 : 0;
}
