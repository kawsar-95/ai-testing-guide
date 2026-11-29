/**
 * The data behind the blast-radius visual (components/visuals/BlastRadiusStage.tsx).
 *
 * The page states: for PR #8 the changed symbol `checkCustomerLimits` has "3 callers → 3 endpoints
 * → 5 pages", and Payment and Withdraw need regression tests although their code did not change.
 * The page also names six scenario categories and three rings (directly changed, indirectly
 * affected, unchanged but risky) and an "Unresolved" list for dynamic calls.
 *
 * EXAMPLE NUMBERS (not on the page): which endpoint reaches which pages, the endpoint names, and
 * the rule "scenarios = affected items x 6" (an upper bound, one scenario per category per item).
 */

export const CALLERS = 3;
export const ENDPOINTS = 3;
export const PAGES = 5;
/** positive, negative, boundary, integration, regression, adversarial (page table). */
export const CATEGORIES = 6;
export const MAX_DEPTH = 3;

/** Callers of the changed symbol. `unchanged` = its own code did not change (page: Payment, Withdraw). */
export const CALLER_LIST: readonly { id: string; unchanged: boolean }[] = [
  { id: "sendMoney", unchanged: false },
  { id: "payment", unchanged: true },
  { id: "withdraw", unchanged: true },
];

/** Example: the pages (0 to 4) that each endpoint feeds. Sums to 5 pages. */
export const ENDPOINT_PAGES: readonly (readonly number[])[] = [[0, 1], [2, 3], [4]];

/** The deepest hop the trace may show at a step (0 to 7). */
export function capForStep(step: number): number {
  const byStep = [0, 0, 1, 2, 3, 3, 3, 3];
  return byStep[Math.max(0, Math.min(step, 7))] ?? 3;
}

/** The depth drawn: the slider value, limited by what the step has reached. */
export function shownDepth(step: number, live: unknown): number {
  const wanted = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : MAX_DEPTH;
  return Math.max(0, Math.min(wanted, MAX_DEPTH, capForStep(step)));
}

export function callersAt(depth: number): number {
  return depth >= 1 ? CALLERS : 0;
}
export function endpointsAt(depth: number): number {
  return depth >= 2 ? ENDPOINTS : 0;
}
export function pagesAt(depth: number): number {
  return depth >= 3 ? PAGES : 0;
}

/** Ring 3 (shared data or config) shows from step 5. It is not found by a traced call. */
export function sharedShown(step: number): boolean {
  return step >= 5;
}

/** Affected items: the changed symbol, what the trace reached, and the shared item once shown. */
export function itemsAt(step: number, depth: number): number {
  return 1 + callersAt(depth) + endpointsAt(depth) + pagesAt(depth) + (sharedShown(step) ? 1 : 0);
}

/** Example upper bound: one scenario per category for each affected item. */
export function scenariosAt(step: number, depth: number): number {
  return itemsAt(step, depth) * CATEGORIES;
}

/** The dynamic call that no trace can follow (step 7). It is listed as Unresolved, not counted. */
export function untracedShown(step: number): boolean {
  return step >= 7;
}
