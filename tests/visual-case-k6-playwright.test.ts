import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-case-k6-playwright.ts";
import { caseK6PlaywrightChips } from "../lib/visuals/case-k6-playwright-chips.ts";
import { DAILY_LIMIT, effectiveRun, passedCount, remaining, runPasses, sentToday, skippedTotal, vusAt, vusNow } from "../lib/visuals/case-k6-playwright.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("the VU line is 0 -> 3 at 30 s -> 10 at 50 s -> 0 at 60 s", () => {
  assert.equal(vusAt(0), 0);
  assert.equal(vusAt(30), 3);
  assert.equal(vusAt(50), 10);
  assert.equal(vusAt(60), 0);
  assert.equal(vusNow(2), 10);
});

test("the daily limit is 10 and run 1 starts with all of it left", () => {
  assert.equal(DAILY_LIMIT, 10);
  assert.equal(remaining(1), 10);
  assert.equal(skippedTotal(1), 0);
});

test("the aha: run 2 on the same day skips sends and fails", () => {
  assert.ok(remaining(2) < remaining(1));
  assert.ok(skippedTotal(2) > 0);
  assert.equal(skippedTotal(2), 8);
  assert.equal(runPasses(1), true);
  assert.equal(runPasses(2), false);
  assert.equal(passedCount(1), 4);
  assert.equal(passedCount(2), 3);
});

test("steps 6 and 7 are always run 2", () => {
  assert.equal(effectiveRun(6, 1), 2);
  assert.equal(effectiveRun(7, 1), 2);
  assert.equal(effectiveRun(3, 1), 1);
  assert.equal(effectiveRun(3, 2), 2);
});

test("sent today never goes above the daily limit", () => {
  for (const run of [1, 2] as const) for (let s = 0; s < 8; s++) assert.ok(sentToday(s, run) <= DAILY_LIMIT);
  assert.equal(sentToday(3, 1), 9);
  assert.equal(sentToday(3, 2), 10);
});

test("the def has 5 to 8 steps, the right id, and short captions", () => {
  assert.equal(DEF.id, "case-k6-playwright");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.ok(BANGLA.test(t.bn), t.en);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every run", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 2]) {
      const chips = caseK6PlaywrightChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && BANGLA.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the run control", () => {
  assert.equal(caseK6PlaywrightChips(3, 1)[1]?.value, "9 / 10");
  assert.equal(caseK6PlaywrightChips(3, 2)[1]?.value, "10 / 10");
  assert.equal(caseK6PlaywrightChips(3, 1)[2]?.value, "0");
  assert.equal(caseK6PlaywrightChips(3, 2)[2]?.value, "8");
  assert.equal(caseK6PlaywrightChips(7, 1)[3]?.value, "3 / 4");
  assert.equal(caseK6PlaywrightChips(5, 1)[3]?.value, "4 / 4");
});
