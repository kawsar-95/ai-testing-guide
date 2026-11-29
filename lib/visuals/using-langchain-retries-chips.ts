import type { Chip } from "./chips.ts";
import { DEFAULT_FAILURES, MAX_RETRIES, sceneFor } from "./using-langchain-retries.ts";

/** The live numbers of each step. `live` is the number of failures (0 to 7) the slider sets. */
export function usingLangchainRetriesChips(step: number, live: unknown): readonly Chip[] {
  const raw = typeof live === "number" && Number.isFinite(live) ? live : DEFAULT_FAILURES;
  const s = sceneFor(step, raw);
  const answer = s.last ? (s.last.code === "ok" ? "200" : s.last.code) : "—";
  return [
    { label: { en: "Retries", bn: "আবার চেষ্টা" }, value: `${s.retries} / ${MAX_RETRIES}`, icon: "hops" },
    { label: { en: "Wait so far", bn: "এ পর্যন্ত অপেক্ষা" }, value: `${s.waitS} s`, icon: "clock" },
    { label: { en: "Last answer", bn: "শেষ উত্তর" }, value: answer, icon: "server" },
  ];
}
