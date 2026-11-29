import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-how-claude-code-works.ts";
import { howClaudeCodeWorksChips } from "../lib/visuals/how-claude-code-works-chips.ts";
import { LAST_STEP, START_FAILING, failingAfterFix, failingAt, linkPlan, loopsBack, phaseAt, toolAt, turnAt } from "../lib/visuals/how-claude-code-works.ts";

test("the three phases run gather, act, verify in order", () => {
  assert.deepEqual([1, 2, 3, 4].map((s) => phaseAt(s, true)), ["gather", "gather", "act", "verify"]);
  assert.equal(phaseAt(0, true), "ask");
});

test("the aha: a good first fix ends the loop, a bad one loops back to gather", () => {
  assert.equal(phaseAt(5, true), "done");
  assert.equal(phaseAt(5, false), "gather");
  assert.equal(loopsBack(5, false), true);
  assert.equal(loopsBack(5, true), false);
  assert.equal(turnAt(5, true), 1);
  assert.equal(turnAt(5, false), 2);
});

test("failing tests: 3 at the start, 0 or 1 after the first fix", () => {
  assert.equal(START_FAILING, 3);
  assert.equal(failingAfterFix(true), 0);
  assert.equal(failingAfterFix(false), 1);
  assert.equal(failingAt(3, true), 3);
  assert.equal(failingAt(4, true), 0);
  assert.equal(failingAt(4, false), 1);
});

test("Esc at the last step cancels the tool call and stops the dot", () => {
  assert.equal(LAST_STEP, 6);
  assert.equal(phaseAt(6, true), "stopped");
  assert.equal(toolAt(6, false), "cancelled");
  assert.equal(linkPlan(6, true).dot, null);
});

test("the edit step shows an Edit tool call and the verify step a response", () => {
  assert.equal(toolAt(3, true), "edit");
  assert.equal(linkPlan(4, true).dot?.reverse, true);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "how-claude-code-works");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("the chips follow the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = howClaudeCodeWorksChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(howClaudeCodeWorksChips(4, true)[1]?.value, "0 / 3");
  assert.equal(howClaudeCodeWorksChips(4, false)[1]?.value, "1 / 3");
  assert.equal(howClaudeCodeWorksChips(5, false)[0]?.value, "2");
  assert.equal(howClaudeCodeWorksChips(5, undefined)[0]?.value, "1");
});
