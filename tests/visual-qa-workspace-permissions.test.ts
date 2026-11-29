import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-qa-workspace-permissions.ts";
import { qaWorkspacePermissionsChips } from "../lib/visuals/qa-workspace-permissions-chips.ts";
import { CALLS, GATES, decide, matches, sceneFor } from "../lib/visuals/qa-workspace-permissions.ts";

test("the order is deny, ask, allow", () => {
  assert.deepEqual(GATES, ["deny", "ask", "allow"]);
});

test("rule matching handles * and exact paths", () => {
  assert.ok(matches("Bash(git push *)", "Bash(git push origin main)"));
  assert.ok(matches("Read(./.env)", "Read(./.env)"));
  assert.ok(!matches("Read(./.env)", "Read(./.envx)"));
  assert.ok(!matches("Bash(git push *)", "Bash(git status)"));
});

test("each example call is decided by its own gate", () => {
  assert.equal(decide(0, false)?.outcome, "block");
  assert.equal(decide(1, false)?.outcome, "ask");
  assert.equal(decide(2, false)?.outcome, "run");
  assert.equal(CALLS.length, 3);
});

test("the aha: an allow rule for .env changes nothing, deny still wins", () => {
  for (const allowEnv of [false, true]) {
    const v = decide(0, allowEnv);
    assert.equal(v?.gate, "deny");
    assert.equal(v?.outcome, "block");
    assert.equal(v?.index, 0);
  }
});

test("rules checked grows with the call and stops at the first match", () => {
  assert.equal(sceneFor(0, false).checked, 0);
  assert.equal(sceneFor(1, false).checked, 1);
  assert.equal(sceneFor(2, false).checked, 1);
  assert.equal(sceneFor(3, false).checked, 2);
  assert.equal(sceneFor(4, false).checked, 2);
  assert.equal(sceneFor(5, false).checked, 3);
  assert.equal(sceneFor(6, true).checked, 1);
});

test("calls blocked counts decided blocks", () => {
  assert.equal(sceneFor(0, false).blocked, 0);
  assert.equal(sceneFor(1, false).blocked, 1);
  assert.equal(sceneFor(5, false).blocked, 1);
  assert.equal(sceneFor(6, true).blocked, 2);
});

test("the def has 5 to 8 steps, short bodies and a valid learn list", () => {
  assert.equal(DEF.id, "qa-workspace-permissions");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) assert.ok(s.body.en.split(/\s+/).length <= 40);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.equal(DEF.steps.length, 7);
});

test("every Text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
});

test("chips exist for every step and both switch values", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = qaWorkspacePermissionsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the scene", () => {
  assert.equal(qaWorkspacePermissionsChips(1, false)[0]?.value, "1 / 3");
  assert.equal(qaWorkspacePermissionsChips(1, false)[1]?.value, "block");
  assert.equal(qaWorkspacePermissionsChips(3, undefined)[1]?.value, "ask");
  assert.equal(qaWorkspacePermissionsChips(5, false)[0]?.value, "3 / 3");
  assert.equal(qaWorkspacePermissionsChips(5, false)[1]?.value, "run");
  assert.equal(qaWorkspacePermissionsChips(6, true)[1]?.value, "block");
  assert.equal(qaWorkspacePermissionsChips(6, true)[2]?.value, "2");
});
