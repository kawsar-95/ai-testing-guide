/**
 * The data behind the Express request visual (components/visuals/NodeExpressRequestStage.tsx).
 *
 * The page teaches: a middleware gets req, res and next; it must end the request-response cycle
 * or call next(), otherwise the request is left hanging. express.json() looks only at requests
 * whose Content-Type header matches; otherwise req.body is undefined. An unknown path gets
 * 404 Not Found. An error handler has four arguments (err, req, res, next).
 *
 * The chain drawn is the page's POST /orders route: express.json(), requireLogin, the route
 * handler. Example numbers (not on the page as a fixed fact): the order total 500 comes from
 * the page's test; "/nope" is an example unknown path; a throw in the route is an example of
 * the error handler (page: no status on the error gives 500).
 * The chips and the stage take every number from these rules.
 */

export const TOTAL_MIDDLEWARE = 3;
export const REQUEST_LINE = "POST /orders";
/** Example unknown path for the 404 step (example). */
export const UNKNOWN_LINE = "GET /nope";
/** The order total of the page's test (500). */
export const ORDER_TOTAL = 500;

/** The two switches of the visual. Both start at the working case. */
export type Live = { callsNext: boolean; typeMatches: boolean };

export const DEFAULT_LIVE: Live = { callsNext: true, typeMatches: true };

export function parseLive(live: unknown): Live {
  if (typeof live !== "object" || live === null) return DEFAULT_LIVE;
  const v = live as Record<string, unknown>;
  return {
    callsNext: typeof v.callsNext === "boolean" ? v.callsNext : true,
    typeMatches: typeof v.typeMatches === "boolean" ? v.typeMatches : true,
  };
}

export type BodyState = "none" | "parsed" | "undefined";

export type Scene = {
  /** How many of the three middleware the request has entered (0 to 3). */
  reached: number;
  /** The request stops in a middleware that neither answers nor calls next(). */
  hung: boolean;
  /** The HTTP status sent to the client, or null when no answer was sent. */
  status: number | null;
  body: BodyState;
  /** The route throws and the error handler answers. */
  thrown: boolean;
  /** No route matches the path. */
  unknownPath: boolean;
  /** Whether the auth middleware calls next() at this step. */
  callsNext: boolean;
};

export const STATUS_TEXT: Readonly<Record<number, string>> = {
  201: "Created",
  400: "Bad Request",
  404: "Not Found",
  500: "Server Error",
};

/** How many middleware the request has entered at a step, given that next() is called or not. */
const REACHED_OK = [0, 1, 2, 3, 3, 0, 2, 3] as const;
const REACHED_STUCK = [0, 1, 2, 2, 2, 0, 2, 3] as const;

export const LAST_STEP = 7;

export function sceneFor(step: number, live: unknown): Scene {
  const s = Math.max(0, Math.min(Math.trunc(step), LAST_STEP));
  const l = parseLive(live);
  // Step 6 (forget next) always shows the hang; step 7 (throw) always shows a chain that passes.
  const callsNext = s === 6 ? false : s === 7 ? true : l.callsNext;
  const reached = (callsNext ? REACHED_OK : REACHED_STUCK)[s] ?? 0;
  const unknownPath = s === 5;
  const thrown = s === 7;
  const hung = !callsNext && s >= 3 && !unknownPath && !thrown;
  const body: BodyState = s === 0 || unknownPath ? "none" : l.typeMatches ? "parsed" : "undefined";
  let status: number | null = null;
  if (s === 4 && callsNext) status = l.typeMatches ? 201 : 400;
  else if (unknownPath) status = 404;
  else if (thrown) status = 500;
  return { reached, hung, status, body, thrown, unknownPath, callsNext };
}

export function requestLine(step: number): string {
  return step === 5 ? UNKNOWN_LINE : REQUEST_LINE;
}

export function bodyValue(body: BodyState): string {
  if (body === "parsed") return `{ total: ${ORDER_TOTAL} }`;
  return body === "undefined" ? "undefined" : "—";
}

export function statusLabel(status: number): string {
  return `${status} ${STATUS_TEXT[status] ?? ""}`.trim();
}
