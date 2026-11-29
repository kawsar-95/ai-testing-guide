/**
 * The data behind the Kubernetes rolling-update visual
 * (components/visuals/K8sBasicsRollingUpdateStage.tsx).
 *
 * From the page: a Deployment rolls out a ReplicaSet and the ReplicaSet creates the Pods; the
 * ReplicaSet keeps the number of Pods equal to replicas; a rollout starts if and only if the Pod
 * template (.spec.template) changes (for example the image); scaling does not start a rollout;
 * in a rollout a new ReplicaSet is created and scaled up while the old one is scaled down.
 * The tutorial's run: 3 replicas, nginx:1.14.2 then nginx:1.16.1, ReplicaSet hashes 54fd4d6d4c
 * (old) and 76df5b8bb8 (new), `kubectl scale ... --replicas=5` gave 5/5.
 *
 * EXAMPLE NUMBERS (not on the page): the Pod counts in the middle of the rollout (steps 4 and 5),
 * the order of the Pods in a scale-up, and the one Pod that is replaced in step 2 are a sample
 * model. The page gives only the default limits (at least 75% up, at most 125% up).
 */

/** "image": change the image (the Pod template). "replicas": change .spec.replicas only. */
export type Mode = "image" | "replicas";

export type PodState = "ready" | "starting";

/** replicas in the page's Deployment. */
export const REPLICAS = 3;
/** The page's `kubectl scale ... --replicas=5`. */
export const SCALE_TO = 5;
export const MAX_PODS = 5;
export const OLD_IMAGE = "nginx:1.14.2";
export const NEW_IMAGE = "nginx:1.16.1";
export const OLD_HASH = "54fd4d6d4c";
export const NEW_HASH = "76df5b8bb8";
export const LAST_STEP = 6;

/** "R" is a ready Pod, "S" a Pod that is starting. */
function pods(code: string): readonly PodState[] {
  return Array.from(code, (c) => (c === "R" ? "ready" : "starting"));
}

/** Pods of the old and the new ReplicaSet at each step (example numbers for steps 4 and 5). */
const IMAGE_PODS: readonly (readonly [string, string])[] = [
  ["", ""],
  ["RRR", ""],
  ["RRS", ""],
  ["RRR", ""],
  ["RRR", "S"],
  ["R", "RRS"],
  ["", "RRR"],
];

const REPLICAS_PODS: readonly (readonly [string, string])[] = [
  ["", ""],
  ["RRR", ""],
  ["RRS", ""],
  ["RRR", ""],
  ["RRRSS", ""],
  ["RRRRS", ""],
  ["RRRRR", ""],
];

export type Scene = {
  desired: number;
  /** The image in the Pod template of the spec. */
  image: string;
  templateChanged: boolean;
  oldExists: boolean;
  newExists: boolean;
  oldPods: readonly PodState[];
  newPods: readonly PodState[];
  ready: number;
  total: number;
  replicaSets: number;
};

function clampStep(step: number): number {
  return Math.max(0, Math.min(LAST_STEP, Math.floor(step)));
}

/** Rollout if and only if the Pod template changes. Scaling reuses the first ReplicaSet. */
export function startsRollout(mode: Mode): boolean {
  return mode === "image";
}

export function sceneFor(step: number, mode: Mode): Scene {
  const s = clampStep(step);
  const [o, n] = (mode === "image" ? IMAGE_PODS : REPLICAS_PODS)[s] ?? ["", ""];
  const oldPods = pods(o);
  const newPods = pods(n);
  const templateChanged = startsRollout(mode) && s >= 3;
  const oldExists = s >= 1;
  const newExists = startsRollout(mode) && s >= 4;
  const all = [...oldPods, ...newPods];
  return {
    desired: mode === "replicas" && s >= 3 ? SCALE_TO : REPLICAS,
    image: templateChanged ? NEW_IMAGE : OLD_IMAGE,
    templateChanged,
    oldExists,
    newExists,
    oldPods,
    newPods,
    ready: all.filter((p) => p === "ready").length,
    total: all.length,
    replicaSets: (oldExists ? 1 : 0) + (newExists ? 1 : 0),
  };
}

/** The number of ReplicaSets at the end of the lesson: 2 after an image change, 1 after a scale. */
export function finalReplicaSets(mode: Mode): number {
  return sceneFor(LAST_STEP, mode).replicaSets;
}
