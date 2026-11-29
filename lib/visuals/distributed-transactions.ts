/**
 * The data behind the distributed-transactions visual (components/visuals/DistributedTransactionsStage.tsx).
 *
 * The page teaches two ways to keep several databases together: two-phase commit (2PC) and the
 * saga. From the page: PREPARE TRANSACTION keeps its locks, COMMIT PREPARED / ROLLBACK PREPARED
 * end it, max_prepared_transactions is 0 by default, and a saga runs compensating transactions
 * to reverse the earlier steps.
 *
 * EXAMPLE NUMBERS (not on the page): three stores (order, payment, stock) and the failing step
 * chosen with the slider. The page's own example has an order service and a payment service;
 * "stock" is added here so a failure can come after more than one earlier step.
 */

export type StoreId = "order" | "payment" | "stock";

export const STORES: readonly StoreId[] = ["order", "payment", "stock"];

/** Example number: the stores in the story. */
export const STORE_COUNT = STORES.length;

/** From the page: max_prepared_transactions is off (0) by default. */
export const MAX_PREPARED_DEFAULT = 0;

/** The failing step the stage starts with (example). */
export const DEFAULT_FAIL = 3;

export type StoreState = "idle" | "prepared" | "refused" | "rolledback" | "committed" | "rejected" | "compensated";

/** The last step of the visual (0-based). */
export const LAST_STEP = 6;

/** Steps 1 to 3 tell the 2PC story, steps 4 to 6 tell the saga story. */
export function isTwoPhase(step: number): boolean {
  return step >= 1 && step <= 3;
}

export function isSaga(step: number): boolean {
  return step >= 4;
}

/** The failing step: a whole number from 1 to 3. */
export function clampFail(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_FAIL;
  return Math.max(1, Math.min(STORE_COUNT, Math.round(value)));
}

/** The state of store `i` (0-based) at a step, when store number `fail` (1-based) fails. */
export function storeState(step: number, i: number, fail: number): StoreState {
  const f = clampFail(fail) - 1;
  const failing = i === f;
  switch (step) {
    case 1:
    case 3:
      // Every store but the failing one runs PREPARE TRANSACTION and keeps its locks.
      return failing ? "refused" : "prepared";
    case 2:
      // The manager runs ROLLBACK PREPARED on each store that prepared.
      return failing ? "refused" : "rolledback";
    case 4:
      return i < f ? "committed" : "idle";
    case 5:
      return i < f ? "committed" : failing ? "rejected" : "idle";
    case 6:
      return i < f ? "compensated" : failing ? "rejected" : "idle";
    default:
      return "idle";
  }
}

/** Prepared stores keep the locks they held. */
export function locksHeld(step: number, fail: number): number {
  return STORES.filter((_, i) => storeState(step, i, fail) === "prepared").length;
}

/** Stores that have committed their local step and are not undone yet. */
export function committedToUndo(step: number, fail: number): number {
  return STORES.filter((_, i) => storeState(step, i, fail) === "committed").length;
}

/** Compensating transactions that must run (before the pivot): the steps done before the failure. */
export function compensationsNeeded(fail: number): number {
  return clampFail(fail) - 1;
}

/** Compensations that have run at a step. */
export function compensationsRun(step: number, fail: number): number {
  return STORES.filter((_, i) => storeState(step, i, fail) === "compensated").length;
}

/** Stores left half done (committed, not undone) once the story ends: none in either way. */
export function halfDoneAtEnd(fail: number): number {
  return committedToUndo(LAST_STEP, fail);
}
