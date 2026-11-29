/**
 * The data behind the Clustering visual (components/visuals/ClusteringStage.tsx).
 *
 * From the page: quorum is a majority of the cluster's nodes. In a 5-node cluster that splits
 * into 3 and 2 nodes, the 3 keep quorum. In a 6-node cluster that splits into 3 and 3, neither
 * side has quorum and Pacemaker stops all resources by default. Kubernetes waits 5 minutes by
 * default before the first Pod eviction. The sizes 3, 4 and 7 are example numbers: the slider
 * uses the same rule (majority) for them.
 */

export const MIN_NODES = 3;
export const MAX_NODES = 7;
export const DEFAULT_NODES = 5;
/** The default Kubernetes wait before the first Pod eviction, in minutes (from the page). */
export const EVICTION_WAIT_MIN = 5;
/** The visual has 7 steps: 0 heartbeats ... 6 fencing off. */
export const LAST_STEP = 6;

export function clampNodes(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : DEFAULT_NODES;
  return Math.max(MIN_NODES, Math.min(MAX_NODES, v));
}

/** Quorum is a majority: floor(N / 2) + 1. */
export function quorumNeeded(n: number): number {
  return Math.floor(n / 2) + 1;
}

/** The network splits the cluster as evenly as it can: 5 -> 3 and 2, 6 -> 3 and 3. */
export function splitSizes(n: number): { left: number; right: number } {
  return { left: Math.ceil(n / 2), right: Math.floor(n / 2) };
}

export function hasQuorum(size: number, n: number): boolean {
  return size >= quorumNeeded(n);
}

export function leftHasQuorum(n: number): boolean {
  return hasQuorum(splitSizes(n).left, n);
}

export function rightHasQuorum(n: number): boolean {
  return hasQuorum(splitSizes(n).right, n);
}

/** How many sides of the split have quorum: 1 for an odd cluster, 0 for an even 50/50 split. */
export function sidesWithQuorum(n: number): number {
  return (leftHasQuorum(n) ? 1 : 0) + (rightHasQuorum(n) ? 1 : 0);
}

/** What the stage draws at a step, for a cluster of n nodes. */
export type Scene = {
  linkUp: boolean;
  /** The first node on the left is down (step 1). */
  failedFirst: boolean;
  /** Index of the left node that runs the service, or -1. */
  serviceLeft: number;
  /** Index of the right node that runs the service, or -1. */
  serviceRight: number;
  showCounts: boolean;
  showQuorumStatus: boolean;
  /** The nodes of the right side are powered off by fencing (step 5, odd cluster). */
  rightOff: boolean;
  fencing: "none" | "on" | "off";
};

export function sceneAt(step: number, n: number): Scene {
  const s = Math.max(0, Math.min(step, LAST_STEP));
  const left = leftHasQuorum(n);
  const right = rightHasQuorum(n);
  const split = s >= 2;
  const decided = s === 4 || s === 5;
  let serviceLeft = s === 0 ? 0 : 1;
  let serviceRight = -1;
  if (split && s <= 3) serviceRight = 0;
  if (decided) {
    if (!left) serviceLeft = -1;
    if (right) serviceRight = 0;
  }
  if (s === 6) serviceRight = 0;
  return {
    linkUp: !split,
    failedFirst: s === 1,
    serviceLeft,
    serviceRight,
    showCounts: s >= 3,
    showQuorumStatus: s >= 3,
    rightOff: s === 5 && left && !right,
    fencing: s === 5 ? "on" : s === 6 ? "off" : "none",
  };
}

/** Copies of the service that run at a step. */
export function copiesRunning(step: number, n: number): number {
  const sc = sceneAt(step, n);
  return (sc.serviceLeft >= 0 ? 1 : 0) + (sc.serviceRight >= 0 ? 1 : 0);
}

/** Node names: A, B, C ... Left side first. */
export function nodeName(index: number): string {
  return String.fromCharCode(65 + index);
}
