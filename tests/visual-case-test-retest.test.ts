import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-case-test-retest.ts";
import { caseTestRetestChips } from "../lib/visuals/case-test-retest-chips.ts";
import {
  CASE_IDS,
  DEFAULT_FIXED,
  FAILED,
  FAILED_IDS,
  NOT_EXECUTED,
  PASS,
  RETEST_REPORTS,
  TOTAL,
  cellsFor,
  clampFixed,
  countState,
  fixesLabel,
  stillFailing,
} from "../lib/visuals/case-test-retest.ts";

test("the page's counts add up: 17 pass + 5 failed + 2 not executed = 24", () => {
  assert.equal(PASS + FAILED + NOT_EXECUTED, TOTAL);
  assert.equal(CASE_IDS.length, 24);
  assert.equal(FAILED_IDS.length, 5);
});

test("the run step shows 17 pass, 5 failed, 2 not executed", () => {
  assert.equal(countState(4, 4, "pass"), 17);
  assert.equal(countState(4, 4, "failed"), 5);
  assert.equal(countState(4, 4, "skipped"), 2);
  assert.equal(countState(3, 4, "empty"), 24);
  assert.equal(cellsFor(1, 4).length, 0);
});

test("the aha: PR #9 fixes 4 of 5, TC-014 stays open, retest reports stay 0", () => {
  assert.equal(DEFAULT_FIXED, 4);
  assert.equal(countState(5, 4, "fixed"), 4);
  assert.equal(countState(5, 4, "failed"), 1);
  assert.equal(cellsFor(6, 4).find((c) => c.id === "TC-014")?.state, "failed");
  assert.equal(cellsFor(6, 4).find((c) => c.id === "TC-008")?.state, "fixed");
  assert.equal(stillFailing(7, 4), 1);
  assert.equal(RETEST_REPORTS, 0);
});

test("the slider is clamped and moves the cells", () => {
  assert.equal(clampFixed(undefined), 4);
  assert.equal(clampFixed(9), 5);
  assert.equal(clampFixed(-2), 0);
  assert.equal(countState(5, 0, "fixed"), 0);
  assert.equal(countState(5, 5, "fixed"), 5);
  assert.equal(stillFailing(5, 0), 5);
  assert.equal(stillFailing(4, 5), 5);
  assert.equal(fixesLabel(4), "fixes TC-005…TC-008");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "case-test-retest");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    assert.ok((s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3, 4, 5]) {
      const chips = caseTestRetestChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips show the run result and follow the slider", () => {
  const run = caseTestRetestChips(4, undefined);
  assert.equal(run[0]?.value, "17 / 24");
  assert.equal(run[1]?.value, "5");
  assert.equal(run[2]?.value, "2");
  assert.equal(caseTestRetestChips(5, 4)[0]?.value, "4 / 5");
  assert.equal(caseTestRetestChips(5, 4)[1]?.value, "1");
  assert.equal(caseTestRetestChips(7, 2)[0]?.value, "2 / 5");
  assert.equal(caseTestRetestChips(7, 2)[1]?.value, "3");
  assert.equal(caseTestRetestChips(7, 4)[2]?.value, "0");
  assert.equal(caseTestRetestChips(1, undefined)[0]?.value, "0 / 6");
});
