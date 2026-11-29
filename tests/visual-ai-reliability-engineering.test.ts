import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-reliability-engineering.ts";
import { aiReliabilityEngineeringChips } from "../lib/visuals/ai-reliability-engineering-chips.ts";
import { APP_ATTEMPTS, DEFAULT_TIMEOUT_S, MAX_OUTER, MIN_OUTER, SDK_ATTEMPTS, SDK_RETRIES, TIMEOUT_S, apiCalls, barWidth, clampOuter, sceneFor } from "../lib/visuals/ai-reliability-engineering.ts";

test("the aha: 3 x 3 = 9 calls, a product not a sum", () => {
  assert.equal(SDK_RETRIES, 2);
  assert.equal(SDK_ATTEMPTS, 3);
  assert.equal(apiCalls(APP_ATTEMPTS, SDK_ATTEMPTS), 9);
  assert.ok(apiCalls(3, 3) > 3 + 3);
});

test("timeouts are the page's 30 s and 10 min", () => {
  assert.equal(TIMEOUT_S, 30);
  assert.equal(DEFAULT_TIMEOUT_S, 600);
  assert.equal(barWidth(DEFAULT_TIMEOUT_S, 160), 160);
  assert.ok(barWidth(TIMEOUT_S, 160) < 10);
});

test("the scene grows to 9 calls at step 3 and falls back to 3 at step 4", () => {
  assert.equal(sceneFor(0, undefined).calls, 1);
  assert.equal(sceneFor(1, undefined).calls, 3);
  assert.equal(sceneFor(2, undefined).calls, 3);
  assert.equal(sceneFor(3, undefined).calls, 9);
  assert.equal(sceneFor(4, 5).calls, 3);
  assert.equal(sceneFor(5, 5).timeoutS, 30);
  assert.equal(sceneFor(6, 5).fallback, true);
  assert.equal(sceneFor(7, 5).ramp, true);
});

test("the slider values 1 to 5 give 3 to 15 calls", () => {
  for (let v = MIN_OUTER; v <= MAX_OUTER; v++) assert.equal(sceneFor(3, v).calls, v * 3);
  assert.equal(clampOuter(99), MAX_OUTER);
  assert.equal(clampOuter(-4), MIN_OUTER);
  assert.equal(clampOuter(undefined), 3);
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 2, 3, 4, 5]) {
      const chips = aiReliabilityEngineeringChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(aiReliabilityEngineeringChips(3, undefined)[0]?.value, "9");
  assert.equal(aiReliabilityEngineeringChips(3, 5)[0]?.value, "15");
  assert.equal(aiReliabilityEngineeringChips(3, 1)[0]?.value, "3");
  assert.equal(aiReliabilityEngineeringChips(3, 5)[1]?.value, "5 × 3");
  assert.equal(aiReliabilityEngineeringChips(4, 5)[0]?.value, "3");
});

test("the timeout chip shows from step 5", () => {
  assert.equal(aiReliabilityEngineeringChips(4, 3).length, 3);
  const last = aiReliabilityEngineeringChips(5, 3);
  assert.equal(last[last.length - 1]?.value, "30 s / 10 min");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-reliability-engineering");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 45);
    assert.ok(((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("every text has Bangla and the learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  assert.ok(bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn) && bangla.test(DEF.recap.bn));
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(((DEF.learn ?? [])?.length ?? 0) >= 3 && ((DEF.learn ?? [])?.length ?? 0) <= 5);
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
});
