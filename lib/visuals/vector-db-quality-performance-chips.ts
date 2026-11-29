import type { Chip } from "./chips.ts";
import { CORPORA, LAG_MS, corpusIdxFor, isLagScene, latencyMs, nearestEf, recallPct, showLatency } from "./vector-db-quality-performance.ts";

/** The live numbers of each step. `live` is the `ef_search` the slider holds. */
export function vectorDbQualityPerformanceChips(step: number, live: unknown): readonly Chip[] {
  const ef = nearestEf(live);
  const idx = corpusIdxFor(step);
  const efChip: Chip = { label: { en: "ef_search", bn: "ef_search (প্রস্থ)" }, value: `${ef}`, icon: "hops" };
  if (isLagScene(step)) {
    return [
      efChip,
      { label: { en: "Latency", bn: "সময়" }, value: `${latencyMs(ef, 2)} ms`, icon: "clock" },
      { label: { en: "Index lag", bn: "ইনডেক্স লেগ" }, value: `${LAG_MS} ms`, icon: "ttl" },
    ];
  }
  const chips: Chip[] = [
    { label: { en: "Corpus", bn: "কর্পাস" }, value: CORPORA[idx]?.label ?? "", icon: "server" },
    { label: { en: "Recall@k", bn: "রিকল@k" }, value: `${recallPct(ef, idx)}%`, icon: "download" },
    efChip,
  ];
  if (showLatency(step)) chips.push({ label: { en: "Latency", bn: "সময়" }, value: `${latencyMs(ef, idx)} ms`, icon: "clock" });
  return chips;
}
