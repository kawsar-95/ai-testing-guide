import type { Chip } from "./chips.ts";
import { CALLS, COMPARE_FROM, WIRE, callsSoFar, fieldsNeeded, fieldsReturned, returnedSoFar, clampNeeded, styleFor } from "./rest-graphql-grpc.ts";

/** The live numbers of each step. `live` is the number of fields the screen needs (the slider). */
export function restGraphqlGrpcChips(step: number, live: unknown): readonly Chip[] {
  const needed = clampNeeded(live);
  if (step >= COMPARE_FROM) {
    return [
      { label: { en: "Calls (R·G·g)", bn: "কল (R·G·g)" }, value: `${CALLS.rest} · ${CALLS.graphql} · ${CALLS.grpc}`, icon: "hops" },
      {
        label: { en: "Fields back (R·G·g)", bn: "ফিল্ড ফেরত (R·G·g)" },
        value: `${fieldsReturned("rest", needed)} · ${fieldsReturned("graphql", needed)} · ${fieldsReturned("grpc", needed)}`,
        icon: "download",
      },
      { label: { en: "Needed", bn: "দরকার" }, value: `${needed}`, icon: "server" },
    ];
  }
  const style = styleFor(step) ?? "rest";
  const chips: Chip[] = [
    { label: { en: "Calls", bn: "কল" }, value: `${callsSoFar(step)} / ${CALLS[style]}`, icon: "hops" },
    { label: { en: "Fields back / needed", bn: "ফিল্ড ফেরত / দরকার" }, value: `${returnedSoFar(step, needed)} / ${fieldsNeeded(style, needed)}`, icon: "download" },
  ];
  if (step >= 3) chips.push({ label: { en: "On the wire", bn: "তারে ডেটা" }, value: WIRE[style], icon: "globe" });
  return chips;
}
