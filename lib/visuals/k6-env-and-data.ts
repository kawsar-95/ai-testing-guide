/**
 * The data behind the k6 environment-and-data visual (components/visuals/K6EnvAndDataStage.tsx).
 *
 * The page teaches: one script reads settings from `__ENV`, set with `-e` flags, so the same file
 * runs on Dev, QA and Prod. `__ENV.VUS ? parseInt(__ENV.VUS) : 1` falls back to 1 VU. A system
 * variable with the K6_ prefix sets an option (K6_VUS=5 runs 5 VUs), but `-e K6_ITERATIONS=120`
 * does not. `users.csv` has 3 ids and `__ITER % userIds.length` wraps back to the first row. A
 * value from a secret source is redacted in the log; a value from `-e` is not.
 *
 * The environment names are the page's (Dev, QA, Prod); the host values are placeholders.
 * Example numbers (not on the page as a run): the iteration number 3 used to show the wrap.
 */

export type EnvId = "dev" | "qa" | "prod";

export const ENVS: readonly EnvId[] = ["dev", "qa", "prod"];

/** The page's placeholder token and the log text of its k6 v2.3.0 check. */
export const TOKEN = "change-me";
export const REDACTED = "***SECRET_REDACTED***";

/** The page's `users.csv`: one user id on each line. */
export const ROWS: readonly string[] = ["1001", "1002", "1003"];

/** Example number: the fourth iteration (zero-based 3), to show the row index wrapping. */
export const EXAMPLE_ITER = 3;

/** The default of `__ENV.VUS ? parseInt(__ENV.VUS) : 1` on the page. */
export const VUS_DEFAULT = 1;
/** The page's `K6_VUS=5 K6_DURATION=20s k6 run script.js`. */
export const VUS_PREFIX = 5;

/** The step of the visual where each part appears. */
export const STEP = { hardcoded: 0, envFlag: 1, fallback: 2, threeEnvs: 3, csv: 4, prefix: 5, printToken: 6, secretSource: 7 } as const;

/** Which environments the script reaches at a step. Before step 3 it is one host. */
export function activeEnvs(step: number): readonly EnvId[] {
  return step >= STEP.threeEnvs ? ENVS : ["dev"];
}

export function hostsReached(step: number): number {
  return activeEnvs(step).length;
}

/** The number of VUs at a step: the default of 1 until K6_VUS=5 is set. */
export function vusAt(step: number): number {
  return step >= STEP.prefix ? VUS_PREFIX : VUS_DEFAULT;
}

/** The row `__ITER % userIds.length` picks. */
export function rowIndex(iter: number): number {
  return iter % ROWS.length;
}

export function rowFor(iter: number): string {
  return ROWS[rowIndex(iter)] ?? "";
}

/** True once the script prints the token (step 6 on). */
export function logShows(step: number): boolean {
  return step >= STEP.printToken;
}

/** What the log holds for the printed token. `secret` is true when it came from a secret source. */
export function tokenInLog(secret: boolean): string {
  return secret ? REDACTED : TOKEN;
}

export function tokenVisible(secret: boolean): boolean {
  return !secret;
}
