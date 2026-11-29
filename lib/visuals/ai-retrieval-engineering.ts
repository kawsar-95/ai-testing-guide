/**
 * The data behind the retrieval-engineering visual (components/visuals/AiRetrievalEngineeringStage.tsx).
 *
 * From the page: RRF adds 1 / (k + rank) for each list a document is in, with k = 60; the
 * E-4012 page is at rank 9 in the vector list and rank 1 in the keyword (BM25) list; the app
 * retrieves 50 chunks, reranks them and keeps the top 10; a filter keeps version 3; the first
 * search returns the top 5; the team measures with 100 questions.
 * EXAMPLE NUMBERS (not on the page): the other documents (A, B, C, D, E, X, Y) and their
 * ranks in the two lists. The fused rank of E-4012 comes from those example lists.
 */

export const K = 60;
export const TOP_K_SHOWN = 5;
export const CANDIDATES = 50;
export const KEEP = 10;
export const TEST_SET = 100;
export const VERSION = 3;
export const TARGET = "E-4012";

/** Example vector list, best first. E-4012 is at rank 9; ranks 6 to 8 are not drawn. */
export const VECTOR_LIST: readonly { id: string; rank: number }[] = [
  { id: "A", rank: 1 },
  { id: "B", rank: 2 },
  { id: "C", rank: 3 },
  { id: "D", rank: 4 },
  { id: "E", rank: 5 },
  { id: TARGET, rank: 9 },
];

/** Example keyword (BM25) list, best first. E-4012 is at rank 1. */
export const BM25_LIST: readonly { id: string; rank: number }[] = [
  { id: TARGET, rank: 1 },
  { id: "C", rank: 2 },
  { id: "X", rank: 3 },
  { id: "A", rank: 4 },
  { id: "Y", rank: 5 },
];

export function rrfTerm(rank: number, k: number = K): number {
  return 1 / (k + rank);
}

/** The fused scores, best first. `bm25` false leaves the keyword list out. */
export function fuse(bm25: boolean): readonly { id: string; score: number }[] {
  const scores = new Map<string, number>();
  const lists = bm25 ? [VECTOR_LIST, BM25_LIST] : [VECTOR_LIST];
  for (const list of lists) for (const row of list) scores.set(row.id, (scores.get(row.id) ?? 0) + rrfTerm(row.rank));
  return [...scores.entries()].map(([id, score]) => ({ id, score })).sort((a, b) => b.score - a.score);
}

/** In the fused list, the place of E-4012 among the documents drawn. With no keyword list it keeps rank 9. */
export function fusedRank(bm25: boolean): number {
  if (!bm25) return VECTOR_LIST.find((r) => r.id === TARGET)?.rank ?? 0;
  return fuse(true).findIndex((r) => r.id === TARGET) + 1;
}

export function targetScore(bm25: boolean): number {
  return fuse(bm25).find((r) => r.id === TARGET)?.score ?? 0;
}

export function scoreText(bm25: boolean): string {
  return targetScore(bm25).toFixed(4);
}

/** The keyword list is shown from step 1; the fused list from step 2. */
export function bm25Visible(step: number): boolean {
  return step >= 1;
}
export function fusionVisible(step: number): boolean {
  return step >= 2;
}

/** The funnel: 0 nothing, 1 the 50 chunks, 2 the top 10, 3 the version filter. */
export function funnelLevel(step: number): 0 | 1 | 2 | 3 {
  if (step < 3) return 0;
  return (Math.min(step, 5) - 2) as 1 | 2 | 3;
}
