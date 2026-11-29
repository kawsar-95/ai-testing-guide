import type { Chip } from "./chips.ts";
import { chunksInPrompt, contextAt, retrievedAt, usedAt, DEFAULT_CHUNKS, clampChunks, modeAt, type Level } from "./advanced-rag-failures.ts";

const SIGN: Record<Level, string> = { yes: "✓", partly: "½", no: "✗" };

/** The live numbers of each step. `live` is the chunk slider (number); the stage starts at the example value. */
export function advancedRagFailuresChips(step: number, live: unknown): readonly Chip[] {
  const n = clampChunks(typeof live === "number" ? live : DEFAULT_CHUNKS);
  const retrieved = retrievedAt(step);
  const context = contextAt(step);
  const known = modeAt(step) !== null;
  return [
    { label: { en: "Retrieved?", bn: "ফেরত এসেছে?" }, value: retrieved ? SIGN[retrieved] : "?", icon: "download" },
    { label: { en: "In context?", bn: "প্রম্পটে আছে?" }, value: context ? SIGN[context] : "?", icon: "server" },
    { label: { en: "Used?", bn: "ব্যবহার হয়েছে?" }, value: known ? (usedAt(step, n) ? "✓" : "✗") : "?", icon: "globe" },
    { label: { en: "Chunks in prompt", bn: "প্রম্পটে chunk" }, value: `${chunksInPrompt(step, n)}`, icon: "hops" },
  ];
}
