/**
 * The data behind the AWS compute and storage visual (components/visuals/AwsComputeStorageStage.tsx).
 *
 * From the page (EC2 instance state changes): pending, running, stopping, stopped and terminated.
 * Only `running` is billed; while you hibernate, `stopping` is billed too. EBS volumes incur charges
 * regardless of the instance's state. A terminate deletes the root volume by default
 * (DeleteOnTermination) and preserves other EBS volumes.
 *
 * EXAMPLE NUMBERS (not on the page, not AWS prices): $0.02 an hour for compute, 50 GB of EBS at
 * $0.08 per GB-month, a 720-hour month, 10 hours of running before the stop and 10 after it.
 * The time the instance spends in `stopping` while hibernating is short, so it adds no hours here.
 */

export type StateName = "pending" | "running" | "stopping" | "stopped" | "terminated";

/** The state of the instance at each step of the visual. */
export const STATE_BY_STEP: readonly StateName[] = ["pending", "running", "stopping", "stopped", "running", "stopping", "terminated", "terminated"];

export const LAST_STEP = STATE_BY_STEP.length - 1;

/** Example: $0.02 an hour, as cents. */
export const COMPUTE_CENTS_PER_HOUR = 2;
/** Example: a 50 GB volume at $0.08 per GB-month. */
export const EBS_GB = 50;
export const EBS_CENTS_PER_GB_MONTH = 8;
export const MONTH_HOURS = 720;
/** Example: hours of running before the stop, and again after the start. */
export const RUN_HOURS_EACH = 10;

export const DEFAULT_STOPPED_HOURS = 240;
export const MAX_STOPPED_HOURS = 720;

const clampStep = (step: number): number => Math.max(0, Math.min(Math.round(step), LAST_STEP));

/** The slider value (hours the instance is stopped, and later the volume is forgotten). */
export function clampHours(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : DEFAULT_STOPPED_HOURS;
  return Math.max(0, Math.min(n, MAX_STOPPED_HOURS));
}

export function stateAt(step: number): StateName {
  return STATE_BY_STEP[clampStep(step)] ?? "pending";
}

/** Is the compute meter running? `running` is billed; `stopping` is billed while you hibernate (step 5). */
export function computeBilled(step: number): boolean {
  const s = clampStep(step);
  return stateAt(s) === "running" || s === 5;
}

export const isHibernating = (step: number): boolean => clampStep(step) === 5;

/** The root volume is deleted on terminate (default); step 7 shows a volume that was preserved. */
export const volumeExists = (step: number): boolean => clampStep(step) !== 6;
export const volumeKept = (step: number): boolean => clampStep(step) === 7;
export const volumeBilled = (step: number): boolean => volumeExists(step);

export function runningHours(step: number): number {
  const s = clampStep(step);
  if (s === 0) return 0;
  return s >= 4 ? RUN_HOURS_EACH * 2 : RUN_HOURS_EACH;
}

/** Hours the volume has existed (and so been billed) at a step. */
export function volumeHours(step: number, live: unknown): number {
  const s = clampStep(step);
  const stopped = clampHours(live);
  if (s === 0) return 0;
  if (s <= 2) return RUN_HOURS_EACH;
  if (s <= 6) return RUN_HOURS_EACH * 2 + stopped;
  return RUN_HOURS_EACH * 2 + stopped * 2;
}

export function computeCents(step: number): number {
  return runningHours(step) * COMPUTE_CENTS_PER_HOUR;
}

export function ebsCents(step: number, live: unknown): number {
  return Math.round((EBS_GB * EBS_CENTS_PER_GB_MONTH * volumeHours(step, live)) / MONTH_HOURS);
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** The biggest value either meter reaches, so both bars share one scale. */
export function peakCents(live: unknown): number {
  return Math.max(computeCents(LAST_STEP), ebsCents(LAST_STEP, live), 1);
}
