/**
 * The data behind the k6 test-lifecycle visual (components/visuals/K6TestLifecycleStage.tsx).
 *
 * From the page: init runs once for each VU, setup runs once for the whole test, VU code runs
 * once for each iteration, teardown runs once for the whole test. Setup returns data; each VU
 * gets its own copy and teardown gets a copy too. setupTimeout defaults to 60 s. If setup
 * throws, k6 does not call teardown. If setup is too slow, the test fails before any VU starts.
 *
 * EXAMPLE NUMBERS (not on the page): ITERATIONS_PER_VU = 3. The page's own run (3 VUs, 5 s)
 * counted 5 iterations because of a ramp; here every VU loops the same number of times to keep
 * the sum easy to read. The default of 3 VUs is the page's run.
 */

export const MIN_VUS = 1;
export const MAX_VUS = 10;
export const DEFAULT_VUS = 3;
/** Example number: how many times each VU runs the VU code. */
export const ITERATIONS_PER_VU = 3;
/** The default setupTimeout, in seconds (page). */
export const SETUP_TIMEOUT_S = 60;
/** Setup runs once for the whole test (page). */
export const SETUP_RUNS = 1;
/** Teardown runs once for the whole test (page), unless setup throws. */
export const TEARDOWN_RUNS = 1;

export function clampVus(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DEFAULT_VUS;
  return Math.max(MIN_VUS, Math.min(MAX_VUS, n));
}

/** Init runs once for each VU. */
export function initRuns(vus: number): number {
  return clampVus(vus);
}

/** Setup's data is copied to each VU, and once more to teardown. */
export function dataCopies(vus: number): number {
  return clampVus(vus) + 1;
}

export function totalIterations(vus: number): number {
  return clampVus(vus) * ITERATIONS_PER_VU;
}

export type Scene = {
  /** How many times init has run. */
  init: number;
  setup: number;
  /** Copies of the setup data handed out so far. */
  copies: number;
  /** Runs of the VU code so far. */
  iterations: number;
  teardown: number;
  /** Setup threw an error (step 6). */
  setupThrew: boolean;
  /** Setup went over setupTimeout (step 7). */
  timedOut: boolean;
  /** VUs are looping (step 3). */
  looping: boolean;
  /** VUs have stopped (step 4 and later). */
  stopped: boolean;
};

export const LAST_STEP = 7;

/** What has happened at a step (0 to 7) of the visual, for a number of VUs. */
export function sceneFor(step: number, vusValue: unknown): Scene {
  const vus = clampVus(vusValue);
  const s = Math.max(0, Math.min(Math.round(step), LAST_STEP));
  const broken = s >= 6;
  return {
    init: initRuns(vus),
    setup: s >= 1 ? SETUP_RUNS : 0,
    copies: !broken && s >= 2 ? dataCopies(vus) : 0,
    iterations: !broken && s >= 3 ? totalIterations(vus) : 0,
    teardown: !broken && s >= 5 ? TEARDOWN_RUNS : 0,
    setupThrew: s === 6,
    timedOut: s === 7,
    looping: s === 3,
    stopped: s >= 4 && s <= 5,
  };
}
