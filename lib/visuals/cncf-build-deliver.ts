/**
 * The data behind the Helm visual (components/visuals/CncfBuildDeliverStage.tsx).
 *
 * From the page: the default replicaCount in values.yaml is 1 (image nginx:1.16.0), `--set replicaCount=3`
 * gives 3, `helm template` prints a "# Source:" line for 4 templates, `helm lint` with replicaCount=0
 * prints 2 [ERROR] lines (the tutorial's own schema asks for at least 1), after a first `helm install` the
 * release number is 1, each upgrade or rollback adds 1, and a rolled back release gets a NEW number.
 * Example numbers (not from the page): the slider range 0 to 5. The default of the slider is 3, the
 * value that the page uses with --set.
 */

export const DEFAULT_REPLICAS = 1;
export const SET_DEFAULT = 3;
export const MIN_VALID_REPLICAS = 1;
export const SLIDER_MIN = 0;
/** Example number: the top of the slider. */
export const SLIDER_MAX = 5;
export const RENDERED_OBJECTS = 4;
export const LINT_ERRORS_WHEN_INVALID = 2;
export const IMAGE = "nginx:1.16.0";

export type RevisionKind = "install" | "upgrade" | "rollback";
export type Revision = { rev: number; replicas: number; kind: RevisionKind; copyOf?: number };

/** Keep the slider value an integer in range. */
export function clampReplicas(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : SET_DEFAULT;
  return Math.max(SLIDER_MIN, Math.min(SLIDER_MAX, n));
}

/** The chart schema (the tutorial's own) asks for replicaCount of at least 1. */
export function isValid(replicas: number): boolean {
  return replicas >= MIN_VALID_REPLICAS;
}

export function lintErrors(replicas: number): number {
  return isValid(replicas) ? 0 : LINT_ERRORS_WHEN_INVALID;
}

/** Objects that `helm template` prints at a step (0 to 6). It starts at step 2. A failed render prints none. */
export function renderedObjects(step: number, replicas: number): number {
  if (step < 2) return 0;
  return isValid(replicas) ? RENDERED_OBJECTS : 0;
}

/**
 * The release history at a step: install (step 4) with the default values, upgrade (step 5) with
 * --set replicaCount=N, rollback to revision 1 (step 6). Every one adds a new revision.
 * An upgrade that the schema rejects adds none.
 */
export function history(step: number, replicas: number): readonly Revision[] {
  const list: Revision[] = [];
  if (step >= 4) list.push({ rev: 1, replicas: DEFAULT_REPLICAS, kind: "install" });
  if (step >= 5 && isValid(replicas)) list.push({ rev: list.length + 1, replicas, kind: "upgrade" });
  if (step >= 6) list.push({ rev: list.length + 1, replicas: DEFAULT_REPLICAS, kind: "rollback", copyOf: 1 });
  return list;
}

/** The revision number now (0 before the install). */
export function revisionNow(step: number, replicas: number): number {
  return history(step, replicas).length;
}

/** The replicas value at a step: the default, then the --set value, then what the cluster runs. */
export function replicasAt(step: number, replicas: number): number {
  if (step <= 0) return DEFAULT_REPLICAS;
  if (step <= 3) return replicas;
  const list = history(step, replicas);
  return list[list.length - 1]?.replicas ?? DEFAULT_REPLICAS;
}
