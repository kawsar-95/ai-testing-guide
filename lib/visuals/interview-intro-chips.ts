import type { Chip } from "./chips.ts";
import { avgRps, clampUsers, DEFAULT_USERS_M, fmt, million, perDay, STEP_COUNT, stepsDone } from "./interview-intro.ts";

/** The live numbers of each step. `live` is the user count in millions from the slider (default 10). */
export function interviewIntroChips(step: number, live: unknown): readonly Chip[] {
  const users = typeof live === "number" ? clampUsers(live) : DEFAULT_USERS_M;
  const chips: Chip[] = [{ label: { en: "Users", bn: "ব্যবহারকারী" }, value: `${users}M`, icon: "globe" }];
  if (step >= 1) {
    chips.push({ label: { en: "Per day", bn: "প্রতিদিন" }, value: million(perDay(users)), icon: "download" });
    chips.push({ label: { en: "Avg req/s", bn: "গড় req/s" }, value: `~${fmt(avgRps(users))}`, icon: "server" });
  }
  chips.push({ label: { en: "Steps done", bn: "ধাপ শেষ" }, value: `${stepsDone(step)} / ${STEP_COUNT}`, icon: "hops" });
  return chips;
}
