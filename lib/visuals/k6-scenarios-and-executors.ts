/**
 * The data behind the k6 scenarios visual (components/visuals/K6ScenariosAndExecutorsStage.tsx).
 *
 * The page teaches: a closed model (one VU starts its next iteration only when the last one ends)
 * and an open model (arrival-rate executors start iterations on their own schedule). Page numbers:
 * 1 VU with a 6 s request gives about 10 iterations in 1 minute (closed); an arrival rate of
 * 1 per second gives 60 iterations in 1 minute (open); the example arrival script has
 * maxVUs 20; the traffic mix is 50 / 20 / 10 / 10 / 10 VUs.
 *
 * EXAMPLE NUMBERS (not on the page): the baseline response time of 1 s, the slider range
 * 0.2 to 6 s, and the small pool of 4 VUs used to show dropped_iterations.
 * The page's docs run showed 11 VUs for the 6 s case; this model shows the steady-state value
 * (rate x time = 6 VUs) and says so.
 */

export type Lane = "closed" | "open";

/** The traffic mix of the page: scenario name and VUs (the "smaller version", 1,000 times smaller). */
export const SCENARIOS: readonly { name: string; vus: number }[] = [
  { name: "recharge", vus: 50 },
  { name: "sendMoney", vus: 20 },
  { name: "withdrawMoney", vus: 10 },
  { name: "merchantPayment", vus: 10 },
  { name: "utilityPayment", vus: 10 },
];

export const TOTAL_VUS = SCENARIOS.reduce((sum, s) => sum + s.vus, 0);

/** The closed lane has one VU, as in the page's example. */
export const CLOSED_VUS = 1;
/** The open lane starts 1 iteration every second = 60 a minute (the page's example). */
export const OPEN_PER_MIN = 60;
/** maxVUs of the page's arrival-rate example. */
export const POOL_NORMAL = 20;
/** Example number: a small pool, to show dropped_iterations. */
export const POOL_SMALL = 4;

/** Slider, in seconds (example range). The 6 s end is the page's example. */
export const T_MIN = 0.2;
export const T_MAX = 6;
export const T_STEP = 0.2;
/** Example baseline response time, in seconds. */
export const T_FAST = 1;
export const T_SLOW = 6;

/** Keep a slider value in range, with one decimal. */
export function snapT(t: number): number {
  if (!Number.isFinite(t)) return T_FAST;
  return Math.round(Math.min(T_MAX, Math.max(T_MIN, t)) * 10) / 10;
}

/** The response time a step shows until the learner moves the slider. */
export function defaultT(step: number): number {
  return step >= 3 ? T_SLOW : T_FAST;
}

/** The pool of VUs the open lane may use at a step. Step 6 breaks it with a small pool. */
export function poolFor(step: number): number {
  return step >= 6 ? POOL_SMALL : POOL_NORMAL;
}

/** Closed model: iterations a minute = VUs x 60 / iteration time. 1 VU, 6 s -> 10. */
export function closedPerMin(t: number): number {
  return Math.round((CLOSED_VUS * 60) / snapT(t));
}

/** Open model: VUs needed to keep the rate = rate x time (rate in a second = 1). */
export function vusNeeded(t: number): number {
  return Math.ceil((OPEN_PER_MIN * snapT(t)) / 60);
}

export function vusBusy(t: number, pool: number): number {
  return Math.min(vusNeeded(t), pool);
}

/** Iterations a minute that really start in the open lane (the rest has no free VU). */
export function openStartedPerMin(t: number, pool: number): number {
  return Math.min(OPEN_PER_MIN, Math.round((pool * 60) / snapT(t)));
}

/** dropped_iterations a minute. */
export function droppedPerMin(t: number, pool: number): number {
  return OPEN_PER_MIN - openStartedPerMin(t, pool);
}

/** Which lane the step talks about. */
export function litLanes(step: number): { closed: boolean; open: boolean } {
  if (step === 1 || step === 3) return { closed: true, open: false };
  if (step === 4 || step === 6) return { closed: false, open: true };
  if (step === 2 || step === 5) return { closed: true, open: true };
  return { closed: false, open: false };
}

/** A lane is drawn from this step on. */
export function laneShown(step: number, lane: Lane): boolean {
  return lane === "closed" ? step >= 1 : step >= 2;
}

/** Pixels of a load bar for a rate a minute (max bar 150 px). */
export const GAUGE_PX_PER_MIN = 0.5;
export function gaugePx(perMin: number): number {
  return Math.min(150, Math.round(perMin * GAUGE_PX_PER_MIN * 10) / 10);
}
