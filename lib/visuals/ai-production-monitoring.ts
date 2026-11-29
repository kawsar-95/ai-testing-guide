/**
 * The data behind the production-monitoring visual (components/visuals/AiProductionMonitoringStage.tsx).
 *
 * From the page (bank support chatbot): latency p95 2.1 s and error rate 0.3 % look normal,
 * output tokens are +40 % since Tuesday, thumbs-down is 3x on "card" questions, and the team adds
 * 30 card questions to the eval set.
 * EXAMPLE NUMBERS (not on the page): the base of 1000 k output tokens a day and the price of
 * $10 per million output tokens. They only turn "+40 %" into a cost chip.
 */

export type View = "service" | "ai";

export const LATENCY_P95_S = 2.1;
export const ERROR_RATE_PCT = 0.3;
export const TOKEN_JUMP_PCT = 40;
export const THUMBS_DOWN_MULT = 3;
export const EVAL_CARD_QUESTIONS = 30;
/** Example: output tokens per day before the launch, in thousands. */
export const BASE_TOKENS_K = 1000;
/** Example: price in dollars for one million output tokens. */
export const PRICE_PER_M_USD = 10;

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
/** The jump starts on Tuesday, the day the card product launched. */
export const LAUNCH_DAY = 1;
/** The four golden signals of the service view. */
export const GOLDEN_SIGNALS = ["latency", "traffic", "errors", "saturation"] as const;

/** How many daily bars are drawn at a step (0 to 6): none, Monday only, then the week. */
export function daysShown(step: number): number {
  if (step <= 0) return 0;
  if (step === 1) return 1;
  return DAYS.length;
}

/** Output tokens of one day, in thousands. Tuesday on is 40 % above Monday. */
export function tokensK(day: number): number {
  return day >= LAUNCH_DAY ? (BASE_TOKENS_K * (100 + TOKEN_JUMP_PCT)) / 100 : BASE_TOKENS_K;
}

/** The token change on the latest day shown, in percent. */
export function tokenDeltaPct(step: number): number {
  return step >= 2 ? TOKEN_JUMP_PCT : 0;
}

export function thumbsDownMult(step: number): number {
  return step >= 3 ? THUMBS_DOWN_MULT : 1;
}

/** Example cost of one day: output tokens x price. */
export function dailyCostUsd(step: number): number {
  const k = (BASE_TOKENS_K * (100 + tokenDeltaPct(step))) / 100;
  return (k * PRICE_PER_M_USD) / 1000;
}

/** Service signals that are green: always all four, which is the trap. */
export function greenSignals(): number {
  return GOLDEN_SIGNALS.length;
}

/** AI signals that are red at a step: tokens and cost from the launch, thumbs-down from step 3. */
export function redAiSignals(step: number): number {
  return (step >= 2 ? 2 : 0) + (step >= 3 ? 1 : 0);
}

export const AI_SIGNAL_COUNT = 3;

/** Does an alert on this view fire at the last step? Errors only never fires. */
export function alertFires(view: View): boolean {
  return view === "ai";
}

/** Eval cases added to the set: from step 5. */
export function evalCasesAdded(step: number): number {
  return step >= 5 ? EVAL_CARD_QUESTIONS : 0;
}
