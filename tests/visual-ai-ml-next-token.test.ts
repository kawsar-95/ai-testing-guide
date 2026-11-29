import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-ml-next-token.ts";
import { aiMlNextTokenChips } from "../lib/visuals/ai-ml-next-token-chips.ts";
import { DICE, PASS_LINE, T_MAX, T_MIN, clampT, distinct, meetsPassLine, odds, passes, runs, runsShown, score, topSharePct } from "../lib/visuals/ai-ml-next-token.ts";

const TEMPS = [0.1, 0.2, 0.5, 1.0, 1.5];

test("odds are probabilities that sum to 1 and follow the logits", () => {
  for (const t of TEMPS) {
    const p = odds(t);
    assert.ok(Math.abs(p.reduce((a, b) => a + b, 0) - 1) < 1e-9);
    for (let i = 1; i < p.length; i++) assert.ok(p[i - 1]! > p[i]!);
  }
});

test("the aha: a higher temperature flattens the odds", () => {
  assert.ok(topSharePct(0.2) >= 99);
  assert.equal(topSharePct(1.0), 64);
  assert.ok(topSharePct(1.5) < topSharePct(1.0));
  for (let i = 1; i < TEMPS.length; i++) assert.ok(topSharePct(TEMPS[i]!) <= topSharePct(TEMPS[i - 1]!));
});

test("low temperature repeats, high temperature varies", () => {
  assert.equal(distinct(0.2), 1);
  assert.ok(distinct(1.5) >= 3);
  assert.ok(distinct(1.5) > distinct(0.2));
});

test("the runs are deterministic: same temperature, same picks", () => {
  assert.deepEqual(runs(1.2), runs(1.2));
  assert.equal(runs(1.0).length, DICE.length);
});

test("the property score is pass runs / runs and meets the pass line only when high enough", () => {
  assert.equal(score(0.2), 1);
  assert.equal(score(1.5), passes(1.5) / 5);
  assert.ok(score(1.5) < 1);
  assert.equal(meetsPassLine(0.2), true);
  assert.equal(PASS_LINE, 0.8);
});

test("clampT keeps the slider in range and handles bad input", () => {
  assert.equal(clampT(5), T_MAX);
  assert.equal(clampT(-1), T_MIN);
  assert.equal(clampT(undefined), 1);
});

test("runs shown grow with the step", () => {
  assert.equal(runsShown(1), 0);
  assert.equal(runsShown(2), 1);
  assert.equal(runsShown(3), 5);
});

test("the def has 5 to 8 steps, the right id, short captions and learn steps in range", () => {
  assert.equal(DEF.id, "ai-ml-next-token");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});

test("every def text has Bangla", () => {
  const bn = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bn.test(t.bn), t.en);
});

test("chips exist for every step and every slider value, and follow the temperature", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...TEMPS]) {
      const chips = aiMlNextTokenChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
  assert.equal(aiMlNextTokenChips(1, 0.2)[1]?.value, `${topSharePct(0.2)}%`);
  assert.equal(aiMlNextTokenChips(4, 1.5)[2]?.value, `${distinct(1.5)} / 5`);
  assert.equal(aiMlNextTokenChips(6, 1.5)[3]?.value, `${passes(1.5)} / 5`);
});
