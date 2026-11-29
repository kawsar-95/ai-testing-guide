import type { Chip } from "./chips.ts";
import { BLOCKED_STEP, credentialsValue, ERROR_CODE, FILTER_COUNT, hasMarks, MAX_GENERATION_MIN, TEST_PATH } from "./image-generation.ts";

/** The live numbers of each step. `live` is the switch (true = resized and re-saved); the stage starts with true. */
export function imageGenerationChips(step: number, live: unknown): readonly Chip[] {
  const resized = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "Safety filters", bn: "safety ফিল্টার" }, value: `${FILTER_COUNT}`, icon: "server" },
    { label: { en: "Test path steps", bn: "টেস্ট পথের ধাপ" }, value: `${TEST_PATH.length}`, icon: "hops" },
  ];
  if (step >= 2 && step < BLOCKED_STEP) chips.push({ label: { en: "Up to", bn: "সর্বোচ্চ" }, value: `${MAX_GENERATION_MIN} min`, icon: "clock" });
  if (hasMarks(step)) chips.push({ label: { en: "Credentials intact", bn: "credentials অক্ষত" }, value: `${credentialsValue(step, resized)}`, icon: "globe" });
  if (step === BLOCKED_STEP) chips.push({ label: { en: "Error code", bn: "এরর কোড" }, value: ERROR_CODE, icon: "download" });
  return chips;
}
