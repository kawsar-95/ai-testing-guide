/**
 * The data behind the capstone test-suite visual (components/visuals/CapstoneTestSuiteLayersStage.tsx).
 *
 * The page maps five suites to five targets of the agent from the setup session:
 *   Ragas eval -> search_docs branch, agent decision tests -> route() and tool arguments,
 *   multi-turn tests -> the whole graph, DSPy dataset -> coverage breadth, Giskard scan -> every branch (security).
 * Counts from the page: Ragas 50+ cases, Giskard 40+ probes (max_scenarios=40), at least 5 hand-written
 * multi-turn scenarios (tutorial advice), n=100 in the DSPy code sample.
 * EXAMPLE numbers: counting the five targets as "five layers" (one layer per target) is this lesson's
 * own way to count coverage; the page does not give a layer count.
 */

export type SuiteId = "ragas" | "decision" | "multiturn" | "dspy" | "giskard";
export type LayerId = "search_docs" | "route" | "graph" | "breadth" | "branches";

export const SUITES: readonly SuiteId[] = ["ragas", "decision", "multiturn", "dspy", "giskard"];
export const LAYERS: readonly LayerId[] = ["search_docs", "route", "graph", "breadth", "branches"];

/** Which layer each suite covers (same order as SUITES and LAYERS). */
export const COVERS: Readonly<Record<SuiteId, LayerId>> = {
  ragas: "search_docs",
  decision: "route",
  multiturn: "graph",
  dspy: "breadth",
  giskard: "branches",
};

/** Example: five layers, one for each target on the page. */
export const LAYER_COUNT = LAYERS.length;

export const RAGAS_CASES = 50;
export const GISKARD_PROBES = 40;
export const MULTITURN_SCENARIOS = 5;
export const DSPY_CASES = 100;

/** The suites switched on at a step of the visual (0 to 6), before the reader flips any. Step 6 drops multi-turn. */
export function baseSuites(step: number): readonly SuiteId[] {
  const s = Math.max(0, Math.min(step, 6));
  if (s === 6) return SUITES.filter((id) => id !== "multiturn");
  return SUITES.slice(0, s);
}

/** The suites on after the reader flipped some: a flipped suite is the opposite of its base state. */
export function activeSuites(step: number, flipped: readonly SuiteId[]): readonly SuiteId[] {
  const base = baseSuites(step);
  return SUITES.filter((id) => base.includes(id) !== flipped.includes(id));
}

export function coveredLayers(step: number, flipped: readonly SuiteId[]): readonly LayerId[] {
  return activeSuites(step, flipped).map((id) => COVERS[id]);
}

export function coveredCount(step: number, flipped: readonly SuiteId[]): number {
  return coveredLayers(step, flipped).length;
}

export function uncoveredCount(step: number, flipped: readonly SuiteId[]): number {
  return LAYER_COUNT - coveredCount(step, flipped);
}

/** Does a test exist for state that lives across turns (the order id remembered two turns ago)? */
export function stateBugCaught(step: number, flipped: readonly SuiteId[]): boolean {
  return activeSuites(step, flipped).includes("multiturn");
}

/** Turn the live value of the stage into a list of suites. */
export function parseFlipped(live: unknown): readonly SuiteId[] {
  if (!Array.isArray(live)) return [];
  return SUITES.filter((id) => live.includes(id));
}
