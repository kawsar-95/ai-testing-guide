import type { Chip } from "./chips.ts";
import { CAP_CENTS, allowedCount, blockedBy, blockedCount, spendCents, usd } from "./ai-agents-guardrails.ts";

/** The live numbers of each step. `live` is the broad Bash allow switch (true = on); the stage starts with it on. */
export function aiAgentsGuardrailsChips(step: number, live: unknown): readonly Chip[] {
  const broad = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "Allowed", bn: "অনুমোদিত" }, value: `${allowedCount(step, broad)}`, icon: "server" },
    { label: { en: "Blocked", bn: "আটকানো" }, value: `${blockedCount(step, broad)}`, icon: "hops" },
    { label: { en: "By sandbox", bn: "স্যান্ডবক্সে" }, value: `${blockedBy(step, broad, "sandbox")}`, icon: "globe" },
    { label: { en: "Spend / cap", bn: "খরচ / সীমা" }, value: `${usd(spendCents(step))} / ${usd(CAP_CENTS)}`, icon: "download" },
  ];
  return chips;
}
