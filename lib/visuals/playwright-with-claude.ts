/**
 * The data behind the Playwright isolation visual (components/visuals/PlaywrightWithClaudeStage.tsx).
 *
 * The page says: one browser can hold many browser contexts; Playwright creates a context for
 * each test, with a default page; each test has its own local storage, session storage and
 * cookies; this stops cascading failures; one test can create several contexts (admin and user).
 * EXAMPLE NUMBERS (not on the page): the login sets 1 cookie, and the stage shows two tests.
 */

/** The browser is shared by all tests, so it launches once. */
export const BROWSER_LAUNCHES = 1;
/** Example: the two tests of the stage. */
export const TEST_COUNT = 2;
/** Example: a login stores one cookie. */
export const LOGIN_COOKIES = 1;

/** Last step of the visual (0-based). */
export const LAST_STEP = 6;

/** Contexts that exist at a step. Isolated: one per test. Shared: both tests use one context. */
export function contextsFor(step: number, shared: boolean): number {
  if (step < 1) return 0;
  return shared ? 1 : TEST_COUNT;
}

/** Pages that exist at a step: each test gets a default page in its context. */
export function pagesFor(step: number): number {
  return step < 2 ? 0 : TEST_COUNT;
}

/** Cookies that test A holds once it has logged in (step 3 on). */
export function cookiesA(step: number): number {
  return step >= 3 ? LOGIN_COOKIES : 0;
}

/** Cookies that test B sees: A's cookies if the context is shared, else none. */
export function cookiesSeenByB(step: number, shared: boolean): number {
  return shared ? cookiesA(step) : 0;
}

/** Test B expects a clean start. It passes only if it sees no cookie of A. From step 4 on. */
export function testBPasses(step: number, shared: boolean): boolean {
  return cookiesSeenByB(step, shared) === 0;
}
