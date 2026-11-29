/**
 * The data behind the virtual-assistant-testing visual (components/visuals/VirtualAssistantTestingStage.tsx).
 *
 * The page names three behaviours: intent classification (accuracy per intent, not overall),
 * the fallback (rate of correct "I cannot help") and the handoff (rate of correct escalation,
 * right in both directions). It gives no numbers, so every number here is an EXAMPLE:
 * the labelled set, the fallback and handoff case counts, and the effect of the confidence
 * threshold. The chips and the stage take every number from these rules.
 */

export type ExitId = "intent" | "fallback" | "human";

/** Example labelled set: utterances per intent and how many the assistant matched correctly. */
export const INTENTS = [
  { id: "billing", utterances: 80, correct: 76 },
  { id: "cancel", utterances: 10, correct: 4 },
] as const;

/** Example numbers: utterances that should trigger the fallback / an escalation. */
export const FALLBACK_CASES = 20;
export const HANDOFF_CASES = 10;

/** Example confidence thresholds the slider walks through. */
export const THRESHOLDS: readonly number[] = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
export const DEFAULT_THRESHOLD = 0.6;

/** Example model: a higher threshold sends more to the fallback and the handoff, and answers fewer. */
const FALLBACK_CORRECT: readonly number[] = [8, 10, 12, 14, 16, 18, 19];
const HANDOFF_CORRECT: readonly number[] = [5, 6, 7, 7, 8, 8, 9];
const ANSWERED_PCT: readonly number[] = [97, 94, 90, 85, 78, 70, 60];

/** Snap any value to a known threshold (default when it is not a number). */
export function thresholdIndex(live: unknown): number {
  const t = typeof live === "number" && Number.isFinite(live) ? live : DEFAULT_THRESHOLD;
  const i = Math.round(t * 10) - 3;
  return Math.max(0, Math.min(THRESHOLDS.length - 1, i));
}

export function thresholdOf(live: unknown): number {
  return THRESHOLDS[thresholdIndex(live)] ?? DEFAULT_THRESHOLD;
}

const pct = (a: number, b: number): number => Math.round((a / b) * 100);

export function intentAccuracy(id: (typeof INTENTS)[number]["id"]): number {
  const i = INTENTS.find((x) => x.id === id);
  return i ? pct(i.correct, i.utterances) : 0;
}

export function totalUtterances(): number {
  return INTENTS.reduce((s, i) => s + i.utterances, 0);
}

/** The aha: overall accuracy (89%) looks fine while the small intent (40%) fails. */
export function overallAccuracy(): number {
  return pct(INTENTS.reduce((s, i) => s + i.correct, 0), totalUtterances());
}

export function worstIntentAccuracy(): number {
  return Math.min(...INTENTS.map((i) => intentAccuracy(i.id)));
}

export function fallbackCorrect(live: unknown): number {
  return FALLBACK_CORRECT[thresholdIndex(live)] ?? 0;
}
export function fallbackRate(live: unknown): number {
  return pct(fallbackCorrect(live), FALLBACK_CASES);
}
export function handoffCorrect(live: unknown): number {
  return HANDOFF_CORRECT[thresholdIndex(live)] ?? 0;
}
export function handoffRate(live: unknown): number {
  return pct(handoffCorrect(live), HANDOFF_CASES);
}
/** Share of utterances the assistant answers with an intent (falls as the threshold rises). */
export function answeredRate(live: unknown): number {
  return ANSWERED_PCT[thresholdIndex(live)] ?? 0;
}

/** Steps 6 and 7 show the two extremes of the handoff, whatever the threshold. */
export const NEVER_STEP = 6;
export const ALWAYS_STEP = 7;

/** Escalation cases handled correctly, and the rate, at a step. */
export function handoffCorrectAt(step: number, live: unknown): number {
  if (step === NEVER_STEP) return 0;
  if (step >= ALWAYS_STEP) return HANDOFF_CASES;
  return handoffCorrect(live);
}
export function handoffRateAt(step: number, live: unknown): number {
  return pct(handoffCorrectAt(step, live), HANDOFF_CASES);
}

/** Share of NORMAL requests escalated: the other direction of the handoff. */
export function normalEscalatedPct(step: number): number {
  return step >= ALWAYS_STEP ? 100 : 0;
}

/** Which exit the utterance takes at a step (null when none is lit). */
export function exitFor(step: number): ExitId | null {
  const byStep: readonly (ExitId | null)[] = [null, "intent", "fallback", "human", null, null, null, "human"];
  return byStep[Math.max(0, Math.min(step, byStep.length - 1))] ?? null;
}

/** The rate bar of each exit shows from this step on. */
export function exitBarFrom(id: ExitId): number {
  return id === "intent" ? 1 : id === "fallback" ? 2 : 3;
}
