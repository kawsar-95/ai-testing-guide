import type { Chip } from "./chips.ts";
import { clampBatch, deploysPerWeek, failRatePercent, leadLabel, suspects } from "./devops-lifecycle-loop.ts";

/** The live numbers of each step. `live` is the batch size (commits per deploy) from the slider. */
export function devopsLifecycleLoopChips(step: number, live: unknown): readonly Chip[] {
  const batch = clampBatch(live);
  const chips: Chip[] = [
    { label: { en: "Deploys / week", bn: "ডেপ্লয় / সপ্তাহ" }, value: `${deploysPerWeek(batch)}`, icon: "download" },
    { label: { en: "Change lead time", bn: "চেঞ্জ লিড টাইম" }, value: leadLabel(batch), icon: "clock" },
  ];
  if (step >= 6) {
    chips.push({ label: { en: "Suspects", bn: "সন্দেহভাজন কমিট" }, value: `${suspects(batch)}`, icon: "hops" });
    chips.push({ label: { en: "Change fail rate", bn: "চেঞ্জ ফেইল রেট" }, value: `${failRatePercent(batch)}%`, icon: "server" });
  }
  return chips;
}
