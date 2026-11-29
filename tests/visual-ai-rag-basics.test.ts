import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-rag-basics.ts";
import { aiRagBasicsChips } from "../lib/visuals/ai-rag-basics-chips.ts";
import { HANDBOOK_ORDER, HANDBOOK_PAGES, SMALL_BASE_TOKENS, TARGET, TOP_K, ranking, rankOf, retrieved, targetFound, targetRank, needsRag } from "../lib/visuals/ai-rag-basics.ts";

test("the page's numbers: 900 pages, top 5, 200,000 tokens", () => {
  assert.equal(HANDBOOK_PAGES, 900);
  assert.equal(TOP_K, 5);
  assert.equal(SMALL_BASE_TOKENS, 200000);
});

test("the aha: WFH-2 is outside the top 5 by vector, inside it with BM25", () => {
  assert.equal(targetRank(false), 8);
  assert.equal(targetRank(true), 1);
  assert.equal(targetFound(false), false);
  assert.equal(targetFound(true), true);
});

test("both rankings hold the same 8 chunks and the top set has TOP_K", () => {
  for (const b of [false, true]) {
    assert.equal(new Set(ranking(b)).size, 8);
    assert.equal(retrieved(b).length, TOP_K);
  }
  assert.deepEqual([...HANDBOOK_ORDER].sort(), [...ranking(false)].sort());
  assert.equal(rankOf(TARGET, true), 1);
});

test("a 900-page handbook needs RAG, a 400-page one does not", () => {
  assert.equal(needsRag(HANDBOOK_PAGES), true);
  assert.equal(needsRag(400), false);
});

test("chips exist for every step and every switch value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = aiRagBasicsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the WFH-2 rank chip follows the BM25 switch", () => {
  const rank = (live: boolean) => aiRagBasicsChips(4, live).find((c) => c.label.en === "WFH-2 rank")?.value;
  assert.equal(rank(false), "8");
  assert.equal(rank(true), "1");
  assert.equal(aiRagBasicsChips(0, undefined)[0]?.value, "900 pages");
  assert.equal(aiRagBasicsChips(5, true).length, 4);
});

test("the def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "ai-rag-basics");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
});

test("captions have at most 40 words and changed lines at most 8", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every text has Bangla and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) {
    assert.ok(bangla.test(l.text.bn));
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
});
