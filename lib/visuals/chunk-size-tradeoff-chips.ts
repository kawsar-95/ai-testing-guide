import type { Chip } from "./chips.ts";
import { STEP, chunkCount, normSize, overlapOn, rowFor } from "./chunk-size-tradeoff.ts";

/** The live numbers of each step. `live` is the chunk size (200 or 500); the stage starts at 200. */
export function chunkSizeTradeoffChips(step: number, live: unknown): readonly Chip[] {
  const size = normSize(live);
  const on = overlapOn(step);
  const row = rowFor(size, on);
  const chips: Chip[] = [];
  if (step < STEP.measure) chips.push({ label: { en: "Chunk size", bn: "চাঙ্কের আকার" }, value: `${size}`, icon: "download" });
  chips.push({ label: { en: "Chunks", bn: "চাঙ্ক" }, value: `${chunkCount(size, on)}`, icon: "hops" });
  if (step >= STEP.measure) {
    chips.push({ label: { en: "Precision@5", bn: "প্রিসিশন@5" }, value: row.precision.toFixed(2), icon: "server" });
    chips.push({ label: { en: "Recall@5", bn: "রিকল@5" }, value: row.recall.toFixed(2), icon: "globe" });
  }
  if (step >= STEP.sweep) chips.push({ label: { en: "nDCG@5", bn: "nDCG@5" }, value: row.ndcg.toFixed(2), icon: "clock" });
  return chips;
}
