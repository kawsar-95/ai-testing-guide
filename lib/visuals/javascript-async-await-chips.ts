import type { Chip } from "./chips.ts";
import { BLOCKS_TOTAL, blocksRun, callerValue, parseLive, promiseState } from "./javascript-async-await.ts";

/** The live numbers of each step. `live` is { ok, awaited } from the two switches. */
export function javascriptAsyncAwaitChips(step: number, live: unknown): readonly Chip[] {
  const l = parseLive(live);
  const state = promiseState(step, l.ok);
  const value = callerValue(step, l);
  return [
    { label: { en: "Promise", bn: "প্রমিস" }, value: state === "none" ? "–" : state, icon: "server" },
    { label: { en: "Test holds", bn: "টেস্টের হাতে" }, value: value ?? "–", icon: "download" },
    { label: { en: "Blocks run", bn: "চলা ব্লক" }, value: `${blocksRun(step, l.ok)} / ${BLOCKS_TOTAL}`, icon: "hops" },
  ];
}
