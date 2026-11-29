import type { Chip } from "./chips.ts";
import { amountAt, AUTO_LIMIT, clampAmount, EXAMPLE_CLOSED_CHATS, notesAt, reviewSample, routeAt, SAMPLE_PERCENT } from "./ai-human-in-the-loop.ts";

/** The live numbers of each step. `live` is the refund amount (USD) of the slider. */
export function aiHumanInTheLoopChips(step: number, live: unknown): readonly Chip[] {
  const amount = amountAt(step, clampAmount(live));
  const route = routeAt(step, amount);
  const chips: Chip[] = [{ label: { en: "Refund", bn: "রিফান্ড" }, value: `${amount} USD`, icon: "download" }];
  if (route === null) chips.push({ label: { en: "Auto limit", bn: "অটো সীমা" }, value: `≤ ${AUTO_LIMIT} USD`, icon: "ttl" });
  else chips.push({ label: { en: "Route", bn: "পথ" }, value: route, icon: "hops" });
  if (step === 5) chips.push({ label: { en: `Review ${SAMPLE_PERCENT} %`, bn: `রিভিউ ${SAMPLE_PERCENT} %` }, value: `${reviewSample()} / ${EXAMPLE_CLOSED_CHATS}`, icon: "server" });
  const notes = notesAt(step);
  if (notes !== null) chips.push({ label: { en: "Notes on ticket", bn: "টিকিটে নোট" }, value: `${notes}`, icon: "clock" });
  return chips;
}
