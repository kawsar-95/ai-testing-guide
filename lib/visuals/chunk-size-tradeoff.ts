/**
 * The data behind the chunk-size visual (components/visuals/ChunkSizeTradeoffStage.tsx).
 *
 * The page gives an illustrative table (its numbers are invented to show the shape, not measured):
 * chunk size 200 and 500, overlap 0/50 and 0/100, with precision, recall and nDCG. Those four rows
 * are used here as they are. EXAMPLE numbers that are not on the page: the 1000-token document,
 * the answer sentence at tokens 180 to 220, and the slider offering only the two sizes of the table.
 * k = 5 is the default of the page's measure() code.
 */

export type Row = { size: number; overlap: number; precision: number; recall: number; ndcg: number };

/** The page's illustrative table. */
export const ROWS: readonly Row[] = [
  { size: 200, overlap: 0, precision: 0.72, recall: 0.61, ndcg: 0.55 },
  { size: 200, overlap: 50, precision: 0.68, recall: 0.74, ndcg: 0.63 },
  { size: 500, overlap: 0, precision: 0.55, recall: 0.82, ndcg: 0.58 },
  { size: 500, overlap: 100, precision: 0.51, recall: 0.88, ndcg: 0.61 },
];

export const SIZES: readonly number[] = [200, 500];
export const K = 5;
/** Example: the length of the document, in tokens. */
export const DOC_TOKENS = 1000;
/** Example: the answer is one sentence at these tokens. It straddles the boundary at 200. */
export const ANSWER_SPAN = { start: 180, end: 220 } as const;

export type Chunk = { start: number; end: number };

export function normSize(size: unknown): number {
  return typeof size === "number" && SIZES.includes(size) ? size : SIZES[0]!;
}

/** The overlap the table uses with this size when overlap is on. */
export function overlapFor(size: number, on: boolean): number {
  if (!on) return 0;
  return ROWS.find((r) => r.size === size && r.overlap > 0)?.overlap ?? 0;
}

export function rowFor(size: number, on: boolean): Row {
  const overlap = overlapFor(size, on);
  return ROWS.find((r) => r.size === size && r.overlap === overlap) ?? ROWS[0]!;
}

/** The chunks of the document: each starts `size - overlap` after the one before. */
export function chunksFor(size: number, on: boolean): readonly Chunk[] {
  const stride = size - overlapFor(size, on);
  const out: Chunk[] = [];
  for (let start = 0; ; start += stride) {
    const end = Math.min(DOC_TOKENS, start + size);
    out.push({ start, end });
    if (end >= DOC_TOKENS) break;
  }
  return out;
}

export function chunkCount(size: number, on: boolean): number {
  return chunksFor(size, on).length;
}

/** Ground truth: the chunks that hold any part of the answer sentence. */
export function isRelevant(c: Chunk): boolean {
  return c.start < ANSWER_SPAN.end && c.end > ANSWER_SPAN.start;
}

/** Does this chunk hold the whole answer sentence? */
export function holdsWhole(c: Chunk): boolean {
  return c.start <= ANSWER_SPAN.start && c.end >= ANSWER_SPAN.end;
}

/** Is the answer sentence kept whole by at least one chunk? */
export function sentenceWhole(size: number, on: boolean): boolean {
  return chunksFor(size, on).some(holdsWhole);
}

/** The row with the best nDCG: the strategy the regression test would keep. */
export function bestRow(): Row {
  return ROWS.reduce((a, b) => (b.ndcg > a.ndcg ? b : a));
}

export function isBest(size: number, on: boolean): boolean {
  const r = rowFor(size, on);
  const b = bestRow();
  return r.size === b.size && r.overlap === b.overlap;
}

/** Which parts of the stage show at each step (0 to 7). */
export const STEP = { embed: 1, query: 2, truth: 3, measure: 4, trade: 5, overlap: 6, sweep: 7 } as const;
export function overlapOn(step: number): boolean {
  return step >= STEP.overlap;
}
