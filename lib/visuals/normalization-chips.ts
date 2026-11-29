import type { Chip } from "./chips.ts";
import { COPIES, joins, staleAfterFailure, tablesAt, writesForMove } from "./normalization.ts";

/** The live numbers of each step. `live` is the switch (true = denormalized); the stage starts normalized. */
export function normalizationChips(step: number, live: unknown): readonly Chip[] {
  const denormalized = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Tables", bn: "টেবিল" }, value: `${tablesAt(step)}`, icon: "server" },
    { label: { en: "Joins per read", bn: "প্রতি রিডে জয়েন" }, value: `${joins(step, denormalized)}`, icon: "hops" },
  ];
  if (step >= 5) chips.push({ label: { en: "Rows to write", bn: "লেখার রো" }, value: `${writesForMove(denormalized)} / ${COPIES}`, icon: "download" });
  if (step >= 6) chips.push({ label: { en: "Stale copies", bn: "পুরোনো কপি" }, value: `${staleAfterFailure(denormalized)}`, icon: "globe" });
  return chips;
}
