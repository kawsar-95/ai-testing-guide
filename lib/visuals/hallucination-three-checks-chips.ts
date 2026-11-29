import type { Chip } from "./chips.ts";
import {
  CLAIMS,
  DEFAULT_TEMPERATURE,
  N_SAMPLES,
  STEP_OF,
  TEMPERATURES,
  TOTAL_CLAIMS,
  distinct,
  failures,
  samples,
  supportedClaims,
} from "./hallucination-three-checks.ts";

/** The live numbers of each step. `live` is the temperature (0, 0.7 or 1); the stage starts at 0.7. */
export function hallucinationThreeChecksChips(step: number, live: unknown): readonly Chip[] {
  const temperature = typeof live === "number" && TEMPERATURES.includes(live) ? live : DEFAULT_TEMPERATURE;
  const chips: Chip[] = [{ label: { en: "Temperature", bn: "টেম্পারেচার" }, value: `${temperature}`, icon: "ttl" }];
  if (step < STEP_OF.grounding) {
    chips.unshift({ label: { en: "Claims", bn: "দাবি" }, value: `${TOTAL_CLAIMS}`, icon: "download" });
    return chips;
  }
  if (step >= STEP_OF.report) {
    const f = failures(temperature);
    chips.unshift({ label: { en: "Failures", bn: "ব্যর্থতা" }, value: `${f.grounding} · ${f.external} · ${f.consistency}`, icon: "hops" });
    chips.unshift({ label: { en: "Supported", bn: "সমর্থিত" }, value: `${supportedClaims()} / ${TOTAL_CLAIMS}`, icon: "server" });
    return chips;
  }
  if (step >= STEP_OF.samples) {
    const third = CLAIMS[2];
    const spread = distinct(samples(third ? third.id : 3, temperature));
    chips.unshift({ label: { en: "Distinct answers", bn: "আলাদা উত্তর" }, value: `${spread} / ${N_SAMPLES}`, icon: "globe" });
  }
  chips.unshift({ label: { en: "Supported", bn: "সমর্থিত" }, value: `${supportedClaims()} / ${TOTAL_CLAIMS}`, icon: "server" });
  return chips;
}
