import type { Chip } from "./chips.ts";
import { APP_COUNT, RATE_LIMIT, aigStep, appsAffected, budgetLeftCents, dollars, rateNow } from "./ai-concepts-ai-gateway.ts";

/** The live numbers of each step. `live` is the case: "a-down" (default), "a-up" or "gateway-down". */
export function aiConceptsAiGatewayChips(step: number, live: unknown): readonly Chip[] {
  const aig = aigStep(step, live);
  return [
    { label: { en: "Budget left", bn: "বাজেট বাকি" }, value: dollars(budgetLeftCents(step, live)), icon: "download" },
    { label: { en: "Rate", bn: "রেট" }, value: `${rateNow(step, live)} / ${RATE_LIMIT}`, icon: "clock" },
    { label: { en: "cf-aig-step", bn: "cf-aig-step" }, value: aig === null ? "–" : `${aig}`, icon: "hops" },
    { label: { en: "Apps hit", bn: "অ্যাপ আটকা" }, value: `${appsAffected(step, live)} / ${APP_COUNT}`, icon: "server" },
  ];
}
