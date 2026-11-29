import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-playwright-framework.ts";
import { playwrightFrameworkChips } from "../lib/visuals/playwright-framework-chips.ts";
import { MAX_RETRIES, PASS_ON_RUN, clampRetries, hasTrace, resultFor, runsAllowed, runsShown, runsUsed, verdictVisible } from "../lib/visuals/playwright-framework.ts";

test("the aha: the same failing test is failed with few retries and flaky with enough", () => {
  assert.equal(PASS_ON_RUN, 3);
  assert.equal(resultFor(0), "failed");
  assert.equal(resultFor(1), "failed");
  assert.equal(resultFor(2), "flaky");
  assert.equal(resultFor(3), "flaky");
});

test("the three groups follow the page's rules", () => {
  assert.equal(resultFor(0, 1), "passed");
  assert.equal(resultFor(3, 1), "passed");
  assert.equal(resultFor(1, 2), "flaky");
  assert.equal(resultFor(1, 5), "failed");
});

test("runs: first run plus retries, and the test stops at its first pass", () => {
  assert.deepEqual([0, 1, 2, 3].map(runsAllowed), [1, 2, 3, 4]);
  assert.deepEqual([0, 1, 2, 3].map((r) => runsUsed(r)), [1, 2, 3, 3]);
});

test("a trace exists only when there is a first retry", () => {
  assert.equal(hasTrace(0), false);
  assert.equal(hasTrace(1), true);
});

test("the slider value is clamped to 0..3", () => {
  assert.equal(clampRetries(-2), 0);
  assert.equal(clampRetries(9), MAX_RETRIES);
  assert.equal(clampRetries(undefined), 2);
  assert.equal(clampRetries(1.4), 1);
});

test("runs shown grow with the step and never pass the runs used", () => {
  for (let r = 0; r <= MAX_RETRIES; r++) {
    let last = 0;
    for (let s = 0; s < 7; s++) {
      const n = runsShown(s, r);
      assert.ok(n >= last && n <= runsUsed(r));
      last = n;
    }
  }
  assert.equal(verdictVisible(2), false);
  assert.equal(verdictVisible(3), true);
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "playwright-framework");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  for (const s of DEF.steps) {
    assert.match(s.title.bn, /[\u0980-\u09FF]/);
    assert.match(s.body.bn, /[\u0980-\u09FF]/);
    for (const c of s.changed ?? []) assert.match(c.text.bn, /[\u0980-\u09FF]/);
  }
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3]) {
      const chips = playwrightFrameworkChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chip values: retries, runs used and result", () => {
  assert.equal(playwrightFrameworkChips(0, undefined)[0]?.value, "2");
  assert.equal(playwrightFrameworkChips(0, 3)[1]?.value, "1 / 4");
  assert.equal(playwrightFrameworkChips(3, 3)[1]?.value, "3 / 4");
  assert.equal(playwrightFrameworkChips(2, 0)[2]?.value, "–");
  assert.equal(playwrightFrameworkChips(4, 0)[2]?.value, "failed");
  assert.equal(playwrightFrameworkChips(4, 1)[2]?.value, "failed");
  assert.equal(playwrightFrameworkChips(4, 2)[2]?.value, "flaky");
});
