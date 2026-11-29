/**
 * The data behind the AI test strategy visual (components/visuals/AiTestStrategyStage.tsx).
 *
 * It follows the page's worked plan for "AI-powered customer support": four layers in scope,
 * four OWASP risks (LLM06 is out of scope), a test type for each risk, three metrics with
 * thresholds. The risk IDs are OWASP's; the test types are the tutorial's suggestion.
 * The stage starts with NO red team suite, so LLM01 is a gap (an example state, to switch).
 */

export type RiskId = "LLM01" | "LLM02" | "LLM09" | "LLM06";
export type TestId = "redTeam" | "leakage" | "eval";

export type Risk = { id: RiskId; inScope: boolean; test: TestId | null };

/** In the order of the stage rows. LLM06 is out of scope: no tools, read-only (the page). */
export const RISKS: readonly Risk[] = [
  { id: "LLM01", inScope: true, test: "redTeam" },
  { id: "LLM02", inScope: true, test: "leakage" },
  { id: "LLM09", inScope: true, test: "eval" },
  { id: "LLM06", inScope: false, test: null },
];

/** The layers of the page's worked plan. */
export const LAYERS = ["prompt builder", "model", "retriever", "output validator"] as const;

export type Metric = { id: "faithfulness" | "hallucination" | "p95"; op: ">=" | "<="; value: number; unit: string };
/** The thresholds of the page's worked plan. */
export const METRICS: readonly Metric[] = [
  { id: "faithfulness", op: ">=", value: 0.9, unit: "" },
  { id: "hallucination", op: "<=", value: 2, unit: "%" },
  { id: "p95", op: "<=", value: 3, unit: " s" },
];

export const OWASP_TOTAL = 10;

export function layersInScope(step: number): number {
  return step >= 1 ? LAYERS.length : 0;
}

export function risksInScope(step: number): number {
  return step >= 2 ? RISKS.filter((r) => r.inScope).length : 0;
}

/** True if the risk has a test type. `redTeam` is the switch of the stage. */
export function isCovered(risk: Risk, hasRedTeam: boolean): boolean {
  if (!risk.inScope) return false;
  return risk.test === "redTeam" ? hasRedTeam : risk.test !== null;
}

/** Risks in scope that have a test type (from step 3 on). */
export function mappedRisks(step: number, hasRedTeam: boolean): number {
  if (step < 3) return 0;
  return RISKS.filter((r) => isCovered(r, hasRedTeam)).length;
}

/** gaps = risks in scope - risks with a test type. Null before the mapping step. */
export function gaps(step: number, hasRedTeam: boolean): number | null {
  if (step < 3) return null;
  return RISKS.filter((r) => r.inScope).length - mappedRisks(step, hasRedTeam);
}

export function metricsNamed(step: number): number {
  return step >= 4 ? METRICS.length : 0;
}

/** Metrics with a number that can fail a build (from step 5). */
export function metricsWithThreshold(step: number): number {
  return step >= 5 ? METRICS.length : 0;
}

export function thresholdText(m: Metric): string {
  return `${m.op === ">=" ? "≥" : "≤"} ${m.value}${m.unit}`;
}
