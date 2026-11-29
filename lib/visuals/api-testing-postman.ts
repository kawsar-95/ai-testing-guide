/**
 * The data behind the API testing visual (components/visuals/ApiTestingPostmanStage.tsx).
 *
 * The page says: a method is idempotent if one request has the same intended effect on the server
 * as several identical requests. Safe methods, PUT and DELETE are idempotent. POST and PATCH are
 * not guaranteed to be. A POST often answers 201 Created.
 *
 * EXAMPLE NUMBERS (not on the page): the server starts with 1 order; a repeated DELETE answers
 * 404 Not Found; PATCH is drawn as adding to the data (+1 per send); PUT and GET answer 200.
 * The chips and the stage take every number from these rules.
 */

export type Method = "GET" | "PUT" | "DELETE" | "POST" | "PATCH";

export const METHODS: readonly Method[] = ["GET", "PUT", "DELETE", "POST", "PATCH"];

/** Example: orders on the server before any request. */
export const BASE_ORDERS = 1;

/** The method the stage starts with (a method that is not guaranteed idempotent). */
export const DEFAULT_METHOD: Method = "POST";

/** Idempotent methods on the page: safe methods (GET), PUT and DELETE. */
export function isIdempotent(method: Method): boolean {
  return method === "GET" || method === "PUT" || method === "DELETE";
}

export function parseMethod(live: unknown): Method {
  return typeof live === "string" && (METHODS as readonly string[]).includes(live) ? (live as Method) : DEFAULT_METHOD;
}

/** Orders on the server after the same request ran `sends` times. */
export function ordersAfter(method: Method, sends: number): number {
  const n = Math.max(0, sends);
  if (n === 0) return BASE_ORDERS;
  switch (method) {
    case "GET":
    case "PUT":
      return BASE_ORDERS;
    case "DELETE":
      return 0;
    case "POST":
    case "PATCH":
      return BASE_ORDERS + n;
  }
}

export type Status = { code: number; text: string };

/** The status of the sendNo-th identical request (1-based). */
export function statusFor(method: Method, sendNo: number): Status {
  if (method === "POST") return { code: 201, text: "Created" };
  if (method === "DELETE" && sendNo >= 2) return { code: 404, text: "Not Found" };
  return { code: 200, text: "OK" };
}

export function statusClass(code: number): "2xx" | "4xx" | "5xx" | "other" {
  if (code >= 200 && code <= 299) return "2xx";
  if (code >= 400 && code <= 499) return "4xx";
  if (code >= 500 && code <= 599) return "5xx";
  return "other";
}

/** Step 0 always shows GET; later steps show the method picked with the buttons. */
export function methodAt(step: number, live: unknown): Method {
  return step <= 0 ? "GET" : parseMethod(live);
}

/** How many times the server has run the request at a step (the lost reply still ran it). */
export function sendsAt(step: number): number {
  return step >= 3 ? 2 : 1;
}

/** Whether the client got a reply to its latest send. Step 2: the reply is lost. */
export function repliedAt(step: number): boolean {
  return step !== 2;
}

export function ordersAt(step: number, live: unknown): number {
  return ordersAfter(methodAt(step, live), sendsAt(step));
}

/** The status the client sees at a step, or null while the reply is lost. */
export function statusAt(step: number, live: unknown): Status | null {
  if (!repliedAt(step)) return null;
  return statusFor(methodAt(step, live), sendsAt(step));
}

/** After two sends, is the server in the same state as after one? */
export function sameAfterRetry(method: Method): boolean {
  return ordersAfter(method, 2) === ordersAfter(method, 1);
}
