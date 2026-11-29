import type { Chip } from "./chips.ts";
import { sceneFor } from "./typescript-strict-checks.ts";

/** The live numbers of each step. `live` is the strict switch (true = strict on); the stage starts with strict on. */
export function typescriptStrictChecksChips(step: number, live: unknown): readonly Chip[] {
  const strict = typeof live === "boolean" ? live : true;
  const scene = sceneFor(step, strict);
  return [
    { label: { en: "tsc errors", bn: "tsc ত্রুটি" }, value: `${scene.errors}`, icon: "hops" },
    { label: { en: "Run-time crashes", bn: "চলার সময় ক্র্যাশ" }, value: `${scene.crashes}`, icon: "server" },
    { label: { en: "Flagged before run", bn: "চলার আগে ধরা" }, value: `${scene.errors} / ${scene.problems}`, icon: "clock" },
  ];
}
