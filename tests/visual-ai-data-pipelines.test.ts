import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-data-pipelines.ts";
import { aiDataPipelinesChips } from "../lib/visuals/ai-data-pipelines-chips.ts";
import { CHUNK_SIZE, MAX_OVERLAP, MIN_OVERLAP, OVERLAP_STEP, PAGE_OVERLAP, SENTENCE, chunkCount, chunkEnd, chunkStart, clampOverlap, sentenceFate, taggedAt, wholeFrom } from "../lib/visuals/ai-data-pipelines.ts";

const LIVES: number[] = [];
for (let o = MIN_OVERLAP; o <= MAX_OVERLAP; o += OVERLAP_STEP) LIVES.push(o);

test("the page values are chunk_size 1000 and chunk_overlap 200", () => {
  assert.equal(CHUNK_SIZE, 1000);
  assert.equal(PAGE_OVERLAP, 200);
});

test("the example chunk counts: 10 at overlap 0, 13 at 200, 16 at 400", () => {
  assert.equal(chunkCount(0), 10);
  assert.equal(chunkCount(200), 13);
  assert.equal(chunkCount(400), 16);
});

test("more overlap never gives fewer chunks", () => {
  let last = 0;
  for (const o of LIVES) {
    assert.ok(chunkCount(o) >= last);
    last = chunkCount(o);
  }
});

test("the aha: the key sentence is cut at overlap 0 and whole from 60", () => {
  assert.deepEqual(sentenceFate(0), { whole: false, pieces: 2 });
  assert.equal(wholeFrom(), 60);
  assert.equal(sentenceFate(40).whole, false);
  assert.equal(sentenceFate(60).whole, true);
  assert.deepEqual(sentenceFate(200), { whole: true, pieces: 1 });
  assert.equal(sentenceFate(400).whole, true);
});

test("chunks start every size - overlap characters and share the overlap", () => {
  assert.equal(chunkStart(1, 200), 800);
  assert.equal(chunkEnd(0, 200) - chunkStart(1, 200), 200);
  assert.equal(chunkEnd(0, 0), SENTENCE.start + 60);
  assert.equal(chunkEnd(chunkCount(200) - 1, 200), 10000);
});

test("clampOverlap keeps live values in range and defaults to 0", () => {
  assert.equal(clampOverlap(undefined), 0);
  assert.equal(clampOverlap(999), 400);
  assert.equal(clampOverlap(-5), 0);
});

test("every chunk is tagged from the tag step on", () => {
  assert.equal(taggedAt(4, 200), 0);
  assert.equal(taggedAt(5, 200), 13);
  assert.equal(taggedAt(6, 400), 16);
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...LIVES]) {
      const chips = aiDataPipelinesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(aiDataPipelinesChips(2, 0)[0]?.value, "10");
  assert.equal(aiDataPipelinesChips(2, 200)[0]?.value, "13");
  assert.equal(aiDataPipelinesChips(2, 0)[2]?.value, "2");
  assert.equal(aiDataPipelinesChips(2, 200)[2]?.value, "1");
  assert.equal(aiDataPipelinesChips(5, 200)[3]?.value, "13 / 13");
});

test("the def has 5 to 8 steps, short captions and learn steps in range", () => {
  assert.equal(DEF.id, "ai-data-pipelines");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(bangla.test(s.body.bn) && bangla.test(s.title.bn));
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
