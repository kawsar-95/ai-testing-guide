import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-tool-calling.ts";
import { toolCallingChips } from "../lib/visuals/tool-calling-chips.ts";
import { BAD_PER_10, CALL_ID, LIMIT, STEP, STEP_COUNT, badCallsPer10, callInput, idMatch, loopStops, retriesUsed, schemaValid, stopReason } from "../lib/visuals/tool-calling.ts";

test("stop_reason is tool_use until the final answer, then end_turn", () => {
  assert.equal(stopReason(0), null);
  for (const s of [1, 2, 3, 5, 6, 7]) assert.equal(stopReason(s), "tool_use");
  assert.equal(stopReason(STEP.answer), "end_turn");
});

test("the aha: strict off sends a wrong type, strict on always matches the schema", () => {
  assert.equal(schemaValid(STEP.breakIt, false), false);
  assert.equal(schemaValid(STEP.breakIt, true), true);
  assert.equal(schemaValid(STEP.strict, false), false);
  assert.equal(schemaValid(STEP.strict, true), true);
  assert.equal(callInput(STEP.breakIt, false), "wrong-type");
  assert.equal(callInput(STEP.breakIt, true), "ok");
  assert.equal(callInput(0, false), null);
  assert.equal(badCallsPer10(false), BAD_PER_10.off);
  assert.equal(badCallsPer10(true), 0);
});

test("the happy path has a valid schema and the ids match once the result is sent", () => {
  for (const s of [1, 2, 3, 4]) assert.equal(schemaValid(s, false), true);
  assert.equal(idMatch(2), null);
  assert.equal(idMatch(3), true);
  assert.equal(idMatch(4), true);
  assert.equal(CALL_ID, "toolu_01");
});

test("retries start at 0, grow with a wrong type and an error, and stay under the limit", () => {
  assert.equal(LIMIT, 3);
  for (let s = 0; s < 5; s++) assert.equal(retriesUsed(s, false), 0);
  assert.equal(retriesUsed(STEP.breakIt, false), 1);
  assert.equal(retriesUsed(STEP.breakIt, true), 0);
  assert.equal(retriesUsed(STEP.retry, true), 1);
  assert.equal(retriesUsed(STEP.retry, false), 2);
  for (let s = 0; s < STEP_COUNT; s++) for (const strict of [false, true]) assert.ok(retriesUsed(s, strict) <= LIMIT);
  assert.equal(loopStops(LIMIT), true);
  assert.equal(loopStops(LIMIT - 1), false);
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "tool-calling");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, STEP_COUNT);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every Text has English and real Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.match(t.bn, bangla);
  }
});

test("learn items point at steps in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = toolCallingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the strict switch", () => {
  const val = (step: number, live: unknown, i: number) => toolCallingChips(step, live)[i]?.value;
  assert.equal(val(STEP.breakIt, undefined, 1), "✗");
  assert.equal(val(STEP.breakIt, false, 1), "✗");
  assert.equal(val(STEP.breakIt, true, 1), "✓");
  assert.equal(val(STEP.breakIt, false, 2), "1 / 3");
  assert.equal(val(STEP.breakIt, true, 2), "0 / 3");
  assert.equal(val(STEP.retry, false, 2), "2 / 3");
  assert.equal(val(STEP.retry, true, 2), "1 / 3");
});

test("the chips show stop_reason and the id match along the happy path", () => {
  const val = (step: number, i: number) => toolCallingChips(step, false)[i]?.value;
  assert.equal(val(0, 0), "—");
  assert.equal(val(STEP.toolUse, 0), "tool_use");
  assert.equal(val(STEP.answer, 0), "end_turn");
  assert.equal(val(STEP.run, 3), "—");
  assert.equal(val(STEP.result, 3), "✓");
});
