import type { Chip } from "./chips.ts";
import { avgTokens, checklistLoads, hasChecklist, parseLive, releaseSessions, RULES_TOKENS, SESSIONS } from "./procedural-memory.ts";

/** The live numbers of each step. `live` is { place, pct } of the controls. */
export function proceduralMemoryChips(step: number, live: unknown): readonly Chip[] {
  const { place, pct } = parseLive(live);
  if (!hasChecklist(step)) {
    return [
      { label: { en: "Rules tokens", bn: "রুলের টোকেন" }, value: `${RULES_TOKENS}`, icon: "download" },
      { label: { en: "Sessions with rules", bn: "রুলসহ সেশন" }, value: `${SESSIONS} / ${SESSIONS}`, icon: "server" },
    ];
  }
  const chips: Chip[] = [
    { label: { en: "Tokens per session", bn: "সেশনপ্রতি টোকেন" }, value: `${avgTokens(step, place, pct)}`, icon: "download" },
    { label: { en: "Checklist loaded", bn: "চেকলিস্ট লোড" }, value: `${checklistLoads(step, place, pct)} / ${SESSIONS}`, icon: "server" },
  ];
  if (step >= 5) chips.push({ label: { en: "Release sessions", bn: "রিলিজ সেশন" }, value: `${releaseSessions(pct)} / ${SESSIONS}`, icon: "clock" });
  return chips;
}
