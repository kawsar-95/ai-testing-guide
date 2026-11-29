import type { Chip } from "./chips.ts";
import { configBlocks, planAtStep, planText, stateResources } from "./terraform-plan-apply-state.ts";

/** The live numbers of each step. `live` is the switch: true = the resource block is removed from the config after the apply. */
export function terraformPlanApplyStateChips(step: number, live: unknown): readonly Chip[] {
  const removed = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "In config", bn: "কনফিগে" }, value: `${configBlocks(step, removed)}`, icon: "download" },
    { label: { en: "In state", bn: "স্টেটে" }, value: `${stateResources(step)}`, icon: "server" },
  ];
  const plan = planAtStep(step, removed);
  if (plan) chips.push({ label: { en: "Plan + ~ -", bn: "প্ল্যান + ~ -" }, value: planText(plan), icon: "hops" });
  return chips;
}
