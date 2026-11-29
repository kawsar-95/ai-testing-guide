import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-open-models.ts";
import { openModelsChips } from "../lib/visuals/open-models-chips.ts";
import { EVAL_CASES, LEAVE_STEP, LOCAL_API, LOCAL_OPENAI_API, PORT, cloudLinks, leaving, leavingSoFar, usesCloud, weightsInUse } from "../lib/visuals/open-models.ts";

test("the local API addresses are the page's", () => {
  assert.equal(LOCAL_API, "http://localhost:11434/api");
  assert.equal(LOCAL_OPENAI_API, "http://localhost:11434/v1");
  assert.equal(PORT, 11434);
});

test("the aha: 0 requests leave with weights on disk, all of them with the cloud", () => {
  assert.equal(leaving(false), 0);
  assert.equal(leaving(true), EVAL_CASES);
  assert.equal(EVAL_CASES, 20);
});

test("data only leaves at the last step, and only with the cloud sign-in", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    assert.equal(leavingSoFar(s, false), 0);
    assert.equal(leavingSoFar(s, true), s >= LEAVE_STEP ? EVAL_CASES : 0);
  }
  assert.equal(LEAVE_STEP, DEF.steps.length - 1);
});

test("the cloud link opens at the sign-in step only when the switch is on", () => {
  assert.equal(usesCloud(4, true), false);
  assert.equal(usesCloud(5, true), true);
  assert.equal(usesCloud(5, false), false);
  assert.equal(cloudLinks(6, true), 1);
  assert.equal(cloudLinks(6, false), 0);
});

test("the weights do the work locally, and stop when the cloud answers", () => {
  assert.equal(weightsInUse(0, false), false);
  assert.equal(weightsInUse(1, false), true);
  assert.equal(weightsInUse(6, false), true);
  assert.equal(weightsInUse(6, true), false);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "open-models");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("the learn items point at real steps", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips follow the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = openModelsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  const last = DEF.steps.length - 1;
  assert.equal(openModelsChips(last, undefined)[0]?.value, "0");
  assert.equal(openModelsChips(last, false)[0]?.value, "0");
  assert.equal(openModelsChips(last, true)[0]?.value, "20");
  assert.equal(openModelsChips(last, true)[1]?.value, "1");
  assert.equal(openModelsChips(0, true)[0]?.value, "0");
  assert.equal(openModelsChips(0, true)[2]?.value, "11434");
});
