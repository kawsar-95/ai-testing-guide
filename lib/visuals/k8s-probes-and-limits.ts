/**
 * The data behind the "probes and limits" visual (components/visuals/K8sProbesAndLimitsStage.tsx).
 *
 * From the page (Kubernetes Operations): a probe fails after `failureThreshold` failures in a row
 * (default 3), it runs every `periodSeconds` (default 10), a failed readiness probe sets the Pod's
 * Ready condition to false (traffic stops, the container keeps running), a failed liveness probe
 * restarts the container, a startup probe holds back the other probes, and a container that goes
 * over its memory limit is stopped by the kernel (OOMKilled, exit code 137 in the page's run; the
 * page's memory example asks for 50 MiB, has a limit of 100 MiB and tries to allocate 250 MiB).
 *
 * Example numbers (not on the page): the 40 MiB the container uses before the memory step, and the
 * restart count of 2 after the second restart. The story of the seven steps is an illustration.
 * The chips and the stage take every number from these rules.
 */

/** How often a probe runs, in seconds (the page's default). */
export const PERIOD_SECONDS = 10;
/** How many failures in a row fail the check (the page's default). */
export const DEFAULT_THRESHOLD = 3;
export const MIN_THRESHOLD = 1;
export const MAX_THRESHOLD = 6;
/** Slots a probe row can show. */
export const SLOTS = MAX_THRESHOLD;

/** Memory numbers in MiB. request, limit and tries are from the page; example is an example number. */
export const MEMORY = { request: 50, limit: 100, tries: 250, example: 40, scale: 250 } as const;
/** The exit code of an OOMKilled container in the page's run. */
export const OOM_EXIT_CODE = 137;

export const STEP_COUNT = 7;

export type Outcome = "ok" | "fail" | "wait" | "empty" | "unused";
export type ProbeKind = "startup" | "readiness" | "liveness";

export function clampThreshold(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_THRESHOLD;
  return Math.max(MIN_THRESHOLD, Math.min(MAX_THRESHOLD, Math.round(value)));
}

/** Seconds from the first failed probe until Kubernetes acts: failureThreshold x periodSeconds. */
export function detectSeconds(threshold: number): number {
  return clampThreshold(threshold) * PERIOD_SECONDS;
}

const clampStep = (step: number) => Math.max(0, Math.min(STEP_COUNT - 1, Math.round(step)));

// What each probe shows at each of the seven steps.
const STARTUP: readonly ("wait" | "ok")[] = ["wait", "ok", "ok", "ok", "wait", "ok", "wait"];
const READINESS: readonly ("none" | "ok" | "fail")[] = ["none", "ok", "fail", "fail", "none", "ok", "none"];
const LIVENESS: readonly ("none" | "ok" | "fail")[] = ["none", "ok", "ok", "fail", "fail", "ok", "none"];

/** The cells of one probe row at a step. Startup has one cell; the others have SLOTS cells. */
export function rowFor(kind: ProbeKind, step: number, threshold: number): readonly Outcome[] {
  const s = clampStep(step);
  if (kind === "startup") return [STARTUP[s] ?? "wait"];
  const t = clampThreshold(threshold);
  const code = (kind === "readiness" ? READINESS : LIVENESS)[s] ?? "none";
  return Array.from({ length: SLOTS }, (_, i): Outcome => {
    if (i >= t) return "unused";
    if (code === "fail") return "fail";
    if (code === "ok") return i === 0 ? "ok" : "empty";
    return "empty";
  });
}

/** Failures in a row at a step (the larger of the two rows). */
export function failuresInRow(step: number, threshold: number): number {
  const count = (kind: ProbeKind) => rowFor(kind, step, threshold).filter((o) => o === "fail").length;
  return Math.max(count("readiness"), count("liveness"));
}

/** True when the Service sends traffic to the Pod (its Ready condition is true). */
export function trafficOn(step: number): boolean {
  return READINESS[clampStep(step)] === "ok";
}

/** Ready Pods behind the Service. */
export function readyPods(step: number): number {
  return trafficOn(step) ? 1 : 0;
}

const RESTARTS: readonly number[] = [0, 0, 0, 0, 1, 1, 2];
export function restarts(step: number): number {
  return RESTARTS[clampStep(step)] ?? 0;
}

/** True while the container is being restarted (steps 4 and 6). */
export function restarting(step: number): boolean {
  const s = clampStep(step);
  return s === 4 || s === 6;
}

/** Memory in MiB: what the container holds (`used`) and what it asks for (`wants`). */
export function memory(step: number): { used: number; wants: number } {
  const s = clampStep(step);
  if (s === 5) return { used: MEMORY.limit, wants: MEMORY.tries };
  if (s === 6) return { used: 0, wants: 0 };
  return { used: MEMORY.example, wants: MEMORY.example };
}

export function overLimit(step: number): boolean {
  return memory(step).wants > MEMORY.limit;
}
