import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-chunk-size-tradeoff.ts";
import { chunkSizeTradeoffChips } from "../lib/visuals/chunk-size-tradeoff-chips.ts";
import { ANSWER_SPAN, K, ROWS, SIZES, bestRow, chunkCount, chunksFor, isBest, isRelevant, overlapFor, rowFor, sentenceWhole } from "../lib/visuals/chunk-size-tradeoff.ts";

test("the aha: bigger chunks raise recall and lower precision", () => {
  for (const on of [false, true]) {
    const small = rowFor(200, on);
    const big = rowFor(500, on);
    assert.ok(big.recall > small.recall);
    assert.ok(big.precision < small.precision);
  }
});

test("the rows are the page's illustrative table", () => {
  assert.equal(ROWS.length, 4);
  assert.deepEqual(rowFor(200, false), { size: 200, overlap: 0, precision: 0.72, recall: 0.61, ndcg: 0.55 });
  assert.deepEqual(rowFor(500, true), { size: 500, overlap: 100, precision: 0.51, recall: 0.88, ndcg: 0.61 });
  assert.equal(overlapFor(200, true), 50);
  assert.equal(overlapFor(500, false), 0);
  assert.equal(K, 5);
});

test("overlap raises recall and lowers precision at both sizes", () => {
  for (const size of SIZES) {
    assert.ok(rowFor(size, true).recall > rowFor(size, false).recall);
    assert.ok(rowFor(size, true).precision < rowFor(size, false).precision);
  }
});

test("chunk counts follow the stride and cover the document", () => {
  assert.equal(chunkCount(200, false), 5);
  assert.equal(chunkCount(500, false), 2);
  assert.equal(chunkCount(200, true), 7);
  assert.equal(chunkCount(500, true), 3);
  for (const size of SIZES) for (const on of [false, true]) {
    const c = chunksFor(size, on);
    assert.equal(c[0]!.start, 0);
    assert.equal(c[c.length - 1]!.end, 1000);
  }
});

test("overlap keeps the answer sentence whole at size 200", () => {
  assert.equal(sentenceWhole(200, false), false);
  assert.equal(sentenceWhole(200, true), true);
  assert.ok(chunksFor(200, false).filter(isRelevant).length >= 2);
  assert.ok(ANSWER_SPAN.start < 200 && ANSWER_SPAN.end > 200);
});

test("the best nDCG is size 200 with overlap 50", () => {
  assert.deepEqual([bestRow().size, bestRow().overlap], [200, 50]);
  assert.equal(isBest(200, true), true);
  assert.equal(isBest(500, true), false);
});

test("the def has 5 to 8 steps, right id, captions of at most 40 words", () => {
  assert.equal(DEF.id, "chunk-size-tradeoff");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
});

test("chips exist for every step and every size, and follow the size", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 200, 500]) {
      const chips = chunkSizeTradeoffChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  const find = (step: number, live: number, label: string) => chunkSizeTradeoffChips(step, live).find((c) => c.label.en === label)?.value;
  assert.equal(find(4, 200, "Precision@5"), "0.72");
  assert.equal(find(4, 500, "Precision@5"), "0.55");
  assert.equal(find(4, 500, "Recall@5"), "0.82");
  assert.equal(find(6, 200, "Recall@5"), "0.74");
  assert.equal(find(7, 200, "nDCG@5"), "0.63");
  assert.equal(find(0, 200, "Chunks"), "5");
  assert.equal(find(0, 500, "Chunks"), "2");
});
