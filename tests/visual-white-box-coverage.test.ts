import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-white-box-coverage.ts";
import { whiteBoxCoverageChips } from "../lib/visuals/white-box-coverage-chips.ts";
import {
  PROGRAMS,
  STEP_PROGRAM,
  STEP_TESTS,
  coveragePct,
  defaultTests,
  executableCount,
  executedCount,
  maxTests,
  programFor,
  testsFor,
} from "../lib/visuals/white-box-coverage.ts";

const value = (step: number, live: unknown, label: string) => whiteBoxCoverageChips(step, live).find((c) => c.label.en === label)?.value;

test("the aha: findSqrt is 67% after test 1 and 100% after test 2", () => {
  const p = PROGRAMS.findSqrt;
  assert.equal(executableCount(p), 3);
  assert.equal(executedCount(p, 0), 0);
  assert.equal(executedCount(p, 1), 2);
  assert.equal(coveragePct(p, 1), 67);
  assert.equal(executedCount(p, 2), 3);
  assert.equal(coveragePct(p, 2), 100);
});

test("test 2 alone also runs 2 of 3, as in the page table", () => {
  const p = PROGRAMS.findSqrt;
  assert.equal(p.tests[0].runs.length, 2);
  assert.equal(p.tests[1].runs.length, 2);
  assert.ok(!p.tests[0].runs.includes(1));
});

test("the voter check has 8 statements: 4 of 8 with age 18, 8 of 8 with four tests", () => {
  const p = PROGRAMS.voter;
  assert.equal(executableCount(p), 8);
  assert.equal(executedCount(p, 1), 4);
  assert.equal(coveragePct(p, 1), 50);
  assert.equal(executedCount(p, 4), 8);
  assert.equal(coveragePct(p, 4), 100);
  assert.deepEqual(p.tests.map((t) => t.label), ["age 18", "age 101", "age 10", "age -1"]);
});

test("division has one statement: one test gives 100%", () => {
  const p = PROGRAMS.division;
  assert.equal(executableCount(p), 1);
  assert.equal(coveragePct(p, 1), 100);
});

test("coverage never drops as tests are added", () => {
  for (const p of Object.values(PROGRAMS)) {
    let last = 0;
    for (let n = 0; n <= p.tests.length; n++) {
      assert.ok(executedCount(p, n) >= last);
      last = executedCount(p, n);
    }
  }
});

test("the chips follow the step and the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    const max = maxTests(s);
    const lives: unknown[] = [undefined, null, 3, { step: s + 1, tests: 1 }];
    for (let n = 0; n <= max; n++) lives.push({ step: s, tests: n });
    for (const live of lives) {
      const chips = whiteBoxCoverageChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    for (let n = 0; n <= max; n++) {
      const p = programFor(s);
      assert.equal(value(s, { step: s, tests: n }, "Tests used"), `${n}`);
      assert.equal(value(s, { step: s, tests: n }, "Coverage"), `${coveragePct(p, n)}%`);
      assert.equal(value(s, { step: s, tests: n }, "Missed"), `${executableCount(p) - executedCount(p, n)}`);
    }
  }
});

test("without a slider move, each step shows its own numbers", () => {
  assert.equal(value(0, undefined, "Coverage"), "0%");
  assert.equal(value(1, undefined, "Coverage"), "67%");
  assert.equal(value(2, undefined, "Missed"), "1");
  assert.equal(value(3, undefined, "Coverage"), "100%");
  assert.equal(value(4, undefined, "Statements run"), "4 / 8");
  assert.equal(value(5, undefined, "Statements run"), "8 / 8");
  assert.equal(value(6, undefined, "Coverage"), "100%");
  // a slider value from another step is ignored
  assert.equal(testsFor(1, { step: 0, tests: 2 }), defaultTests(1));
  assert.equal(testsFor(4, { step: 4, tests: 99 }), 4);
  assert.equal(STEP_PROGRAM.length, DEF.steps.length);
  assert.equal(STEP_TESTS.length, DEF.steps.length);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "white-box-coverage");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.trim().length > 0);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("the learn steps are in range and every text has Bangla", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...learn.map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) {
    assert.ok(t.en.length > 0);
    assert.ok(bangla.test(t.bn), t.bn);
  }
});
