import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-fine-tuning.ts";
import { aiFineTuningChips } from "../lib/visuals/ai-fine-tuning-chips.ts";
import { BASELINE_PCT, EXAMPLES, HOLDOUT, REPORTS, HONEST_PCT, LEAKED_PCT, gain, rightOf, tunedPct, verdict, scored } from "../lib/visuals/ai-fine-tuning.ts";

test("the page's numbers: 81% on 100 reports, 50 examples, 20 holdout", () => {
  assert.equal(BASELINE_PCT, 81);
  assert.equal(REPORTS, 100);
  assert.equal(rightOf(BASELINE_PCT), 81);
  assert.equal(EXAMPLES, 50);
  assert.equal(HOLDOUT, 20);
});

test("the aha: a leaked holdout inflates the score", () => {
  assert.equal(tunedPct(true), HONEST_PCT);
  assert.equal(tunedPct(false), LEAKED_PCT);
  assert.ok(tunedPct(false) > tunedPct(true));
  assert.equal(gain(true), 9);
  assert.equal(gain(false), 18);
});

test("ship only if the tuned score beats the prompt on a clean holdout", () => {
  assert.equal(verdict(true), "ship");
  assert.equal(verdict(false), "untrusted");
  assert.ok(tunedPct(true) > BASELINE_PCT);
});

test("the def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "ai-fine-tuning");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
});

test("captions are 40 words or fewer and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(bangla.test(s.body.bn) && bangla.test(s.title.bn));
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8 && bangla.test(c.text.bn));
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist on every step for every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = aiFineTuningChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the switch at the compare step", () => {
  const last = DEF.steps.length - 1;
  assert.ok(scored(5));
  assert.equal(aiFineTuningChips(5, true).at(-1)?.value, "90%");
  assert.equal(aiFineTuningChips(5, false).at(-1)?.value, "99%");
  assert.equal(aiFineTuningChips(last, undefined).at(-1)?.value, "90%");
  assert.equal(aiFineTuningChips(0, true).length, 2);
  assert.equal(aiFineTuningChips(0, true)[0]?.value, "81%");
});
