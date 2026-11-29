/**
 * The data behind the k6 API-flows visual (components/visuals/K6ApiFlowsStage.tsx).
 *
 * The page teaches: log in with a POST, read the token from the answer, send it in the
 * Authorization header of the next call, and check each response. It also compares three
 * places for the login: in `default` (every iteration), in `setup()` (once for the whole
 * test) and in an init variable (once for each VU).
 *
 * EXAMPLE NUMBERS (the page shows runs with 2 VUs and 6 iterations; we use that size for all
 * three ways so they compare): 2 VUs, 6 iterations, one GET call for each iteration. We count
 * only the login POST, not the extra "create user" POST of the QuickPizza demo. The checks
 * (status is 200, token is present, search status is 200, user found) come from the page's
 * first script.
 */

export type Mode = "each" | "setup" | "perVU";

export const MODES: readonly Mode[] = ["each", "setup", "perVU"];

/** Example: VUs of the run. */
export const VUS = 2;
/** Example: iterations of the whole run. */
export const ITERATIONS = 6;
/** The four checks of the page's first script: 2 on the login, 2 on the search. */
export const CHECKS_TOTAL = 4;

/** Logins the whole run sends. */
export function loginCount(mode: Mode): number {
  if (mode === "setup") return 1;
  if (mode === "perVU") return VUS;
  return ITERATIONS;
}

/** One GET call with the token for each iteration. */
export function callCount(): number {
  return ITERATIONS;
}

export function requestCount(mode: Mode): number {
  return loginCount(mode) + callCount();
}

/** The share of all requests that are logins, as a whole percent. */
export function loginSharePercent(mode: Mode): number {
  return Math.round((100 * loginCount(mode)) / requestCount(mode));
}

/** The iterations (1-based) that start with a login. `setup()` logs in before all of them. */
export function loginIterations(mode: Mode): readonly number[] {
  if (mode === "setup") return [];
  const n = mode === "perVU" ? VUS : ITERATIONS;
  return Array.from({ length: n }, (_, i) => i + 1);
}

/** Lines of the log when the script prints the token: one for each iteration. */
export const LOG_LINES = ITERATIONS;

/** The way shown at a step when the reader has not pressed a button yet. */
export function defaultMode(step: number): Mode {
  if (step >= 6) return "perVU";
  if (step === 5) return "setup";
  return "each";
}

/** The way in use: the button the reader chose (`live`), else the step's own. */
export function modeFor(step: number, live: unknown): Mode {
  return live === "each" || live === "setup" || live === "perVU" ? live : defaultMode(step);
}

/** Checks that held at a step of the flow (0 to 7). */
export function checksPassed(step: number): number {
  if (step < 1) return 0;
  return step < 4 ? 2 : CHECKS_TOTAL;
}

/** Requests sent by the first pass of the flow: the login, then the search call at step 4. */
export function requestsInFlow(step: number): number {
  return step >= 4 ? 2 : 1;
}

/** How many iterations the timeline shows as done: none, the first, then all. */
export function iterationsShown(step: number): number {
  if (step < 4) return 0;
  return step === 4 ? 1 : ITERATIONS;
}
