import type { Chip } from "./chips.ts";
import { clampSeconds, messagesAt, sleepPasses, waitPasses, waitTimeS, wastedS } from "./chatbot-ui-wait.ts";

/** The live numbers of each step. `live` is the answer time slider (1 to 12 s). */
export function chatbotUiWaitChips(step: number, live: unknown): readonly Chip[] {
  const s = clampSeconds(live);
  const answer: Chip = { label: { en: "Answer time", bn: "উত্তরের সময়" }, value: `${s} s`, icon: "clock" };
  const messages: Chip = { label: { en: "Messages", bn: "বার্তা" }, value: `${messagesAt()}`, icon: "download" };
  const sleep: Chip = { label: { en: "Sleep 5 s", bn: "স্লিপ 5 s" }, value: sleepPasses(s) ? "✓" : "✗", icon: "ttl" };
  const wait: Chip = { label: { en: "Wait", bn: "অপেক্ষা" }, value: waitPasses(s) ? `✓ ${waitTimeS(s)} s` : "✗", icon: "hops" };
  const wasted: Chip = { label: { en: "Wasted", bn: "নষ্ট সময়" }, value: `${wastedS(s)} s`, icon: "ttl" };
  if (step < 3) return [answer, messages];
  if (step === 3) return [answer, sleep, wasted];
  if (step === 4) return [answer, sleep, wait, wasted];
  return [answer, sleep, wait, messages];
}
