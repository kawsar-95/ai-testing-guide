import type { Chip } from "./chips.ts";
import { CANDIDATES, K, KEEP, TEST_SET, TOP_K_SHOWN, fusedRank, scoreText } from "./ai-retrieval-engineering.ts";

/** The live numbers of each step. `live` is the switch "keyword list in the fusion" (true = on); it starts on. */
export function aiRetrievalEngineeringChips(step: number, live: unknown): readonly Chip[] {
  const bm25 = typeof live === "boolean" ? live : true;
  const rank = step < 1 ? "9" : step < 2 ? "9 / 1" : `${fusedRank(bm25)}`;
  const chips: Chip[] = [{ label: { en: "E-4012 rank", bn: "E-4012 র‍্যাঙ্ক" }, value: rank, icon: "globe" }];
  if (step < 2) {
    chips.push({ label: { en: "Top-K shown", bn: "দেখানো Top-K" }, value: `${TOP_K_SHOWN}`, icon: "download" });
    return chips;
  }
  chips.push({ label: { en: "RRF score", bn: "RRF স্কোর" }, value: scoreText(bm25), icon: "hops" });
  if (step === 2) chips.push({ label: { en: "k", bn: "k ধ্রুবক" }, value: `${K}`, icon: "server" });
  if (step >= 3) chips.push({ label: { en: "Chunks", bn: "চাংক" }, value: step >= 4 ? `${CANDIDATES} → ${KEEP}` : `${CANDIDATES}`, icon: "server" });
  if (step >= 6) chips.push({ label: { en: "Test set", bn: "টেস্ট সেট" }, value: `${TEST_SET}`, icon: "clock" });
  return chips;
}
