import type { Chip } from "./chips.ts";
import { keptTurns, orderIdUsed, roles, tokensInWindow, turnsAt, WINDOW_LIMIT } from "./multi-turn-context-window.ts";

/** The live numbers of each step. `live` is the scratchpad switch (true = on); it starts on. */
export function multiTurnContextWindowChips(step: number, live: unknown): readonly Chip[] {
  const scratch = typeof live === "boolean" ? live : true;
  const turns = turnsAt(step);
  const r = roles(turns);
  return [
    { label: { en: "Tokens in window", bn: "উইন্ডোতে টোকেন" }, value: `${tokensInWindow(turns)} / ${WINDOW_LIMIT}`, icon: "download" },
    { label: { en: "Turns kept", bn: "টার্ন রাখা আছে" }, value: `${keptTurns(turns)} / ${turns}`, icon: "hops" },
    { label: { en: "User / assistant msgs", bn: "ইউজার / অ্যাসিস্ট্যান্ট বার্তা" }, value: `${r.user} / ${r.assistant}`, icon: "server" },
    { label: { en: "Order id used", bn: "ব্যবহৃত অর্ডার id" }, value: orderIdUsed(step, scratch), icon: "globe" },
  ];
}
