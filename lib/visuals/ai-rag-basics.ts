/**
 * The data behind the RAG basics visual (components/visuals/AiRagBasicsStage.tsx).
 *
 * From the page: the handbook has 900 pages; a small knowledge base (under 200,000 tokens, about
 * 500 pages) can go into the prompt whole; Contextual Retrieval adds 50 to 100 tokens to a chunk;
 * the tester checks if the right chunk is in the top 5 results; embeddings can miss an exact code
 * such as WFH-2, and BM25 matches exact words.
 *
 * EXAMPLE numbers (not on the page): the handbook is shown as 8 chunks, the ranks of those chunks
 * for the question "WFH-2 rule?", and that BM25 ranks the WFH-2 chunk first. The merge rule is
 * simple: the first BM25 hit goes to the top, then the vector order follows.
 */

export const HANDBOOK_PAGES = 900;
export const SMALL_BASE_TOKENS = 200000;
export const SMALL_BASE_PAGES = 500;
export const CONTEXT_TOKENS_MIN = 50;
export const CONTEXT_TOKENS_MAX = 100;
/** The page checks "the top 5 results". */
export const TOP_K = 5;

export type ChunkId = "remote" | "home" | "travel" | "hours" | "hybrid" | "leave" | "gear" | "wfh2";

/** Example: the chunks in the order the vector search ranks them for "WFH-2 rule?". */
export const VECTOR_ORDER: readonly ChunkId[] = ["remote", "home", "travel", "hours", "hybrid", "leave", "gear", "wfh2"];
/** Example: the chunk that holds the exact code, and the one BM25 ranks first. */
export const TARGET: ChunkId = "wfh2";
export const BM25_FIRST: ChunkId = "wfh2";

/** Example: the chunks in the order they sit in the handbook, before any search. */
export const HANDBOOK_ORDER: readonly ChunkId[] = ["home", "remote", "leave", "hours", "travel", "hybrid", "gear", "wfh2"];

/** The chunk that gets the added context at step 5 (the "Employees get 20 days" chunk). */
export const CONTEXT_CHUNK: ChunkId = "leave";

/** The chunks in rank order. With BM25 on, its first hit goes to the top and the vector order follows. */
export function ranking(bm25: boolean): readonly ChunkId[] {
  if (!bm25) return VECTOR_ORDER;
  return [BM25_FIRST, ...VECTOR_ORDER.filter((id) => id !== BM25_FIRST)];
}

/** The chunks that go into the prompt: the first TOP_K of the ranking. */
export function retrieved(bm25: boolean): readonly ChunkId[] {
  return ranking(bm25).slice(0, TOP_K);
}

/** Rank (1 = best) of a chunk. */
export function rankOf(id: ChunkId, bm25: boolean): number {
  return ranking(bm25).indexOf(id) + 1;
}

export function targetRank(bm25: boolean): number {
  return rankOf(TARGET, bm25);
}

export function targetFound(bm25: boolean): boolean {
  return retrieved(bm25).includes(TARGET);
}

/** The handbook is too big for the prompt: more than the small-base limit in pages. */
export function needsRag(pages: number): boolean {
  return pages > SMALL_BASE_PAGES;
}
