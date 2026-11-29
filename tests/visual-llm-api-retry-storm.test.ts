import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-llm-api-retry-storm.ts";
import { llmApiRetryStormChips } from "../lib/visuals/llm-api-retry-storm-chips.ts";
import {
  CLIENT_TIMEOUT_S,
  PROVIDER_TIMEOUT_S,
  isRetryable,
  litCodes,
  panelFor,
  requestsInFirstSecond,
  sentTimes,
  statusFor,
  totalRequests,
  windowSeconds,
} from "../lib/visuals/llm-api-retry-storm.ts";

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const BANGLA = /[\u0980-\u09FF]/;

test("429, 500, 504 and 529 are retried; 400 and 401 never", () => {
  for (const code of [429, 500, 504, 529]) assert.equal(isRetryable(code), true);
  for (const code of [400, 401]) assert.equal(isRetryable(code), false);
});

test("the aha: a naive loop sends 50 requests in 1 s, backoff sends 1", () => {
  assert.equal(totalRequests("naive"), 50);
  assert.equal(requestsInFirstSecond("naive"), 50);
  assert.equal(requestsInFirstSecond("backoff"), 1);
  assert.ok(requestsInFirstSecond("backoff") < requestsInFirstSecond("naive"));
  assert.equal(windowSeconds("naive"), 1);
});

test("backoff waits double: requests at 0, 1, 3 and 7 s (example numbers)", () => {
  assert.deepEqual(sentTimes("backoff"), [0, 1, 3, 7]);
  assert.equal(totalRequests("backoff"), 4);
});

test("the client timeout is shorter than the provider timeout", () => {
  assert.ok(CLIENT_TIMEOUT_S < PROVIDER_TIMEOUT_S);
});

test("status, lit codes and panel follow the steps", () => {
  assert.equal(statusFor(0), "200");
  assert.equal(statusFor(2), "429");
  assert.deepEqual(litCodes(1), [400, 401]);
  assert.deepEqual(litCodes(3), [429]);
  assert.equal(panelFor(5), "stream");
  assert.equal(panelFor(6), "timeouts");
  assert.equal(panelFor(3), "requests");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "llm-api-retry-storm");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(words(s.body.en) <= 40, s.title.en);
    for (const c of s.changed ?? []) assert.ok(words(c.text.en) <= 8);
  }
});

test("every def text has Bangla and the learn steps are in range", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(t.en && BANGLA.test(t.bn), t.en);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and both retry styles", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "naive", "backoff"]) {
      const chips = llmApiRetryStormChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && BANGLA.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the retry style from step 3", () => {
  assert.equal(llmApiRetryStormChips(3, "naive")[1]?.value, "50");
  assert.equal(llmApiRetryStormChips(3, "backoff")[1]?.value, "1");
  assert.equal(llmApiRetryStormChips(3, undefined)[1]?.value, "50");
  assert.equal(llmApiRetryStormChips(0, "naive")[1]?.value, "1");
  assert.equal(llmApiRetryStormChips(4, "backoff")[2]?.value, "1, 2, 4 s");
  assert.equal(llmApiRetryStormChips(3, "naive")[2]?.value, "0 s");
  assert.equal(llmApiRetryStormChips(6, "backoff")[2]?.value, "30 < 60 s");
});
