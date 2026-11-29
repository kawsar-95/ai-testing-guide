import type { Chip } from "./chips.ts";
import { BATCH_PRICE_PCT, CAP, HIT_PCT, callsPerMin, capacityPct, clampLoad, loadAtStep } from "./system-design.ts";

/** The live numbers of each step. `live` is the traffic slider (requests/min); without it the step's own traffic is used. */
export function systemDesignChips(step: number, live: unknown): readonly Chip[] {
  const load = typeof live === "number" ? clampLoad(live) : loadAtStep(step);
  const chips: Chip[] = [];
  if (step >= 1) chips.push({ label: { en: "Cache hit rate", bn: "ক্যাশ হিট হার" }, value: `${HIT_PCT}%`, icon: "download" });
  chips.push({ label: { en: "Model calls/min", bn: "মডেল কল/মিনিট" }, value: `${callsPerMin(load)} / ${CAP}`, icon: "server" });
  chips.push({ label: { en: "Capacity used", bn: "ক্ষমতা ব্যবহার" }, value: `${capacityPct(load)}%`, icon: "ttl" });
  if (step >= 3) chips.push({ label: { en: "Batch price", bn: "ব্যাচ দাম" }, value: `${BATCH_PRICE_PCT}%`, icon: "clock" });
  return chips;
}
