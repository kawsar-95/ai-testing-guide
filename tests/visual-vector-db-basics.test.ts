import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-vector-db-basics.ts";
import { vectorDbBasicsChips } from "../lib/visuals/vector-db-basics-chips.ts";
import { CHROMA_DEFAULT_SPACE, METRICS, SCALES, STEP, cosine, disagreeing, metricsShown, rankOf, ranking, scaleFrom } from "../lib/visuals/vector-db-basics.ts";

test("the aha: cosine never changes when B is stretched, dot and euclid do", () => {
  const base = cosine("B", 1);
  for (const s of SCALES) assert.ok(Math.abs(cosine("B", s) - base) < 1e-9);
  for (const s of SCALES) assert.deepEqual(ranking("cosine", s, false), ["B", "A", "C"]);
  assert.deepEqual(ranking("dot", 1, false), ["A", "B", "C"]);
  assert.deepEqual(ranking("dot", 2, false), ["B", "A", "C"]);
  assert.deepEqual(ranking("euclidean", 1, false), ["A", "B", "C"]);
  assert.deepEqual(ranking("euclidean", 2, false), ["B", "A", "C"]);
});

test("a short B is last by dot, a very long B falls back by euclid", () => {
  assert.equal(rankOf("B", "dot", 0.5, false), 3);
  assert.equal(rankOf("B", "euclidean", 0.5, false), 2);
  assert.equal(rankOf("B", "euclidean", 3, false), 2);
  assert.equal(rankOf("B", "dot", 3, false), 1);
});

test("the dot product crosses A between 1.75x and 2x", () => {
  assert.equal(rankOf("B", "dot", 1.75, false), 2);
  assert.equal(rankOf("B", "dot", 2, false), 1);
});

test("the metadata filter removes C and ranks only A and B", () => {
  for (const m of METRICS) {
    const r = ranking(m, 1, true);
    assert.equal(r.length, 2);
    assert.ok(!r.includes("C"));
    assert.equal(rankOf("C", m, 1, true), 0);
  }
});

test("rows open one by one and the disagreeing metrics follow the slider", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 7].map(metricsShown), [0, 0, 1, 2, 3, 3]);
  assert.deepEqual(disagreeing(1, false), ["dot", "euclidean"]);
  assert.deepEqual(disagreeing(2, false), []);
  assert.equal(CHROMA_DEFAULT_SPACE, "l2");
});

test("the slider values are clamped and the default is 1", () => {
  assert.equal(scaleFrom(undefined), 1);
  assert.equal(scaleFrom(10), 3);
  assert.equal(scaleFrom(0), 0.5);
  assert.equal(SCALES.length, 11);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "vector-db-basics");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok(((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("every learn line points to a real step and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...SCALES]) {
      const chips = vectorDbBasicsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(vectorDbBasicsChips(0, undefined)[0]?.value, "3");
  assert.equal(vectorDbBasicsChips(0, 2)[1]?.value, "2×");
  const at = (live: number) => vectorDbBasicsChips(STEP.euclidean, live).map((c) => c.value).slice(1).join(" ");
  assert.equal(at(1), "1 / 3 2 / 3 2 / 3");
  assert.equal(at(0.5), "1 / 3 3 / 3 2 / 3");
  assert.equal(vectorDbBasicsChips(STEP.filter, 1)[1]?.value, "1 / 2");
  assert.deepEqual(vectorDbBasicsChips(STEP.model, 1).slice(1).map((c) => c.value), ["B", "A", "A"]);
});
