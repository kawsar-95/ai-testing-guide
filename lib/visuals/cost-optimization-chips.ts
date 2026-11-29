import type { Chip } from "./chips.ts";
import { GATE, LIMIT_USD, SYSTEM_TOKENS, billAt, parseLive, usd } from "./cost-optimization.ts";

/** The live numbers of each step. `live` is the control: the lever toggles and the cached tokens. */
export function costOptimizationChips(step: number, live: unknown): readonly Chip[] {
  const bill = billAt(step, parseLive(live));
  const chips: Chip[] = [
    { label: { en: "A day", bn: "একদিনে" }, value: usd(bill.total), icon: "clock" },
    { label: { en: "Saved", bn: "সাশ্রয়" }, value: `${bill.savedPct} %`, icon: "download" },
    { label: { en: "Cached", bn: "ক্যাশ করা" }, value: `${bill.cachedTokens} / ${SYSTEM_TOKENS}`, icon: "server" },
  ];
  if (step >= GATE.limit) chips.push({ label: { en: "Limit", bn: "সীমা" }, value: usd(LIMIT_USD), icon: "ttl" });
  return chips;
}
