import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-parametric-memory.ts";
import { parametricMemoryChips } from "../lib/visuals/parametric-memory-chips.ts";
import { DAYS_SINCE_CUTOFF, DAYS_SINCE_RELEASE, RELEASE, CUTOFF, apiFor, checkable, daysBetween, factsAfterCutoff, hasAnswer, isCorrect, sourceFor } from "../lib/visuals/parametric-memory.ts";

test("the release is dated after the cutoff, and the weights gained no fact after it", () => {
  assert.ok(daysBetween(CUTOFF, RELEASE) > 0);
  assert.equal(factsAfterCutoff(), 0);
});

test("days since cutoff is 638 and days since release is 440 (example dates)", () => {
  assert.equal(DAYS_SINCE_CUTOFF, 638);
  assert.equal(DAYS_SINCE_RELEASE, 440);
  assert.ok(DAYS_SINCE_CUTOFF > DAYS_SINCE_RELEASE);
});

test("the aha: only the docs switch changes the answer from stale to correct", () => {
  assert.equal(sourceFor(false), "weights");
  assert.equal(sourceFor(true), "docs");
  assert.equal(apiFor(false), "v1");
  assert.equal(apiFor(true), "v2");
  assert.equal(isCorrect(false), false);
  assert.equal(isCorrect(true), true);
  assert.equal(checkable(false), false);
  assert.equal(checkable(true), true);
});

test("the answer is seen only after the question step", () => {
  assert.equal(hasAnswer(3), false);
  assert.equal(hasAnswer(4), true);
});

test("the DEF has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "parametric-memory");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
});

test("captions have at most 40 words and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8 && bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn));
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every docs value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = parametricMemoryChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the docs switch", () => {
  const off = parametricMemoryChips(6, false);
  const on = parametricMemoryChips(6, true);
  assert.equal(off.find((c) => c.label.en === "Answer from")?.value, "weights");
  assert.equal(on.find((c) => c.label.en === "Answer from")?.value, "docs");
  assert.equal(off.find((c) => c.label.en === "API in answer")?.value, "v1");
  assert.equal(on.find((c) => c.label.en === "API in answer")?.value, "v2");
  assert.equal(on.find((c) => c.label.en === "New facts in weights")?.value, "0");
  assert.equal(parametricMemoryChips(2, true).find((c) => c.label.en === "Days since cutoff")?.value, "638");
});
