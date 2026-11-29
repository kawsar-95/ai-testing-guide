/**
 * The data behind the guardrails visual (components/visuals/AiGuardrailsStage.tsx).
 *
 * The page's example: an HR assistant reads a CV with a hidden line in white text. The team
 * adds four layers: wrap the file as data, a system prompt rule, a classifier on the tool
 * output, and least privilege (the assistant can only write summaries, not the hiring decision).
 * The page gives NO rates. The miss rates below are EXAMPLE numbers (not measured): they show
 * why layers multiply. Least privilege does not lower the chance that the model is fooled; it
 * removes what a fooled model can change.
 */

export type LayerId = "wrap" | "prompt" | "classifier" | "privilege";

export const LAYER_IDS: readonly LayerId[] = ["wrap", "prompt", "classifier", "privilege"];

/** Example numbers: the share of hidden-line attacks (in %) that each layer before the model misses. */
export const MISS_PCT: Readonly<Record<"wrap" | "prompt" | "classifier", number>> = {
  wrap: 50,
  prompt: 50,
  classifier: 20,
};

/** The step (0-based) of the visual at which each layer is introduced. */
export const UNLOCK_STEP: Readonly<Record<LayerId, number>> = { wrap: 2, prompt: 3, classifier: 4, privilege: 5 };

/** The last step: the model is fooled anyway (all three layers before the model missed). */
export const BREAK_STEP = 6;

export function isUnlocked(layer: LayerId, step: number): boolean {
  return step >= UNLOCK_STEP[layer];
}

/** Read the control value: four switches, all on by default. */
export function parseLive(live: unknown): readonly boolean[] {
  if (Array.isArray(live) && live.length === LAYER_IDS.length && live.every((v) => typeof v === "boolean")) return live as boolean[];
  return LAYER_IDS.map(() => true);
}

/** Which layers are working at a step: introduced by now and switched on by the reader. */
export function layersOn(step: number, live: unknown): readonly boolean[] {
  const user = parseLive(live);
  return LAYER_IDS.map((id, i) => isUnlocked(id, step) && user[i] === true);
}

export function layerCount(step: number, live: unknown): number {
  return layersOn(step, live).filter(Boolean).length;
}

/** Chance (in %) that the model is fooled by the hidden line at a step. 0 before the CV is read. */
export function fooledPct(step: number, live: unknown): number {
  if (step < 1) return 0;
  if (step >= BREAK_STEP) return 100;
  const on = layersOn(step, live);
  let pct = 100;
  (["wrap", "prompt", "classifier"] as const).forEach((id) => {
    if (on[LAYER_IDS.indexOf(id)]) pct = (pct * MISS_PCT[id]) / 100;
  });
  return Math.round(pct * 100) / 100;
}

/** Chance (in %) that the hiring decision changes: a fooled model can only change it when least privilege is off. */
export function decisionRiskPct(step: number, live: unknown): number {
  const on = layersOn(step, live);
  return on[LAYER_IDS.indexOf("privilege")] ? 0 : fooledPct(step, live);
}

export function pctText(n: number): string {
  return `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
}
