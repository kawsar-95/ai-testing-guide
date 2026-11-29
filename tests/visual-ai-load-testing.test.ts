import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ai-load-testing.ts";
import { aiLoadTestingChips } from "../lib/visuals/ai-load-testing-chips.ts";
import { MAX_TOKENS, TTFT_MS, WEIGHTS, counts, generationMs, longFraction, longRequestPercent, longTimePercent, longTokenPercent, seconds, stripPattern, totalMs } from "../lib/visuals/ai-load-testing.ts";

test("the page's numbers: weights 10 and 2, max_tokens 64 and 800", () => {
  assert.deepEqual(WEIGHTS, { short: 10, long: 2 });
  assert.deepEqual(MAX_TOKENS, { short: 64, long: 800 });
  assert.deepEqual(counts(true), { short: 10, long: 2, all: 12 });
  assert.deepEqual(counts(false), { short: 12, long: 0, all: 12 });
});

test("the aha: 17% of requests are long but 71% of tokens and 65% of time", () => {
  assert.equal(longRequestPercent(true), 17);
  assert.equal(longTokenPercent(true), 71);
  assert.equal(longTimePercent(true), 65);
  assert.ok(longFraction(true, "tokens") > longFraction(true, "requests") * 4);
});

test("a short-only test shows no long share", () => {
  assert.equal(longRequestPercent(false), 0);
  assert.equal(longTokenPercent(false), 0);
  assert.equal(longTimePercent(false), 0);
  assert.equal(stripPattern(false).filter(Boolean).length, 0);
  assert.equal(stripPattern(true).filter(Boolean).length, 2);
});

test("the first token is the same, the total is not", () => {
  assert.equal(TTFT_MS, 300);
  assert.equal(totalMs("short"), TTFT_MS + generationMs("short"));
  assert.equal(seconds(totalMs("short")), "1.1 s");
  assert.equal(seconds(totalMs("long")), "10.3 s");
  assert.ok(totalMs("long") > 9 * totalMs("short"));
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ai-load-testing");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.split(/\s+/).length <= 40, s.title.en);
    assert.ok(((s.changed ?? [])?.length ?? 0) <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every Text has English and real Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.match(t.bn, /[\u0980-\u09FF]/);
  }
});

test("learn steps are in range and there are 3 to 5", () => {
  assert.ok(((DEF.learn ?? [])?.length ?? 0) >= 3 && ((DEF.learn ?? [])?.length ?? 0) <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = aiLoadTestingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the mix switch", () => {
  assert.equal(aiLoadTestingChips(3, true)[0]?.value, "2 / 12");
  assert.equal(aiLoadTestingChips(3, false)[0]?.value, "0 / 12");
  assert.equal(aiLoadTestingChips(3, undefined)[0]?.value, "2 / 12");
  assert.deepEqual(aiLoadTestingChips(4, true).map((c) => c.value), ["17%", "71%", "65%"]);
  assert.deepEqual(aiLoadTestingChips(4, false).map((c) => c.value), ["0%", "0%", "0%"]);
  assert.equal(aiLoadTestingChips(6, true)[0]?.value, "200");
  assert.equal(aiLoadTestingChips(5, true)[1]?.value, "< 1%");
});
