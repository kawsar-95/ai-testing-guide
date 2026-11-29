import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-case-codebase-send-money.ts";
import { caseCodebaseSendMoneyChips } from "../lib/visuals/case-codebase-send-money-chips.ts";
import {
  BALANCE,
  DEFAULT_AMOUNT,
  MAX_AMOUNT,
  MIN_AMOUNT,
  ROWS_PER_SEND,
  STEP_AMOUNT,
  balanceAfter,
  balanceAtStep,
  clampAmount,
  covers,
  feeFor,
  ledgerRows,
  lockedAtStep,
  maxCoveredAmount,
  rowsAtStep,
  rowsSaved,
  totalDebit,
} from "../lib/visuals/case-codebase-send-money.ts";

test("the aha: 3 rows when the balance covers amount + fee, 0 when it does not", () => {
  assert.equal(ROWS_PER_SEND, 3);
  assert.equal(rowsSaved(1000), 3);
  assert.equal(rowsSaved(5000), 0);
  assert.equal(rowsSaved(MAX_AMOUNT), 0);
  assert.equal(covers(maxCoveredAmount()), true);
  assert.equal(covers(maxCoveredAmount() + STEP_AMOUNT), false);
});

test("total debit is amount + fee, and the balance after is balance - total debit", () => {
  assert.equal(feeFor(1000), 10);
  assert.equal(totalDebit(1000), 1010);
  assert.equal(balanceAfter(1000), BALANCE - 1010);
  assert.equal(balanceAfter(8000), BALANCE);
});

test("the 3 ledger rows balance: debit equals the credits", () => {
  for (const a of [MIN_AMOUNT, 1000, 4950, MAX_AMOUNT]) {
    const rows = ledgerRows(a);
    assert.equal(rows.length, 3);
    const debit = rows.reduce((s, r) => s + r.debit, 0);
    const credit = rows.reduce((s, r) => s + r.credit, 0);
    assert.equal(debit, credit);
  }
});

test("rows exist only after the write step, and the balance moves only after the commit", () => {
  assert.equal(rowsAtStep(4, 1000), 0);
  assert.equal(rowsAtStep(5, 1000), 3);
  assert.equal(rowsAtStep(6, 1000), 3);
  assert.equal(rowsAtStep(6, 9000), 0);
  assert.equal(balanceAtStep(5, 1000), BALANCE);
  assert.equal(balanceAtStep(6, 1000), BALANCE - 1010);
  assert.equal(balanceAtStep(6, 9000), BALANCE);
});

test("the lock is held from step 2 until the commit or rollback", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(lockedAtStep), [false, false, true, true, true, true, false]);
});

test("the slider value is clamped to the range, bad values give the default", () => {
  assert.equal(clampAmount(undefined), DEFAULT_AMOUNT);
  assert.equal(clampAmount("x"), DEFAULT_AMOUNT);
  assert.equal(clampAmount(-5), MIN_AMOUNT);
  assert.equal(clampAmount(99999), MAX_AMOUNT);
  assert.equal(clampAmount(1010), 1000);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "case-codebase-send-money");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, MIN_AMOUNT, 1000, 4950, 5000, MAX_AMOUNT]) {
      const chips = caseCodebaseSendMoneyChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(caseCodebaseSendMoneyChips(0, undefined)[0]?.value, "1010 Tk");
  assert.equal(caseCodebaseSendMoneyChips(6, 1000)[1]?.value, "3 / 3");
  assert.equal(caseCodebaseSendMoneyChips(6, 1000)[2]?.value, "3990 Tk");
  assert.equal(caseCodebaseSendMoneyChips(6, 6000)[1]?.value, "0 / 3");
  assert.equal(caseCodebaseSendMoneyChips(6, 6000)[2]?.value, "5000 Tk");
});
