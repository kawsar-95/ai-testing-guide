import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-agentic-qa-test-charters.ts";
import { agenticQaTestChartersChips } from "../lib/visuals/agentic-qa-test-charters-chips.ts";
import { confidenceAt, confirmedCount, isExpectedResult, ruleFor, sourcesAt, statusAt, timeLeftMin, TIME_BOX_MIN, ELAPSED_MIN } from "../lib/visuals/agentic-qa-test-charters.ts";

test("confidence: 0 sources Low, 1 Medium, 2 separate sources High", () => {
  assert.equal(confidenceAt(1, false), "low");
  assert.equal(confidenceAt(2, false), "medium");
  assert.equal(confidenceAt(3, false), "high");
  assert.equal(sourcesAt(3, false), 2);
});

test("the aha: High confidence is still to confirm; only the answer makes an expected result", () => {
  assert.equal(confidenceAt(4, false), "high");
  assert.equal(statusAt(4, false), "to-confirm");
  assert.equal(isExpectedResult(4, false), false);
  assert.equal(statusAt(5, false), "confirmed");
  assert.equal(isExpectedResult(5, false), true);
});

test("a code-only rule stays Medium and becomes a suspected defect, never an expected result", () => {
  for (let s = 3; s <= 6; s++) assert.equal(confidenceAt(s, true), "medium");
  assert.equal(sourcesAt(6, true), 1);
  assert.equal(statusAt(6, true), "suspected-defect");
  assert.equal(confirmedCount(6, true), 0);
  assert.equal(confirmedCount(6, false), 1);
});

test("the rules are the page's R1 and R6", () => {
  assert.equal(ruleFor(false).id, "R1");
  assert.equal(ruleFor(true).id, "R6");
});

test("the time box is 45 min and the elapsed time only grows", () => {
  assert.equal(TIME_BOX_MIN, 45);
  for (let s = 1; s < ELAPSED_MIN.length; s++) assert.ok(ELAPSED_MIN[s]! > ELAPSED_MIN[s - 1]!);
  assert.equal(timeLeftMin(0), 45);
  assert.ok(timeLeftMin(6) > 0);
});

test("the DEF has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "agentic-qa-test-charters");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    assert.match(s.body.bn, /[\u0980-\u09FF]/);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = agenticQaTestChartersChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the switch", () => {
  assert.equal(agenticQaTestChartersChips(3, false)[0]?.value, "2");
  assert.equal(agenticQaTestChartersChips(3, true)[0]?.value, "1");
  assert.equal(agenticQaTestChartersChips(3, false)[1]?.value, "High");
  assert.equal(agenticQaTestChartersChips(3, true)[1]?.value, "Medium");
  assert.equal(agenticQaTestChartersChips(0, undefined)[2]?.value, "45 min");
  assert.equal(agenticQaTestChartersChips(5, false)[3]?.value, "1 / 1");
  assert.equal(agenticQaTestChartersChips(5, true)[3]?.value, "0 / 1");
});
