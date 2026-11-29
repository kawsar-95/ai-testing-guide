/**
 * The data behind the "knowledge base update hits the gate" visual
 * (components/visuals/RagKbUpdateGateStage.tsx).
 *
 * From the page: a knowledge base update runs the quality scan, which generates scenarios
 * tagged `llm`, `retrieval` or `history`; the app answers each; the scan's LLM judge scores
 * pass or fail; if any scenario failed the update is blocked, if none it deploys. A hand-written
 * set of 20 or 50 questions covers only what a tester thought to ask.
 *
 * EXAMPLE NUMBERS (not on the page, chosen for the picture): the 8 / 8 / 4 split of the 20
 * generated scenarios, and 3 failing retrieval-tagged scenarios. The 20 comes from the page's
 * `max_scenarios=20` code sample and the page's "20 or 50" hand-written set.
 */

export type Tag = "llm" | "retrieval" | "history";
export type Mode = "generated" | "handwritten";
export type Gate = "waiting" | "block" | "deploy";

export const TAGS: readonly Tag[] = ["llm", "retrieval", "history"];

/** Example split of the scenario budget across the three tags. */
export const SPLIT: Readonly<Record<Tag, number>> = { llm: 8, retrieval: 8, history: 4 };

/** Example: how many retrieval-tagged scenarios fail after the update. */
export const FAILED_RETRIEVAL = 3;

/** max_scenarios in the page's sample, and the size of the hand-written set. */
export const MAX_SCENARIOS = 20;
export const HAND_WRITTEN = 20;

export const LAST_STEP = 6;

export type Scene = {
  total: number;
  answered: number;
  judged: boolean;
  grouped: boolean;
  fixed: boolean;
  failed: number;
  passed: number;
  failedByTag: Readonly<Record<Tag, number>>;
  gate: Gate;
};

/** The tag of every scenario cell, in order. A hand-written question has no tag. */
export function cellTags(mode: Mode): readonly (Tag | null)[] {
  if (mode === "handwritten") return Array.from({ length: HAND_WRITTEN }, () => null);
  return TAGS.flatMap((tag) => Array.from({ length: SPLIT[tag] }, () => tag));
}

/** The failing tag counts once judged: the stale set misses the change, the generated set finds it. */
function failures(mode: Mode, fixed: boolean): Record<Tag, number> {
  if (mode === "handwritten" || fixed) return { llm: 0, retrieval: 0, history: 0 };
  return { llm: 0, retrieval: FAILED_RETRIEVAL, history: 0 };
}

export function sceneFor(step: number, mode: Mode): Scene {
  const s = Math.max(0, Math.min(step, LAST_STEP));
  const total = s === 0 ? 0 : mode === "handwritten" ? HAND_WRITTEN : MAX_SCENARIOS;
  const fixed = s >= 6;
  const judged = s >= 3;
  const failedByTag = judged ? failures(mode, fixed) : { llm: 0, retrieval: 0, history: 0 };
  const failed = failedByTag.llm + failedByTag.retrieval + failedByTag.history;
  const gate: Gate = s < 5 ? "waiting" : failed > 0 ? "block" : "deploy";
  return { total, answered: s >= 2 ? total : 0, judged, grouped: s >= 4, fixed, failed, passed: judged ? total - failed : 0, failedByTag, gate };
}

/** Which cells fail, in cell order (the first failing ones of each tag). */
export function failedCells(step: number, mode: Mode): readonly boolean[] {
  const scene = sceneFor(step, mode);
  const seen: Record<Tag, number> = { llm: 0, retrieval: 0, history: 0 };
  return cellTags(mode).map((tag) => {
    if (!tag) return false;
    const fails = seen[tag] < scene.failedByTag[tag];
    seen[tag] += 1;
    return fails;
  });
}

/** Pass rate as "passed / scenarios". */
export function passRate(step: number, mode: Mode): string {
  const scene = sceneFor(step, mode);
  return scene.judged ? `${scene.passed} / ${scene.total}` : "–";
}
