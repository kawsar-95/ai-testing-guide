import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-evals.ts";
import { aiEvalsChips } from "../lib/visuals/ai-evals-chips.ts";
import { CASES, FLIP_AT, PASSES, THRESHOLD_MAX, THRESHOLD_MIN, WEAK_EXTRA, cellsAt, clampThreshold, gateAt, gateOk, passRate, passesAt, rateAt, rerunRates, rerunsPassing } from "../lib/visuals/ai-evals.ts";

test("the page's example: 46 of 50 is 92%", () => {
  assert.equal(CASES, 50);
  assert.equal(PASSES, 46);
  assert.equal(passRate(PASSES, CASES), 92);
  assert.equal(FLIP_AT, 92);
});

test("the aha: the same 92% passes a 90% gate and fails a 93% gate", () => {
  assert.equal(gateOk(92, 90), true);
  assert.equal(gateOk(92, 92), true);
  assert.equal(gateOk(92, 93), false);
  assert.equal(gateAt(5, 90), true);
  assert.equal(gateAt(5, 93), false);
  assert.equal(gateAt(3, 90), null);
});

test("the cells: empty, outputs, then 46 pass and 4 fail", () => {
  assert.ok(cellsAt(0).every((c) => c === "empty"));
  assert.ok(cellsAt(1).every((c) => c === "output"));
  assert.equal(cellsAt(2).filter((c) => c === "pass").length, 46);
  assert.equal(cellsAt(2).filter((c) => c === "fail").length, 4);
  assert.equal(cellsAt(2).length, CASES);
});

test("reruns vary, and the count of reruns that pass follows the threshold", () => {
  assert.deepEqual(rerunRates(), [92, 88, 96]);
  assert.equal(rerunsPassing(90), 2);
  assert.equal(rerunsPassing(80), 3);
  assert.equal(rerunsPassing(100), 0);
});

test("a weak grader lifts the rate to 98% with bad outputs", () => {
  assert.equal(WEAK_EXTRA, 3);
  assert.equal(passesAt(7), 49);
  assert.equal(rateAt(7), 98);
  assert.equal(cellsAt(7).filter((c) => c === "weak").length, 3);
});

test("the threshold is clamped to 80..100", () => {
  assert.equal(clampThreshold(10), THRESHOLD_MIN);
  assert.equal(clampThreshold(150), THRESHOLD_MAX);
  assert.equal(clampThreshold(Number.NaN), 90);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-evals");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) assert.ok(s.body.en.split(/\s+/).length <= 40);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters in bn", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/, t.en);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let v = THRESHOLD_MIN; v <= THRESHOLD_MAX; v++) {
      const chips = aiEvalsChips(s, v);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(aiEvalsChips(s, undefined).length >= 2);
  }
});

test("chips follow the slider", () => {
  const gate = (v: number) => aiEvalsChips(5, v).find((c) => c.label.en === "Gate")?.value;
  assert.equal(gate(90), "✓ 92 ≥ 90");
  assert.equal(gate(93), "✗ 92 < 93");
  assert.equal(aiEvalsChips(3, undefined)[1]?.value, "92%");
  assert.equal(aiEvalsChips(6, 90).find((c) => c.label.en === "Reruns pass")?.value, "2 / 3");
});
