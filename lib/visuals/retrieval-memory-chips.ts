import type { Chip } from "./chips.ts";
import { DEFAULT_K, STORE_SIZE, clampK, keyPosition, keyStatus } from "./retrieval-memory.ts";

/** The live numbers of each step. `live` is k, the number of top results (1 to 8). */
export function retrievalMemoryChips(step: number, live: unknown): readonly Chip[] {
  const k = clampK(live ?? DEFAULT_K);
  const chips: Chip[] = [{ label: { en: "Results in context", bn: "কনটেক্সটে রেজাল্ট" }, value: `${k} / ${STORE_SIZE}`, icon: "download" }];
  if (step < 2) {
    chips.push({ label: { en: "Docs in store", bn: "স্টোরে ডক" }, value: `${STORE_SIZE}`, icon: "server" });
    return chips;
  }
  const pos = keyPosition(k);
  chips.push({ label: { en: "Key doc place", bn: "মূল ডকের জায়গা" }, value: pos === null ? "–" : `${pos} / ${k}`, icon: "hops" });
  if (step >= 4) {
    const status = keyStatus(k);
    chips.push({ label: { en: "Key doc used", bn: "মূল ডক ব্যবহার" }, value: status === "used" ? "✓" : status === "risky" ? "?" : "✗", icon: "globe" });
  }
  return chips;
}
