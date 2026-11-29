import type { Chip } from "./chips.ts";
import { MIN_SECONDS, cleanDuration, outputsOn, rawRows, reportWritten } from "./k6-reports-and-dashboard.ts";

/** The live numbers of each step. `live` is the run length in seconds (slider); the stage starts at 60 s. */
export function k6ReportsAndDashboardChips(step: number, live: unknown): readonly Chip[] {
  const seconds = cleanDuration(live);
  const chips: Chip[] = [
    { label: { en: "Outputs on", bn: "চালু output" }, value: `${outputsOn(step)} / 4`, icon: "server" },
    { label: { en: "Run length", bn: "run-এর সময়" }, value: `${seconds} s`, icon: "clock" },
  ];
  if (step >= 4) {
    chips.push({ label: { en: "Report rule", bn: "report-এর নিয়ম" }, value: `${seconds} s ${reportWritten(seconds) ? ">" : "≤"} ${MIN_SECONDS} s`, icon: "globe" });
  }
  if (step >= 5) chips.push({ label: { en: "Raw rows", bn: "raw সারি" }, value: `${rawRows(seconds)}`, icon: "download" });
  return chips;
}
