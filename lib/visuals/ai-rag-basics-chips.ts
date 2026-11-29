import type { Chip } from "./chips.ts";
import { CONTEXT_TOKENS_MAX, CONTEXT_TOKENS_MIN, HANDBOOK_PAGES, SMALL_BASE_TOKENS, TOP_K, targetRank } from "./ai-rag-basics.ts";

/** The live numbers of each step. `live` is the BM25 switch (true = BM25 added); the stage starts with it off. */
export function aiRagBasicsChips(step: number, live: unknown): readonly Chip[] {
  const bm25 = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [{ label: { en: "Handbook", bn: "হ্যান্ডবুক" }, value: `${HANDBOOK_PAGES} pages`, icon: "download" }];
  if (step < 2) chips.push({ label: { en: "Prompt limit", bn: "প্রম্পট সীমা" }, value: `${SMALL_BASE_TOKENS} tokens`, icon: "server" });
  else chips.push({ label: { en: "Top-K", bn: "টপ-K" }, value: `${TOP_K}`, icon: "server" });
  if (step >= 3) chips.push({ label: { en: "WFH-2 rank", bn: "WFH-2 র‍্যাঙ্ক" }, value: `${targetRank(bm25)}`, icon: "hops" });
  if (step >= 5) chips.push({ label: { en: "Context added", bn: "যোগ করা প্রসঙ্গ" }, value: `${CONTEXT_TOKENS_MIN}-${CONTEXT_TOKENS_MAX} tokens`, icon: "ttl" });
  return chips;
}
