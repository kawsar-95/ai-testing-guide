/**
 * The data behind the web-app-security visual (components/visuals/WebAppSecurityProxyStage.tsx).
 *
 * The page teaches: an intercepting proxy (Burp Proxy, ZAP) sits between the browser and the app,
 * so a tester can stop a request and change it. In the access control test, the tester sends the
 * request of user A's object again as user B (the page's invented request is GET /api/orders/1002
 * with the token of user B). If the server answers with user A's data, access control is broken.
 * The fix starts with a rule: except for public resources, deny by default. The same proxy also
 * carries the two other tests: the classic SQL input and a harmless XSS marker.
 *
 * Example numbers (not on the page, a sample model): order 1001 is the order of user B, and
 * the status codes 200 and 403. Order 1002 is the page's own invented example. The stage and
 * the chips take every number from these rules.
 */

/** The session in the request is the one of user B. */
export const SESSION_USER = "B";
/** Example number: the order that belongs to user B. */
export const OWN_ORDER = 1001;
/** The order id of the page's invented request. It belongs to user A. */
export const OTHER_ORDER = 1002;

/** Who owns each order (example data). */
export const OWNER: Readonly<Record<number, "A" | "B">> = { 1001: "B", 1002: "A" };

/** The classic SQL input and the harmless XSS marker of the page. */
export const SQL_PAYLOAD = "' OR '1'='1";
export const XSS_PAYLOAD = "<b>xss-test</b>";

/** The three flaws that show up in requests, and how many the owner check fixes (access control only). */
export const FLAWS_TOTAL = 3;
export const FLAWS_FIXED_BY_OWNER_CHECK = 1;

export const LAST_STEP = 7;

/** The step where the visual shows the response to the first edit, and to the same edit with the check on. */
export function showsResult(step: number): boolean {
  return step === 4 || step === 6;
}

/** The order id in the request at a step: the own order until the tester edits it at step 2. */
export function requestOrder(step: number): number {
  return step < 2 ? OWN_ORDER : OTHER_ORDER;
}

/**
 * Is the owner check on? `live` is the switch of the stage (true / false), or nothing if the
 * visitor has not touched it. Then the check is off until the fix at step 5.
 */
export function ownerCheckOn(step: number, live: unknown): boolean {
  return typeof live === "boolean" ? live : step >= 5;
}

export type Answer = { status: 200 | 403; rows: readonly number[]; foreignRows: number };

/** What the server answers for an order id and a session of user B. */
export function answer(order: number, ownerCheck: boolean): Answer {
  const mine = OWNER[order] === SESSION_USER;
  if (mine || !ownerCheck) {
    return { status: 200, rows: [order], foreignRows: mine ? 0 : 1 };
  }
  return { status: 403, rows: [], foreignRows: 0 };
}

export type Scene = {
  order: number;
  /** The proxy holds the request (steps 1 and 2). */
  holding: boolean;
  /** The tester changed the id. */
  edited: boolean;
  /** The request reached the server. */
  atServer: boolean;
  /** The step shows the response. */
  answered: boolean;
  ownerCheck: boolean;
  status: 200 | 403 | null;
  foreignRows: number;
  /** Checks that run on the server: 0 or 1. */
  checks: number;
  /** The last step: the same proxy carries the other two payloads. */
  payloads: boolean;
};

export function sceneFor(step: number, live: unknown): Scene {
  const s = Math.max(0, Math.min(step, LAST_STEP));
  const ownerCheck = ownerCheckOn(s, live);
  const order = requestOrder(s);
  const answered = showsResult(s);
  const result = answer(order, ownerCheck);
  return {
    order,
    holding: s === 1 || s === 2,
    edited: s >= 2,
    atServer: s >= 3,
    answered,
    ownerCheck,
    status: answered ? result.status : null,
    foreignRows: answered ? result.foreignRows : 0,
    checks: ownerCheck ? 1 : 0,
    payloads: s === LAST_STEP,
  };
}
