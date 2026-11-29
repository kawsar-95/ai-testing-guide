/**
 * The data behind the model-comparison visual (components/visuals/ModelComparisonCategoriesStage.tsx).
 *
 * From the page: one config lists three providers (sonnet-4-6, haiku-4-5, gpt-6-luna), the golden
 * dataset has a category on every case, and the per-category table reads
 *   short fact 12 cases .98/.96/.91, policy lookup 18 cases .95/.94/.72, multi-hop 10 cases .91/.68/.55.
 * The page calls fifty pairs "a reasonable start"; its table counts 40 cases (12 + 18 + 10), so the
 * stage scores 40 cases as an example and keeps "50 pairs" for the dataset itself.
 *
 * EXAMPLE NUMBERS (not on the page): the "re-run after a version bump" scores below. The page says a
 * model version bump can move the score; the sample re-run of sonnet drops on multi-hop only.
 * Scores are whole hundredths (98 = 0.98) so the sums stay exact.
 */

export type ModelId = "sonnet" | "haiku" | "luna";
export type CategoryId = "short" | "policy" | "multihop";

export const MODEL_IDS: readonly ModelId[] = ["sonnet", "haiku", "luna"];
export const CATEGORY_IDS: readonly CategoryId[] = ["short", "policy", "multihop"];

/** Cases per category (page table). */
export const CASES: Readonly<Record<CategoryId, number>> = { short: 12, policy: 18, multihop: 10 };

/** The golden dataset size the page names as a reasonable start. */
export const DATASET_PAIRS = 50;

/** Per-category score in hundredths, first run (page table). */
export const SCORES: Readonly<Record<ModelId, Readonly<Record<CategoryId, number>>>> = {
  sonnet: { short: 98, policy: 95, multihop: 91 },
  haiku: { short: 96, policy: 94, multihop: 68 },
  luna: { short: 91, policy: 72, multihop: 55 },
};

/** EXAMPLE numbers: sonnet re-run after a model version bump. */
export const RERUN: Readonly<Record<CategoryId, number>> = { short: 98, policy: 95, multihop: 79 };

/** A score under this is drawn as weak (example threshold for the picture). */
export const WEAK_BELOW = 80;

export const totalCases = (): number => CATEGORY_IDS.reduce((sum, c) => sum + CASES[c], 0);

/** Which run a model shows at a step: only sonnet is re-run, from step 5 on. */
export function runFor(step: number, model: ModelId): "first" | "rerun" {
  return step >= 5 && model === "sonnet" ? "rerun" : "first";
}

export function categoryScore(model: ModelId, category: CategoryId, run: "first" | "rerun" = "first"): number {
  return run === "rerun" && model === "sonnet" ? RERUN[category] : SCORES[model][category];
}

/** Overall = case-weighted average of the category scores, in whole hundredths. */
export function overallScore(model: ModelId, run: "first" | "rerun" = "first"): number {
  const sum = CATEGORY_IDS.reduce((s, c) => s + CASES[c] * categoryScore(model, c, run), 0);
  return Math.round(sum / totalCases());
}

/** The score shown at a step for a model, overall or for one category. */
export function shownScore(step: number, model: ModelId, category: CategoryId | "overall"): number {
  const run = runFor(step, model);
  return category === "overall" ? overallScore(model, run) : categoryScore(model, category, run);
}

/** Regression = score(new) - score(old), in hundredths. Only sonnet has a second run. */
export function delta(model: ModelId, category: CategoryId | "overall"): number {
  if (model !== "sonnet") return 0;
  return category === "overall" ? overallScore(model, "rerun") - overallScore(model) : categoryScore(model, category, "rerun") - categoryScore(model, category);
}

export const isWeak = (hundredths: number): boolean => hundredths < WEAK_BELOW;

export const fmt = (hundredths: number): string => (hundredths / 100).toFixed(2);

export const fmtDelta = (d: number): string => (d === 0 ? "0.00" : `${d < 0 ? "\u2212" : "+"}${(Math.abs(d) / 100).toFixed(2)}`);

/** Whether the bars are on the stage yet (from step 2). */
export const barsShown = (step: number): boolean => step >= 2;

/** The default view at a step: overall before the split (steps 0 to 2), per category after it. */
export const defaultByCategory = (step: number): boolean => step >= 3;
