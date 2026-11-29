/**
 * The data behind the data-pipelines visual (components/visuals/AiDataPipelinesStage.tsx).
 *
 * From the page: the LangChain tutorial values chunk_size=1000 and chunk_overlap=200, the
 * five steps (load, clean, chunk, enrich, tag) and the metadata country, updated, audience.
 * EXAMPLE NUMBERS (not on the page): a text of 10,000 characters, and a key sentence
 * ("Staff get 20 days") at characters 940 to 1030, right on the first cut. The chunk count
 * follows ceil((N - overlap) / (size - overlap)).
 */

export const CHUNK_SIZE = 1000;
/** The overlap of the page's code example. */
export const PAGE_OVERLAP = 200;
/** Slider range and step (the page says: overlap at most half of the chunk size). */
export const MIN_OVERLAP = 0;
export const MAX_OVERLAP = 400;
export const OVERLAP_STEP = 20;
/** Example: the length of the text, in characters. */
export const TEXT_LENGTH = 10000;
/** Example: where the key sentence sits, on the first cut (at character 1000). */
export const SENTENCE = { start: 940, end: 1030 } as const;
/** The step of the visual (0-based) where each thing appears. */
export const STEP_CHUNK = 2;
export const STEP_OVERLAP = 3;
export const STEP_ENRICH = 4;
export const STEP_TAG = 5;
export const STEP_POISON = 6;
export const LAST_STEP = 6;

export function clampOverlap(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : MIN_OVERLAP;
  return Math.max(MIN_OVERLAP, Math.min(MAX_OVERLAP, n));
}

/** Number of chunks: ceil((N - overlap) / (size - overlap)). */
export function chunkCount(overlap: number): number {
  const o = clampOverlap(overlap);
  const top = TEXT_LENGTH - o;
  const step = CHUNK_SIZE - o;
  return Math.floor((top + step - 1) / step);
}

export function chunkStart(index: number, overlap: number): number {
  return index * (CHUNK_SIZE - clampOverlap(overlap));
}

export function chunkEnd(index: number, overlap: number): number {
  return Math.min(chunkStart(index, overlap) + CHUNK_SIZE, TEXT_LENGTH);
}

/** The key sentence: is it whole in one chunk, and in how many chunks does a part of it sit. */
export function sentenceFate(overlap: number): { whole: boolean; pieces: number } {
  const count = chunkCount(overlap);
  let whole = false;
  let pieces = 0;
  for (let k = 0; k < count; k++) {
    const s = chunkStart(k, overlap);
    const e = chunkEnd(k, overlap);
    if (s <= SENTENCE.start && e >= SENTENCE.end) whole = true;
    if (s < SENTENCE.end && e > SENTENCE.start) pieces += 1;
  }
  return { whole, pieces: whole ? 1 : pieces };
}

/** The smallest overlap that keeps the key sentence whole (60 here). */
export function wholeFrom(): number {
  return CHUNK_SIZE - SENTENCE.start;
}

/** Chunks that exist at a step: none before the chunk step. */
export function chunksAt(step: number, overlap: number): number {
  return step >= STEP_CHUNK ? chunkCount(overlap) : 0;
}

/** Chunks that carry the metadata (country, updated, audience): every chunk, from the tag step on. */
export function taggedAt(step: number, overlap: number): number {
  return step >= STEP_TAG ? chunkCount(overlap) : 0;
}

/** Which of the five cubes (load, clean, chunk, enrich, store) is lit at a step. */
export function activeCube(step: number): number {
  return [0, 1, 2, 2, 3, 3, 1][Math.max(0, Math.min(step, LAST_STEP))] ?? 0;
}

/** How many cubes the document has reached at a step (the last one is the vector store). */
export function reachedCube(step: number): number {
  return [0, 1, 2, 2, 3, 4, 4][Math.max(0, Math.min(step, LAST_STEP))] ?? 0;
}
