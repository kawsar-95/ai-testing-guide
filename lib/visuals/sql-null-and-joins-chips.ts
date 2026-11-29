import type { Chip } from "./chips.ts";
import { asMode, countColumn, countStar, CUSTOMERS, ORDER_IDS, returnedRows } from "./sql-null-and-joins.ts";

/** The live numbers of each step. `live` is the join the reader picked ("inner" or "left"); without a pick, the step's own join. */
export function sqlNullAndJoinsChips(step: number, live: unknown): readonly Chip[] {
  if (step < 1) {
    return [
      { label: { en: "Customers", bn: "গ্রাহক" }, value: `${CUSTOMERS.length}`, icon: "server" },
      { label: { en: "Orders", bn: "অর্ডার" }, value: `${ORDER_IDS.length}`, icon: "download" },
    ];
  }
  const mode = asMode(live, step);
  const chips: Chip[] = [
    { label: { en: "Join", bn: "জয়েন" }, value: mode === "left" ? "LEFT" : "INNER", icon: "hops" },
    { label: { en: "Rows returned", bn: "ফেরত row" }, value: `${returnedRows(step, mode).length}`, icon: "globe" },
  ];
  if (step >= 5) {
    chips.push({ label: { en: "COUNT(*)", bn: "COUNT(*)" }, value: `${countStar(mode)}`, icon: "clock" });
    chips.push({ label: { en: "COUNT(orders.id)", bn: "COUNT(orders.id)" }, value: `${countColumn(mode)}`, icon: "ttl" });
  }
  return chips;
}
