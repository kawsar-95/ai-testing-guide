import type { Chip } from "./chips.ts";
import { gaps, layersInScope, METRICS, metricsWithThreshold, OWASP_TOTAL, risksInScope } from "./ai-test-strategy.ts";

/** The live numbers. `live` is the red team switch (true = LLM01 has a test type); it starts false. */
export function aiTestStrategyChips(step: number, live: unknown): readonly Chip[] {
  const hasRedTeam = typeof live === "boolean" ? live : false;
  const gap = gaps(step, hasRedTeam);
  return [
    { label: { en: "Layers in scope", bn: "স্কোপে লেয়ার" }, value: `${layersInScope(step)}`, icon: "server" },
    { label: { en: "Risks in scope", bn: "স্কোপে ঝুঁকি" }, value: `${risksInScope(step)} / ${OWASP_TOTAL}`, icon: "globe" },
    { label: { en: "Gaps", bn: "ফাঁক" }, value: gap === null ? "–" : `${gap}`, icon: "hops" },
    { label: { en: "Metrics with a number", bn: "সংখ্যাসহ মেট্রিক" }, value: `${metricsWithThreshold(step)} / ${METRICS.length}`, icon: "clock" },
  ];
}
