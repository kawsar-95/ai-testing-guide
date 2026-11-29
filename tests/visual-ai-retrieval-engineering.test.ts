import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-retrieval-engineering.ts";
import { aiRetrievalEngineeringChips } from "../lib/visuals/ai-retrieval-engineering-chips.ts";
import { CANDIDATES, K, KEEP, TEST_SET, fuse, fusedRank, funnelLevel, rrfTerm, scoreText, targetScore } from "../lib/visuals/ai-retrieval-engineering.ts";

test("the page's numbers: k 60, 50 candidates, keep 10, 100 questions", () => {
  assert.equal(K, 60);
  assert.equal(CANDIDATES, 50);
  assert.equal(KEEP, 10);
  assert.equal(TEST_SET, 100);
});

test("the aha: E-4012 is rank 9 with vector only and rank 3 when BM25 is fused", () => {
  assert.equal(fusedRank(false), 9);
  assert.equal(fusedRank(true), 3);
});

test("RRF adds 1 / (k + rank) from each list", () => {
  assert.equal(rrfTerm(9), 1 / 69);
  assert.ok(Math.abs(targetScore(true) - (1 / 69 + 1 / 61)) < 1e-12);
  assert.equal(scoreText(true), "0.0309");
  assert.equal(scoreText(false), "0.0145");
});

test("fused scores are sorted best first", () => {
  const scores = fuse(true).map((r) => r.score);
  assert.deepEqual([...scores].sort((a, b) => b - a), scores);
});

test("the funnel grows with the step", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(funnelLevel), [0, 0, 0, 1, 2, 3, 3]);
});

test("the chips follow the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = aiRetrievalEngineeringChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(aiRetrievalEngineeringChips(0, undefined)[0]?.value, "9");
  assert.equal(aiRetrievalEngineeringChips(1, true)[0]?.value, "9 / 1");
  assert.equal(aiRetrievalEngineeringChips(2, true)[0]?.value, "3");
  assert.equal(aiRetrievalEngineeringChips(2, false)[0]?.value, "9");
  assert.equal(aiRetrievalEngineeringChips(4, true)[2]?.value, "50 → 10");
  assert.equal(aiRetrievalEngineeringChips(6, true)[3]?.value, "100");
});

test("the def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "ai-retrieval-engineering");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
});

test("captions have at most 40 words", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []) && (DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
