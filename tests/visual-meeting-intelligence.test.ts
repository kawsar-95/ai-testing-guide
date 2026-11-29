import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-meeting-intelligence.ts";
import { meetingIntelligenceChips } from "../lib/visuals/meeting-intelligence-chips.ts";
import { DROPPED_RULE, SUMMARY_RULES, TRANSCRIPT_RULES, gap, summaryRules, testKeepsAdminRule, testRules, transcriptRules } from "../lib/visuals/meeting-intelligence.ts";

test("the aha numbers: 5 rules in the transcript, 4 in the summary, gap 1", () => {
  assert.equal(TRANSCRIPT_RULES, 5);
  assert.equal(SUMMARY_RULES, 4);
  assert.equal(gap(3, false), 1);
  assert.equal(gap(3, true), 1);
});

test("the dropped rule is the page's admin-only condition", () => {
  assert.equal(DROPPED_RULE, "only for admin users");
});

test("the transcript and summary appear at steps 2 and 3", () => {
  assert.equal(transcriptRules(1), 0);
  assert.equal(transcriptRules(2), 5);
  assert.equal(summaryRules(2), 0);
  assert.equal(summaryRules(3), 4);
  assert.equal(gap(2, false), 0);
});

test("trusting the summary keeps the gap at 1, checking brings it back to 0", () => {
  assert.equal(testRules(6, false), 4);
  assert.equal(testRules(6, true), 5);
  assert.equal(gap(6, false), 1);
  assert.equal(gap(6, true), 0);
  assert.equal(testKeepsAdminRule(6, true), true);
  assert.equal(testKeepsAdminRule(6, false), false);
  assert.equal(testRules(5, true), 0);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "meeting-intelligence");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are inside the step range", () => {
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

test("the chips exist on every step for every switch value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = meetingIntelligenceChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the switch at the last step", () => {
  const last = DEF.steps.length - 1;
  const trust = meetingIntelligenceChips(last, false);
  const check = meetingIntelligenceChips(last, true);
  assert.equal(trust[2]?.value, "1");
  assert.equal(check[2]?.value, "0");
  assert.equal(trust[3]?.value, "4 / 5");
  assert.equal(check[3]?.value, "5 / 5");
  assert.equal(meetingIntelligenceChips(3, undefined)[2]?.value, "1");
  assert.equal(meetingIntelligenceChips(0, undefined)[0]?.value, "0");
});
