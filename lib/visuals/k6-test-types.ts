/**
 * The data behind the k6 test types visual (components/visuals/K6TestTypesStage.tsx).
 *
 * The page gives one `stages` list for each type and says that every number is an example.
 * The stage lists below are the page's own: smoke 3 VUs for 10 s; load 5 m / 30 m / 5 m at 100;
 * stress 10 m / 30 m / 5 m at 200; spike 2 m up to 2000 and 1 m down; soak 5 m / 8 h / 5 m at 100;
 * breakpoint ramping-arrival-rate from 10 to 20000 iterations/s over 2 h.
 *
 * NOT on the page (example numbers): the capacity of the system (500 VUs, 12000 iterations/s)
 * and where the breakpoint test stops. The chips and the stage take every number from here.
 */

export type TestType = "smoke" | "load" | "stress" | "spike" | "soak" | "breakpoint";

export const TEST_TYPES: readonly TestType[] = ["smoke", "load", "stress", "spike", "soak", "breakpoint"];

export type Stage = { readonly seconds: number; readonly target: number };
export type Point = { readonly t: number; readonly v: number };

/** Example: how many VUs the system can carry before it fails. */
export const CAPACITY_VUS = 500;
/** Example: how many iterations/s the system can carry before a threshold fails. */
export const CAPACITY_RATE = 12000;
/** The target of the breakpoint test on the page, in iterations/s. */
export const BREAKPOINT_TARGET = 20000;
export const BREAKPOINT_START = 10;
export const BREAKPOINT_SECONDS = 7200;

/** The `stages` of each type (the smoke test uses `vus` and `duration`, so it has one flat stage). */
export const PLANS: Readonly<Record<TestType, { start: number; stages: readonly Stage[] }>> = {
  smoke: { start: 3, stages: [{ seconds: 10, target: 3 }] },
  load: { start: 0, stages: [{ seconds: 300, target: 100 }, { seconds: 1800, target: 100 }, { seconds: 300, target: 0 }] },
  stress: { start: 0, stages: [{ seconds: 600, target: 200 }, { seconds: 1800, target: 200 }, { seconds: 300, target: 0 }] },
  spike: { start: 0, stages: [{ seconds: 120, target: 2000 }, { seconds: 60, target: 0 }] },
  soak: { start: 0, stages: [{ seconds: 300, target: 100 }, { seconds: 28800, target: 100 }, { seconds: 300, target: 0 }] },
  breakpoint: { start: BREAKPOINT_START, stages: [{ seconds: BREAKPOINT_SECONDS, target: BREAKPOINT_TARGET }] },
};

/** The breakpoint test stops when a threshold fails. Example: that happens at the capacity rate. */
export const BREAKPOINT_ABORT_SECONDS = Math.round(
  ((CAPACITY_RATE - BREAKPOINT_START) / (BREAKPOINT_TARGET - BREAKPOINT_START)) * BREAKPOINT_SECONDS,
);

export function isRate(type: TestType): boolean {
  return type === "breakpoint";
}

export function capacity(type: TestType): number {
  return isRate(type) ? CAPACITY_RATE : CAPACITY_VUS;
}

/** The curve of a type, as (time in s, load) points. The breakpoint curve stops where the test stops. */
export function points(type: TestType): readonly Point[] {
  const plan = PLANS[type];
  if (type === "breakpoint") {
    return [
      { t: 0, v: BREAKPOINT_START },
      { t: BREAKPOINT_ABORT_SECONDS, v: CAPACITY_RATE },
    ];
  }
  const out: Point[] = [{ t: 0, v: plan.start }];
  let t = 0;
  for (const s of plan.stages) {
    t += s.seconds;
    out.push({ t, v: s.target });
  }
  return out;
}

export function durationSeconds(type: TestType): number {
  return type === "breakpoint" ? BREAKPOINT_ABORT_SECONDS : PLANS[type].stages.reduce((sum, s) => sum + s.seconds, 0);
}

/** The highest load the test reaches. */
export function peak(type: TestType): number {
  return Math.max(...points(type).map((p) => p.v));
}

/** The peak as a share of the example capacity, in percent. */
export function percentOfCapacity(type: TestType): number {
  return Math.round((peak(type) / capacity(type)) * 100);
}

export type ServerState = "fine" | "strained" | "failing";

/**
 * Example rule: failing at or above capacity, strained from 40 % up. A soak test stays at a normal
 * load, but the page says it finds leaks and slow decay after hours, so it is shown as strained.
 */
export function serverState(type: TestType): ServerState {
  const pct = percentOfCapacity(type);
  if (pct >= 100) return "failing";
  if (pct >= 40 || type === "soak") return "strained";
  return "fine";
}

/** Which test type each step of the visual shows first. The last step shows all six shapes. */
export const STEP_TYPES: readonly TestType[] = ["smoke", "load", "stress", "spike", "soak", "breakpoint", "load"];

export function typeAtStep(step: number): TestType {
  return STEP_TYPES[Math.max(0, Math.min(step, STEP_TYPES.length - 1))] ?? "load";
}

export function asTestType(live: unknown, step: number): TestType {
  return typeof live === "string" && (TEST_TYPES as readonly string[]).includes(live) ? (live as TestType) : typeAtStep(step);
}

/** A time in plain units: "10 s", "40 min", "8 h 10 min". */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 120) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** The same time with Bangla unit words, for labels drawn on the stage. */
export function formatDurationBn(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 120) return `${minutes} মিনিট`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} ঘণ্টা` : `${h} ঘণ্টা ${m} মিনিট`;
}

/** The k6 way to write a duration: "10s", "5m", "8h". */
function k6Duration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds % 3600 === 0) return `${seconds / 3600}h`;
  return `${Math.round(seconds / 60)}m`;
}

/** The only part of the script that changes from one type to the next. */
export function optionsText(type: TestType): string {
  if (type === "smoke") return "vus: 3, duration: '10s'";
  if (type === "breakpoint") return "ramping-arrival-rate: 10 → 20000/s, '2h'";
  return "stages: " + PLANS[type].stages.map((s) => `${k6Duration(s.seconds)}→${s.target}`).join(" · ");
}

/** The load axis: the breakpoint axis is linear, the VU axis is squeezed (square root) so 3 and 2000 both show. */
export function axisMax(type: TestType): number {
  return isRate(type) ? BREAKPOINT_TARGET : 2000;
}

export function axisFraction(type: TestType, value: number): number {
  const f = Math.max(0, Math.min(1, value / axisMax(type)));
  return isRate(type) ? f : Math.sqrt(f);
}

/** The stage boundaries of a type, in seconds, for the labels under the chart. */
export function segments(type: TestType): readonly { from: number; to: number }[] {
  if (type === "breakpoint") return [{ from: 0, to: BREAKPOINT_ABORT_SECONDS }];
  const out: { from: number; to: number }[] = [];
  let t = 0;
  for (const s of PLANS[type].stages) {
    out.push({ from: t, to: t + s.seconds });
    t += s.seconds;
  }
  return out;
}
