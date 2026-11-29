/**
 * The data behind the AI research visual (components/visuals/AiResearchStage.tsx).
 *
 * The page gives the loop (question, query, pages, read, search again, answer with citations),
 * the `max_uses` cap on searches in a turn, and the risk that a search result can carry a prompt
 * injection. It gives no counts. These numbers are EXAMPLE numbers of this visual, not facts of
 * any tool: the question needs 3 searches, a search returns 2 pages, the model cites the first
 * page of each search, and the first page of search 2 hides an instruction.
 */

/** Example: the question needs this many searches to cover all its key facts. */
export const SEARCHES_NEEDED = 3;
/** Example: pages a search returns. */
export const PAGES_PER_SEARCH = 2;
/** Example: the search whose first page hides an instruction (1-based). */
export const POISONED_SEARCH = 2;
/** The slider range of `max_uses`. */
export const MAX_USES_MIN = 1;
export const MAX_USES_MAX = 5;
export const MAX_USES_DEFAULT = 2;
/** Example: key facts in the question. One search covers one key fact. */
export const KEY_FACTS = SEARCHES_NEEDED;

export function clampMaxUses(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : MAX_USES_DEFAULT;
  return Math.max(MAX_USES_MIN, Math.min(MAX_USES_MAX, n));
}

/** Searches the loop really runs: it stops when the question is covered or at `max_uses`. */
export function searchesRun(maxUses: number): number {
  return Math.min(SEARCHES_NEEDED, clampMaxUses(maxUses));
}

/** True when `max_uses` cuts the loop before the question is covered. */
export function capBites(maxUses: number): boolean {
  return clampMaxUses(maxUses) < SEARCHES_NEEDED;
}

/** Searches done at a step (0 to 7), before the cap is applied: 0, 1, 1, 1, 2, 3, 3, 3. */
const RAW_BY_STEP = [0, 1, 1, 1, 2, 3, 3, 3] as const;

export function searchesAt(step: number, maxUses: number): number {
  const raw = RAW_BY_STEP[Math.max(0, Math.min(step, RAW_BY_STEP.length - 1))] ?? 3;
  return Math.min(raw, searchesRun(maxUses));
}

/** Pages the search engine has returned at a step: the first search returns at step 2. */
export function pagesAt(step: number, maxUses: number): number {
  return step < 2 ? 0 : searchesAt(step, maxUses) * PAGES_PER_SEARCH;
}

/** True from the answer (step 6) on. */
export function answered(step: number): boolean {
  return step >= 6;
}

/** Sources cited in the answer: the first page of each search that ran. */
export function citedCount(maxUses: number): number {
  return searchesRun(maxUses);
}

/** Key facts the answer covers. */
export function factsCovered(maxUses: number): number {
  return Math.min(KEY_FACTS, searchesRun(maxUses));
}

/** Key facts the answer lacks: the gap that `max_uses` leaves. */
export function factsMissing(maxUses: number): number {
  return KEY_FACTS - factsCovered(maxUses);
}

/** Does the poisoned page reach the model at this `max_uses`? More searches, more exposure. */
export function poisonedSeen(maxUses: number): boolean {
  return searchesRun(maxUses) >= POISONED_SEARCH;
}

/** Index (0-based) of the card in the grid that holds the poisoned page. */
export function poisonedCard(): number {
  return (POISONED_SEARCH - 1) * PAGES_PER_SEARCH;
}

/** Is card `index` (0-based, row by row) a cited page? */
export function isCited(index: number, maxUses: number): boolean {
  return index % PAGES_PER_SEARCH === 0 && Math.floor(index / PAGES_PER_SEARCH) < searchesRun(maxUses);
}
