import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-case-pr-review.ts";
import { casePrReviewChips } from "../lib/visuals/case-pr-review-chips.ts";
import { AC_TOTAL, ALLOWLIST, BLAST, FAILED_TESTS, ISSUES, PR, SHOWN_AT, acSoFar, canEdit, notesSoFar, reportsSoFar, toolLabel } from "../lib/visuals/case-pr-review.ts";

test("the aha numbers: 7 issues carry 41 acceptance criteria", () => {
  assert.equal(ISSUES.length, 7);
  assert.deepEqual(ISSUES.map((i) => i.ac), [5, 7, 8, 5, 6, 4, 6]);
  assert.equal(AC_TOTAL, 41);
});

test("PR #8, the blast radius and the three predicted failures match the page", () => {
  assert.deepEqual({ ...PR }, { number: 8, files: 3, added: 82, removed: 22 });
  assert.deepEqual({ ...BLAST }, { callers: 3, endpoints: 3, pages: 5 });
  assert.deepEqual([...FAILED_TESTS], ["TC-005", "TC-006", "TC-007"]);
});

test("criteria, notes and reports appear at their steps", () => {
  assert.equal(acSoFar(0), 0);
  assert.equal(acSoFar(SHOWN_AT.notes), 41);
  assert.equal(notesSoFar(SHOWN_AT.notes), 7);
  assert.equal(reportsSoFar(SHOWN_AT.reports - 1), 0);
  assert.equal(reportsSoFar(SHOWN_AT.reports), 7);
});

test("a tools list gives 4 tools and stops edits; a prompt alone leaves all tools", () => {
  assert.equal(ALLOWLIST.length, 4);
  assert.equal(toolLabel(true), "4");
  assert.equal(toolLabel(false), "all");
  assert.equal(canEdit(true), false);
  assert.equal(canEdit(false), true);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "case-pr-review");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("the chips work on every step and every switch value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = casePrReviewChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the switch and the step", () => {
  assert.equal(casePrReviewChips(0, undefined)[0]?.value, "0 / 41");
  assert.equal(casePrReviewChips(1, undefined)[0]?.value, "41 / 41");
  assert.equal(casePrReviewChips(5, undefined)[1]?.value, "7 / 7");
  assert.equal(casePrReviewChips(3, false).length, 2);
  assert.equal(casePrReviewChips(4, false)[2]?.value, "all");
  assert.equal(casePrReviewChips(4, true)[2]?.value, "4");
});
