import type { Chip } from "./chips.ts";
import { MEASURED_P95_MS, SMOKE_SECONDS, SMOKE_VUS, buildStatus, clampLimit, exitCodeAt } from "./k6-in-ci.ts";

/** The live numbers of each step. `live` is the p(95) limit in ms (the slider); the stage starts at 800. */
export function k6InCiChips(step: number, live: unknown): readonly Chip[] {
  const limit = clampLimit(live);
  const chips: Chip[] = [];
  if (step < 2) {
    chips.push({ label: { en: "Smoke test", bn: "স্মোক টেস্ট" }, value: `${SMOKE_VUS} VU / ${SMOKE_SECONDS} s`, icon: "clock" });
    chips.push({ label: { en: "Limit p(95)", bn: "সীমা p(95)" }, value: `< ${limit} ms`, icon: "ttl" });
    return chips;
  }
  chips.push({ label: { en: "p(95) / limit", bn: "p(95) / সীমা" }, value: `${MEASURED_P95_MS} / ${limit} ms`, icon: "clock" });
  if (step === 2) chips.push({ label: { en: "Smoke test", bn: "স্মোক টেস্ট" }, value: `${SMOKE_VUS} VU / ${SMOKE_SECONDS} s`, icon: "ttl" });
  const code = exitCodeAt(step, limit);
  if (code !== null) chips.push({ label: { en: "Exit code", bn: "এক্সিট কোড" }, value: `${code}`, icon: "server" });
  const status = buildStatus(step, limit);
  if (status !== "pending") chips.push({ label: { en: "Job", bn: "জব" }, value: status === "pass" ? "✓" : "✗", icon: "hops" });
  return chips;
}
