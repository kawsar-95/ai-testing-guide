import type { Chip } from "./chips.ts";
import { GATE_NAME, RULE_NAME, asRule, deletedRows, failedGate, rejectedSoFar, rowsIn, LAST_STEP } from "./sql-constraints.ts";

/** The live numbers of each step. `live` is the delete rule ("noAction" | "restrict" | "cascade"). */
export function sqlConstraintsChips(step: number, live: unknown): readonly Chip[] {
  const rule = asRule(live);
  const rows = rowsIn(step, rule);
  const gate = failedGate(step, rule);
  const chips: Chip[] = [
    { label: { en: "Rows: students / enrollments", bn: "রো: students / enrollments" }, value: `${rows.students} / ${rows.enrollments}`, icon: "server" },
    { label: { en: "Rows rejected", bn: "প্রত্যাখ্যাত রো" }, value: `${rejectedSoFar(step, rule)}`, icon: "hops" },
  ];
  if (step >= 2) chips.push({ label: { en: "Gate that failed", bn: "যে গেট ব্যর্থ" }, value: gate ? GATE_NAME[gate] : "–", icon: "globe" });
  if (step >= LAST_STEP) chips.push({ label: { en: `Rows deleted (${RULE_NAME[rule]})`, bn: `মোছা রো (${RULE_NAME[rule]})` }, value: `${deletedRows(step, rule)}`, icon: "download" });
  return chips;
}
