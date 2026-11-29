import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-github-actions.ts";
import { githubActionsChips } from "../lib/visuals/github-actions-chips.ts";
import { APP_PERMISSIONS, MAX_TURNS, modeFor, needsMention, resultGoesTo, resultOn, runnerOn, triggerValue, turnsUsed } from "../lib/visuals/github-actions.ts";

test("a prompt input means automation, no prompt means interactive", () => {
  assert.equal(modeFor(false), "interactive");
  assert.equal(modeFor(true), "automation");
});

test("the aha: the mode moves the result from a PR comment to the run log and drops the mention", () => {
  assert.equal(resultGoesTo("interactive"), "PR comment");
  assert.equal(resultGoesTo("automation"), "run log");
  assert.equal(needsMention("interactive"), true);
  assert.equal(needsMention("automation"), false);
  assert.equal(triggerValue("interactive"), "@claude");
  assert.equal(triggerValue("automation"), "any event");
});

test("the page numbers: three app permissions and --max-turns 10", () => {
  assert.equal(APP_PERMISSIONS.length, 3);
  assert.equal(MAX_TURNS, 10);
});

test("the runner starts at step 3, the result goes back at step 5, and turns never pass the cap", () => {
  assert.equal(runnerOn(2), false);
  assert.equal(runnerOn(3), true);
  assert.equal(resultOn(4), false);
  assert.equal(resultOn(5), true);
  let last = 0;
  for (let s = 0; s < DEF.steps.length; s++) {
    assert.ok(turnsUsed(s) >= last && turnsUsed(s) <= MAX_TURNS);
    last = turnsUsed(s);
  }
});

test("the chips follow the mode switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = githubActionsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(githubActionsChips(0, undefined)[0]?.value, "interactive");
  assert.equal(githubActionsChips(0, false)[2]?.value, "PR comment");
  assert.equal(githubActionsChips(0, true)[0]?.value, "automation");
  assert.equal(githubActionsChips(0, true)[1]?.value, "any event");
  assert.equal(githubActionsChips(5, true)[2]?.value, "run log");
});

test("the turns chip shows from step 4 and ends at 6 / 10 (example numbers)", () => {
  assert.equal(githubActionsChips(3, false).length, 3);
  assert.equal(githubActionsChips(4, false).length, 4);
  assert.equal(githubActionsChips(4, false)[3]?.value, "3 / 10");
  assert.equal(githubActionsChips(6, true)[3]?.value, "6 / 10");
});

test("the def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "github-actions");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
});

test("captions are 40 words or fewer and changed has 1 or 2 items", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    const n = (s.changed ?? []).length;
    assert.ok(n >= 1 && n <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn has a Bangla letter", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...learn.map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
