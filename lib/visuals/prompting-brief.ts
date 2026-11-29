/**
 * Rules of the "build a brief" lesson. Pure data, no JSX.
 *
 * From the page (content/ai-skills/prompting.mdx): the six parts of a brief (role, context, task,
 * examples, format, limits), and the advice of 3 to 5 examples that are diverse.
 * EXAMPLE NUMBERS (not on the page): 12 returned cases, the usable-case formula, the 4 dropped
 * cases of alike examples, and the 3 edge cases. They only show the idea; they are not measured.
 */

export const PARTS = ["role", "context", "task", "examples", "format", "limits"] as const;
export type Part = (typeof PARTS)[number];

export const TOTAL_PARTS = 6;
/** The page advises 3 to 5 examples. */
export const EXAMPLES_MIN = 3;
export const EXAMPLES_MAX = 5;
/** The stage uses the smallest advised number. */
export const EXAMPLE_COUNT = 3;
/** Example number: the model returns 12 test cases each time. */
export const RETURNED = 12;
/** Example number: how many edge cases diverse examples bring. */
export const EDGE_WHEN_DIVERSE = 3;
/** Example number: how many cases are lost as copies when all examples look alike. */
export const ALIKE_LOSS = 4;
/** The step that shows the "break it" case. */
export const BREAK_STEP = 6;

/** The step at which each part joins the brief. Format and limits join together. */
export const PART_STEP: Record<Part, number> = { role: 1, context: 2, task: 3, examples: 4, format: 5, limits: 5 };

export function layerOn(index: number, step: number): boolean {
  const part = PARTS[index];
  return part !== undefined && step >= PART_STEP[part];
}

/** How many parts are in the brief at this step (0 to 6). */
export function partsOn(step: number): number {
  let n = 0;
  for (let i = 0; i < PARTS.length; i++) if (layerOn(i, step)) n++;
  return n;
}

export function examplesOn(step: number): boolean {
  return step >= PART_STEP.examples;
}

/** Number of examples in the brief at this step. */
export function exampleCount(step: number): number {
  return examplesOn(step) ? EXAMPLE_COUNT : 0;
}

/** The format part (a table with fixed columns) is in the brief. */
export function tableOn(step: number): boolean {
  return step >= PART_STEP.format;
}

/** Without a live choice the examples are diverse, except in the "break it" step. */
export function defaultDiverse(step: number): boolean {
  return step < BREAK_STEP;
}

/** Example number: 2 + 1.5 x parts, rounded, out of 12. Alike examples lose 4 cases as copies. */
export function usableCases(step: number, diverse: boolean): number {
  const base = Math.round(2 + 1.5 * partsOn(step));
  const lost = examplesOn(step) && !diverse ? ALIKE_LOSS : 0;
  return Math.max(0, Math.min(RETURNED, base - lost));
}

/** Example number: diverse examples bring 3 edge cases; alike examples bring 0. */
export function edgeCases(step: number, diverse: boolean): number {
  return examplesOn(step) && diverse ? Math.min(EDGE_WHEN_DIVERSE, usableCases(step, diverse)) : 0;
}

/** What the result card shows. */
export type CardMode = "generic" | "role" | "context" | "task" | "style" | "pattern" | "table" | "tablePattern";

export function cardMode(step: number, diverse: boolean): CardMode {
  if (step >= PART_STEP.format) return diverse ? "table" : "tablePattern";
  if (step >= PART_STEP.examples) return diverse ? "style" : "pattern";
  if (step >= PART_STEP.task) return "task";
  if (step >= PART_STEP.context) return "context";
  if (step >= PART_STEP.role) return "role";
  return "generic";
}
