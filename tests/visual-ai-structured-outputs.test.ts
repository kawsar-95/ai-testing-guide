import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-structured-outputs.ts";
import { aiStructuredOutputsChips } from "../lib/visuals/ai-structured-outputs-chips.ts";
import { DEFAULT_LIMIT, LIMIT_MAX, LIMIT_MIN, LIMIT_STEP, NEED_TOKENS, REQUIRED_KEYS, clampLimit, keysAt, keysComplete, parseOk, stopReason, ticketMade, tokensUsed, truncated } from "../lib/visuals/ai-structured-outputs.ts";

test("the schema has the page's three required keys", () => {
  assert.deepEqual([...REQUIRED_KEYS], ["title", "severity", "steps"]);
});

test("the aha: the same report parses at a large limit and is cut at a small one", () => {
  assert.equal(truncated(1000), false);
  assert.equal(truncated(400), true);
  assert.equal(stopReason(1000), "end_turn");
  assert.equal(stopReason(400), "max_tokens");
  assert.equal(keysComplete(1000), 3);
  assert.ok(keysComplete(400) < 3);
  assert.equal(parseOk(3, 1000), true);
  assert.equal(parseOk(3, 400), false);
});

test("the limit boundary is the tokens the report needs", () => {
  assert.equal(truncated(NEED_TOKENS), false);
  assert.equal(truncated(NEED_TOKENS - 1), true);
  assert.equal(tokensUsed(2000), NEED_TOKENS);
  assert.equal(tokensUsed(300), 300);
});

test("keys and ticket follow the step", () => {
  assert.equal(keysAt(0, 1000), 0);
  assert.equal(keysAt(1, 1000), 0);
  assert.equal(keysAt(2, 1000), 3);
  assert.equal(ticketMade(2, 1000), false);
  assert.equal(ticketMade(3, 1000), true);
  assert.equal(ticketMade(6, 400), false);
});

test("clampLimit keeps the slider range and the default is a valid ending", () => {
  assert.equal(clampLimit(undefined), DEFAULT_LIMIT);
  assert.equal(clampLimit(5), LIMIT_MIN);
  assert.equal(clampLimit(99999), LIMIT_MAX);
  assert.ok(DEFAULT_LIMIT >= LIMIT_MIN && DEFAULT_LIMIT <= LIMIT_MAX && DEFAULT_LIMIT % LIMIT_STEP === 0);
});

test("the DEF has 5 to 8 steps, the right id, and short captions", () => {
  assert.equal(DEF.id, "ai-structured-outputs");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of (s.changed ?? [])) assert.ok(c.text.en.split(/\s+/).length <= 8);
    assert.match(s.title.bn, /[\u0980-\u09FF]/);
    assert.match(s.body.bn, /[\u0980-\u09FF]/);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of (DEF.learn ?? [])) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let v = LIMIT_MIN; v <= LIMIT_MAX; v += LIMIT_STEP) {
      const chips = aiStructuredOutputsChips(s, v);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the limit", () => {
  assert.equal(aiStructuredOutputsChips(2, 1000)[0]?.value, "3 / 3");
  assert.equal(aiStructuredOutputsChips(2, 1000)[1]?.value, "900 / 1000");
  assert.equal(aiStructuredOutputsChips(2, 1000)[2]?.value, "end_turn");
  assert.equal(aiStructuredOutputsChips(5, 400)[1]?.value, "400 / 400");
  assert.equal(aiStructuredOutputsChips(5, 400)[2]?.value, "max_tokens");
  assert.equal(aiStructuredOutputsChips(0, undefined)[0]?.value, "0 / 3");
});
