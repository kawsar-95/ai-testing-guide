/**
 * The data behind the performance-test-types visual (components/visuals/K6PerformanceTestTypesStage.tsx).
 *
 * The page gives goals, load shapes and durations for each type (capacity/breakpoint, load, stress,
 * spike, soak, volume). It gives NO numbers for one system. Every number below is an EXAMPLE:
 * the limit of 300 VUs, the normal load of 200 VUs, the 400 and 500 VU peaks, the 10 VUs and
 * 50 GB of the volume test, and the memory model (40% at the start, 6% more every hour).
 * The chips and the stage take every number from here.
 */

/** Example: how many VUs the system handles at an acceptable level (its capacity). */
export const CAPACITY_VUS = 300;
/** Example: the load of a typical day (the load test). */
export const NORMAL_VUS = 200;
/** Example: the stress peak, 100% above the normal load (the page says "a few percent, or 50 to 100 percent"). */
export const STRESS_VUS = 400;
/** Example: the size of the spike. */
export const SPIKE_VUS = 500;
/** Example: a volume test needs few users but a lot of data. */
export const VOLUME_VUS = 10;
export const VOLUME_GB = 50;

/** Example memory model: the share of memory used at the start, and the leak for each minute (6% per hour). */
export const MEM_START = 40;
export const MEM_PER_MIN = 0.1;
export const MEM_FULL = 100;

/** The run lengths of the slider, in minutes (1 min to 12 h). */
export const DURATIONS_MIN: readonly number[] = [1, 10, 30, 60, 180, 360, 720];
export const DEFAULT_DURATION_INDEX = 1;

export function clampIndex(i: unknown): number {
  const n = typeof i === "number" && Number.isFinite(i) ? Math.round(i) : DEFAULT_DURATION_INDEX;
  return Math.max(0, Math.min(DURATIONS_MIN.length - 1, n));
}

export function durationMinutes(index: unknown): number {
  return DURATIONS_MIN[clampIndex(index)] ?? 10;
}

export function durationLabel(minutes: number): string {
  return minutes >= 60 ? `${minutes / 60} h` : `${minutes} min`;
}

/** Memory used (%) after a run of `minutes` at normal load. It stops at 100 (the process runs out). */
export function memoryPct(minutes: number): number {
  return Math.min(MEM_FULL, Math.round(MEM_START + MEM_PER_MIN * minutes));
}

export function memoryFull(minutes: number): boolean {
  return memoryPct(minutes) >= MEM_FULL;
}

/** The minute where memory is full (here 600 min, 10 hours). */
export const MEM_FULL_MINUTES = Math.ceil((MEM_FULL - MEM_START) / MEM_PER_MIN);

export type MemLevel = "low" | "high" | "full";
export function memLevel(pct: number): MemLevel {
  return pct >= MEM_FULL ? "full" : pct >= 75 ? "high" : "low";
}

export const STEP_COUNT = 7;

function stepIndex(step: number): number {
  return Math.max(0, Math.min(STEP_COUNT - 1, Math.round(step)));
}

/** The highest number of VUs of the test at a step: load, capacity, stress, spike, soak, soak, volume. */
export function peakVus(step: number): number {
  return [NORMAL_VUS, CAPACITY_VUS, STRESS_VUS, SPIKE_VUS, NORMAL_VUS, NORMAL_VUS, VOLUME_VUS][stepIndex(step)] ?? NORMAL_VUS;
}

/** The peak as a share of the capacity, in percent. */
export function ofLimitPct(step: number): number {
  return Math.round((peakVus(step) / CAPACITY_VUS) * 100);
}

export type Verdict = "ok" | "limit" | "overload" | "memory";

/** What the system shows at a step. `index` is the slider position (run length of a soak test). */
export function verdictFor(step: number, index: unknown): Verdict {
  const s = stepIndex(step);
  if (s === 1) return "limit";
  if (s === 2 || s === 3) return "overload";
  if (s === 4 || s === 5) return memoryFull(durationMinutes(index)) ? "memory" : "ok";
  return "ok";
}

export type Point = { t: number; v: number };

/** The load shape of a step: time (0 to 1) and VUs. Empty for the volume test (its size is data, not users). */
export function shapeFor(step: number): readonly Point[] {
  switch (stepIndex(step)) {
    case 0:
      // ramp up (10% of the time), hold the average, ramp down
      return [{ t: 0, v: 0 }, { t: 0.1, v: NORMAL_VUS }, { t: 0.9, v: NORMAL_VUS }, { t: 1, v: 0 }];
    case 1:
      // ramps up until the system fails
      return [{ t: 0, v: 0 }, { t: 0.8, v: CAPACITY_VUS }];
    case 2:
      // higher than the load test, with a longer ramp-up
      return [{ t: 0, v: 0 }, { t: 0.25, v: STRESS_VUS }, { t: 0.75, v: STRESS_VUS }, { t: 1, v: 0 }];
    case 3:
      // a very fast ramp-up to a very high load, a brief plateau
      return [{ t: 0, v: 0 }, { t: 0.3, v: 0 }, { t: 0.33, v: SPIKE_VUS }, { t: 0.43, v: SPIKE_VUS }, { t: 0.46, v: 0 }, { t: 1, v: 0 }];
    case 4:
    case 5:
      // like the load test, with a much longer plateau
      return [{ t: 0, v: 0 }, { t: 0.06, v: NORMAL_VUS }, { t: 0.94, v: NORMAL_VUS }, { t: 1, v: 0 }];
    default:
      return [];
  }
}

export const SLIDER_MAX_MIN = DURATIONS_MIN[DURATIONS_MIN.length - 1] ?? 720;

/** The memory line of a soak test over the 12 hours of the slider: time (0 to 1) and memory (%). */
export function memoryCurve(): readonly Point[] {
  return [
    { t: 0, v: MEM_START },
    { t: MEM_FULL_MINUTES / SLIDER_MAX_MIN, v: MEM_FULL },
    { t: 1, v: MEM_FULL },
  ];
}

type Text = { en: string; bn: string };

/** The name of the test at each step. */
export const NAMES: readonly Text[] = [
  { en: "Load test", bn: "লোড টেস্ট" },
  { en: "Capacity test", bn: "ক্যাপাসিটি টেস্ট" },
  { en: "Stress test", bn: "স্ট্রেস টেস্ট" },
  { en: "Spike test", bn: "স্পাইক টেস্ট" },
  { en: "Soak test", bn: "সোক টেস্ট" },
  { en: "Soak test", bn: "সোক টেস্ট" },
  { en: "Volume test", bn: "ভলিউম টেস্ট" },
];

/** The load shape in a few words (the page's own words). */
export const SHAPES: readonly Text[] = [
  { en: "ramp · hold · down", bn: "ওঠা · স্থির · নামা" },
  { en: "ramp until it fails", bn: "ফেইল পর্যন্ত ওঠে" },
  { en: "higher, longer ramp", bn: "আরও উঁচু, লম্বা" },
  { en: "very fast ramp", bn: "খুব দ্রুত ওঠে" },
  { en: "much longer plateau", bn: "অনেক লম্বা plateau" },
  { en: "much longer plateau", bn: "অনেক লম্বা plateau" },
  { en: "size of the data", bn: "ডেটার আকার" },
];

/** How long the test lasts, from the page's table. */
export const DURATIONS: readonly Text[] = [
  { en: "5 to 60 min", bn: "৫ থেকে ৬০ মিনিট" },
  { en: "as long as needed", bn: "যতক্ষণ দরকার" },
  { en: "5 to 60 min", bn: "৫ থেকে ৬০ মিনিট" },
  { en: "a few minutes", bn: "কয়েক মিনিট" },
  { en: "hours", bn: "কয়েক ঘণ্টা" },
  { en: "hours", bn: "কয়েক ঘণ্টা" },
  { en: "depends on the data", bn: "ডেটার উপর নির্ভর" },
];

export function nameFor(step: number): Text {
  return NAMES[stepIndex(step)] ?? NAMES[0]!;
}
export function shapeLabel(step: number): Text {
  return SHAPES[stepIndex(step)] ?? SHAPES[0]!;
}
export function durationText(step: number): Text {
  return DURATIONS[stepIndex(step)] ?? DURATIONS[0]!;
}
