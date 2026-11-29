import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-stock-order-book-match.ts";
import { stockOrderBookMatchChips } from "../lib/visuals/stock-order-book-match-chips.ts";
import { INCOMING_QTY, LIMITS, MIX, SPREAD_BEFORE, canTrade, cancelResult, match, nextTicket, viewAt } from "../lib/visuals/stock-order-book-match.ts";

test("the example book has a spread of 2 (best sell 101 minus best buy 99)", () => {
  assert.equal(SPREAD_BEFORE, 2);
  const v = viewAt(0, 100);
  assert.equal(v.bestBuy, 99);
  assert.equal(v.bestSell, 101);
  assert.equal(v.spread, 2);
});

test("the aha: below the best sell the order rests, at or above it trades at once", () => {
  for (const p of [98, 99, 100]) {
    assert.equal(canTrade(p), false);
    assert.equal(match(p).filled, 0);
    assert.equal(match(p).kind, "rests");
  }
  for (const p of [101, 102, 103, 104]) {
    assert.equal(canTrade(p), true);
    assert.ok(match(p).filled > 0);
  }
});

test("a resting order at 100 narrows the spread to 1", () => {
  const v = viewAt(5, 100);
  assert.deepEqual(v.added, { price: 100, qty: INCOMING_QTY });
  assert.equal(v.bestBuy, 100);
  assert.equal(v.spread, 1);
});

test("trades go cheapest sell first and use the sell price", () => {
  const m = match(104);
  assert.deepEqual(m.fills, [
    { price: 101, qty: 8 },
    { price: 102, qty: 2 },
  ]);
  assert.equal(m.kind, "trades");
  assert.deepEqual(m.sells, [{ price: 102, qty: 4 }]);
  assert.equal(viewAt(5, 104).spread, 3);
});

test("a partial fill at 101 leaves 2 resting as the new best buy", () => {
  const m = match(101);
  assert.equal(m.kind, "partial");
  assert.equal(m.filled, 8);
  assert.equal(m.resting, 2);
  const v = viewAt(5, 101);
  assert.equal(v.bestBuy, 101);
  assert.equal(v.bestSell, 102);
  assert.equal(v.spread, 1);
});

test("a cancel removes what waits, and finds nothing if the order already filled", () => {
  assert.equal(cancelResult(100), "removed");
  assert.equal(cancelResult(101), "removed");
  assert.equal(cancelResult(102), "too-late");
  assert.equal(viewAt(6, 100).spread, 2);
  assert.equal(viewAt(6, 100).added, null);
  assert.equal(nextTicket(0), 1042);
  assert.equal(nextTicket(2), 1043);
  assert.equal(nextTicket(6), 1044);
  assert.equal(MIX.cancels, 40);
});

test("the chips follow the limit price on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...LIMITS]) {
      const chips = stockOrderBookMatchChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(stockOrderBookMatchChips(3, undefined)[0]?.value, "99 / 101");
  assert.equal(stockOrderBookMatchChips(5, 100)[0]?.value, "100 / 101");
  assert.equal(stockOrderBookMatchChips(5, 100)[1]?.value, "1");
  assert.equal(stockOrderBookMatchChips(5, 104)[1]?.value, "3");
  assert.equal(stockOrderBookMatchChips(6, 100).length, 4);
  assert.equal(stockOrderBookMatchChips(6, 100)[3]?.value, "~40%");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "stock-order-book-match");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every learn step is in range and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
});
