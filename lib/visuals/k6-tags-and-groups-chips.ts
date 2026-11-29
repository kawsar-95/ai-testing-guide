import type { Chip } from "./chips.ts";
import { lineCount, slowEndpoint, thresholdsActive } from "./k6-tags-and-groups.ts";

/** The live numbers of each step. `live` is the tags switch (true = tags on); the stage starts with tags on. */
export function k6TagsAndGroupsChips(step: number, live: unknown): readonly Chip[] {
  const on = typeof live === "boolean" ? live : true;
  const slow = slowEndpoint(step, on);
  return [
    { label: { en: "p95 lines", bn: "p95 লাইন" }, value: `${lineCount(step, on)}`, icon: "hops" },
    { label: { en: "Slow endpoint", bn: "ধীর endpoint" }, value: slow ?? "?", icon: "server" },
    { label: { en: "Thresholds", bn: "থ্রেশহোল্ড" }, value: `${thresholdsActive(step)}`, icon: "clock" },
  ];
}
