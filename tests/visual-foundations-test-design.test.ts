import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-foundations-test-design.ts";
import { foundationsTestDesignChips } from "../lib/visuals/foundations-test-design-chips.ts";
import {
  BROWSER_MAX,
  BROWSER_MIN,
  allCombinations,
  coveredPairs,
  pairCount,
  pairCoveragePct,
  pairLowerBound,
  pairsPerCase,
  pairwiseSet,
  pairwiseSize,
  reductionPct,
  valuesFor,
} from "../lib/visuals/foundations-test-design.ts";

const words = (s: string) => s.trim().split(/\s+/).length;
const hasBangla = (s: string) => /[\u0980-\u09FF]/.test(s);

test("the page's example: 3, 2, 3, 2 values give 36 combinations", () => {
  assert.deepEqual(valuesFor(3), [3, 2, 3, 2]);
  assert.equal(allCombinations(valuesFor(3)), 36);
});

test("pairs: 37 pairs of values, 6 pairs per case, lower bound 9", () => {
  const v = valuesFor(3);
  assert.equal(pairCount(v), 37);
  assert.equal(pairsPerCase(v), 6);
  assert.equal(pairLowerBound(v), 9);
});

test("the aha: the pairwise set is far smaller than all combinations and covers 100% of pairs", () => {
  const v = valuesFor(3);
  const set = pairwiseSize(v);
  assert.ok(set >= pairLowerBound(v));
  assert.ok(set < allCombinations(v) / 2);
  assert.equal(coveredPairs(pairwiseSet(v)), pairCount(v));
  assert.equal(pairCoveragePct(v), 100);
  assert.ok(reductionPct(v) > 50);
});

test("for every slider value the set covers every pair and stays between the bound and the full count", () => {
  for (let b = BROWSER_MIN; b <= BROWSER_MAX; b++) {
    const v = valuesFor(b);
    assert.equal(coveredPairs(pairwiseSet(v)), pairCount(v));
    assert.ok(pairwiseSize(v) >= pairLowerBound(v));
    assert.ok(pairwiseSize(v) <= allCombinations(v));
  }
});

test("full combinations grow with the browsers faster than the pairwise set", () => {
  const growFull = allCombinations(valuesFor(BROWSER_MAX)) - allCombinations(valuesFor(BROWSER_MIN));
  const growSet = pairwiseSize(valuesFor(BROWSER_MAX)) - pairwiseSize(valuesFor(BROWSER_MIN));
  assert.ok(growFull > growSet);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "foundations-test-design");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(words(s.body.en) <= 40, s.title.en);
    assert.ok(words(s.title.en) >= 2 && words(s.title.en) <= 5);
    for (const c of s.changed ?? []) assert.ok(words(c.text.en) <= 8);
  }
});

test("every def text has real Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(t.en && hasBangla(t.bn), t.en);
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 2, 3, 4, 5, 6]) {
      const chips = foundationsTestDesignChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && hasBangla(c.label.bn) && c.value);
    }
  }
});

test("chips follow the slider: 36 at 3 browsers, 24 at 2, 100% pair coverage", () => {
  const at = (step: number, live: unknown) => foundationsTestDesignChips(step, live);
  assert.equal(at(0, undefined)[1]?.value, "10");
  assert.equal(at(1, undefined)[0]?.value, "36");
  assert.equal(at(1, 2)[0]?.value, "24");
  assert.equal(at(1, 6)[0]?.value, "72");
  assert.equal(at(2, 3)[1]?.value, "37");
  assert.equal(at(4, 3)[1]?.value, `${pairwiseSize(valuesFor(3))}`);
  assert.equal(at(5, 3)[2]?.value, "100%");
});
