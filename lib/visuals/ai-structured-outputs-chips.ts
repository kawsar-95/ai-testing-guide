import type { Chip } from "./chips.ts";
import { REQUIRED_KEYS, clampLimit, keysAt, stopReason, tokensUsed } from "./ai-structured-outputs.ts";

/** The live numbers of each step. `live` is the max_tokens limit from the slider. */
export function aiStructuredOutputsChips(step: number, live: unknown): readonly Chip[] {
  const limit = clampLimit(live);
  const done = step >= 2;
  return [
    { label: { en: "Required keys", bn: "দরকারি কী" }, value: `${keysAt(step, limit)} / ${REQUIRED_KEYS.length}`, icon: "hops" },
    { label: { en: "Tokens / max_tokens", bn: "টোকেন / max_tokens" }, value: `${done ? tokensUsed(limit) : 0} / ${limit}`, icon: "download" },
    { label: { en: "stop_reason", bn: "থামার কারণ" }, value: done ? stopReason(limit) : "—", icon: "server" },
  ];
}
