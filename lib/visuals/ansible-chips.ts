import type { Chip } from "./chips.ts";
import { HANDLER_COUNT, HOSTS, TASK_COUNT, runAt } from "./ansible.ts";

/** The live numbers of each step. `live` is the check mode switch (true = check mode); the stage starts with a real run. */
export function ansibleChips(step: number, live: unknown): readonly Chip[] {
  const check = typeof live === "boolean" ? live : false;
  const run = runAt(step, check);
  if (step < 2) {
    return [
      { label: { en: "Hosts", bn: "হোস্ট" }, value: `${HOSTS}`, icon: "server" },
      { label: { en: "Tasks", bn: "টাস্ক" }, value: `${TASK_COUNT}`, icon: "hops" },
      { label: { en: "Handlers", bn: "হ্যান্ডলার" }, value: `${HANDLER_COUNT}`, icon: "globe" },
    ];
  }
  const dash = "–";
  return [
    { label: { en: "Changed", bn: "বদলেছে" }, value: run ? `${run.changed}` : dash, icon: "hops" },
    { label: { en: "OK", bn: "ঠিক আছে" }, value: run ? `${run.ok}` : dash, icon: "clock" },
    { label: { en: "Handler runs", bn: "হ্যান্ডলার চলা" }, value: run ? `${run.handlerRuns}` : dash, icon: "server" },
  ];
}
