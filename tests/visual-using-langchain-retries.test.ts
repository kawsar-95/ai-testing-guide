import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-using-langchain-retries.ts";
import { usingLangchainRetriesChips } from "../lib/visuals/using-langchain-retries-chips.ts";
import { MAX_FAILURES, MAX_RETRIES, isRetryable, planFor, sceneFor, waitBefore } from "../lib/visuals/using-langchain-retries.ts";

test("the page's default is 6 retries", () => {
  assert.equal(MAX_RETRIES, 6);
});

test("429, 5xx are retried; 401 is not", () => {
  assert.equal(isRetryable("429"), true);
  assert.equal(isRetryable("5xx"), true);
  assert.equal(isRetryable("401"), false);
});

test("the example wait doubles: 1, 2, 4, 8, 16, 32", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(waitBefore), [1, 2, 4, 8, 16, 32]);
});

test("the aha: same failures, a 429 recovers, a 401 stops at once, 7 failures raise", () => {
  const ok = planFor("429", 3);
  assert.equal(ok.result, "ok");
  assert.equal(ok.attempts.length, 4);
  const stop = planFor("401", 3);
  assert.equal(stop.result, "raised");
  assert.equal(stop.attempts.length, 1);
  assert.equal(planFor("429", 6).result, "ok");
  const out = planFor("429", 7);
  assert.equal(out.result, "raised");
  assert.equal(out.attempts.length, 7);
});

test("the scene grows with the step and step 6 raises", () => {
  assert.equal(sceneFor(0, 3).shown, 1);
  assert.equal(sceneFor(2, 3).shown, 2);
  assert.equal(sceneFor(3, 3).waitS, 1 + 2 + 4);
  assert.equal(sceneFor(5, 3).shown, 1);
  const end = sceneFor(6, 0);
  assert.equal(end.result, "raised");
  assert.equal(end.retries, 6);
  assert.equal(end.waitS, 63);
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let f = 0; f <= MAX_FAILURES; f++) {
      const chips = usingLangchainRetriesChips(s, f);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(usingLangchainRetriesChips(s, undefined).length >= 2);
  }
  assert.equal(usingLangchainRetriesChips(3, 3)[0]?.value, "3 / 6");
  assert.equal(usingLangchainRetriesChips(3, 3)[1]?.value, "7 s");
  assert.equal(usingLangchainRetriesChips(3, 7)[1]?.value, "63 s");
  assert.equal(usingLangchainRetriesChips(5, 3)[2]?.value, "401");
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "using-langchain-retries");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok(/[\u0980-\u09FF]/.test(s.title.bn) && /[\u0980-\u09FF]/.test(s.body.bn));
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
