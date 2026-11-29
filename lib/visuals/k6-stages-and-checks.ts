/**
 * The data behind the "Stages and checks" visual (components/visuals/K6StagesAndChecksStage.tsx).
 *
 * From the page: the first script has three stages (1m to 50 VUs, 3m to 200, 2m to 0). k6 ramps the
 * VU count linearly from the value at the start of a stage to its target, and the first stage
 * starts from startVUs (default 1). Each VU runs sleep(1), so it finishes about one iteration a
 * second. The page estimate is about 1,500 + 22,500 + 12,000 = 36,000 iterations. Each iteration
 * makes 2 checks (the owner's run: 36,018 iterations, 72,036 checks). A failed check does not
 * fail the test; a threshold `checks: ['rate>0.99']` does. The second script holds 200 VUs
 * with a flat stage.
 *
 * EXAMPLE NUMBERS (not on the page): the 5 % failed checks of steps 6 and 7, and the iteration
 * total of the hold script (57,030), which uses the page's own estimate rule on the second script.
 * The iteration count here integrates the line from 1 VU, so it shows 36,030, not the page's
 * rounded 36,000.
 */

export type Stage = { seconds: number; target: number };

/** startVUs: the default of the page. */
export const START_VUS = 1;
export const PEAK_VUS = 200;

/** The first script of the page: 1m to 50, 3m to 200, 2m to 0. */
export const BASE_STAGES: readonly Stage[] = [
  { seconds: 60, target: 50 },
  { seconds: 180, target: 200 },
  { seconds: 120, target: 0 },
];

/** The hold script of the page: 1m to 50, 1m to 200, 3m at 200 (same target), 2m to 0. */
export const HOLD_STAGES: readonly Stage[] = [
  { seconds: 60, target: 50 },
  { seconds: 60, target: 200 },
  { seconds: 180, target: 200 },
  { seconds: 120, target: 0 },
];

export const CHECKS_PER_ITERATION = 2;
/** Example share of failed checks in steps 6 and 7 (not a page number). */
export const FAIL_PERCENT = 5;
/** The page's threshold: checks: ['rate>0.99']. */
export const THRESHOLD_PERCENT = 99;
/** Slider step, in seconds. */
export const SLIDER_STEP = 5;

/** The stage list a step draws: the hold script only at the last step. */
export function stagesFor(step: number): readonly Stage[] {
  return step >= 7 ? HOLD_STAGES : BASE_STAGES;
}

/** How many stages of the script are drawn at a step. */
export function visibleStages(step: number): number {
  const byStep = [1, 2, 3, 3, 3, 3, 3, 4];
  return byStep[Math.max(0, Math.min(step, 7))] ?? 3;
}

export function totalSeconds(stages: readonly Stage[]): number {
  return stages.reduce((sum, s) => sum + s.seconds, 0);
}

/** The end of the drawn part, in seconds: the slider runs from 0 to here. */
export function visibleEnd(step: number): number {
  return stagesFor(step)
    .slice(0, visibleStages(step))
    .reduce((sum, s) => sum + s.seconds, 0);
}

/** Where the dot sits at a step before the reader moves the slider. */
export function focusTime(step: number): number {
  const byStep = [60, 150, 240, 300, 360, 360, 360, 180];
  return byStep[Math.max(0, Math.min(step, 7))] ?? 0;
}

/** The time of the dot: the slider value (`live`) if there is one, else the focus of the step. */
export function timeFor(step: number, live: unknown): number {
  const raw = typeof live === "number" && Number.isFinite(live) ? live : focusTime(step);
  return Math.max(0, Math.min(raw, visibleEnd(step)));
}

/** The VU count (a real number) at second t: a straight line inside each stage. */
export function vusAt(stages: readonly Stage[], t: number): number {
  let start = START_VUS;
  let from = 0;
  for (const stage of stages) {
    if (t <= from + stage.seconds) return start + ((stage.target - start) * (t - from)) / stage.seconds;
    start = stage.target;
    from += stage.seconds;
  }
  return start;
}

/** The corner points of the line: (0 s, 1 VU), then the end of each stage. */
export function boundaryPoints(stages: readonly Stage[]): readonly { t: number; v: number }[] {
  const points = [{ t: 0, v: START_VUS }];
  let t = 0;
  for (const stage of stages) {
    t += stage.seconds;
    points.push({ t, v: stage.target });
  }
  return points;
}

/** Iterations so far: the area under the VU line (about 1 iteration a second for each VU). */
export function iterationsAt(stages: readonly Stage[], t: number): number {
  let sum = 0;
  let start = START_VUS;
  let from = 0;
  for (const stage of stages) {
    const upto = Math.min(t, from + stage.seconds);
    if (upto > from) {
      const end = start + ((stage.target - start) * (upto - from)) / stage.seconds;
      sum += ((start + end) / 2) * (upto - from);
    }
    start = stage.target;
    from += stage.seconds;
  }
  return Math.round(sum);
}

export function checksAt(stages: readonly Stage[], t: number): number {
  return iterationsAt(stages, t) * CHECKS_PER_ITERATION;
}

/** Share of checks that pass (%): all, except in the example steps 6 and 7 (index 5 and 6). */
export function passPercent(step: number): number {
  return step === 5 || step === 6 ? 100 - FAIL_PERCENT : 100;
}

/** The threshold `checks: ['rate>0.99']` is in the script from step 7 (index 6). */
export function thresholdActive(step: number): boolean {
  return step >= 6;
}

/** The threshold passes only when MORE than 99 % of the checks pass. */
export function thresholdPasses(percent: number): boolean {
  return percent > THRESHOLD_PERCENT;
}

export type Verdict = "running" | "passed" | "failed";

/** The result of the test: running to the end of stage 3, then the exit status of k6. */
export function verdict(step: number): Verdict {
  if (step < 3) return "running";
  if (thresholdActive(step) && !thresholdPasses(passPercent(step))) return "failed";
  return "passed";
}

export function formatNumber(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Seconds as m:ss. */
export function formatClock(t: number): string {
  const whole = Math.round(t);
  const s = whole % 60;
  return `${Math.floor(whole / 60)}:${s < 10 ? "0" : ""}${s}`;
}
