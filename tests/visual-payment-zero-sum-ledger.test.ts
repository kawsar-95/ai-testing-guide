import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-payment-zero-sum-ledger.ts";
import { paymentZeroSumLedgerChips } from "../lib/visuals/payment-zero-sum-ledger-chips.ts";
import { ADJUST, DEFAULT_FEE, FEE_MAX, FEE_MIN, canSave, clampFee, linesWritten, orderOneLines, orderTwoLines, ordersSaved, payeeIn, payerNet, payeeNet, payerOut, sumOf, uberIn } from "../lib/visuals/payment-zero-sum-ledger.ts";

const words = (s: string) => s.trim().split(/\s+/).length;
const BANGLA = /[\u0980-\u09FF]/;

test("the page's 20-dollar trip: payer out 20, payee in 18, Uber in 2, four lines", () => {
  assert.equal(DEFAULT_FEE, 2);
  assert.equal(orderOneLines(DEFAULT_FEE).length, 4);
  assert.deepEqual(orderOneLines(2).map((l) => l.amount), [-18, -2, 18, 2]);
  assert.equal(payerOut(2), 20);
  assert.equal(payeeIn(2), 18);
  assert.equal(uberIn(2), 2);
});

test("the aha: the lines add up to zero for every fee of the slider", () => {
  for (let fee = FEE_MIN; fee <= FEE_MAX; fee++) {
    assert.equal(sumOf(orderOneLines(fee)), 0);
    assert.equal(payeeIn(fee) + uberIn(fee), payerOut(fee));
    assert.ok(canSave(orderOneLines(fee)));
  }
});

test("a broken line gives a sum that is not zero, and the save is refused", () => {
  const broken = orderOneLines(2).slice(0, 3);
  assert.equal(sumOf(broken), -2);
  assert.equal(canSave(broken), false);
});

test("the correction order is a new order for the difference and also adds to zero", () => {
  const two = orderTwoLines();
  assert.equal(two.length, 2);
  assert.equal(sumOf(two), 0);
  assert.equal(payerNet(2), 17);
  assert.equal(payeeNet(2), 15);
  assert.equal(ADJUST, 3);
});

test("orders and lines grow by step: one order, then two", () => {
  assert.equal(ordersSaved(4), 0);
  assert.equal(ordersSaved(5), 1);
  assert.equal(ordersSaved(6), 1);
  assert.equal(ordersSaved(7), 2);
  assert.equal(linesWritten(2), 0);
  assert.equal(linesWritten(3), 4);
  assert.equal(linesWritten(7), 6);
});

test("clampFee keeps the slider in range", () => {
  assert.equal(clampFee(undefined), 2);
  assert.equal(clampFee(-4), FEE_MIN);
  assert.equal(clampFee(99), FEE_MAX);
});

test("the chips exist on every step for every fee", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: FEE_MAX - FEE_MIN + 1 }, (_, i) => FEE_MIN + i)]) {
      const chips = paymentZeroSumLedgerChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && BANGLA.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the slider and the step", () => {
  const c = paymentZeroSumLedgerChips(4, 2);
  assert.equal(c[0]?.value, "$20");
  assert.equal(c[1]?.value, "$18 / $2");
  assert.equal(c[2]?.value, "0");
  assert.equal(c[3]?.value, "0");
  assert.equal(paymentZeroSumLedgerChips(5, 6)[1]?.value, "$14 / $6");
  assert.equal(paymentZeroSumLedgerChips(5, 6)[3]?.value, "1");
  assert.equal(paymentZeroSumLedgerChips(7, 2)[3]?.value, "2");
  assert.equal(paymentZeroSumLedgerChips(0, 4)[0]?.value, "$4");
});

test("the def has 5 to 8 steps, short captions, Bangla in every text", () => {
  assert.equal(DEF.id, "payment-zero-sum-ledger");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    assert.ok(words(s.body.en) <= 40);
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(BANGLA.test(t.bn), t.en);
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});
