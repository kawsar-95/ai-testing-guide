import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-google-docs-ot.ts";
import { googleDocsOtChips } from "../lib/visuals/google-docs-ot-chips.ts";
import { BASE_TEXT, JOHN_OP, LUIZ_OP, applyOp, copiesEqual, finalTexts, johnOpApplied, lockWaitMs, logCount, rangeLabel, shiftChars, textsAt } from "../lib/visuals/google-docs-ot.ts";

test("the page's text and edits: delete 9 to 11 and insert IT", () => {
  assert.equal(BASE_TEXT, "EASY AS 123");
  assert.equal(applyOp(BASE_TEXT, JOHN_OP), "EASY AS ");
  assert.equal(applyOp(BASE_TEXT, LUIZ_OP), "ITEASY AS 123");
  assert.equal(rangeLabel(JOHN_OP), "9–11");
});

test("the aha: with the shift both copies match, without it they differ", () => {
  assert.equal(shiftChars(true), 2);
  assert.equal(shiftChars(false), 0);
  assert.equal(rangeLabel(johnOpApplied(true)), "11–13");
  assert.equal(copiesEqual(true), true);
  assert.equal(copiesEqual(false), false);
  assert.equal(finalTexts(true).luiz, "ITEASY AS ");
  assert.equal(finalTexts(false).luiz, "ITEASY A23");
});

test("the server text is Luiz's final text, and John's screen is the same when shifted", () => {
  const t = finalTexts(true);
  assert.equal(t.john, t.luiz);
  assert.equal(t.server, t.luiz);
  assert.notEqual(finalTexts(false).john, finalTexts(false).luiz);
});

test("the screens follow the step", () => {
  assert.deepEqual(textsAt(0, true), { john: BASE_TEXT, luiz: BASE_TEXT });
  assert.equal(textsAt(1, true).luiz, "ITEASY AS 123");
  assert.equal(textsAt(6, false).luiz, "ITEASY A23");
  assert.equal(textsAt(7, true).john, textsAt(7, true).luiz);
});

test("the log has 2 edits by step 5", () => {
  assert.equal(logCount(1), 0);
  assert.equal(logCount(2), 1);
  assert.equal(logCount(5), 2);
});

test("the lock wait is users x 200 ms", () => {
  assert.equal(lockWaitMs(), 400);
  assert.equal(lockWaitMs(3), 600);
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "google-docs-ot");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("chips exist on every step and follow the switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = googleDocsOtChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(googleDocsOtChips(4, true)[1]?.value, "+2");
  assert.equal(googleDocsOtChips(4, false)[1]?.value, "+0");
  assert.equal(googleDocsOtChips(6, undefined)[2]?.value, "yes");
  assert.equal(googleDocsOtChips(6, false)[2]?.value, "no");
  assert.equal(googleDocsOtChips(7, true)[2]?.value, "400 ms");
});
