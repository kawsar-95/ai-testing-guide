import type { Chip } from "./chips.ts";
import { MIX, clampLimit, DEFAULT_LIMIT, nextTicket, viewAt } from "./stock-order-book-match.ts";

/** The live numbers of each step. `live` is the buy limit price (98 to 104) of the incoming order. */
export function stockOrderBookMatchChips(step: number, live: unknown): readonly Chip[] {
  const limit = typeof live === "number" ? clampLimit(live) : DEFAULT_LIMIT;
  const v = viewAt(step, limit);
  const chips: Chip[] = [
    { label: { en: "Best buy / sell", bn: "সেরা কেনা / বেচা" }, value: `${v.bestBuy ?? "-"} / ${v.bestSell ?? "-"}`, icon: "server" },
    { label: { en: "Spread", bn: "স্প্রেড" }, value: `${v.spread ?? "-"}`, icon: "hops" },
    { label: { en: "Next ticket", bn: "পরের টিকিট" }, value: `#${nextTicket(step)}`, icon: "download" },
  ];
  if (step >= 6) chips.push({ label: { en: "Cancels", bn: "ক্যানসেল" }, value: `~${MIX.cancels}%`, icon: "clock" });
  return chips;
}
