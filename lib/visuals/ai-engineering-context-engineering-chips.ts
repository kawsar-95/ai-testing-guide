import type { Chip } from "./chips.ts";
import { DEFAULT_PAGES, MAX_PAGES, WINDOW_TOKENS, cachedShare, costUsd, formatCost, formatTokens, totalTokens } from "./ai-engineering-context-engineering.ts";

/** The live numbers of each step. `live` is the slider: pages of the API spec in the context (0 to 300). */
export function aiEngineeringContextEngineeringChips(step: number, live: unknown): readonly Chip[] {
  const pages = typeof live === "number" && Number.isFinite(live) ? Math.max(0, Math.min(MAX_PAGES, live)) : DEFAULT_PAGES;
  return [
    { label: { en: "Tokens / window", bn: "টোকেন / উইন্ডো" }, value: `${formatTokens(totalTokens(step, pages))} / ${formatTokens(WINDOW_TOKENS)}`, icon: "download" },
    { label: { en: "Cached share", bn: "ক্যাশ অংশ" }, value: `${cachedShare(step, pages)}%`, icon: "server" },
    { label: { en: "Cost (example)", bn: "খরচ (উদাহরণ)" }, value: formatCost(costUsd(step, pages)), icon: "clock" },
  ];
}
