import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-requirements-readiness.ts";
import { requirementsReadinessChips } from "../lib/visuals/requirements-readiness-chips.ts";
import { CLOSE_ORDER, MAX_ANSWERS, TOTAL, UNMET_AT_START, gapCount, gateReady, itemState, judgedCount, metCount } from "../lib/visuals/requirements-readiness.ts";

test("the checklist has nine points and the example fails four", () => {
  assert.equal(TOTAL, 9);
  assert.equal(UNMET_AT_START.length, 4);
  assert.equal(MAX_ANSWERS, 4);
  assert.deepEqual([...CLOSE_ORDER].sort(), [...UNMET_AT_START].sort());
});

test("the aha: the gate stays BLOCKED until every gap has an answer", () => {
  for (let a = 0; a < MAX_ANSWERS; a++) assert.equal(gateReady(7, a), false);
  assert.equal(gateReady(7, MAX_ANSWERS), true);
  assert.equal(metCount(7, 0), 5);
  assert.equal(gapCount(7, 0), 4);
  assert.equal(metCount(7, 4), 9);
});

test("points are judged one by one before step 4, then all nine", () => {
  let last = 0;
  for (let s = 0; s < 8; s++) {
    assert.ok(judgedCount(s) >= last);
    last = judgedCount(s);
  }
  assert.equal(judgedCount(0), 0);
  assert.equal(judgedCount(4), 9);
  assert.equal(itemState(1, 1, 0), "gap");
  assert.equal(itemState(2, 1, 0), "unjudged");
});

test("each answer closes exactly one gap", () => {
  for (let a = 0; a <= MAX_ANSWERS; a++) {
    assert.equal(gapCount(6, a), 4 - a);
    assert.equal(metCount(6, a), 5 + a);
  }
});

test("the gate is not shown before step 4", () => {
  assert.equal(requirementsReadinessChips(3, 0).length, 2);
  assert.equal(requirementsReadinessChips(4, 0).length, 3);
  assert.equal(requirementsReadinessChips(4, 0)[2]?.value, "BLOCKED");
  assert.equal(requirementsReadinessChips(7, 4)[2]?.value, "READY");
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3, 4]) {
      const chips = requirementsReadinessChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(requirementsReadinessChips(6, 0)[0]?.value, "5 / 9");
  assert.equal(requirementsReadinessChips(6, 2)[0]?.value, "7 / 9");
  assert.equal(requirementsReadinessChips(6, 2)[1]?.value, "2");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "requirements-readiness");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("every text has Bangla and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.match(s.title.bn, bangla);
    assert.match(s.body.bn, bangla);
    for (const c of s.changed ?? []) assert.match(c.text.bn, bangla);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) {
    assert.match(l.text.bn, bangla);
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
});
