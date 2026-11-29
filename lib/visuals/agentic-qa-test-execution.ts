/**
 * The data behind the "One failure, three layers" visual (components/visuals/AgenticQaTestExecutionStage.tsx).
 *
 * The page says: a green screen does not prove the data is right, so check the UI, the API and the
 * database. Its table: "API wrong -> API or business logic"; "API and page agree, stored row wrong
 * -> Data". A ref is valid only for the snapshot it came from. The amounts below (500, 50, 5000)
 * are EXAMPLE numbers, not from the page.
 */

export type Layer = "ui" | "api" | "db";
export const LAYERS: readonly Layer[] = ["ui", "api", "db"];

/** What is broken: nothing, the API answer, or the stored row. */
export type Mode = "same" | "api" | "row";
export const MODES: readonly Mode[] = ["same", "api", "row"];

/** Example numbers: the amount the cash-out should give, and two wrong values. */
export const EXPECTED = 500;
export const WRONG_API = 50;
export const WRONG_ROW = 5000;

export const EVIDENCE_TOTAL = 5;
/** The five kinds of evidence of the page, in the order the visual saves them. */
export const EVIDENCE_KINDS = ["run facts", "screenshot", "console log", "network log", "database rows"] as const;

export function asMode(live: unknown): Mode {
  return live === "api" || live === "row" ? live : "same";
}

/** The amount each layer reports. The page always shows the good screen. */
export function amounts(mode: Mode): Record<Layer, number> {
  return { ui: EXPECTED, api: mode === "api" ? WRONG_API : EXPECTED, db: mode === "row" ? WRONG_ROW : EXPECTED };
}

/** The first layer, from the top, that disagrees with the expected amount. null = all agree. */
export function firstWrongLayer(mode: Mode): Layer | null {
  const a = amounts(mode);
  return LAYERS.find((l) => a[l] !== EXPECTED) ?? null;
}

/** pass, a defect, or (when the fresh session does not repeat it) a false alarm or setup problem. */
export type Verdict = "pass" | "defect" | "false-alarm";
export function verdictFor(mode: Mode, repeatsInFreshSession = true): Verdict {
  if (firstWrongLayer(mode) === null) return "pass";
  return repeatsInFreshSession ? "defect" : "false-alarm";
}

/** Layers read by the end of a step (0 to 3). */
export function layersChecked(step: number): number {
  return [0, 0, 0, 1, 2, 3, 3, 3][clamp(step)] ?? 3;
}

/** Pieces of evidence saved by the end of a step (0 to 5). */
export function evidenceSaved(step: number): number {
  return [1, 1, 1, 3, 4, 5, 5, 5][clamp(step)] ?? 5;
}

/** The ref @e1 from the first snapshot stays valid until the page changes (the click at step 1 changes it). */
export function refValid(step: number): boolean {
  return step < 2;
}

function clamp(step: number): number {
  return Math.max(0, Math.min(step, 7));
}
