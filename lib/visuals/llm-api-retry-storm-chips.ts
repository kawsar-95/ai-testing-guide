import type { Chip } from "./chips.ts";
import {
  backoffWaits,
  CLIENT_TIMEOUT_S,
  firstWait,
  PROVIDER_TIMEOUT_S,
  requestsInFirstSecondAt,
  statusFor,
  type RetryStyle,
} from "./llm-api-retry-storm.ts";

/** The live numbers of each step. `live` is the retry style ("naive" or "backoff"); the stage starts naive. */
export function llmApiRetryStormChips(step: number, live: unknown): readonly Chip[] {
  const style: RetryStyle = live === "backoff" ? "backoff" : "naive";
  const chips: Chip[] = [
    { label: { en: "Status", bn: "স্ট্যাটাস" }, value: statusFor(step), icon: "server" },
    { label: { en: "Requests in 1 s", bn: "1 s-এ অনুরোধ" }, value: `${requestsInFirstSecondAt(step, style)}`, icon: "hops" },
  ];
  if (step >= 2 && step <= 4) {
    const wait = step >= 3 && style === "backoff" ? backoffWaits().join(", ") : `${firstWait(style)}`;
    chips.push({ label: { en: "Wait before retry", bn: "আবার চেষ্টার আগে অপেক্ষা" }, value: `${step >= 3 ? wait : firstWait(style)} s`, icon: "clock" });
  }
  if (step >= 6) chips.push({ label: { en: "Timeouts", bn: "টাইমআউট" }, value: `${CLIENT_TIMEOUT_S} < ${PROVIDER_TIMEOUT_S} s`, icon: "ttl" });
  return chips;
}
