import type { Chip } from "./chips.ts";
import { callsAt, errorsAt, resultsNeeded, resultsSent, runMs } from "./ai-agents-act-with-tools.ts";

/** The live numbers of each step. `live` is the run mode (true = read-only tools, run together). */
export function aiAgentsActWithToolsChips(step: number, live: unknown): readonly Chip[] {
  const parallel = typeof live === "boolean" ? live : true;
  const chips: Chip[] = [
    { label: { en: "tool_use calls", bn: "tool_use কল" }, value: `${callsAt(step).length}`, icon: "hops" },
    { label: { en: "tool_result sent", bn: "tool_result পাঠানো" }, value: `${resultsSent(step)} / ${resultsNeeded(step)}`, icon: "download" },
  ];
  if (step >= 5) chips.push({ label: { en: "Run time (example)", bn: "চালানোর সময় (উদাহরণ)" }, value: `${runMs(parallel)} ms`, icon: "clock" });
  if (step === 6) chips.push({ label: { en: "is_error", bn: "is_error" }, value: `${errorsAt(step)} / ${callsAt(step).length}`, icon: "server" });
  return chips;
}
