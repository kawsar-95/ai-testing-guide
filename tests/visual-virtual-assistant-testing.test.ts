import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-virtual-assistant-testing.ts";
import { virtualAssistantTestingChips } from "../lib/visuals/virtual-assistant-testing-chips.ts";
import {
  THRESHOLDS,
  answeredRate,
  exitFor,
  fallbackRate,
  handoffRate,
  handoffRateAt,
  intentAccuracy,
  overallAccuracy,
  thresholdIndex,
  totalUtterances,
  worstIntentAccuracy,
} from "../lib/visuals/virtual-assistant-testing.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("the aha: overall accuracy is 89% while the small intent is 40%", () => {
  assert.equal(totalUtterances(), 90);
  assert.equal(intentAccuracy("billing"), 95);
  assert.equal(intentAccuracy("cancel"), 40);
  assert.equal(overallAccuracy(), 89);
  assert.equal(worstIntentAccuracy(), 40);
});

test("a higher threshold raises the fallback and handoff rates and lowers the answered share", () => {
  for (let i = 1; i < THRESHOLDS.length; i++) {
    const lo = THRESHOLDS[i - 1];
    const hi = THRESHOLDS[i];
    assert.ok(fallbackRate(hi) >= fallbackRate(lo));
    assert.ok(handoffRate(hi) >= handoffRate(lo));
    assert.ok(answeredRate(hi) < answeredRate(lo));
  }
  assert.ok(fallbackRate(0.9) > fallbackRate(0.3));
});

test("thresholds snap into range and default to 0.6", () => {
  assert.equal(thresholdIndex(undefined), 3);
  assert.equal(thresholdIndex(0.1), 0);
  assert.equal(thresholdIndex(2), 6);
  assert.equal(thresholdIndex(0.3), 0);
  assert.equal(thresholdIndex(0.9), 6);
});

test("the handoff extremes: never escalates 0%, escalates all 100%", () => {
  assert.equal(handoffRateAt(6, 0.9), 0);
  assert.equal(handoffRateAt(7, 0.3), 100);
  assert.equal(handoffRateAt(3, 0.6), 70);
  assert.equal(exitFor(1), "intent");
  assert.equal(exitFor(2), "fallback");
  assert.equal(exitFor(3), "human");
  assert.equal(exitFor(6), null);
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "virtual-assistant-testing");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.split(/\s+/).length <= 60, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every learn step is in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every Bangla text has a Bangla letter", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(BANGLA.test(t.bn), t.en);
});

test("chips exist for every step and every threshold", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...THRESHOLDS]) {
      const chips = virtualAssistantTestingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4, `step ${s}`);
      for (const c of chips) assert.ok(c.label.en && BANGLA.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the slider and show the aha", () => {
  assert.equal(virtualAssistantTestingChips(0, undefined)[0]?.value, "0.6");
  assert.equal(virtualAssistantTestingChips(2, 0.3)[1]?.value, "8 / 20");
  assert.equal(virtualAssistantTestingChips(2, 0.9)[1]?.value, "19 / 20");
  assert.equal(virtualAssistantTestingChips(3, 0.6)[1]?.value, "7 / 10");
  const overall = virtualAssistantTestingChips(5, 0.6);
  assert.equal(overall[1]?.value, "89%");
  assert.equal(overall[2]?.value, "40%");
  assert.equal(virtualAssistantTestingChips(6, 0.6)[0]?.value, "0 / 10");
  assert.equal(virtualAssistantTestingChips(7, 0.6)[1]?.value, "100%");
});
