import type { Chip } from "./chips.ts";
import { LIMIT, sceneFor } from "./ai-infrastructure.ts";

/** The live numbers of each step. `live` is the traffic multiplier (1 to 4); the stage starts at 2. */
export function aiInfrastructureChips(step: number, live: unknown): readonly Chip[] {
  const s = sceneFor(step, live);
  const last: Chip =
    step >= 6
      ? { label: { en: "Waiting in queue", bn: "কিউতে অপেক্ষায়" }, value: `${s.queued}`, icon: "hops" }
      : { label: { en: "429 errors", bn: "429 এরর" }, value: `${s.errors429}`, icon: "hops" };
  return [
    { label: { en: "Pods", bn: "Pod সংখ্যা" }, value: `${s.pods}`, icon: "server" },
    { label: { en: "Requests", bn: "অনুরোধ" }, value: `${s.sending} / min`, icon: "download" },
    { label: { en: "API limit", bn: "API সীমা" }, value: `${LIMIT} / min`, icon: "globe" },
    last,
  ];
}
