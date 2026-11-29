import type { Chip } from "./chips.ts";
import { INPUT_TOKENS, MAX_TOKENS, firstTextMs, hasResponse, outputTokens, totalMs } from "./calling-llm-apis.ts";

/** The live numbers of each step. `live` is the stream switch (true = streaming); the stage starts with the whole response. */
export function callingLlmApisChips(step: number, live: unknown): readonly Chip[] {
  const stream = typeof live === "boolean" ? live : false;
  const input: Chip = { label: { en: "Input tokens", bn: "ইনপুট টোকেন" }, value: `${INPUT_TOKENS}`, icon: "server" };
  if (!hasResponse(step)) {
    return [input, { label: { en: "max_tokens", bn: "max_tokens (সীমা)" }, value: `${MAX_TOKENS}`, icon: "ttl" }];
  }
  return [
    input,
    { label: { en: "Output tokens", bn: "আউটপুট টোকেন" }, value: `${outputTokens(step)}`, icon: "download" },
    { label: { en: "First text", bn: "প্রথম টেক্সট" }, value: `${firstTextMs(stream, step)} ms`, icon: "clock" },
    { label: { en: "Total time", bn: "মোট সময়" }, value: `${totalMs(step)} ms`, icon: "hops" },
  ];
}
