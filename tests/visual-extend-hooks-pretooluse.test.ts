import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-extend-hooks-pretooluse.ts";
import { extendHooksPretooluseChips } from "../lib/visuals/extend-hooks-pretooluse-chips.ts";
import { ATTEMPTS, ENV_ATTEMPT, blockedCount, blocks, exitCode, hookRuns, matches, protectedChanged, toolBlocked, toolRuns } from "../lib/visuals/extend-hooks-pretooluse.ts";

test("the matcher Edit|Write is case-sensitive and skips Bash", () => {
  assert.ok(matches("Edit"));
  assert.ok(matches("Write"));
  assert.ok(!matches("Bash"));
  assert.ok(!matches("edit"));
});

test("the aha: exit 2 blocks the .env edit, exit 1 and CLAUDE.md only do not", () => {
  assert.equal(exitCode("exit2", ENV_ATTEMPT), 2);
  assert.equal(exitCode("exit1", ENV_ATTEMPT), 1);
  assert.equal(exitCode("md", ENV_ATTEMPT), null);
  assert.ok(blocks("exit2", ENV_ATTEMPT));
  assert.ok(!blocks("exit1", ENV_ATTEMPT));
  assert.ok(!blocks("md", ENV_ATTEMPT));
});

test("example counts: 4 attempts, 2 protected; hook runs 4 times, blocks 2 only with exit 2", () => {
  assert.equal(ATTEMPTS.length, 4);
  assert.equal(hookRuns("exit2"), 4);
  assert.equal(hookRuns("md"), 0);
  assert.equal(blockedCount("exit2"), 2);
  assert.equal(blockedCount("exit1"), 0);
  assert.equal(blockedCount("md"), 0);
  assert.equal(protectedChanged("exit2"), 0);
  assert.equal(protectedChanged("exit1"), 2);
  assert.equal(protectedChanged("md"), 2);
});

test("the tool runs or is blocked only from step 5", () => {
  assert.ok(!toolRuns(4, "md") && !toolBlocked(4, "exit2"));
  assert.ok(toolBlocked(5, "exit2") && !toolRuns(5, "exit2"));
  assert.ok(toolRuns(5, "exit1") && toolRuns(6, "md"));
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "extend-hooks-pretooluse");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "md", "exit2", "exit1"]) {
      const chips = extendHooksPretooluseChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the control", () => {
  assert.equal(extendHooksPretooluseChips(0, undefined)[1]?.value, "2 / 4");
  assert.equal(extendHooksPretooluseChips(0, "exit2")[0]?.value, "4 / 4");
  assert.equal(extendHooksPretooluseChips(0, "md")[0]?.value, "0 / 4");
  assert.equal(extendHooksPretooluseChips(0, "exit1")[1]?.value, "0 / 4");
  assert.equal(extendHooksPretooluseChips(0, "exit1")[2]?.value, "2 / 2");
  assert.equal(extendHooksPretooluseChips(0, "exit2")[2]?.value, "0 / 2");
  assert.equal(extendHooksPretooluseChips(4, "exit2")[3]?.value, "2");
  assert.equal(extendHooksPretooluseChips(4, "exit1")[3]?.value, "1");
  assert.equal(extendHooksPretooluseChips(4, "md")[3]?.value, "—");
  assert.equal(extendHooksPretooluseChips(3, "exit2").length, 3);
});
