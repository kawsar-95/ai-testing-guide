import type { Chip } from "./chips.ts";
import { fmt, mineAt, othersAt, savepoints, total, type Ending } from "./transactions.ts";

/** The live numbers of each step. `live` is the ending of the transaction ("commit" or "rollback"). */
export function transactionsChips(step: number, live: unknown): readonly Chip[] {
  const end: Ending = live === "rollback" ? "rollback" : "commit";
  const mine = mineAt(step, end);
  return [
    { label: { en: "You see", bn: "আপনি দেখেন" }, value: fmt(mine), icon: "download" },
    { label: { en: "Others see", bn: "অন্যরা দেখে" }, value: fmt(othersAt(step, end)), icon: "globe" },
    { label: { en: "Your total", bn: "আপনার মোট" }, value: `${total(mine)}`, icon: "server" },
    { label: { en: "Savepoints", bn: "সেভপয়েন্ট" }, value: `${savepoints(step)}`, icon: "hops" },
  ];
}
