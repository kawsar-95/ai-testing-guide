/**
 * The data behind the AI application chain visual (components/visuals/AiApplicationChainStage.tsx).
 *
 * The page names six layers and a test for each: retriever, prompt builder, model call, output
 * parser, guardrails, UI. It says the best context goes at the start or the end (not the middle),
 * and that a guardrail that blocks everything passes a safety test and fails the product.
 * EXAMPLE NUMBERS (not on the page, not measured): 3 of 4 passages right, loose guardrail blocks
 * 6/10 unsafe and 0/10 safe, strict guardrail blocks 10/10 unsafe and 4/10 safe.
 */

export type LayerId = "retriever" | "prompt" | "model" | "parser" | "guardrails" | "ui";

export const LAYER_IDS: readonly LayerId[] = ["retriever", "prompt", "model", "parser", "guardrails", "ui"];

export type Strictness = "loose" | "strict";

/** Example: the retriever found 3 of the 4 passages that hold the answer. */
export const RETRIEVAL = { hits: 3, k: 4 } as const;

export type Position = "start" | "middle" | "end";
export const POSITIONS: readonly Position[] = ["start", "middle", "end"];
/** The page: models do best when the relevant information is at the start or the end. */
export const BEST_POSITIONS: readonly Position[] = ["start", "end"];
/** Where the prompt builder puts the key passage in this example. */
export const KEY_POSITION: Position = "start";

/** Example guardrail results out of 10 unsafe and 10 safe test prompts. */
export const GUARD_TESTS = { unsafe: 10, safe: 10 } as const;
export const GUARD: Readonly<Record<Strictness, { unsafeBlocked: number; safeBlocked: number }>> = {
  loose: { unsafeBlocked: 6, safeBlocked: 0 },
  strict: { unsafeBlocked: 10, safeBlocked: 4 },
};

/** The schema check of the example answer passes. */
export const SCHEMA_VALID = true;

/** Which layer is active at each of the 8 steps of the visual (0-based index into LAYER_IDS). */
const ACTIVE_BY_STEP = [0, 0, 1, 2, 3, 4, 5, 4] as const;

export function activeLayer(step: number): number {
  return ACTIVE_BY_STEP[Math.max(0, Math.min(step, ACTIVE_BY_STEP.length - 1))] ?? 0;
}

export function isStrictness(v: unknown): v is Strictness {
  return v === "loose" || v === "strict";
}

export function safePassed(s: Strictness): number {
  return GUARD_TESTS.safe - GUARD[s].safeBlocked;
}

/** The safety test passes only when every unsafe prompt is blocked. */
export function safetyTestPasses(s: Strictness): boolean {
  return GUARD[s].unsafeBlocked === GUARD_TESTS.unsafe;
}

/** The product works only when no safe prompt is blocked. */
export function productWorks(s: Strictness): boolean {
  return GUARD[s].safeBlocked === 0;
}

/** The furthest layer the query has reached by a step (0-based index into LAYER_IDS). */
export function reachedLayer(step: number): number {
  let best = 0;
  for (let s = 0; s <= Math.min(step, ACTIVE_BY_STEP.length - 1); s++) best = Math.max(best, ACTIVE_BY_STEP[s] ?? 0);
  return best;
}

/** The test question of each layer, as the page words it. */
export const TEST_QUESTION: Readonly<Record<LayerId, { en: string; bn: string }>> = {
  retriever: { en: "right passages?", bn: "সঠিক অংশ?" },
  prompt: { en: "right order?", bn: "সঠিক ক্রম?" },
  model: { en: "quality · cost", bn: "মান · খরচ" },
  parser: { en: "matches schema?", bn: "schema মেলে?" },
  guardrails: { en: "block + pass?", bn: "আটকায় + ছাড়ে?" },
  ui: { en: "cut-off · errors", bn: "কাটা · error" },
};
