import type { Chip } from "./chips.ts";
import { CHUNK_COUNT, clampK, faithfulness, fmt, recall, STEP_NO_ANSWER } from "./rag-retrieval-vs-answer.ts";

/** The live numbers of each step. `live` is the top-k slider (1 to 6). */
export function ragRetrievalVsAnswerChips(step: number, live: unknown): readonly Chip[] {
  const k = clampK(live);
  const noAnswer = step >= STEP_NO_ANSWER;
  const topK: Chip = { label: { en: "Top-k", bn: "টপ-k" }, value: `${k}`, icon: "hops" };
  if (step < 3) {
    return [{ label: { en: "Chunks", bn: "চাঙ্ক" }, value: `${CHUNK_COUNT}`, icon: "server" }, topK];
  }
  const recallChip: Chip = { label: { en: "Context recall", bn: "কনটেক্সট রিকল" }, value: noAnswer ? "n/a" : fmt(recall(k)), icon: "globe" };
  if (step < 4) return [topK, recallChip];
  return [topK, recallChip, { label: { en: "Faithfulness", bn: "ফেইথফুলনেস" }, value: fmt(faithfulness(k, noAnswer)), icon: "download" }];
}
