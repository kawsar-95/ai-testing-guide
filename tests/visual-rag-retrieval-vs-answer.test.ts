import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-rag-retrieval-vs-answer.ts";
import { ragRetrievalVsAnswerChips } from "../lib/visuals/rag-retrieval-vs-answer-chips.ts";
import {
  CHUNK_COUNT,
  FAITHFULNESS_NO_ANSWER,
  K_MAX,
  K_MIN,
  NEEDED,
  RANKING,
  clampK,
  faithfulness,
  hits,
  recall,
  retrieved,
  verdict,
} from "../lib/visuals/rag-retrieval-vs-answer.ts";

const KS = [1, 2, 3, 4, 5, 6];
const BANGLA = /[\u0980-\u09FF]/;

test("the ranking is a permutation of the chunks and the needed chunks exist", () => {
  assert.equal(RANKING.length, CHUNK_COUNT);
  assert.deepEqual([...RANKING].sort((a, b) => a - b), Array.from({ length: CHUNK_COUNT }, (_, i) => i));
  for (const n of NEEDED) assert.ok(n >= 0 && n < CHUNK_COUNT);
});

test("the aha: recall is 0.5 at k=1 and 1 from k=3, and never falls", () => {
  assert.equal(recall(1), 0.5);
  assert.equal(recall(3), 1);
  assert.equal(recall(6), 1);
  let last = 0;
  for (const k of KS) {
    assert.ok(recall(k) >= last);
    last = recall(k);
  }
  assert.equal(hits(2), 1);
});

test("retrieved chunks grow with k and stay inside the slider range", () => {
  for (const k of KS) assert.equal(retrieved(k).length, k);
  assert.equal(clampK(0), K_MIN);
  assert.equal(clampK(99), K_MAX);
  assert.equal(clampK(undefined), 3);
});

test("faithfulness is 0 to 1, best at 3, lower with noise, 0.4 with no answer in the docs", () => {
  for (const k of KS) assert.ok(faithfulness(k) >= 0 && faithfulness(k) <= 1);
  assert.equal(faithfulness(3), 1);
  assert.equal(faithfulness(6), 0.8);
  assert.ok(faithfulness(6) < faithfulness(3));
  assert.equal(faithfulness(3, true), FAITHFULNESS_NO_ANSWER);
  assert.equal(FAITHFULNESS_NO_ANSWER, 0.4);
});

test("the verdict tells search from answer faults", () => {
  assert.equal(verdict(1), "search");
  assert.equal(verdict(3), "ok");
  assert.equal(verdict(6), "answer");
  assert.equal(verdict(3, true), "answer");
});

test("chips exist for every step and every top-k value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...KS]) {
      const chips = ragRetrievalVsAnswerChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && BANGLA.test(c.label.bn) && c.value);
    }
  }
});

test("recall and faithfulness are two separate chips that follow the slider", () => {
  const find = (s: number, k: number, en: string) => ragRetrievalVsAnswerChips(s, k).find((c) => c.label.en === en)?.value;
  assert.equal(find(3, 1, "Context recall"), "0.50");
  assert.equal(find(3, 3, "Context recall"), "1.00");
  assert.equal(find(4, 3, "Faithfulness"), "1.00");
  assert.equal(find(4, 6, "Faithfulness"), "0.80");
  assert.equal(find(3, 3, "Faithfulness"), undefined);
  assert.equal(find(6, 3, "Context recall"), "n/a");
  assert.equal(find(6, 3, "Faithfulness"), "0.40");
  assert.equal(find(5, undefined as unknown as number, "Top-k"), "3");
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "rag-retrieval-vs-answer");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla and the learn steps are in range", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) {
    texts.push(l.text);
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const t of texts) assert.ok(BANGLA.test(t.bn), t.en);
});
