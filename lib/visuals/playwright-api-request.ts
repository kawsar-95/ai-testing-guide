/**
 * The data behind the Playwright API request visual (components/visuals/PlaywrightApiRequestStage.tsx).
 *
 * Rules from the page (content/sdet/playwright-api.mdx):
 * - `ok()` is true when the status is in the range 200-299.
 * - `toBeOK()` checks that the status is in the range 200..299.
 * - By default a request returns a response for every status code.
 * - With `failOnStatusCode` the call throws on codes other than 2xx and 3xx.
 *
 * The control offers four status codes. 200 is the page's example (`expect(response.status()).toBe(200)`).
 * 201, 404 and 500 are example numbers chosen for this visual, not taken from the page.
 */

export const STEP_COUNT = 8;

/** The status codes the control offers (200 is on the page; 201, 404, 500 are examples). */
export const STATUSES: readonly number[] = [200, 201, 404, 500];

export type Live = { status: number; fail: boolean };

export const DEFAULT_LIVE: Live = { status: 200, fail: false };

/** The host of the page's example (Postman Echo). */
export const HOST = "postman-echo.com";

/** The names of the status codes (standard HTTP reason phrases). */
export function statusText(status: number): { en: string; bn: string } {
  switch (status) {
    case 200:
      return { en: "200 OK", bn: "200 ঠিক আছে" };
    case 201:
      return { en: "201 Created", bn: "201 তৈরি হয়েছে" };
    case 404:
      return { en: "404 Not Found", bn: "404 পাওয়া যায়নি" };
    case 500:
      return { en: "500 Server Error", bn: "500 সার্ভার ত্রুটি" };
    default:
      return { en: `${status}`, bn: `স্ট্যাটাস ${status}` };
  }
}

/** `ok()`, and `toBeOK()`: the status is in 200..299. */
export function isOk(status: number): boolean {
  return status >= 200 && status <= 299;
}

/** With `failOnStatusCode` on, the call throws on codes other than 2xx and 3xx. Off, it never throws. */
export function throwsOnStatus(status: number, fail: boolean): boolean {
  return fail && !(status >= 200 && status <= 399);
}

/** Read the value the stage control reports (the live value); any other value gives the default. */
export function parseLive(live: unknown): Live {
  if (typeof live === "object" && live !== null) {
    const v = live as { status?: unknown; fail?: unknown };
    const status = typeof v.status === "number" && STATUSES.includes(v.status) ? v.status : DEFAULT_LIVE.status;
    return { status, fail: typeof v.fail === "boolean" ? v.fail : DEFAULT_LIVE.fail };
  }
  return DEFAULT_LIVE;
}

/** The step (0-based) at which the response is back. From then on a throw has happened or not. */
export const RESPONSE_STEP = 3;
/** The step at which `status()` and `ok()` are read, `json()`, and `toBeOK()`. */
export const READ_STEP = 4;
export const JSON_STEP = 5;
export const TOBEOK_STEP = 6;
