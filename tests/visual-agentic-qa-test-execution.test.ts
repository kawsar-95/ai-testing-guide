import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-agentic-qa-test-execution.ts";
import { agenticQaTestExecutionChips } from "../lib/visuals/agentic-qa-test-execution-chips.ts";
import { amounts, evidenceSaved, EXPECTED, firstWrongLayer, layersChecked, MODES, refValid, verdictFor } from "../lib/visuals/agentic-qa-test-execution.ts";

test("the aha: a good screen with a wrong row is not a pass", () => {
  assert.equal(amounts("row").ui, EXPECTED);
  assert.notEqual(amounts("row").db, EXPECTED);
  assert.equal(verdictFor("row"), "defect");
});

test("the first wrong layer follows the page's table", () => {
  assert.equal(firstWrongLayer("same"), null);
  assert.equal(firstWrongLayer("api"), "api");
  assert.equal(firstWrongLayer("row"), "db");
  assert.equal(amounts("row").api, EXPECTED);
});

test("verdicts: pass, defect, or false alarm when it does not repeat", () => {
  assert.equal(verdictFor("same"), "pass");
  assert.equal(verdictFor("api", true), "defect");
  assert.equal(verdictFor("api", false), "false-alarm");
});

test("layers and evidence only grow with the step", () => {
  let l = 0;
  let e = 0;
  for (let s = 0; s < 8; s++) {
    assert.ok(layersChecked(s) >= l && evidenceSaved(s) >= e);
    l = layersChecked(s);
    e = evidenceSaved(s);
  }
  assert.equal(l, 3);
  assert.equal(e, 5);
});

test("a ref is valid only until the page changes", () => {
  assert.equal(refValid(0), true);
  assert.equal(refValid(1), true);
  assert.equal(refValid(2), false);
  assert.equal(refValid(7), false);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...MODES]) {
      const chips = agenticQaTestExecutionChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the switch", () => {
  assert.equal(agenticQaTestExecutionChips(5, "same")[3]?.value, "500 / 500 / 500");
  assert.equal(agenticQaTestExecutionChips(5, "api")[3]?.value, "500 / 50 / 500");
  assert.equal(agenticQaTestExecutionChips(6, "row")[3]?.value, "DB");
  assert.equal(agenticQaTestExecutionChips(6, "api")[3]?.value, "API");
  assert.equal(agenticQaTestExecutionChips(6, "same")[3]?.value, "—");
  assert.equal(agenticQaTestExecutionChips(7, undefined)[0]?.value, "3 / 3");
});

test("the def has 5 to 8 steps, the right id, short captions, Bangla everywhere", () => {
  assert.equal(DEF.id, "agentic-qa-test-execution");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8 && bangla.test(c.text.bn));
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const item of DEF.learn ?? []) assert.ok(item.step >= 0 && item.step < DEF.steps.length);
});
