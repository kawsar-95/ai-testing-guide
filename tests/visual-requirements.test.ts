import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-requirements.ts";
import { requirementsChips } from "../lib/visuals/requirements-chips.ts";
import { PLAYS, SHARE_MAX, SHARE_MIN, SHARE_TARGET, START_SECONDS, VIEWERS, answered, fmt, isMeasurable, isVague, passingPlays, verdict } from "../lib/visuals/requirements.ts";

test("the page's numbers: 2,000 viewers, under 3 s, 95% of plays", () => {
  assert.equal(VIEWERS, 2000);
  assert.equal(START_SECONDS, 3);
  assert.equal(SHARE_TARGET, 95);
  assert.equal(fmt(2000), "2,000");
});

test("the aha: the verdict flips at 95%", () => {
  assert.equal(verdict(94, false), "fail");
  assert.equal(verdict(95, false), "pass");
  assert.equal(verdict(100, false), "pass");
  assert.equal(verdict(SHARE_MIN, false), "fail");
});

test("a vague target gives no verdict at any share", () => {
  for (let s = SHARE_MIN; s <= SHARE_MAX; s++) assert.equal(verdict(s, true), "unknown");
});

test("passing plays follow the share", () => {
  assert.equal(passingPlays(95), 1900);
  assert.equal(passingPlays(100), PLAYS);
  assert.equal(passingPlays(90), 1800);
});

test("questions are answered one by one, the target becomes measurable, the last step is vague", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(answered), [0, 1, 2, 3, 3, 3]);
  assert.equal(answered(6), 0);
  assert.equal(isMeasurable(3), false);
  assert.equal(isMeasurable(4), true);
  assert.equal(isMeasurable(6), false);
  assert.equal(isVague(6), true);
  assert.equal(isVague(5), false);
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "x", ...Array.from({ length: SHARE_MAX - SHARE_MIN + 1 }, (_, i) => SHARE_MIN + i)]) {
      const chips = requirementsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider from step 5 and show no verdict on the vague step", () => {
  const pass = requirementsChips(5, 96);
  const fail = requirementsChips(5, 90);
  assert.equal(pass.find((c) => c.label.en === "Verdict")?.value, "PASS");
  assert.equal(fail.find((c) => c.label.en === "Verdict")?.value, "FAIL");
  assert.equal(fail.find((c) => c.label.en === "Plays under 3 s")?.value, "1,800 / 2,000");
  assert.equal(requirementsChips(6, 99).find((c) => c.label.en === "Verdict")?.value, "—");
  assert.equal(requirementsChips(0, undefined)[0]?.value, "0 / 3");
  assert.equal(requirementsChips(4, undefined).length, 2);
});

test("the requirements def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "requirements");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
