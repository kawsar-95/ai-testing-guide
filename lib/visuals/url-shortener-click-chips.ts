import type { Chip } from "./chips.ts";
import { clampHit, codeSpace, dbReads, fmtRate, READS_PER_S, RECORD_KB, TTL_SECONDS } from "./url-shortener-click.ts";

/** The live numbers of each step. `live` is the hit rate in percent (0 to 99) from the slider. */
export function urlShortenerClickChips(step: number, live: unknown): readonly Chip[] {
  const hit = clampHit(live);
  const chips: Chip[] = [
    { label: { en: "Hit rate", bn: "হিট রেট" }, value: `${hit}%`, icon: "download" },
    { label: { en: "Reads at database", bn: "ডেটাবেসে রিড" }, value: `${fmtRate(dbReads(hit))} /s`, icon: "server" },
  ];
  if (step === 0) chips.push({ label: { en: "Codes, 7 characters", bn: "কোড, 7 অক্ষর" }, value: codeSpace().toExponential(2).replace("e+", "e"), icon: "globe" });
  if (step === 1) chips.push({ label: { en: "Record size", bn: "রেকর্ডের আকার" }, value: `${RECORD_KB} KB`, icon: "download" });
  if (step >= 2) chips.push({ label: { en: "Reads in", bn: "রিড আসছে" }, value: `${fmtRate(READS_PER_S)} /s`, icon: "hops" });
  if (step >= 7) chips.push({ label: { en: "TTL", bn: "TTL" }, value: `${TTL_SECONDS} s`, icon: "ttl" });
  return chips;
}
