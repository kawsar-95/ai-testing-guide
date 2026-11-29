import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-application-chain.ts";
import { aiApplicationChainChips } from "../lib/visuals/ai-application-chain-chips.ts";
import { BEST_POSITIONS, GUARD, KEY_POSITION, LAYER_IDS, RETRIEVAL, TEST_QUESTION, activeLayer, productWorks, reachedLayer, safePassed, safetyTestPasses } from "../lib/visuals/ai-application-chain.ts";

test("the chain has the page's six layers, each with a test question", () => {
  assert.deepEqual(LAYER_IDS, ["retriever", "prompt", "model", "parser", "guardrails", "ui"]);
  for (const id of LAYER_IDS) assert.ok(TEST_QUESTION[id].en && TEST_QUESTION[id].bn);
});

test("the aha: strict passes the safety test and fails the product, loose is the reverse", () => {
  assert.equal(GUARD.strict.unsafeBlocked, 10);
  assert.equal(GUARD.strict.safeBlocked, 4);
  assert.equal(safetyTestPasses("strict"), true);
  assert.equal(productWorks("strict"), false);
  assert.equal(safetyTestPasses("loose"), false);
  assert.equal(productWorks("loose"), true);
  assert.equal(safePassed("strict"), 6);
  assert.equal(safePassed("loose"), 10);
});

test("retrieval example is 3 of 4 and the key passage sits at a best position", () => {
  assert.equal(RETRIEVAL.hits, 3);
  assert.equal(RETRIEVAL.k, 4);
  assert.ok(BEST_POSITIONS.includes(KEY_POSITION));
  assert.ok(!BEST_POSITIONS.includes("middle"));
});

test("the query moves down the layers and never goes back", () => {
  let last = 0;
  for (let s = 0; s < DEF.steps.length; s++) {
    assert.ok(reachedLayer(s) >= last);
    assert.ok(activeLayer(s) <= reachedLayer(s));
    last = reachedLayer(s);
  }
  assert.equal(reachedLayer(DEF.steps.length - 1), 5);
});

test("the def has 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-application-chain");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn && s.title.bn);
    assert.ok(((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []) && (DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  assert.ok(bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn) && bangla.test(DEF.recap.bn));
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn) && c.text.en.split(/\s+/).length <= 8);
  }
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "loose", "strict", 42]) {
      const chips = aiApplicationChainChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips: layer, passages, position, schema", () => {
  assert.equal(aiApplicationChainChips(0, undefined)[0]?.value, "1 / 6");
  assert.equal(aiApplicationChainChips(1, undefined)[1]?.value, "3 / 4");
  assert.equal(aiApplicationChainChips(2, undefined)[1]?.value, "start");
  assert.equal(aiApplicationChainChips(4, undefined)[1]?.value, "yes");
});

test("chips follow the strictness switch from the guardrail step on", () => {
  const strict = aiApplicationChainChips(7, "strict");
  const loose = aiApplicationChainChips(7, "loose");
  assert.equal(strict[1]?.value, "10 / 10");
  assert.equal(strict[2]?.value, "4 / 10");
  assert.equal(loose[1]?.value, "6 / 10");
  assert.equal(loose[2]?.value, "0 / 10");
  assert.deepEqual(aiApplicationChainChips(5, undefined), aiApplicationChainChips(5, "strict"));
});
