import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-promptfoo-first-eval-run.ts";
import { promptfooFirstEvalRunChips } from "../lib/visuals/promptfoo-first-eval-run-chips.ts";
import { answerCalls, answerText, grid, judgeCalls, modelCalls, passed, promptUnchanged, ruleValue, totalCells } from "../lib/visuals/promptfoo-first-eval-run.ts";

test("one test, one prompt, one provider is one model call", () => {
  assert.equal(answerCalls(1), 0);
  assert.equal(answerCalls(2), 1);
  assert.equal(modelCalls(3, "rule"), 1);
});

test("calls = prompts x providers x cases: 6 in the matrix, 12 with a judge", () => {
  assert.equal(modelCalls(6, "rule"), 6);
  assert.equal(modelCalls(6, "model"), 12);
  assert.equal(judgeCalls(6, "model"), 6);
  assert.equal(judgeCalls(6, "rule"), 0);
});

test("the aha: a reworded answer fails the rule check and passes the model check, at +1 call", () => {
  assert.equal(answerText(3), "30 days");
  assert.equal(answerText(4), "about a month");
  assert.deepEqual(grid(3, "rule"), [["pass"]]);
  assert.deepEqual(grid(4, "rule"), [["fail"]]);
  assert.deepEqual(grid(4, "model"), [["pass"]]);
  assert.equal(modelCalls(4, "model") - modelCalls(4, "rule"), 1);
});

test("the matrix counts: rule 4 of 6, model 5 of 6, tighter rule 3 of 6", () => {
  assert.equal(totalCells(6), 6);
  assert.equal(passed(6, "rule"), 4);
  assert.equal(passed(6, "model"), 5);
  assert.equal(passed(7, "rule"), 3);
});

test("tightening changes the check value, not the prompt", () => {
  assert.equal(ruleValue(6), "30");
  assert.equal(ruleValue(7), "30 day");
  assert.equal(promptUnchanged(6), false);
  assert.equal(promptUnchanged(7), true);
});

test("the def has 5 to 8 steps, the right id and captions of 40 words or fewer", () => {
  assert.equal(DEF.id, "promptfoo-first-eval-run");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(((s.changed ?? [])?.length ?? 0) >= 1 && ((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist on every step for every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "rule", "model"]) {
      const chips = promptfooFirstEvalRunChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the check type", () => {
  assert.equal(promptfooFirstEvalRunChips(6, "rule")[0]?.value, "4 / 6");
  assert.equal(promptfooFirstEvalRunChips(6, "model")[0]?.value, "5 / 6");
  assert.equal(promptfooFirstEvalRunChips(6, "model")[1]?.value, "12");
  assert.equal(promptfooFirstEvalRunChips(6, undefined)[3]?.value, "contains");
  assert.equal(promptfooFirstEvalRunChips(6, "model")[3]?.value, "llm-rubric");
});
