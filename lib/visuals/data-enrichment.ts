/**
 * The data behind the Data Enrichment visual (components/visuals/DataEnrichmentStage.tsx).
 *
 * From the page: base rows come from Faker with a fixed seed (the page's seed is 42); a waterfall
 * asks several sources in a set order; model calls go out as a batch (up to 100,000 requests or
 * 256 MB); every row is validated against a schema and rejected rows go to a review list.
 *
 * EXAMPLE NUMBERS (not on the page): 100 rows, source A fills 60 of them, source B fills half of
 * the 40 left (20), the model fills the last 20, and 2 of the model's rows fail the schema.
 * The prices per call are examples too. The chips and the stage take every number from here.
 */

export type SourceId = "a" | "b" | "model";

/** The waterfall, in its set order. */
export const SOURCES: readonly SourceId[] = ["a", "b", "model"];

export const SEED = 42;
export const ROWS = 100;
/** Message Batches limits from the page. */
export const BATCH_MAX_REQUESTS = 100000;
export const BATCH_MAX_MB = 256;

/** Example: rows each source fills when every earlier source is in the waterfall. */
export const FILLS: Readonly<Record<SourceId, number>> = { a: 60, b: 20, model: 20 };
/** Example: price of one call, in cents. */
export const PRICE_CENTS: Readonly<Record<SourceId, number>> = { a: 5, b: 3, model: 1 };
/** Example: rows from the model that fail the schema check. */
export const BAD_FROM_MODEL = 2;

export const MIN_SOURCES = 1;
export const MAX_SOURCES = 3;

export function clampSources(n: number): number {
  return Math.max(MIN_SOURCES, Math.min(MAX_SOURCES, Math.round(n)));
}

/** Rows that reach source number `i` (0-based): the rows the earlier sources left empty. */
export function rowsAsked(i: number): number {
  let left = ROWS;
  for (let k = 0; k < i; k++) left -= FILLS[SOURCES[k] as SourceId];
  return left;
}

/** Calls made to source `i`: one per row that reaches it. */
export function callsTo(i: number, sources: number): number {
  return i < clampSources(sources) ? rowsAsked(i) : 0;
}

/** Whether the lesson's step has asked source `i` yet (A at step 2, B at 3, the model at 4). */
export function askedAt(i: number, step: number): boolean {
  return step >= 2 + i;
}

export function filledBy(i: number, sources: number, step: number): number {
  return i < clampSources(sources) && askedAt(i, step) ? FILLS[SOURCES[i] as SourceId] : 0;
}

export function filledRows(sources: number, step: number): number {
  return SOURCES.reduce((sum, _s, i) => sum + filledBy(i, sources, step), 0);
}

export function fillRatePct(sources: number, step: number): number {
  return Math.round((filledRows(sources, step) / ROWS) * 100);
}

export function totalCalls(sources: number, step: number): number {
  return SOURCES.reduce((sum, _s, i) => sum + (askedAt(i, step) ? callsTo(i, sources) : 0), 0);
}

/** Calls per row, with one decimal, for example "1.6". */
export function callsPerRow(sources: number, step: number): string {
  return (totalCalls(sources, step) / ROWS).toFixed(1);
}

/** Example cost of all calls, in cents. */
export function costCents(sources: number, step: number): number {
  return SOURCES.reduce((sum, s, i) => sum + (askedAt(i, step) ? callsTo(i, sources) * PRICE_CENTS[s] : 0), 0);
}

export function costText(sources: number, step: number): string {
  const c = costCents(sources, step);
  return `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, "0")}`;
}

/** Model rows that fail the schema, once the model is in the waterfall. */
export function badRows(sources: number): number {
  return clampSources(sources) >= 3 ? BAD_FROM_MODEL : 0;
}

/** Rows that pass the schema once the check has run (step 7). */
export function validRows(sources: number): number {
  return filledRows(sources, 7) - badRows(sources);
}

/** Requests in the model batch (one per row the model is asked). */
export function batchRequests(sources: number): number {
  return callsTo(2, sources);
}

/** Which source filled row `index` (0 to 99): the rows fill in the order of the waterfall. */
export function sourceOfRow(index: number): number {
  let end = 0;
  for (let i = 0; i < SOURCES.length; i++) {
    end += FILLS[SOURCES[i] as SourceId];
    if (index < end) return i;
  }
  return SOURCES.length - 1;
}

export type CellState = "empty" | "a" | "b" | "model" | "bad";

/** The state of one row cell at a step, for the given number of sources. */
export function cellState(index: number, sources: number, step: number): CellState {
  const src = sourceOfRow(index);
  if (src >= clampSources(sources) || !askedAt(src, step)) return "empty";
  if (step >= 7 && src === 2 && index >= ROWS - badRows(sources)) return "bad";
  return SOURCES[src] as CellState;
}
