import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-claude-for-qa.ts";
import { claudeForQaChips } from "../lib/visuals/claude-for-qa-chips.ts";
import { MODES, billedSoFar, billedTotal, contextSent, dbStaysWritten, editBlocked, gate, k, phasesRun, totalTurns, turnsDone, turnsFor } from "../lib/visuals/claude-for-qa.ts";

test("default and auto make 5 turns and end with a reply that has no tool call", () => {
  for (const mode of ["default", "auto"] as const) {
    const turns = turnsFor(mode);
    assert.equal(turns.length, 5);
    assert.deepEqual(turns.map((t) => t.phase), ["gather", "gather", "act", "verify", "end"]);
    assert.equal(turns[4]?.tool, null);
  }
});

test("plan mode blocks the edit: 3 turns, no act and no verify, the loop ends with a plan", () => {
  assert.equal(editBlocked("plan"), true);
  assert.equal(editBlocked("default"), false);
  assert.equal(editBlocked("auto"), false);
  assert.deepEqual(turnsFor("plan").map((t) => t.phase), ["gather", "gather", "end"]);
  assert.ok(!phasesRun(6, "plan").includes("act"));
});

test("the aha: the context sent only grows, and the bill is the sum of the contexts", () => {
  for (const mode of MODES) {
    const sent = turnsFor(mode).map((t) => t.sent);
    for (let i = 1; i < sent.length; i++) assert.ok(sent[i]! > sent[i - 1]!);
    assert.equal(billedTotal(mode), sent.reduce((a, b) => a + b, 0));
  }
  assert.equal(billedTotal("default"), 45500);
  assert.equal(billedTotal("plan"), 23000);
  assert.equal(k(45500), "45.5k");
});

test("progress never goes backwards over the steps", () => {
  for (const mode of MODES) {
    let turns = 0;
    let billed = 0;
    let ctx = 0;
    for (let s = 0; s <= 6; s++) {
      assert.ok(turnsDone(s, mode) >= turns);
      assert.ok(billedSoFar(s, mode) >= billed);
      assert.ok(contextSent(s, mode) >= ctx);
      turns = turnsDone(s, mode);
      billed = billedSoFar(s, mode);
      ctx = contextSent(s, mode);
    }
    assert.equal(turnsDone(6, mode), totalTurns(mode));
    assert.equal(billedSoFar(6, mode), billedTotal(mode));
  }
});

test("the gate: plan blocks, default asks, auto checks", () => {
  assert.equal(gate("plan"), "blocked");
  assert.equal(gate("default"), "asks");
  assert.equal(gate("auto"), "checked");
});

test("a checkpoint cannot undo a shared database write, unless plan mode stopped it", () => {
  assert.equal(dbStaysWritten("default"), true);
  assert.equal(dbStaysWritten("auto"), true);
  assert.equal(dbStaysWritten("plan"), false);
});

test("the claude-for-qa def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "claude-for-qa");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed?.length ?? 0) >= 1 && (s.changed?.length ?? 0) <= 2);
    assert.match(s.body.bn, /[\u0980-\u09FF]/);
  }
});

test("every learn point points at a real step", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips exist for every step and follow the permission mode", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "plan", "default", "auto"]) {
      const chips = claudeForQaChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(claudeForQaChips(6, undefined)[0]?.value, "5 / 5");
  assert.equal(claudeForQaChips(6, "default")[2]?.value, "45.5k");
  assert.equal(claudeForQaChips(6, "plan")[0]?.value, "3 / 3");
  assert.equal(claudeForQaChips(6, "plan")[2]?.value, "23k");
  assert.equal(claudeForQaChips(0, "auto")[0]?.value, "0 / 5");
});
