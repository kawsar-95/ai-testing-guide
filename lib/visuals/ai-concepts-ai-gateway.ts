/**
 * The data behind the AI gateway visual (components/visuals/AiConceptsAiGatewayStage.tsx).
 *
 * The page names the path: auth, limits and budgets, routing, fallback, logs and cost. In Cloudflare
 * an error starts the fallback, and `cf-aig-step` is 0 for the first model. The page also says (as the
 * tutorial's own reasoning) that a gateway down means every app behind it loses its models.
 * EXAMPLE NUMBERS (not on the page): the budget, the spend, the rate limit, the request cost and the
 * count of 3 apps. The chips and the stage take every number from here.
 */

export type CaseId = "a-down" | "a-up" | "gateway-down";
export const CASES: readonly CaseId[] = ["a-down", "a-up", "gateway-down"];
export const DEFAULT_CASE: CaseId = "a-down";

/** Example: the budget of the gateway key, in cents. */
export const BUDGET_CENTS = 5000;
/** Example: what the key spent before this request, in cents. */
export const SPEND_BEFORE_CENTS = 1240;
/** Example: the cost of this one request, in cents. */
export const REQUEST_COST_CENTS = 4;
/** Example: the rate limit, in requests per minute. */
export const RATE_LIMIT = 60;
/** Example: requests already sent this minute, before this one. */
export const RATE_BEFORE = 12;
/** Example: how many apps sit behind the gateway. */
export const APP_COUNT = 3;
/** The last step of the visual (index): the gateway itself is down. */
export const LAST_STEP = 7;

export function parseCase(live: unknown): CaseId {
  return live === "a-up" || live === "gateway-down" || live === "a-down" ? live : DEFAULT_CASE;
}

/** The last step always shows the gateway down; before it the control decides. */
export function effectiveCase(step: number, live: unknown): CaseId {
  return step >= LAST_STEP ? "gateway-down" : parseCase(live);
}

export function gatewayUp(step: number, live: unknown): boolean {
  const c = effectiveCase(step, live);
  return c !== "gateway-down" || step < 1;
}

/** The step at which an app gets its answer, or null if it never does. */
export function servedAtStep(c: CaseId): number | null {
  return c === "a-up" ? 4 : c === "a-down" ? 5 : null;
}

/** Which provider served the request at this step: "A", "B" or null. */
export function served(step: number, live: unknown): "A" | "B" | null {
  const c = effectiveCase(step, live);
  const at = servedAtStep(c);
  if (at === null || step < at) return null;
  return c === "a-up" ? "A" : "B";
}

/** The value of the cf-aig-step header: 0 first model, 1 fallback, null before an answer. */
export function aigStep(step: number, live: unknown): 0 | 1 | null {
  const s = served(step, live);
  return s === "A" ? 0 : s === "B" ? 1 : null;
}

/** How many of the five gateway checks (auth, limit, route, fallback, log) are done. */
export function checksDone(step: number, live: unknown): number {
  const c = effectiveCase(step, live);
  if (c === "gateway-down") return 0;
  return [0, 1, 2, 3, 3, 4, 5, 5][Math.max(0, Math.min(step, LAST_STEP))] ?? 5;
}

export function aFailed(step: number, live: unknown): boolean {
  return effectiveCase(step, live) === "a-down" && step >= 4;
}

export function logged(step: number, live: unknown): boolean {
  return gatewayUp(step, live) && effectiveCase(step, live) !== "gateway-down" && step >= 6;
}

export function budgetLeftCents(step: number, live: unknown): number {
  const left = BUDGET_CENTS - SPEND_BEFORE_CENTS;
  return logged(step, live) ? left - REQUEST_COST_CENTS : left;
}

export function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** Requests this minute, counting this one once the limit check has passed. */
export function rateNow(step: number, live: unknown): number {
  return checksDone(step, live) >= 2 ? RATE_BEFORE + 1 : RATE_BEFORE;
}

/** How many apps lose their models. */
export function appsAffected(step: number, live: unknown): number {
  return effectiveCase(step, live) === "gateway-down" && step >= 1 ? APP_COUNT : 0;
}

/** What each app shows: waiting, got an answer, or has no model. */
export function appState(step: number, live: unknown): "wait" | "ok" | "fail" {
  if (appsAffected(step, live) > 0) return "fail";
  return served(step, live) ? "ok" : "wait";
}
