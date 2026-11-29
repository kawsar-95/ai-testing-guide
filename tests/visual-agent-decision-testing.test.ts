import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-agent-decision-testing.ts";
import { agentDecisionTestingChips } from "../lib/visuals/agent-decision-testing-chips.ts";
import { ARGUMENTS, CAP, REPEAT_LIMIT, SELECTION, accuracy, callsFrom, callsShown, correct, loopPasses, recoveryPasses, tableFor } from "../lib/visuals/agent-decision-testing.ts";

test("the page has five selection cases and the example run gets 4 of 5", () => {
  assert.equal(SELECTION.length, 5);
  assert.equal(correct(SELECTION), 4);
  assert.equal(accuracy(), 0.8);
});

test("the aha: the loop test passes at 3 calls and fails at 4", () => {
  assert.equal(CAP, 3);
  assert.equal(loopPasses(3), true);
  assert.equal(loopPasses(4), false);
  assert.equal(loopPasses(1), true);
  assert.equal(loopPasses(10), false);
});

test("the recovery test needs a could-not answer or another tool, and at most 2 repeats", () => {
  assert.equal(REPEAT_LIMIT, 2);
  assert.equal(recoveryPasses(true, false, 2), true);
  assert.equal(recoveryPasses(false, true, 1), true);
  assert.equal(recoveryPasses(false, false, 1), false);
  assert.equal(recoveryPasses(true, false, 3), false);
});

test("callsFrom clamps the slider to 1..10", () => {
  assert.equal(callsFrom(0), 1);
  assert.equal(callsFrom(99), 10);
  assert.equal(callsFrom(4.4), 4);
  assert.equal(callsFrom(undefined), 6);
  assert.equal(callsFrom(NaN), 6);
});

test("the trace count follows the step and the slider", () => {
  assert.equal(callsShown(0, 7), 0);
  assert.equal(callsShown(4, 7), 1);
  assert.equal(callsShown(5, 7), 7);
  assert.equal(callsShown(6, 2), 2);
  assert.equal(callsShown(7, 9), 2);
});

test("each step has a table or the loop strip", () => {
  for (let s = 0; s < 8; s++) assert.equal(tableFor(s) === null, s >= 4 && s <= 6);
  assert.equal(tableFor(0)?.showGot, false);
  assert.equal(tableFor(1)?.showGot, true);
  assert.equal(correct(ARGUMENTS), 1);
});

test("the chips exist on every step and for every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: 10 }, (_, i) => i + 1)]) {
      const chips = agentDecisionTestingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4, `step ${s}`);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(agentDecisionTestingChips(1, undefined)[0]?.value, "4 / 5");
  assert.equal(agentDecisionTestingChips(0, undefined)[0]?.value, "– / 5");
});

test("at step 6 the chips show the verdict for 3 and 4 calls", () => {
  const find = (live: number) => agentDecisionTestingChips(6, live).find((c) => c.label.en === "Loop test")?.value;
  assert.equal(find(3), "✓ 3 ≤ 3");
  assert.equal(find(4), "✗ 4 > 3");
  assert.equal(agentDecisionTestingChips(5, 8)[1]?.value, "8");
});

test("the def has 5 to 8 steps, short captions, and bilingual text", () => {
  assert.equal(DEF.id, "agent-decision-testing");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(/[\u0980-\u09FF]/.test(s.body.bn) && /[\u0980-\u09FF]/.test(s.title.bn));
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8 && /[\u0980-\u09FF]/.test(c.text.bn));
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
