import type { Chip } from "./chips.ts";
import { alertsSoFar, commentsSoFar, eventsIn, failedSoFar, passedFilter } from "./workflow-automation-funnel.ts";

/** The live numbers of each step. `live` is the error-workflow switch (true = set); the stage starts with it off. */
export function workflowAutomationFunnelChips(step: number, live: unknown): readonly Chip[] {
  const errorWorkflow = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [{ label: { en: "Events in", bn: "ইভেন্ট ঢুকেছে" }, value: `${eventsIn()}`, icon: "download" }];
  if (step >= 1) chips.push({ label: { en: "Passed filter", bn: "ফিল্টার পার" }, value: `${passedFilter()} / ${eventsIn()}`, icon: "hops" });
  if (step >= 3) chips.push({ label: { en: "Alerts / failed", bn: "অ্যালার্ট / ব্যর্থ" }, value: `${alertsSoFar(step, errorWorkflow)} / ${failedSoFar(step)}`, icon: "server" });
  if (step >= 4) chips.push({ label: { en: "Comments", bn: "কমেন্ট" }, value: `${commentsSoFar(step)}`, icon: "globe" });
  return chips;
}
