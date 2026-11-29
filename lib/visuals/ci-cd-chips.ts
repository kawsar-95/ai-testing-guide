import type { Chip } from "./chips.ts";
import { checks, sequentialMin, startedJobs, STEP_GREEN, versionsFrom, wallMin } from "./ci-cd.ts";

/** The live numbers of each step. `live` is the number of matrix versions (1 to 4); the default is 2. */
export function ciCdChips(step: number, live: unknown): readonly Chip[] {
  const versions = versionsFrom(live);
  const chips: Chip[] = [
    { label: { en: "Jobs at once", bn: "একসাথে জব" }, value: `${startedJobs(step, versions)}`, icon: "server" },
    { label: { en: "Wall time", bn: "দেয়ালঘড়ির সময়" }, value: `${wallMin(step, versions)} min`, icon: "clock" },
    { label: { en: "One by one", bn: "একটার পর একটা" }, value: `${sequentialMin(step, versions)} min`, icon: "hops" },
  ];
  if (step >= STEP_GREEN) {
    const c = checks(step, versions);
    chips.push({ label: { en: "Checks passed", bn: "পাস করা চেক" }, value: `${c.passed} / ${c.total}`, icon: "globe" });
  }
  return chips;
}
