import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-test-strategy.ts";
import { aiTestStrategyChips } from "../lib/visuals/ai-test-strategy-chips.ts";
import { gaps, isCovered, mappedRisks, metricsWithThreshold, METRICS, RISKS, risksInScope, thresholdText } from "../lib/visuals/ai-test-strategy.ts";

test("gaps = risks in scope - risks with a test type: 1 without the red team suite, 0 with it", () => {
  assert.equal(risksInScope(3), 3);
  assert.equal(mappedRisks(3, false), 2);
  assert.equal(mappedRisks(3, true), 3);
  assert.equal(gaps(3, false), 1);
  assert.equal(gaps(6, true), 0);
});

test("LLM06 is out of scope and never counts as a gap", () => {
  const llm06 = RISKS.find((r) => r.id === "LLM06");
  assert.ok(llm06 && !llm06.inScope);
  assert.equal(isCovered(llm06, true), false);
  assert.equal(RISKS.filter((r) => r.inScope).length, 3);
});

test("nothing is counted before its step", () => {
  assert.equal(risksInScope(1), 0);
  assert.equal(gaps(2, false), null);
  assert.equal(metricsWithThreshold(4), 0);
  assert.equal(metricsWithThreshold(5), 3);
});

test("the thresholds are the page's numbers", () => {
  assert.deepEqual(METRICS.map(thresholdText), ["≥ 0.9", "≤ 2%", "≤ 3 s"]);
});

test("the DEF has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "ai-test-strategy");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
});

test("every caption has at most 40 words and every change at most 8", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every Text has Bangla letters in bn", () => {
  const all = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of all) assert.match(t.bn, /[\u0980-\u09FF]/, t.en);
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every switch value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = aiTestStrategyChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the gap chip follows the switch", () => {
  assert.equal(aiTestStrategyChips(2, false)[2]?.value, "–");
  assert.equal(aiTestStrategyChips(6, undefined)[2]?.value, "1");
  assert.equal(aiTestStrategyChips(6, false)[2]?.value, "1");
  assert.equal(aiTestStrategyChips(6, true)[2]?.value, "0");
  assert.equal(aiTestStrategyChips(5, true)[3]?.value, "3 / 3");
});
