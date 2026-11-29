import type { Chip } from "./chips.ts";
import { DATASET_PAIRS, delta, defaultByCategory, fmt, fmtDelta, MODEL_IDS, shownScore, totalCases, categoryScore, overallScore } from "./model-comparison-categories.ts";

/** The live numbers of each step. `live` is the view switch (true = per category). */
export function modelComparisonCategoriesChips(step: number, live: unknown): readonly Chip[] {
  const byCategory = typeof live === "boolean" ? live : defaultByCategory(step);
  if (step < 2) {
    return [
      { label: { en: "Golden pairs", bn: "গোল্ডেন জোড়া" }, value: `${DATASET_PAIRS}`, icon: "download" },
      { label: { en: "Models", bn: "মডেল" }, value: `${MODEL_IDS.length}`, icon: "server" },
    ];
  }
  const haiku = byCategory ? shownScore(step, "haiku", "multihop") : shownScore(step, "haiku", "overall");
  const chips: Chip[] = [
    { label: { en: "Cases scored", bn: "স্কোর করা কেস" }, value: `${totalCases()}`, icon: "download" },
    byCategory
      ? { label: { en: "haiku · multi-hop", bn: "haiku · মাল্টি-হপ" }, value: fmt(haiku), icon: "server" }
      : { label: { en: "haiku · overall", bn: "haiku · গড়" }, value: fmt(haiku), icon: "server" },
  ];
  if (step >= 5) {
    const before = byCategory ? categoryScore("sonnet", "multihop") : overallScore("sonnet");
    const after = byCategory ? shownScore(step, "sonnet", "multihop") : shownScore(step, "sonnet", "overall");
    chips.push({
      label: byCategory ? { en: "sonnet · multi-hop", bn: "sonnet · মাল্টি-হপ" } : { en: "sonnet · overall", bn: "sonnet · গড়" },
      value: step >= 6 ? `${fmt(before)} → ${fmt(after)} (${fmtDelta(delta("sonnet", byCategory ? "multihop" : "overall"))})` : `${fmt(before)} → ${fmt(after)}`,
      icon: "globe",
    });
  }
  return chips;
}
