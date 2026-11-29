import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-in-ci.ts";
import { k6InCiChips } from "../lib/visuals/k6-in-ci-chips.ts";
import {
  DEFAULT_LIMIT_MS,
  MAX_LIMIT_MS,
  MEASURED_P95_MS,
  MIN_LIMIT_MS,
  buildStatus,
  clampLimit,
  exitCode,
  exitCodeAt,
  passes,
  reportKept,
} from "../lib/visuals/k6-in-ci.ts";

test("the aha: a limit above the measured p(95) gives exit code 0, below it gives 99", () => {
  assert.equal(MEASURED_P95_MS, 420);
  assert.equal(exitCode(800), 0);
  assert.equal(exitCode(421), 0);
  assert.equal(exitCode(420), 99);
  assert.equal(exitCode(1), 99);
});

test("the page's smoke limit passes and p(95)<1 can never pass", () => {
  assert.equal(DEFAULT_LIMIT_MS, 800);
  assert.ok(passes(DEFAULT_LIMIT_MS));
  assert.ok(!passes(MIN_LIMIT_MS));
  assert.equal(MIN_LIMIT_MS, 1);
});

test("the build is pending until step 4, then follows the exit code", () => {
  for (let s = 0; s < 4; s++) assert.equal(buildStatus(s, 1), "pending");
  assert.equal(buildStatus(4, 800), "pass");
  assert.equal(buildStatus(4, 100), "fail");
  assert.equal(exitCodeAt(2, 100), null);
  assert.equal(exitCodeAt(3, 100), 99);
});

test("if: always() keeps the report in both outcomes", () => {
  assert.ok(!reportKept(4));
  assert.ok(reportKept(5));
});

test("clampLimit keeps the slider in range", () => {
  assert.equal(clampLimit(5000), MAX_LIMIT_MS);
  assert.equal(clampLimit(-3), MIN_LIMIT_MS);
  assert.equal(clampLimit(undefined), DEFAULT_LIMIT_MS);
  assert.equal(clampLimit(12.6), 13);
});

test("chips exist for every step and every limit", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, MIN_LIMIT_MS, 100, 420, 421, 800, MAX_LIMIT_MS]) {
      const chips = k6InCiChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the limit: exit code 0 or 99, job tick or cross", () => {
  const pass = k6InCiChips(4, 800);
  const fail = k6InCiChips(4, 100);
  assert.equal(pass.find((c) => c.label.en === "Exit code")?.value, "0");
  assert.equal(fail.find((c) => c.label.en === "Exit code")?.value, "99");
  assert.equal(pass.find((c) => c.label.en === "Job")?.value, "✓");
  assert.equal(fail.find((c) => c.label.en === "Job")?.value, "✗");
  assert.equal(k6InCiChips(2, 800)[0]?.value, "420 / 800 ms");
  assert.equal(k6InCiChips(0, undefined)[1]?.value, "< 800 ms");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-in-ci");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla letters and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) {
    texts.push(l.text);
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
