import type { Chip } from "./chips.ts";
import { STATE_PARTS, TOOL_IDS, VAGUE_PROMPTS, WORLD_CHANGING, emailsSent, notCalledTestPasses, readOnlyCount, testsNeeded } from "./agent-architecture-tools.ts";

/** The live numbers of each step. `live` is the approval switch for send_email (true = on); it starts on. */
export function agentArchitectureToolsChips(step: number, live: unknown): readonly Chip[] {
  const approval = typeof live === "boolean" ? live : true;
  if (step === 0) {
    return [
      { label: { en: "State parts", bn: "স্টেটের অংশ" }, value: `${STATE_PARTS.length}`, icon: "server" },
      { label: { en: "Tools", bn: "টুল" }, value: `${TOOL_IDS.length}`, icon: "hops" },
    ];
  }
  if (step === 1) {
    return [
      { label: { en: "Read-only tools", bn: "শুধু-পড়ার টুল" }, value: `${readOnlyCount()} / ${TOOL_IDS.length}`, icon: "globe" },
      { label: { en: "State parts", bn: "স্টেটের অংশ" }, value: `${STATE_PARTS.length}`, icon: "server" },
    ];
  }
  const chips: Chip[] = [
    { label: { en: "World-changing", bn: "পৃথিবী বদলায়" }, value: `${WORLD_CHANGING.length} / ${TOOL_IDS.length}`, icon: "globe" },
    { label: { en: "Emails sent", bn: "পাঠানো ইমেইল" }, value: step === 2 ? `${emailsSent(step, approval)}` : `${emailsSent(step, approval)} / ${VAGUE_PROMPTS}`, icon: "download" },
  ];
  if (step >= 4) chips.push({ label: { en: "Tests needed", bn: "দরকারি টেস্ট" }, value: `${testsNeeded()}`, icon: "hops" });
  if (step >= 6) chips.push({ label: { en: "Not-called test", bn: "না-কল টেস্ট" }, value: notCalledTestPasses(step, approval) ? "pass" : "FAIL", icon: "clock" });
  return chips;
}
