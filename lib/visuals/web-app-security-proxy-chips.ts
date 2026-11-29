import type { Chip } from "./chips.ts";
import { FLAWS_FIXED_BY_OWNER_CHECK, FLAWS_TOTAL, sceneFor } from "./web-app-security-proxy.ts";

/** The live numbers of each step. `live` is the owner-check switch (true = on); untouched, the check turns on at step 5. */
export function webAppSecurityProxyChips(step: number, live: unknown): readonly Chip[] {
  const scene = sceneFor(step, live);
  const checks: Chip = { label: { en: "Checks on server", bn: "সার্ভারে যাচাই" }, value: `${scene.checks}`, icon: "server" };
  if (scene.payloads) {
    return [
      { label: { en: "Flaws in requests", bn: "অনুরোধে দুর্বলতা" }, value: `${FLAWS_TOTAL}`, icon: "globe" },
      { label: { en: "Fixed by owner check", bn: "মালিক-যাচাইয়ে ঠিক" }, value: `${FLAWS_FIXED_BY_OWNER_CHECK} / ${FLAWS_TOTAL}`, icon: "hops" },
      checks,
    ];
  }
  return [
    { label: { en: "Order ID sent", bn: "পাঠানো order ID" }, value: `${scene.order}`, icon: "download" },
    { label: { en: "Status", bn: "স্ট্যাটাস" }, value: scene.status === null ? "-" : `${scene.status}`, icon: "clock" },
    { label: { en: "Rows of user A", bn: "user A-এর সারি" }, value: `${scene.foreignRows}`, icon: "hops" },
    checks,
  ];
}
