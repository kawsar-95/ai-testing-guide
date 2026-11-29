import type { Chip } from "./chips.ts";
import { TIMEOUT_S, clampBurst, envsAt, newColdStarts, runSeconds, warmHits } from "./aws-data-serverless.ts";

/** The live numbers of each step. `live` is the slider: events at the same time (a number). */
export function awsDataServerlessChips(step: number, live: unknown): readonly Chip[] {
  const burst = clampBurst(live);
  const chips: Chip[] = [
    { label: { en: "Environments", bn: "এনভায়রনমেন্ট" }, value: `${envsAt(step, burst)}`, icon: "server" },
    { label: { en: "New cold starts", bn: "নতুন কোল্ড স্টার্ট" }, value: `${newColdStarts(step, burst)}`, icon: "download" },
  ];
  if (step === 4 || step === 5) chips.push({ label: { en: "Warm hits", bn: "ওয়ার্ম হিট" }, value: `${warmHits(step, burst)}`, icon: "hops" });
  const run = runSeconds(step);
  if (run !== null) chips.push({ label: { en: "Run / timeout", bn: "চলা / টাইমআউট" }, value: `${run} / ${TIMEOUT_S} s`, icon: "clock" });
  return chips;
}
