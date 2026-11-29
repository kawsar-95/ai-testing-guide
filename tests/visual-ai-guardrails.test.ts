import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-guardrails.ts";
import { aiGuardrailsChips } from "../lib/visuals/ai-guardrails-chips.ts";
import { BREAK_STEP, LAYER_IDS, UNLOCK_STEP, decisionRiskPct, fooledPct, layerCount, layersOn, parseLive } from "../lib/visuals/ai-guardrails.ts";

const ALL = [true, true, true, true];

test("four layers, introduced one per step from step 2", () => {
  assert.deepEqual(LAYER_IDS, ["wrap", "prompt", "classifier", "privilege"]);
  assert.deepEqual(LAYER_IDS.map((id) => UNLOCK_STEP[id]), [2, 3, 4, 5]);
});

test("no layers: the model is fooled for sure and the decision with it", () => {
  assert.equal(fooledPct(1, ALL), 100);
  assert.equal(decisionRiskPct(1, ALL), 100);
  assert.equal(fooledPct(0, ALL), 0);
});

test("example miss rates multiply: 50, 25, 5 percent", () => {
  assert.equal(fooledPct(2, ALL), 50);
  assert.equal(fooledPct(3, ALL), 25);
  assert.equal(fooledPct(4, ALL), 5);
});

test("the aha: with least privilege on, the decision risk is 0 even when the model is fooled", () => {
  assert.equal(decisionRiskPct(4, ALL), 5);
  assert.equal(decisionRiskPct(5, ALL), 0);
  assert.equal(fooledPct(BREAK_STEP, ALL), 100);
  assert.equal(decisionRiskPct(BREAK_STEP, ALL), 0);
  assert.equal(decisionRiskPct(BREAK_STEP, [true, true, true, false]), 100);
});

test("switching a layer off raises the numbers; locked layers do nothing", () => {
  assert.equal(fooledPct(5, [true, true, false, true]), 25);
  assert.equal(fooledPct(2, [true, false, false, false]), 50);
  assert.equal(layerCount(2, ALL), 1);
  assert.deepEqual(layersOn(3, [false, true, true, true]), [false, true, false, false]);
});

test("parseLive falls back to all on", () => {
  assert.deepEqual(parseLive(undefined), ALL);
  assert.deepEqual(parseLive([true, false]), ALL);
  assert.deepEqual(parseLive([false, true, true, true]), [false, true, true, true]);
});

test("the guardrails def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-guardrails");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    assert.ok((s.changed ?? []) && (s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []) && (DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
});

test("chips exist on every step and every switch combination", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let mask = 0; mask < 16; mask++) {
      const live = [0, 1, 2, 3].map((b) => (mask & (1 << b)) !== 0);
      const chips = aiGuardrailsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(aiGuardrailsChips(s, undefined).length >= 2);
  }
});

test("chip values follow the switches", () => {
  const c = aiGuardrailsChips(5, ALL);
  assert.deepEqual(c.map((x) => x.value), ["4 / 4", "5%", "0%"]);
  const off = aiGuardrailsChips(5, [true, true, true, false]);
  assert.deepEqual(off.map((x) => x.value), ["3 / 4", "5%", "5%"]);
  assert.equal(aiGuardrailsChips(6, ALL)[1]?.value, "100%");
});
