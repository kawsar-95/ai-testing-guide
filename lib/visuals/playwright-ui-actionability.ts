/**
 * The data behind the Playwright actionability visual
 * (components/visuals/PlaywrightUiActionabilityStage.tsx).
 *
 * From the page: a locator is strict (an action throws if more than one element matches);
 * before `locator.click()` Playwright waits until the locator resolves to exactly one element
 * and the element is visible, stable (not animating), not covered, enabled, and not inert;
 * an auto-retrying assertion such as `await expect(locator).toBeVisible()` retries until it
 * passes or its timeout is reached, and the default assertion timeout is 5 seconds.
 *
 * Example numbers (not on the page): the slider "seconds until the page is ready" (0 to 8,
 * start 4), the moment the animation ends (half of that time, rounded up), and the time
 * points at which the steps look at the page (1 s, 3 s). The page gives no number for how
 * long a click waits, so the stage does not show a limit for the click.
 */

export type CheckId = "one" | "visible" | "stable" | "covered" | "enabled" | "inert";

/** The actionability checks of `locator.click()`, as the page lists them. */
export const CHECK_IDS: readonly CheckId[] = ["one", "visible", "stable", "covered", "enabled", "inert"];

export type CheckState = "idle" | "pass" | "wait" | "fail";

/** The default timeout of an auto-retrying assertion, in seconds (from the page). */
export const ASSERT_TIMEOUT_S = 5;

export const READY_MIN = 0;
export const READY_MAX = 8;
export const READY_DEFAULT = 4;

/** Clamp the slider value to whole seconds from READY_MIN to READY_MAX. */
export function readyOf(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : READY_DEFAULT;
  return Math.max(READY_MIN, Math.min(READY_MAX, n));
}

/** Elements the locator matches at a step: two at first (strict error), then one. */
export function matchesAt(step: number): number {
  return step < 2 ? 2 : 1;
}

/** Example: the button stops animating after half of the ready time. */
export function stableAt(ready: number): number {
  return Math.ceil(ready / 2);
}

/** Example: the cover goes away when the page is ready. */
export function coveredUntil(ready: number): number {
  return ready;
}

/** Seconds spent waiting for the click, at a step (steps 0 to 5). */
function clickElapsed(step: number, ready: number): number {
  return [0, 0, 0, Math.min(1, ready), Math.min(3, ready), ready][Math.max(0, Math.min(step, 5))] ?? 0;
}

/** Seconds elapsed on the clock at a step: the click wait (steps 0-5), then the assertion wait (6-7). */
export function elapsedAt(step: number, ready: number): number {
  if (step <= 5) return clickElapsed(step, ready);
  return step === 6 ? Math.min(3, ready) : Math.min(ASSERT_TIMEOUT_S, ready);
}

export function checkState(id: CheckId, step: number, ready: number): CheckState {
  if (step < 1) return "idle";
  if (step === 1) return id === "one" ? "fail" : "idle";
  const t = clickElapsed(step, ready);
  if (id === "stable") return t >= stableAt(ready) ? "pass" : "wait";
  if (id === "covered") return t >= coveredUntil(ready) ? "pass" : "wait";
  return "pass";
}

export function checksPassed(step: number, ready: number): number {
  return CHECK_IDS.filter((id) => checkState(id, step, ready) === "pass").length;
}

/** The assertion passes when the page is ready within the timeout. */
export function assertionPasses(ready: number): boolean {
  return ready <= ASSERT_TIMEOUT_S;
}

/** The message is visible once the clock has reached the ready time. */
export function messageVisible(step: number, ready: number): boolean {
  return step >= 6 && elapsedAt(step, ready) >= ready;
}

/** The assertion has given up at the last step. */
export function timedOut(step: number, ready: number): boolean {
  return step >= 7 && !assertionPasses(ready);
}
