import type { Chip } from "./chips.ts";
import {
  CALLS_WITHOUT_GATEWAY,
  CALLS_WITH_GATEWAY,
  SERVICE_IDS,
  SLOW_FROM_STEP,
  pageMs,
  sceneFor,
  sectionsAnswered,
} from "./architecture-api-gateway.ts";

/** The live numbers of each step. `live` is the timeout switch (true = timeout on); the stage starts with it on. */
export function architectureApiGatewayChips(step: number, live: unknown): readonly Chip[] {
  const timeoutOn = typeof live === "boolean" ? live : true;
  const scene = sceneFor(step, timeoutOn);
  const chips: Chip[] = [
    { label: { en: "Client calls", bn: "ক্লায়েন্ট কল" }, value: `${CALLS_WITH_GATEWAY} / ${CALLS_WITHOUT_GATEWAY}`, icon: "hops" },
  ];
  if (step < 3) {
    chips.push({ label: { en: "Services called", bn: "ডাকা সার্ভিস" }, value: `${scene.fannedOut ? SERVICE_IDS.length : 0} / ${SERVICE_IDS.length}`, icon: "server" });
  } else {
    chips.push({ label: { en: "Sections", bn: "সেকশন" }, value: `${sectionsAnswered(step >= SLOW_FROM_STEP, timeoutOn)} / ${SERVICE_IDS.length}`, icon: "download" });
  }
  if (step >= 4) {
    chips.push({ label: { en: "Page time", bn: "পেজ সময়" }, value: `${pageMs(step >= SLOW_FROM_STEP, timeoutOn)} ms`, icon: "clock" });
  }
  return chips;
}
