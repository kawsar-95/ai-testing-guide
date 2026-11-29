import type { Chip } from "./chips.ts";
import { clampReplicas, lintErrors, renderedObjects, replicasAt, revisionNow, SET_DEFAULT } from "./cncf-build-deliver.ts";

/** The live numbers of each step. `live` is the replicaCount slider (a number); it starts at 3. */
export function cncfBuildDeliverChips(step: number, live: unknown): readonly Chip[] {
  const replicas = clampReplicas(typeof live === "number" ? live : SET_DEFAULT);
  const chips: Chip[] = [{ label: { en: "replicas", bn: "রেপ্লিকা" }, value: `${replicasAt(step, replicas)}`, icon: "server" }];
  if (step >= 2) chips.push({ label: { en: "Rendered objects", bn: "রেন্ডার করা অবজেক্ট" }, value: `${renderedObjects(step, replicas)}`, icon: "download" });
  if (step >= 3) chips.push({ label: { en: "Lint errors", bn: "লিন্ট ত্রুটি" }, value: `${lintErrors(replicas)}` });
  if (step >= 4) chips.push({ label: { en: "Revision", bn: "রিভিশন" }, value: `${revisionNow(step, replicas)}`, icon: "hops" });
  return chips;
}
