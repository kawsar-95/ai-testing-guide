/**
 * The data behind the "change the ID" visual (components/visuals/ApiObjectAuthJwtStage.tsx).
 *
 * The page teaches: object level authorization (the API checks that the logged-in user may use
 * the requested object), the JWT checks (`exp` and `alg`), and that random IDs are only defense
 * in depth. The chips and the stage take every number from these rules.
 *
 * EXAMPLE NUMBERS (not on the page): the order IDs 7 and 8, the shortened random IDs "4f2a…"
 * and "9c1e…", the algorithm name HS256 in the allow-list, and the choice of users A and B
 * (the page says "two users, A and B").
 */

export type Owner = "A" | "B";
export type Order = { id: number; owner: Owner; uuid: string };
export type TokenKind = "valid" | "expired" | "alg-none";

/** The logged-in user of the visual. */
export const USER: Owner = "A";

export const ORDER_A: Order = { id: 7, owner: "A", uuid: "4f2a…" };
export const ORDER_B: Order = { id: 8, owner: "B", uuid: "9c1e…" };
export const ORDERS: readonly Order[] = [ORDER_A, ORDER_B];

/** The algorithms the API allows (example). `none` is never in the list. */
export const ALLOWED_ALGS: readonly string[] = ["HS256"];

const TOKENS: Record<TokenKind, { expOk: boolean; alg: string }> = {
  valid: { expOk: true, alg: "HS256" },
  expired: { expOk: false, alg: "HS256" },
  "alg-none": { expOk: true, alg: "none" },
};

export function tokenExpOk(kind: TokenKind): boolean {
  return TOKENS[kind].expOk;
}
export function tokenAlgOk(kind: TokenKind): boolean {
  return ALLOWED_ALGS.includes(TOKENS[kind].alg);
}
/** A token is valid when `exp` is in the future and `alg` is in the allow-list. */
export function tokenValid(kind: TokenKind): boolean {
  return tokenExpOk(kind) && tokenAlgOk(kind);
}

export type Request = { order: Order; byUuid: boolean; token: TokenKind };

/** The request sent at a step of the visual (0 to 7), or null when no request is sent. */
export function stepRequest(step: number): Request | null {
  switch (step) {
    case 1:
      return { order: ORDER_A, byUuid: false, token: "valid" };
    case 2:
    case 3:
    case 5:
      return { order: ORDER_B, byUuid: false, token: "valid" };
    case 6:
      return { order: ORDER_B, byUuid: true, token: "valid" };
    case 7:
      return { order: ORDER_A, byUuid: false, token: "alg-none" };
    default:
      return null;
  }
}

/** True when the reply of the request has arrived at this step. Step 2 only shows the request leaving. */
export function responded(step: number): boolean {
  return stepRequest(step) !== null && step !== 2;
}

/** From step 6 on, the orders are shown with random IDs. */
export function usesRandomIds(step: number): boolean {
  return step >= 6;
}

/** How an order is named in a request path at a step. */
export function orderRef(order: Order, step: number): string {
  return usesRandomIds(step) ? order.uuid : `${order.id}`;
}

export type Outcome = {
  status: 200 | 401 | 403;
  /** Checks the API ran: exp, alg, and the object check when it is on. */
  run: number;
  passed: number;
  /** The order that came back, or null when the API refused. */
  read: Order | null;
  /** True when the order that came back is not the user's. */
  leaked: boolean;
};

/** What the API does with a request, with the object-level check on or off. */
export function decide(req: Request, check: boolean): Outcome {
  const tokenPassed = (tokenExpOk(req.token) ? 1 : 0) + (tokenAlgOk(req.token) ? 1 : 0);
  if (!tokenValid(req.token)) return { status: 401, run: 2, passed: tokenPassed, read: null, leaked: false };
  if (check) {
    const ownerOk = req.order.owner === USER;
    return ownerOk
      ? { status: 200, run: 3, passed: 3, read: req.order, leaked: false }
      : { status: 403, run: 3, passed: 2, read: null, leaked: false };
  }
  return { status: 200, run: 2, passed: 2, read: req.order, leaked: req.order.owner !== USER };
}

/** The outcome shown at a step, or null before a reply has arrived. */
export function outcomeAt(step: number, check: boolean): Outcome | null {
  const req = stepRequest(step);
  if (!req || !responded(step)) return null;
  return decide(req, check);
}

/** The object-level check is on from step 4 unless the reader set the switch. */
export function checkOn(step: number, live?: boolean | null): boolean {
  return live ?? step >= 4;
}

/** The steps (0 to 7) whose reply leaks another user's order. */
export function leakingSteps(check: boolean): number[] {
  const out: number[] = [];
  for (let s = 0; s <= 7; s++) if (outcomeAt(s, check)?.leaked) out.push(s);
  return out;
}
