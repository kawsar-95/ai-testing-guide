import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-permission-modes-ladder.ts";
import { permissionModesLadderChips } from "../lib/visuals/permission-modes-ladder-chips.ts";
import { CALLS, CALL_COUNT, MODES, counts, decide, denyActive, modeForStep } from "../lib/visuals/permission-modes-ladder.ts";

const env = CALLS.find((c) => c.secret)!;
const edit = CALLS.find((c) => c.kind === "edit")!;
const shell = CALLS.find((c) => c.kind === "shell")!;

test("six modes, four example calls", () => {
  assert.equal(MODES.length, 6);
  assert.equal(CALL_COUNT, 4);
});

test("the aha: a deny rule refuses the .env read in every mode, even bypassPermissions", () => {
  for (const m of MODES) assert.equal(decide(m, env, true), "deny");
  assert.equal(decide("bypassPermissions", env, false), "run");
  assert.equal(counts("bypassPermissions", false).run, 4);
  assert.equal(counts("bypassPermissions", true).deny, 1);
});

test("mode defaults follow the page", () => {
  assert.equal(decide("default", edit, false), "ask");
  assert.equal(decide("default", shell, false), "ask");
  assert.equal(decide("acceptEdits", edit, false), "run");
  assert.equal(decide("acceptEdits", shell, false), "ask");
  assert.equal(decide("plan", edit, false), "deny");
  assert.equal(decide("auto", shell, false), "run");
  assert.equal(decide("dontAsk", edit, false), "deny");
  assert.equal(decide("dontAsk", shell, false), "deny");
});

test("counts always add up to the number of calls", () => {
  for (const m of MODES) {
    for (const rule of [false, true]) {
      const c = counts(m, rule);
      assert.equal(c.run + c.ask + c.deny, CALL_COUNT);
    }
  }
});

test("steps 0-5 walk the six modes, steps 6 and 7 stay in bypass with the rule on", () => {
  for (let s = 0; s < 6; s++) assert.equal(modeForStep(s), MODES[s]);
  assert.equal(modeForStep(6), "bypassPermissions");
  assert.equal(modeForStep(7), "bypassPermissions");
  assert.equal(denyActive(6, false), true);
  assert.equal(denyActive(7, undefined), true);
  assert.equal(denyActive(0, undefined), false);
  assert.equal(denyActive(0, true), true);
});

test("chips exist on every step and follow the deny switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = permissionModesLadderChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.deepEqual(permissionModesLadderChips(0, false).map((c) => c.value), ["2 / 4", "2 / 4", "0 / 4"]);
  assert.deepEqual(permissionModesLadderChips(0, true).map((c) => c.value), ["2 / 4", "1 / 4", "1 / 4"]);
  assert.deepEqual(permissionModesLadderChips(5, false).map((c) => c.value), ["0 / 4", "4 / 4", "0 / 4"]);
  assert.deepEqual(permissionModesLadderChips(5, true).map((c) => c.value), ["0 / 4", "3 / 4", "1 / 4"]);
  assert.deepEqual(permissionModesLadderChips(6, false).map((c) => c.value), ["0 / 4", "3 / 4", "1 / 4"]);
});

test("the def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "permission-modes-ladder");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
});

test("captions are at most 40 words and changed notes at most 8 words", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 48);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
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
