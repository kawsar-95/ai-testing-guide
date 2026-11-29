import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ci-cd.ts";
import { ciCdChips } from "../lib/visuals/ci-cd-chips.ts";
import {
  checks,
  e2eState,
  matrixJobs,
  reportState,
  sequentialMin,
  startedJobs,
  unitJobs,
  unitState,
  verdict,
  versionsFrom,
  wallMin,
} from "../lib/visuals/ci-cd.ts";

test("matrix jobs = 3 operating systems x versions", () => {
  assert.equal(matrixJobs(1), 3);
  assert.equal(matrixJobs(2), 6);
  assert.equal(matrixJobs(4), 12);
});

test("the aha: wall time stays 7 min while the matrix grows from 3 to 12 jobs", () => {
  for (const v of [1, 2, 3, 4]) {
    assert.equal(wallMin(4, v), 7);
    assert.equal(unitJobs(4, v), 3 * v);
  }
  assert.equal(sequentialMin(4, 1), 13);
  assert.equal(sequentialMin(4, 4), 31);
});

test("before the matrix, wall time is the longest job, not the sum", () => {
  assert.equal(wallMin(2, 2), 6);
  assert.equal(sequentialMin(2, 2), 8);
  assert.equal(wallMin(3, 2), 7);
  assert.equal(sequentialMin(3, 2), 9);
});

test("a job that needs waits, and is skipped when a job fails", () => {
  assert.equal(reportState(2), "idle");
  assert.equal(reportState(3), "waiting");
  assert.equal(reportState(5), "passed");
  assert.equal(reportState(6), "skipped");
  assert.equal(reportState(7), "passed");
});

test("one red job blocks the pull request, the rerun opens it", () => {
  assert.equal(verdict(0), "none");
  assert.equal(verdict(4), "running");
  assert.equal(verdict(5), "ready");
  assert.equal(verdict(6), "blocked");
  assert.equal(verdict(7), "ready");
  assert.equal(unitState(6, 5, 2), "failed");
  assert.equal(unitState(6, 0, 2), "passed");
  assert.equal(e2eState(6), "passed");
  assert.deepEqual(checks(5, 2), { passed: 8, total: 8 });
  assert.deepEqual(checks(6, 2), { passed: 6, total: 8 });
  assert.deepEqual(checks(7, 4), { passed: 14, total: 14 });
});

test("slider values are clamped to 1..4 and default to 2", () => {
  assert.equal(versionsFrom(undefined), 2);
  assert.equal(versionsFrom(0), 1);
  assert.equal(versionsFrom(9), 4);
  assert.equal(versionsFrom("x"), 2);
  assert.equal(startedJobs(0, 2), 0);
  assert.equal(startedJobs(1, 2), 2);
  assert.equal(startedJobs(4, 4), 13);
});

test("the CI/CD def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ci-cd");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(t.en && bangla.test(t.bn), t.en);
});

test("the chips follow the step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 2, 3, 4]) {
      const chips = ciCdChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
  assert.equal(ciCdChips(4, 1)[0]?.value, "4");
  assert.equal(ciCdChips(4, 4)[0]?.value, "13");
  assert.equal(ciCdChips(4, 1)[1]?.value, "7 min");
  assert.equal(ciCdChips(4, 4)[1]?.value, "7 min");
  assert.equal(ciCdChips(4, 4)[2]?.value, "31 min");
  assert.equal(ciCdChips(4, 2).length, 3);
  assert.equal(ciCdChips(6, 2)[3]?.value, "6 / 8");
  assert.equal(ciCdChips(7, 2)[3]?.value, "8 / 8");
});
