/**
 * The data behind the vector-databases visual (components/visuals/VectorDatabasesStage.tsx).
 *
 * From the page: text-embedding-3-small returns 1536 numbers by default; pgvector without an
 * index does exact search with perfect recall; an HNSW index is approximate and a higher
 * hnsw.ef_search gives better recall but slower queries; with the default ef_search of 40 and a
 * filter that matches 10% of rows only about 4 rows come back; since 0.8.0 iterative index
 * scans read more of the index until enough rows match. The page's example also says: 2 s
 * without an index and 30 ms with HNSW, for 200,000 chunks.
 *
 * EXAMPLE NUMBERS (not on the page, not measured): the recall curve (RECALL_POINTS), the time
 * for other ef_search values (30 ms at 40 scaled in a straight line), the 40 sample dots and
 * the "top 10" used for recall (the page's tester advice compares the top 10).
 */

export const DIM = 1536;
export const DEFAULT_EF = 40;
export const MIN_EF = 10;
export const MAX_EF = 400;
export const EF_STEP = 10;
/** The page's query: ORDER BY ... LIMIT 5. */
export const LIMIT = 5;
/** The filter of the page's example matches 10% of rows. */
export const MATCH_PCT = 10;
/** The page's example: no index, 200,000 chunks, 2 seconds. */
export const EXACT_MS = 2000;
/** The page's example: with the HNSW index, 30 ms (at the default ef_search). */
export const INDEXED_MS_AT_DEFAULT = 30;
export const TOP_N = 10;

/** Example recall curve: [ef_search, recall in percent]. Straight lines between the points. */
export const RECALL_POINTS: readonly (readonly [number, number])[] = [
  [10, 70],
  [40, 90],
  [200, 98],
  [400, 100],
];

export function clampEf(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? value : DEFAULT_EF;
  return Math.max(MIN_EF, Math.min(MAX_EF, Math.round(n / EF_STEP) * EF_STEP));
}

/** Recall in percent (0 to 100). Exact search is always 100. */
export function recallPct(ef: number, exact = false): number {
  if (exact) return 100;
  const e = clampEf(ef);
  for (let i = 1; i < RECALL_POINTS.length; i++) {
    const [x0, y0] = RECALL_POINTS[i - 1];
    const [x1, y1] = RECALL_POINTS[i];
    if (e <= x1) return Math.round(y0 + ((y1 - y0) * (e - x0)) / (x1 - x0));
  }
  return 100;
}

/** Query time in ms: the page's 30 ms at ef_search 40, in a straight line (example). */
export function timeMs(ef: number, exact = false): number {
  if (exact) return EXACT_MS;
  return Math.round((clampEf(ef) * INDEXED_MS_AT_DEFAULT) / DEFAULT_EF);
}

/** Rows that pass the filter among the ef_search candidates (page: 40 x 10% = 4). */
export function candidateRows(ef: number): number {
  return Math.floor((clampEf(ef) * MATCH_PCT) / 100);
}

/** Rows returned to the caller: filter after the scan, or an iterative scan that fills the gap. */
export function rowsReturned(ef: number, iterative: boolean): number {
  return iterative ? LIMIT : Math.min(LIMIT, candidateRows(ef));
}

/** Of the TOP_N true neighbours, how many the index finds. */
export function foundNeighbours(ef: number, exact = false): number {
  return Math.round((recallPct(ef, exact) * TOP_N) / 100);
}

export type Dot = { x: number; y: number };

/** 40 sample vectors as dots on a map (example positions, whole numbers). */
export const DOTS: readonly Dot[] = Array.from({ length: 40 }, (_, i) => ({
  x: 62 + (i % 10) * 34 + ((i * 7) % 11) - 5,
  y: 338 + Math.floor(i / 10) * 30 + ((i * 13) % 9) - 4,
}));

export const QUERY_DOT: Dot = { x: 213, y: 385 };

/** Dot numbers of the TOP_N true neighbours, nearest first. */
export const NEIGHBOURS: readonly number[] = DOTS.map((d, i) => ({ i, d: (d.x - QUERY_DOT.x) ** 2 + (d.y - QUERY_DOT.y) ** 2 }))
  .sort((a, b) => a.d - b.d || a.i - b.i)
  .slice(0, TOP_N)
  .map((o) => o.i);

/** The 4 sample dots that match the filter: 4 of 40 is 10%. */
export const FILTER_DOTS: readonly number[] = DOTS.map((_, i) => i).filter((i) => i % 10 === 3);

/** The state of a stage at a step (0 to 7). */
export function sceneFor(step: number) {
  const s = Math.max(0, Math.min(step, 7));
  return {
    hasDots: s >= 1,
    showNearest: s >= 2,
    mode: s < 3 ? "table" : s === 3 ? "exact" : "hnsw",
    showBars: s >= 3,
    approximate: s >= 4,
    filtered: s >= 6,
    iterative: s >= 7,
  } as const;
}
