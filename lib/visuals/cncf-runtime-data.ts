/**
 * The data behind the "Ceph monitors need a majority" visual
 * (components/visuals/CncfRuntimeDataStage.tsx).
 *
 * From the page (CephCluster CRD): `count` sets the number of mons to be started, the number
 * must be between 1 and 9, the recommended value is most commonly 3, an odd number is best for
 * availability, and to maintain quorum a majority of mons must be up.
 *
 * Example numbers (not on the page): the default of 3 on the slider is the page's "most common"
 * value; the order in which mons stop (from the right) and the 3-versus-4 comparison are
 * examples. The majority formula floor(count / 2) + 1 is the plain meaning of "more than half".
 * The tutorial did not run the Rook operator or any Ceph daemon, so this is a model.
 */

export const MIN_MONS = 1;
export const MAX_MONS = 9;
/** The value the page calls the most common one. */
export const DEFAULT_MONS = 3;
/** The two counts compared in the last step. */
export const COMPARE: readonly [number, number] = [3, 4];

export function normalizeCount(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : DEFAULT_MONS;
  return Math.max(MIN_MONS, Math.min(MAX_MONS, n));
}

/** A majority is more than half of the mons. */
export function majority(count: number): number {
  return Math.floor(count / 2) + 1;
}

/** How many mons may be down while a majority is still up. */
export function tolerated(count: number): number {
  return count - majority(count);
}

export function hasQuorum(up: number, count: number): boolean {
  return up >= majority(count);
}

/** From this step on the operator has started the mons. */
export function startedAt(step: number): boolean {
  return step >= 1;
}

/** How many mons are stopped at a step of the visual (example order: from the right). */
export function stoppedAt(step: number, count: number): number {
  if (step < 4) return 0;
  if (step === 4) return Math.min(1, count);
  if (step === 5) return Math.min(2, count);
  return Math.min(tolerated(count), count);
}

export function upAt(step: number, count: number): number {
  return startedAt(step) ? count - stoppedAt(step, count) : 0;
}

/** The quorum forms at step 2, once the mons are up. */
export function quorumAt(step: number, count: number): boolean {
  return step >= 2 && hasQuorum(upAt(step, count), count);
}
