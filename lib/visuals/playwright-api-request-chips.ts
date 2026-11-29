import type { Chip } from "./chips.ts";
import { READ_STEP, RESPONSE_STEP, isOk, parseLive, throwsOnStatus } from "./playwright-api-request.ts";

const UNKNOWN = "—";

/** The live numbers of each step. `live` is { status, fail } from the stage control. */
export function playwrightApiRequestChips(step: number, live: unknown): readonly Chip[] {
  const { status, fail } = parseLive(live);
  const gotResponse = step >= RESPONSE_STEP && !throwsOnStatus(status, fail);
  return [
    { label: { en: "status()", bn: "স্ট্যাটাস" }, value: gotResponse ? `${status}` : UNKNOWN, icon: "server" },
    { label: { en: "ok()", bn: "ok() মান" }, value: gotResponse && step >= READ_STEP ? `${isOk(status)}` : UNKNOWN, icon: "download" },
    { label: { en: "failOnStatusCode", bn: "failOnStatusCode অপশন" }, value: fail ? "on" : "off", icon: "globe" },
    { label: { en: "Throws", bn: "ছোড়ে error" }, value: step >= RESPONSE_STEP ? `${throwsOnStatus(status, fail)}` : UNKNOWN, icon: "hops" },
  ];
}
