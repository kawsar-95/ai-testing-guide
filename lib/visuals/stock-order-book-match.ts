/**
 * The data behind the stock-exchange visual (components/visuals/StockOrderBookMatchStage.tsx).
 *
 * The page states these rules: the order book has one list of buys (highest price first) and
 * one list of sells (lowest price first); inside a price level orders wait first in, first out;
 * the engine trades when the buy price is equal to or higher than the sell price; the spread is
 * the gap between the best buy and the best sell; every order and cancel gets a sequence number
 * that always goes up; about 50% of messages are new orders, 40% cancels and 2% executions.
 *
 * EXAMPLE NUMBERS (not on the page): the prices and sizes of the book, the size of the incoming
 * order (10 shares), its limit price (98 to 104) and the first ticket number (1042).
 */

export type Level = { price: number; qty: number };

/** Example book: waiting buys, highest price first. */
export const BUYS: readonly Level[] = [
  { price: 99, qty: 10 },
  { price: 98, qty: 5 },
];
/** Example book: waiting sells, lowest price first. */
export const SELLS: readonly Level[] = [
  { price: 101, qty: 8 },
  { price: 102, qty: 6 },
];

export const PRICE_MIN = 98;
export const PRICE_MAX = 104;
export const DEFAULT_LIMIT = 100;
/** Example size of the incoming buy order. */
export const INCOMING_QTY = 10;
/** Example first ticket number. */
export const FIRST_TICKET = 1042;

/** Page: the mix of messages most exchanges see, in percent. */
export const MIX = { newOrders: 50, cancels: 40, executions: 2 } as const;

export const LIMITS: readonly number[] = Array.from({ length: PRICE_MAX - PRICE_MIN + 1 }, (_, i) => PRICE_MIN + i);

export function clampLimit(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : DEFAULT_LIMIT;
  return Math.max(PRICE_MIN, Math.min(PRICE_MAX, n));
}

export type MatchKind = "rests" | "partial" | "trades";

export type Match = {
  kind: MatchKind;
  /** The trades, in the order they happen: cheapest sell first. */
  fills: readonly Level[];
  filled: number;
  /** The part of the order that waits in the book at its limit price. */
  resting: number;
  /** The sells that are left. */
  sells: readonly Level[];
};

/** Page rule: a trade happens when the buy price is equal to or higher than the sell price. */
export function canTrade(limit: number): boolean {
  return limit >= (SELLS[0]?.price ?? Infinity);
}

/** Match one buy limit order against the example book. A trade is made at the sell's price. */
export function match(limitPrice: number): Match {
  const limit = clampLimit(limitPrice);
  let left = INCOMING_QTY;
  const fills: Level[] = [];
  const sells: Level[] = [];
  for (const s of SELLS) {
    if (left > 0 && limit >= s.price) {
      const take = Math.min(left, s.qty);
      fills.push({ price: s.price, qty: take });
      left -= take;
      if (s.qty > take) sells.push({ price: s.price, qty: s.qty - take });
    } else {
      sells.push(s);
    }
  }
  const filled = INCOMING_QTY - left;
  const kind: MatchKind = filled === 0 ? "rests" : left === 0 ? "trades" : "partial";
  return { kind, fills, filled, resting: left, sells };
}

export type View = {
  buys: readonly Level[];
  sells: readonly Level[];
  /** The new resting part of the order (drawn after the older orders of its level). */
  added: Level | null;
  /** The sells that were just eaten by trades (drawn faint). */
  ghost: readonly Level[];
  bestBuy: number | null;
  bestSell: number | null;
  spread: number | null;
};

function best(view: Pick<View, "buys" | "sells" | "added">): { bestBuy: number | null; bestSell: number | null; spread: number | null } {
  const buyPrices = [...view.buys.map((l) => l.price), ...(view.added ? [view.added.price] : [])];
  const bestBuy = buyPrices.length ? Math.max(...buyPrices) : null;
  const bestSell = view.sells.length ? Math.min(...view.sells.map((l) => l.price)) : null;
  return { bestBuy, bestSell, spread: bestBuy !== null && bestSell !== null ? bestSell - bestBuy : null };
}

/**
 * The book at a step (0 to 6): steps 0 to 3 show the book before the order; steps 4 and 5 show it
 * after the match; step 6 shows it after a cancel of what still waits.
 */
export function viewAt(step: number, limitPrice: number): View {
  const limit = clampLimit(limitPrice);
  const m = match(limit);
  let v: Omit<View, "bestBuy" | "bestSell" | "spread">;
  if (step <= 3) v = { buys: BUYS, sells: SELLS, added: null, ghost: [] };
  else if (step <= 5) v = { buys: BUYS, sells: m.sells, added: m.resting > 0 ? { price: limit, qty: m.resting } : null, ghost: step === 4 ? m.fills : [] };
  else v = { buys: BUYS, sells: m.sells, added: null, ghost: [] };
  return { ...v, ...best(v) };
}

/** The spread of the book before the order arrives: best sell minus best buy. */
export const SPREAD_BEFORE: number = (SELLS[0]?.price ?? 0) - (BUYS[0]?.price ?? 0);

/** What a cancel can do to the order: remove what still waits, or find nothing left to cancel. */
export function cancelResult(limitPrice: number): "removed" | "too-late" {
  return match(limitPrice).resting > 0 ? "removed" : "too-late";
}

/** The ticket of the order, and the next number to give out, at a step. A cancel gets its own ticket. */
export function ticketOf(): number {
  return FIRST_TICKET;
}
export function nextTicket(step: number): number {
  if (step < 2) return FIRST_TICKET;
  if (step < 6) return FIRST_TICKET + 1;
  return FIRST_TICKET + 2;
}
