import type { Chip } from "./chips.ts";
import { STEP, reachableHosts, secretsInRepo, serverCount } from "./architecture-cloud-architecture.ts";

/** The live numbers of each step. `live` is the switch (true = database in the public subnet); the stage starts private. */
export function architectureCloudArchitectureChips(step: number, live: unknown): readonly Chip[] {
  const dbPublic = typeof live === "boolean" ? live : false;
  const chips: Chip[] = [
    { label: { en: "Reachable hosts", bn: "পৌঁছানো হোস্ট" }, value: `${reachableHosts(step, dbPublic)}`, icon: "globe" },
  ];
  if (step >= STEP.appServers) chips.push({ label: { en: "Servers", bn: "সার্ভার" }, value: `${serverCount(step)}`, icon: "server" });
  if (step >= STEP.secrets) chips.push({ label: { en: "Secrets in repo", bn: "রিপোতে সিক্রেট" }, value: `${secretsInRepo(step)}` });
  return chips;
}
