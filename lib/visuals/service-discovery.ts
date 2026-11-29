/**
 * The data behind the service-discovery visual (components/visuals/ServiceDiscoveryStage.tsx).
 *
 * From the page: a new instance registers itself in the catalog with its IP address and port.
 * A new Consul check starts as critical, so an unverified instance stays out of the pool. A health
 * check keeps dead instances off the list. A removed instance no longer gets requests. The caller
 * asks for the service by its name (results-api) and not by an address. The page's own example:
 * `results-api` has three instances, and a CI job posts to the name.
 *
 * EXAMPLE NUMBERS (not on the page, a sample model): the CI job makes 6 calls a second, spread over
 * the 3 instances (2 calls a second for each one); the check interval is a slider from 1 to 60 s,
 * starting at 10 s; the addresses 10.0.0.11 to 10.0.0.13. The wrong-call window is the worst case:
 * the instance crashes right after a check, so the next check comes one full interval later.
 */

export type InstanceId = "a" | "b" | "c";

export const INSTANCE_IDS: readonly InstanceId[] = ["a", "b", "c"];

/** How many instances `results-api` has in the page's example. */
export const POOL_SIZE = 3;

/** Example addresses. */
export const ADDRESS: Readonly<Record<InstanceId, string>> = { a: "10.0.0.11", b: "10.0.0.12", c: "10.0.0.13" };

/** Example: calls a second from the CI job, spread over the instances. */
export const CALLS_PER_SECOND = 6;
export const CALLS_PER_INSTANCE_PER_SECOND = CALLS_PER_SECOND / POOL_SIZE;

export const INTERVAL_MIN = 1;
export const INTERVAL_MAX = 60;
export const INTERVAL_DEFAULT = 10;

/** The number of steps of the visual. */
export const STEP_COUNT = 8;

export type CheckState = "none" | "critical" | "passing";

export type InstanceState = {
  /** The process really runs. */
  alive: boolean;
  /** The registry has an entry for it. */
  listed: boolean;
  /** What the registry thinks of it. */
  check: CheckState;
  /** True for the instance that replaced the crashed one. */
  fresh: boolean;
};

export type Scene = {
  instances: Readonly<Record<InstanceId, InstanceState>>;
  /** The instance the CI job calls, or null before it calls. */
  target: InstanceId | null;
  /** The CI job has asked the registry. */
  asked: boolean;
  /** Which way the registry link goes at this step: the instance registers, or the registry checks. */
  linkMode: "register" | "check" | "idle";
};

const ok: InstanceState = { alive: true, listed: true, check: "passing", fresh: false };
const pending: InstanceState = { alive: true, listed: true, check: "critical", fresh: false };
/** Crashed, but the registry still lists it as passing: the check has not run yet. */
const stale: InstanceState = { alive: false, listed: true, check: "passing", fresh: false };
const removed: InstanceState = { alive: false, listed: false, check: "none", fresh: false };

/** What is true at each step (0 to 7). Instance "b" is the one that crashes. */
export function sceneFor(step: number): Scene {
  const s = Math.max(0, Math.min(Math.floor(step) || 0, STEP_COUNT - 1));
  switch (s) {
    case 0:
      return { instances: { a: pending, b: pending, c: pending }, target: null, asked: false, linkMode: "register" };
    case 1:
      return { instances: { a: ok, b: ok, c: ok }, target: null, asked: false, linkMode: "check" };
    case 2:
      return { instances: { a: ok, b: ok, c: ok }, target: null, asked: true, linkMode: "idle" };
    case 3:
      return { instances: { a: ok, b: ok, c: ok }, target: "b", asked: true, linkMode: "idle" };
    case 4:
      return { instances: { a: ok, b: stale, c: ok }, target: "b", asked: true, linkMode: "idle" };
    case 5:
      return { instances: { a: ok, b: removed, c: ok }, target: "c", asked: true, linkMode: "idle" };
    case 6:
      return { instances: { a: ok, b: { ...pending, fresh: true }, c: ok }, target: "c", asked: true, linkMode: "register" };
    default:
      return { instances: { a: ok, b: { ...stale, fresh: true }, c: ok }, target: "b", asked: true, linkMode: "idle" };
  }
}

/** The interval of the slider, as a whole number inside the range. */
export function clampInterval(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : INTERVAL_DEFAULT;
  return Math.max(INTERVAL_MIN, Math.min(INTERVAL_MAX, n));
}

/** Instances the registry lists as passing: the ones a caller may get. */
export function poolSize(step: number): number {
  return INSTANCE_IDS.filter((id) => {
    const i = sceneFor(step).instances[id];
    return i.listed && i.check === "passing";
  }).length;
}

/** Instances that really run. */
export function aliveCount(step: number): number {
  return INSTANCE_IDS.filter((id) => sceneFor(step).instances[id].alive).length;
}

/** Seconds the registry may keep listing a crashed instance (worst case: one full interval). */
export function wrongWindowSeconds(interval: number): number {
  return clampInterval(interval);
}

/** Calls that fail while the dead instance is still listed. */
export function deadCalls(interval: number): number {
  return Math.round(CALLS_PER_INSTANCE_PER_SECOND * wrongWindowSeconds(interval));
}

/** Failed calls seen so far at a step: none before the crash, one second of them at the crash, all after. */
export function deadCallsSoFar(step: number, interval: number): number {
  if (step < 4) return 0;
  if (step === 4) return Math.round(CALLS_PER_INSTANCE_PER_SECOND);
  return deadCalls(interval);
}
