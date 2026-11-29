import type { Chip } from "./chips.ts";
import { CLIENTS_EXAMPLE, eventsFrom, lpRequests, sseRequests, STEP_COUNT, wsRequests } from "./long-polling-ws-sse.ts";

/** The live numbers of each step. `live` is the event count of the slider (example numbers). */
export function longPollingWsSseChips(step: number, live: unknown): readonly Chip[] {
  const events = eventsFrom(live);
  const chips: Chip[] = [
    { label: { en: "Long polling requests", bn: "লং পোলিং অনুরোধ" }, value: `${lpRequests(step, events)}`, icon: "download" },
    { label: { en: "SSE requests", bn: "SSE অনুরোধ" }, value: `${sseRequests(step)}`, icon: "server" },
    { label: { en: "WebSocket requests", bn: "WebSocket অনুরোধ" }, value: `${wsRequests(step)}`, icon: "globe" },
  ];
  if (step >= STEP_COUNT - 1) chips.push({ label: { en: "Clients (example)", bn: "ক্লায়েন্ট (নমুনা)" }, value: `${CLIENTS_EXAMPLE}`, icon: "hops" });
  return chips;
}
