import type { Chip } from "./chips.ts";
import { callFor, decidedBy, matchedSoFar, outcomeSymbol, RULES, sandboxSymbol } from "./harness-permission-rules.ts";

/** The live numbers of each step. `live` is the id of the chosen call; the stage starts with the first one. */
export function harnessPermissionRulesChips(step: number, live: unknown): readonly Chip[] {
  const c = callFor(live);
  const chips: Chip[] = [
    { label: { en: "Rules matched", bn: "মেলা রুল" }, value: `${matchedSoFar(step, c)} / ${RULES.length}`, icon: "hops" },
    { label: { en: "Decided by", bn: "সিদ্ধান্ত নেয়" }, value: decidedBy(step, c) ?? "–", icon: "server" },
    { label: { en: "Call runs", bn: "কল চলে" }, value: outcomeSymbol(step, c) },
  ];
  if (step >= 6) chips.push({ label: { en: "In sandbox", bn: "স্যান্ডবক্সে" }, value: sandboxSymbol(c) });
  return chips;
}
