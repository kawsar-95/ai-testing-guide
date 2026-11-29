import type { Chip } from "./chips.ts";
import { LIMIT, idMatch, retriesUsed, schemaValid, stopReason } from "./tool-calling.ts";

const mark = (v: boolean | null): string => (v === null ? "—" : v ? "✓" : "✗");

/** The live numbers of each step. `live` is the strict switch (true = strict on); the stage starts with strict off. */
export function toolCallingChips(step: number, live: unknown): readonly Chip[] {
  const strict = typeof live === "boolean" ? live : false;
  return [
    { label: { en: "stop_reason", bn: "stop_reason" }, value: stopReason(step) ?? "—", icon: "hops" },
    { label: { en: "Schema valid", bn: "স্কিমা ঠিক" }, value: mark(schemaValid(step, strict)), icon: "download" },
    { label: { en: "Retries used", bn: "আবার চেষ্টা" }, value: `${retriesUsed(step, strict)} / ${LIMIT}`, icon: "ttl" },
    { label: { en: "Id match", bn: "id মেলে" }, value: mark(idMatch(step)), icon: "server" },
  ];
}
