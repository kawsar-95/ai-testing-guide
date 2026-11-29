/**
 * Rules and numbers of the "From kubectl to a running Pod" visual.
 *
 * From the page (Kubernetes Architecture): the scheduler picks a node in 2 steps, filtering then
 * scoring; the node condition Ready is Unknown when the node controller has not heard from the
 * node in the last node-monitor-grace-period (default 50 seconds); heartbeats are updates to a
 * Lease in kube-node-lease.
 *
 * EXAMPLE NUMBERS (not on the page, labelled "example numbers" in the captions): the 4 nodes,
 * which of them fail the filter, the scores 72 and 58, and the silence times of the steps.
 */

export const GRACE_SECONDS = 50;
export const MAX_SILENCE_SECONDS = 90;
/** The step where the kubelet's heartbeats start (the silence slider works from here). */
export const HEARTBEAT_STEP = 5;

export type ExampleNode = { id: string; passesFilter: boolean; score: number };

/** Example numbers: node-a does not match the nodeSelector, node-d has no room. */
export const NODES: readonly ExampleNode[] = [
  { id: "node-a", passesFilter: false, score: 0 },
  { id: "node-b", passesFilter: true, score: 72 },
  { id: "node-c", passesFilter: true, score: 58 },
  { id: "node-d", passesFilter: false, score: 0 },
];

export function feasibleNodes(): readonly ExampleNode[] {
  return NODES.filter((n) => n.passesFilter);
}

/** Scoring ranks only the nodes that passed the filter; the highest score wins. */
export function bestNode(): ExampleNode {
  return feasibleNodes().reduce((a, b) => (b.score > a.score ? b : a));
}

export type PodPhase = "none" | "Pending" | "Running";

/** The Pod does not exist at step 0, is stored as Pending at steps 1-3, and runs once the kubelet starts it. */
export function podPhase(step: number): PodPhase {
  if (step < 1) return "none";
  return step < 4 ? "Pending" : "Running";
}

/** Example numbers: the silence a step shows when the reader has not moved the slider yet. */
export function defaultSilence(step: number): number {
  if (step === 6) return 30;
  if (step >= 7) return 60;
  return 0;
}

/** The silence in seconds at a step. `live` is the slider value (a number) or undefined. */
export function silenceFor(step: number, live: unknown): number {
  if (step < HEARTBEAT_STEP) return 0;
  if (typeof live === "number" && Number.isFinite(live)) return Math.min(MAX_SILENCE_SECONDS, Math.max(0, Math.round(live)));
  return defaultSilence(step);
}

export type ReadyCondition = "True" | "Unknown";

/** Ready turns Unknown only when the silence is longer than the grace period. */
export function readyFor(silence: number): ReadyCondition {
  return silence > GRACE_SECONDS ? "Unknown" : "True";
}

/** Seconds left of the grace period (0 when it has run out). */
export function graceLeft(silence: number): number {
  return Math.max(0, GRACE_SECONDS - silence);
}
