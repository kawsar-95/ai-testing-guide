import type { Chip } from "./chips.ts";
import {
  BATCH_MAX_REQUESTS,
  ROWS,
  SEED,
  batchRequests,
  callsPerRow,
  clampSources,
  costText,
  fillRatePct,
  validRows,
} from "./data-enrichment.ts";

/** The live numbers of each step. `live` is the number of sources in the waterfall (1 to 3); the stage starts with 3. */
export function dataEnrichmentChips(step: number, live: unknown): readonly Chip[] {
  const n = typeof live === "number" && Number.isFinite(live) ? clampSources(live) : 3;
  const fill: Chip = { label: { en: "Fill rate", bn: "ভরা সারির হার" }, value: `${fillRatePct(n, step)}%`, icon: "download" };
  const calls: Chip = { label: { en: "Calls per row", bn: "প্রতি সারিতে কল" }, value: callsPerRow(n, step), icon: "hops" };
  if (step <= 0) return [{ label: { en: "Rows", bn: "সারি" }, value: `${ROWS}`, icon: "server" }];
  if (step === 1) {
    return [
      { label: { en: "Rows", bn: "সারি" }, value: `${ROWS}`, icon: "server" },
      { label: { en: "Seed", bn: "সিড" }, value: `${SEED}`, icon: "ttl" },
    ];
  }
  if (step <= 4) return [fill, calls];
  if (step === 5) {
    return [fill, { label: { en: "Batch size", bn: "ব্যাচের আকার" }, value: `${batchRequests(n)} / ${BATCH_MAX_REQUESTS}`, icon: "globe" }, calls];
  }
  const cost: Chip = { label: { en: "Cost (example)", bn: "খরচ (উদাহরণ)" }, value: costText(n, step), icon: "clock" };
  if (step === 6) return [fill, calls, cost];
  return [fill, { label: { en: "Valid rows", bn: "বৈধ সারি" }, value: `${validRows(n)} / ${ROWS}`, icon: "globe" }, calls, cost];
}
