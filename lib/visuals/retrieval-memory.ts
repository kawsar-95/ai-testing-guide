/**
 * The data behind the retrieval-memory visual (components/visuals/RetrievalMemoryStage.tsx).
 *
 * The page teaches the loop: question, retriever, store, ranked top results, context = question
 * + results, model, answer. It also says that models use the start and the end of a long input
 * best, and do worse when the relevant item is in the middle (Lost in the Middle), so many
 * results can hide the one that counts. The page gives NO numbers for this.
 *
 * EXAMPLE NUMBERS (ours, not from the page): a store of 8 documents, the key document is rank 3
 * for this question, and the reader picks k (how many top results go into the context).
 * The effect is shown as three states, not as percentages.
 */

/** Example: documents in the store. */
export const STORE_SIZE = 8;
/** Example: the rank of the key document in the search result. */
export const KEY_RANK = 3;
export const MIN_K = 1;
export const MAX_K = STORE_SIZE;
/** The stage starts with this k. */
export const DEFAULT_K = 3;

export type KeyStatus = "missed" | "used" | "risky";

export function clampK(k: unknown): number {
  const n = typeof k === "number" && Number.isFinite(k) ? Math.round(k) : DEFAULT_K;
  return Math.max(MIN_K, Math.min(MAX_K, n));
}

/** Is the key document among the top k results? */
export function retrieved(k: number): boolean {
  return k >= KEY_RANK;
}

/** The place of the key document in the context list (1-based), or null if it was not retrieved. */
export function keyPosition(k: number): number | null {
  return retrieved(k) ? KEY_RANK : null;
}

/** The start and the end of the list are the strong places. */
export function isEdge(position: number, k: number): boolean {
  return position === 1 || position === k;
}

/** missed: not retrieved. used: at the start or end of the list. risky: in the middle of the list. */
export function keyStatus(k: number): KeyStatus {
  const pos = keyPosition(k);
  if (pos === null) return "missed";
  return isEdge(pos, k) ? "used" : "risky";
}

/** Has the lookup reached the stage of the flow at this step (0 to 6)? */
export function resultsShown(step: number): boolean {
  return step >= 2;
}
export function contextShown(step: number): boolean {
  return step >= 3;
}
export function answerShown(step: number): boolean {
  return step >= 4;
}
