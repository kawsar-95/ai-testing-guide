import type { Chip } from "./chips.ts";
import { GUARD, GUARD_TESTS, KEY_POSITION, LAYER_IDS, RETRIEVAL, SCHEMA_VALID, activeLayer, isStrictness } from "./ai-application-chain.ts";

/** The live numbers of each step. `live` is the guardrail strictness; the stage starts strict. */
export function aiApplicationChainChips(step: number, live: unknown): readonly Chip[] {
  const s = isStrictness(live) ? live : "strict";
  const chips: Chip[] = [{ label: { en: "Layer", bn: "স্তর" }, value: `${activeLayer(step) + 1} / ${LAYER_IDS.length}`, icon: "hops" }];
  if (step === 1) chips.push({ label: { en: "Right passages", bn: "সঠিক অংশ" }, value: `${RETRIEVAL.hits} / ${RETRIEVAL.k}`, icon: "download" });
  if (step === 2 || step === 3) chips.push({ label: { en: "Context position", bn: "context-এর জায়গা" }, value: KEY_POSITION });
  if (step === 4) chips.push({ label: { en: "Schema valid", bn: "schema ঠিক" }, value: SCHEMA_VALID ? "yes" : "no" });
  if (step >= 5) {
    chips.push({ label: { en: "Unsafe blocked", bn: "অনিরাপদ আটকানো" }, value: `${GUARD[s].unsafeBlocked} / ${GUARD_TESTS.unsafe}`, icon: "server" });
    chips.push({ label: { en: "Safe blocked", bn: "নিরাপদ আটকানো" }, value: `${GUARD[s].safeBlocked} / ${GUARD_TESTS.safe}`, icon: "globe" });
  }
  return chips;
}
