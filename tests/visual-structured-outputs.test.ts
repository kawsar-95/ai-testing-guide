import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-structured-outputs.ts";
import { structuredOutputsChips } from "../lib/visuals/structured-outputs-chips.ts";
import { ASKED_ORDER, failedAt, guaranteed, outcome, passedSoFar, replyText, sceneFor } from "../lib/visuals/structured-outputs.ts";

test("the aha: the order 0000 reply passes gates 1 and 2 and fails gate 3, in both modes", () => {
  for (const mode of ["json", "schema"] as const) {
    const o = outcome("wrong-id", mode);
    assert.equal(o.passed, 2);
    assert.equal(o.failsAt, 2);
    assert.equal(o.status, "wrong value");
  }
  assert.equal(replyText("wrong-id"), '{"order_id": "0000", "status": "shipped"}');
});

test("a cut-off reply fails at parse in both modes", () => {
  for (const mode of ["json", "schema"] as const) {
    assert.deepEqual(outcome("truncated", mode), { passed: 0, failsAt: 0, status: "truncated" });
  }
  assert.equal(sceneFor(5).stopReason, "max_tokens");
});

test("a schema removes the layer 2 fail of an invented field, but not layer 3", () => {
  assert.equal(outcome("extra-field", "json").failsAt, 1);
  assert.equal(outcome("extra-field", "schema").failsAt, 2);
  assert.equal(guaranteed("json"), 1);
  assert.equal(guaranteed("schema"), 2);
});

test("the tool-call reply passes the schema and fails on the wrong order id", () => {
  assert.equal(outcome("wrong-account", "json").failsAt, 2);
  assert.notEqual(ASKED_ORDER, "1002");
  assert.ok(replyText("wrong-account").includes("1002"));
});

test("the gates are shown one at a time over steps 2 to 4", () => {
  assert.equal(passedSoFar(1, "json"), 0);
  assert.equal(passedSoFar(2, "json"), 1);
  assert.equal(passedSoFar(3, "json"), 2);
  assert.equal(passedSoFar(4, "json"), 2);
  assert.equal(failedAt(3, "json"), null);
  assert.equal(failedAt(4, "json"), 2);
});

test("the chips follow the step and the mode on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "json", "schema"]) {
      const chips = structuredOutputsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(structuredOutputsChips(4, "json")[0]?.value, "2 / 3");
  assert.equal(structuredOutputsChips(4, "json")[1]?.value, "3");
  assert.equal(structuredOutputsChips(0, undefined)[0]?.value, "0 / 3");
});

test("the chips change with the mode at the last step", () => {
  assert.equal(structuredOutputsChips(7, "json")[1]?.value, "2");
  assert.equal(structuredOutputsChips(7, "schema")[1]?.value, "3");
  assert.equal(structuredOutputsChips(7, "json")[2]?.value, "1 / 3");
  assert.equal(structuredOutputsChips(7, "schema")[2]?.value, "2 / 3");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "structured-outputs");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
