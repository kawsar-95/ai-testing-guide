import type { Chip } from "./chips.ts";
import { RETRY_CAP, TOOL_FIELDS, TOOL_USE_ID, idChecked, retriesAt, toolResult } from "./harness-tool-calling.ts";

/** The live numbers of each step. `live` is the switch (true = the tool succeeds); the stage starts with success. */
export function harnessToolCallingChips(step: number, live: unknown): readonly Chip[] {
  const ok = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "Schema fields", bn: "স্কিমা ফিল্ড" }, value: `${TOOL_FIELDS.length}`, icon: "server" },
    { label: { en: "Id match", bn: "আইডি মিল" }, value: idChecked(step) ? `✓ ${TOOL_USE_ID}` : "—", icon: "globe" },
    { label: { en: "Retries", bn: "আবার চেষ্টা" }, value: `${retriesAt(step, ok)} / ${RETRY_CAP}`, icon: "hops" },
  ];
  if (step >= 5) chips.push({ label: { en: "Result", bn: "ফলাফল" }, value: toolResult(ok).is_error ? "is_error" : "ok", icon: "download" });
  return chips;
}
