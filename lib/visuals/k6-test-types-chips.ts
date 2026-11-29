import type { Chip } from "./chips.ts";
import { asTestType, durationSeconds, formatDuration, isRate, peak, percentOfCapacity } from "./k6-test-types.ts";

/** The live numbers of each step. `live` is the chosen test type; before a choice, the step's own type. */
export function k6TestTypesChips(step: number, live: unknown): readonly Chip[] {
  const type = asTestType(live, step);
  const top = peak(type);
  return [
    { label: { en: "Peak load", bn: "সর্বোচ্চ লোড" }, value: isRate(type) ? `${top}/s` : `${top} VUs`, icon: "hops" },
    { label: { en: "Duration", bn: "সময়" }, value: formatDuration(durationSeconds(type)), icon: "clock" },
    { label: { en: "Of capacity (example)", bn: "ক্ষমতার (উদাহরণ)" }, value: `${percentOfCapacity(type)} %`, icon: "server" },
  ];
}
