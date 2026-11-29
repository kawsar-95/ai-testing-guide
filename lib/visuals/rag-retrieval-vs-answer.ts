/**
 * Rules of the "retrieve, then answer" visual.
 *
 * From the page (content/ai-skills/rag.mdx): index once (docs -> chunks -> embeddings -> vector
 * store); for each question (question -> embedding -> nearest chunks -> model -> answer +
 * citations). Context recall = how many of the relevant documents were retrieved. Faithfulness =
 * a score from 0 to 1 for how consistent the answer is with the retrieved context.
 *
 * EXAMPLE NUMBERS (not on the page): 8 chunks, the 2 needed chunks, the similarity ranking,
 * every faithfulness value, the 0.4 for "no answer in the docs", the 0.9 diagnosis line.
 */

export const STEP_COUNT = 7;
export const STEP_NO_ANSWER = 6;

/** Example: the store holds 8 chunks, numbered 0 to 7. */
export const CHUNK_COUNT = 8;
/** Example: the question needs these 2 chunks to be answered. */
export const NEEDED: readonly number[] = [1, 4];
/** Example: chunks from the nearest to the farthest for this question. */
export const RANKING: readonly number[] = [1, 6, 4, 0, 7, 2, 3, 5];

export const K_MIN = 1;
export const K_MAX = 6;
export const K_DEFAULT = 3;

/** Example: faithfulness (0 to 1) for top-k 1 to 6. Best at 3; noise chunks pull it down. */
export const FAITHFULNESS_BY_K: readonly number[] = [0.7, 0.8, 1, 0.95, 0.9, 0.8];
/** Example: faithfulness when no chunk answers the question and the model answers anyway. */
export const FAITHFULNESS_NO_ANSWER = 0.4;
/** Example: below this score we say the answer broke. */
export const FAITHFULNESS_OK = 0.9;

export function clampK(k: unknown): number {
  const n = typeof k === "number" && Number.isFinite(k) ? Math.round(k) : K_DEFAULT;
  return Math.min(K_MAX, Math.max(K_MIN, n));
}

/** The chunk numbers sent to the model, nearest first. */
export function retrieved(k: number): readonly number[] {
  return RANKING.slice(0, clampK(k));
}

export function isNeeded(chunk: number): boolean {
  return NEEDED.includes(chunk);
}

/** How many of the needed chunks are among the top k. */
export function hits(k: number): number {
  return retrieved(k).filter(isNeeded).length;
}

/** How many of the top k are noise. */
export function noiseCount(k: number): number {
  return clampK(k) - hits(k);
}

/** Context recall = needed chunks retrieved / needed chunks that exist (0 to 1). */
export function recall(k: number): number {
  return hits(k) / NEEDED.length;
}

/** Faithfulness (0 to 1). With no answer in the docs the model still answers, with unsupported claims. */
export function faithfulness(k: number, noAnswer = false): number {
  return noAnswer ? FAITHFULNESS_NO_ANSWER : FAITHFULNESS_BY_K[clampK(k) - 1];
}

/** "0.50". */
export function fmt(score: number): string {
  return score.toFixed(2);
}

export type Verdict = "search" | "answer" | "ok";

/** Which part broke, as the tester reads the two numbers apart. */
export function verdict(k: number, noAnswer = false): Verdict {
  if (noAnswer) return "answer";
  if (recall(k) < 1) return "search";
  if (faithfulness(k) < FAITHFULNESS_OK) return "answer";
  return "ok";
}
