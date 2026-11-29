/**
 * The data behind the single-server visual (components/visuals/SingleServerStage.tsx).
 *
 * From the page: one machine runs Nginx, the backend app, MySQL, the uploaded files, the logs and
 * the background jobs (cron). For 200 to 500 students this is fine. With 5,000 to 10,000 visitors
 * the CPU and RAM fill, the database slows, downloads and logins fight for the same CPU, disk and
 * network, and in the worst case the whole system goes down at once (a single point of failure).
 *
 * EXAMPLE NUMBERS (not on the page): the capacity of 5,000 visitors for the CPU, 4,500 for the RAM,
 * the disk formula and the login times. The page gives only the ranges above. The chips and the
 * stage take every number from these rules.
 */

export type PartId = "nginx" | "app" | "mysql" | "files" | "logs" | "cron";

export const PART_IDS: readonly PartId[] = ["nginx", "app", "mysql", "files", "logs", "cron"];

export const MIN_VISITORS = 200;
export const MAX_VISITORS = 10000;
export const VISITOR_STEP = 100;

/** Example: visitors at which the CPU is full. */
export const CPU_CAPACITY = 5000;
/** Example: visitors at which the RAM is full. */
export const RAM_CAPACITY = 4500;
/** From the page: 200 to 500 students is calm. */
export const CALM_MAX = 500;

/** Example start value of the slider at each step (the page's own ranges). */
const VISITORS_BY_STEP: readonly number[] = [300, 300, 5000, 5000, 7500, 10000, 10000];

export const FIRST_FAIL_STEP = 5;
export const DOWNLOAD_STEP = 4;
export const BUSY_STEP = 3;

export function clampVisitors(v: number): number {
  if (!Number.isFinite(v)) return MIN_VISITORS;
  return Math.max(MIN_VISITORS, Math.min(MAX_VISITORS, Math.round(v)));
}

/** The visitors at a step: the slider value if the user moved it, else the example for the step. */
export function visitorsFor(step: number, live: unknown): number {
  if (typeof live === "number") return clampVisitors(live);
  const i = Math.max(0, Math.min(step, VISITORS_BY_STEP.length - 1));
  return VISITORS_BY_STEP[i] ?? MIN_VISITORS;
}

export function cpuPct(v: number): number {
  return Math.round(Math.min(1, v / CPU_CAPACITY) * 100);
}

export function ramPct(v: number): number {
  return Math.round(Math.min(1, v / RAM_CAPACITY) * 100);
}

/** Example: the disk is busier when big downloads run (step 4 and later). */
export function diskPct(step: number, v: number): number {
  const load = Math.min(1, v / CPU_CAPACITY);
  const span = step >= DOWNLOAD_STEP ? 80 : 40;
  return Math.min(100, Math.round(20 + load * span));
}

/** All parts share the box: when the CPU is full at step 5 or later, the server is down. */
export function isDown(step: number, v: number): boolean {
  return step >= FIRST_FAIL_STEP && cpuPct(v) >= 100;
}

export function featuresUp(step: number, v: number): number {
  return isDown(step, v) ? 0 : PART_IDS.length;
}

/** Example login time in ms. Downloads at the same time make it slower. */
export function loginMs(step: number, v: number): number {
  const load = Math.min(1, v / CPU_CAPACITY);
  const factor = step >= DOWNLOAD_STEP ? 5 : 1;
  return Math.round(80 * (1 + load * factor));
}

export type PartState = "ok" | "busy" | "down";

/** Which parts fight for the shared CPU at a step, once the load is high. */
export function busyParts(step: number): readonly PartId[] {
  if (step >= DOWNLOAD_STEP) return ["nginx", "app", "mysql", "files"];
  if (step >= BUSY_STEP) return ["nginx", "app", "mysql"];
  return [];
}

export function partState(id: PartId, step: number, v: number): PartState {
  if (isDown(step, v)) return "down";
  if (cpuPct(v) >= 60 && busyParts(step).includes(id)) return "busy";
  return "ok";
}

export type Gauge = "ok" | "warm" | "hot";
export function gaugeLevel(pct: number): Gauge {
  return pct >= 90 ? "hot" : pct >= 60 ? "warm" : "ok";
}
