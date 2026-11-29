import type { Chip } from "./chips.ts";
import { FAILED_REQUESTS, LIMIT_MS, failedPctOfRun, failuresSoFar, requestsSoFar, viewFrom, worstP95 } from "./k6-case-study-deadlock.ts";

/** The live numbers of each step. `live` is the view switch: "both" (default) or "p95" (p95 only). */
export function k6CaseStudyDeadlockChips(step: number, live: unknown): readonly Chip[] {
  const view = viewFrom(live);
  const worst = worstP95(step);
  const chips: Chip[] = [
    { label: { en: "Worst p95 / limit", bn: "সবচেয়ে খারাপ p95 / সীমা" }, value: `${worst > 0 ? worst : "–"} / ${LIMIT_MS} ms`, icon: "clock" },
  ];
  if (view === "p95") {
    chips.push({ label: { en: "Failed (hidden)", bn: "ব্যর্থ (লুকানো)" }, value: "?", icon: "server" });
    return chips;
  }
  chips.push({ label: { en: "Failed requests", bn: "ব্যর্থ অনুরোধ" }, value: `${failuresSoFar(step)} / ${requestsSoFar(step)}`, icon: "server" });
  if (step >= 5) chips.push({ label: { en: "Failed of run", bn: "রানে ব্যর্থ" }, value: `${failedPctOfRun()}%`, icon: "globe" });
  if (step >= 7) chips.push({ label: { en: "HTTP 500", bn: "HTTP 500" }, value: `${FAILED_REQUESTS}`, icon: "download" });
  return chips;
}
