import type { Chip } from "./chips.ts";
import { CAPACITY_VUS, VOLUME_GB, clampIndex, durationLabel, durationMinutes, memoryPct, ofLimitPct, peakVus } from "./k6-performance-test-types.ts";

/** The live numbers of each step. `live` is the slider position (run length of the soak test). */
export function k6PerformanceTestTypesChips(step: number, live: unknown): readonly Chip[] {
  const index = clampIndex(live);
  const minutes = durationMinutes(index);
  const chips: Chip[] = [
    { label: { en: "Peak VUs / limit", bn: "সর্বোচ্চ VU / সীমা" }, value: `${peakVus(step)} / ${CAPACITY_VUS}`, icon: "server" },
    { label: { en: "Share of limit", bn: "সীমার অংশ" }, value: `${ofLimitPct(step)} %`, icon: "hops" },
  ];
  if (step === 4 || step === 5) {
    chips.push({ label: { en: "Run length", bn: "চলার সময়" }, value: durationLabel(minutes), icon: "clock" });
    chips.push({ label: { en: "Memory used", bn: "ব্যবহৃত মেমরি" }, value: `${memoryPct(minutes)} %`, icon: "ttl" });
  }
  if (step >= 6) chips.push({ label: { en: "Data size", bn: "ডেটার আকার" }, value: `${VOLUME_GB} GB`, icon: "download" });
  return chips;
}
