import type { Chip } from "./chips.ts";
import { CHUNK_TOKENS, K, TOKEN_LIMIT, fmt, parseMode, sceneFor, verdictAt } from "./rag-failure-triage.ts";

/** The live numbers of each step. `live` is the injected failure mode; the stage starts with "retrieval". */
export function ragFailureTriageChips(step: number, live: unknown): readonly Chip[] {
  const mode = parseMode(live);
  const scene = sceneFor(mode);
  if (step < 1) {
    return [
      { label: { en: "Chunks (k)", bn: "চাংক (k)" }, value: `${K}`, icon: "download" },
      { label: { en: "Tokens each", bn: "প্রতিটির টোকেন" }, value: `${CHUNK_TOKENS}`, icon: "clock" },
    ];
  }
  const chips: Chip[] = [
    { label: { en: `Precision@${K}`, bn: `প্রিসিশন@${K}` }, value: fmt(scene.precision), icon: "globe" },
    { label: { en: `Recall@${K}`, bn: `রিকল@${K}` }, value: fmt(scene.recall), icon: "download" },
  ];
  if (step >= 2) {
    const v = verdictAt(step, mode);
    chips.push({ label: { en: "First “no”", bn: "প্রথম “না”" }, value: v === null ? "—" : `Q${v + 1}`, icon: "hops" });
  }
  if (step >= 7) chips.push({ label: { en: "Prompt tokens", bn: "প্রম্পট টোকেন" }, value: `${scene.tokens} / ${TOKEN_LIMIT}`, icon: "clock" });
  return chips;
}
