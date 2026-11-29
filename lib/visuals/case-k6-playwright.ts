/**
 * The data behind the k6 visual (components/visuals/CaseK6PlaywrightStage.tsx).
 *
 * From the page: the stages ramp virtual users (VUs) 0 -> 3 in 30 s, 3 -> 10 in the next 20 s,
 * and 10 -> 0 in the last 10 s. Each customer may send 10 times per UTC day. Each run uses most
 * of that daily limit, so a second run on the same UTC day reports skipped sends, and the
 * `send_skipped` threshold (count==0) fails the run. The thresholds are: checks rate==1,
 * http_req_failed rate==0, http_req_duration max<60000 ms, send_skipped count==0.
 *
 * EXAMPLE NUMBERS (not on the page): one customer with 9 planned sends per run. The page says
 * only "most of the daily limit" (and 78 sends over all customers in its one reference run).
 */

export type Run = 1 | 2;

export const RUN_SECONDS = 60;
export const DAILY_LIMIT = 10;
/** Example: sends planned for the one customer in each run. */
export const EXAMPLE_PLANNED = 9;
export const MAX_DURATION_MS = 60000;

/** The page's stages: the VU target at the end of each stage. */
export const STAGES: readonly { endS: number; target: number }[] = [
  { endS: 30, target: 3 },
  { endS: 50, target: 10 },
  { endS: 60, target: 0 },
];

/** VUs at second t of the run (linear ramp inside each stage). */
export function vusAt(t: number): number {
  let startS = 0;
  let startV = 0;
  for (const s of STAGES) {
    if (t <= s.endS) return startV + ((s.target - startV) * (t - startS)) / (s.endS - startS);
    startS = s.endS;
    startV = s.target;
  }
  return 0;
}

/** VU-seconds from 0 to t: how much load has been applied. */
export function areaAt(t: number): number {
  let area = 0;
  let startS = 0;
  let startV = 0;
  for (const s of STAGES) {
    const to = Math.min(t, s.endS);
    if (to > startS) area += ((vusAt(startS) + vusAt(to)) / 2) * (to - startS);
    startS = s.endS;
    startV = s.target;
    if (t <= s.endS) break;
  }
  void startV;
  return area;
}

export const TOTAL_AREA = areaAt(RUN_SECONDS);

/** Sends already used today when the run starts. Run 2 starts after run 1 used its sends. */
export function usedBefore(run: Run): number {
  return run === 1 ? 0 : Math.min(EXAMPLE_PLANNED, DAILY_LIMIT);
}
export function remaining(run: Run): number {
  return DAILY_LIMIT - usedBefore(run);
}
/** skipped = max(0, planned - remaining) */
export function skippedTotal(run: Run): number {
  return Math.max(0, EXAMPLE_PLANNED - remaining(run));
}
export function sentTotal(run: Run): number {
  return EXAMPLE_PLANNED - skippedTotal(run);
}

/** Per step (0 to 7): the second of the run shown, and what is revealed. */
export const STEP_STATE: readonly { t: number; thresholds: boolean; verdict: boolean }[] = [
  { t: 0, thresholds: false, verdict: false },
  { t: 30, thresholds: false, verdict: false },
  { t: 50, thresholds: false, verdict: false },
  { t: 60, thresholds: false, verdict: false },
  { t: 60, thresholds: true, verdict: false },
  { t: 60, thresholds: true, verdict: true },
  { t: 0, thresholds: false, verdict: false },
  { t: 60, thresholds: true, verdict: true },
];

function clampStep(step: number): number {
  return Math.max(0, Math.min(step, STEP_STATE.length - 1));
}

/** Steps 6 and 7 are always the second run; the earlier steps follow the control. */
export function effectiveRun(step: number, run: Run): Run {
  return step >= 6 ? 2 : run;
}

export function timeAt(step: number): number {
  return STEP_STATE[clampStep(step)]?.t ?? 0;
}
export function vusNow(step: number): number {
  return Math.round(vusAt(timeAt(step)));
}
/** Sends the iterations have tried by this step (sent or skipped). */
export function plannedSoFar(step: number): number {
  return Math.round((EXAMPLE_PLANNED * areaAt(timeAt(step))) / TOTAL_AREA);
}
export function sentSoFar(step: number, run: Run): number {
  return Math.min(plannedSoFar(step), remaining(run));
}
export function skippedSoFar(step: number, run: Run): number {
  return plannedSoFar(step) - sentSoFar(step, run);
}
/** The "sent today" counter of the customer. */
export function sentToday(step: number, run: Run): number {
  return usedBefore(run) + sentSoFar(step, run);
}

export type ThresholdId = "checks" | "failed" | "duration" | "skipped";
export const THRESHOLD_IDS: readonly ThresholdId[] = ["checks", "failed", "duration", "skipped"];

/** Does each threshold hold at the end of a run? Skipped iterations send nothing, so only send_skipped can break. */
export function thresholdPasses(id: ThresholdId, run: Run): boolean {
  return id === "skipped" ? skippedTotal(run) === 0 : true;
}
export function passedCount(run: Run): number {
  return THRESHOLD_IDS.filter((id) => thresholdPasses(id, run)).length;
}
export function runPasses(run: Run): boolean {
  return passedCount(run) === THRESHOLD_IDS.length;
}
export function showThresholds(step: number): boolean {
  return STEP_STATE[clampStep(step)]?.thresholds ?? false;
}
export function showVerdict(step: number): boolean {
  return STEP_STATE[clampStep(step)]?.verdict ?? false;
}
