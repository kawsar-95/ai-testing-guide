import type { Chip } from "./chips.ts";
import { checkOn, outcomeAt } from "./api-object-auth-jwt.ts";

/** The live numbers of each step. `live` is the object-level check switch (true = on); without it, the check is on from step 4. */
export function apiObjectAuthJwtChips(step: number, live: unknown): readonly Chip[] {
  const check = checkOn(step, typeof live === "boolean" ? live : null);
  const out = outcomeAt(step, check);
  return [
    { label: { en: "Status", bn: "স্ট্যাটাস" }, value: out ? `${out.status}` : "—", icon: "server" },
    { label: { en: "Checks passed", bn: "পাস হওয়া যাচাই" }, value: out ? `${out.passed} / ${out.run}` : "—", icon: "hops" },
    { label: { en: "B's orders read", bn: "B-এর পড়া অর্ডার" }, value: out?.leaked ? "1" : "0", icon: "download" },
  ];
}
