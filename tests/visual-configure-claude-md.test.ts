import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-configure-claude-md.ts";
import { configureClaudeMdChips } from "../lib/visuals/configure-claude-md-chips.ts";
import { LAYERS, filesInContext, launchFiles, memoryAtStep, memoryLinesLoaded, subfolderLoaded } from "../lib/visuals/configure-claude-md.ts";

test("layers load from broad to specific, local after project", () => {
  assert.deepEqual(LAYERS, ["managed", "user", "project", "local"]);
});

test("the aha: the subfolder file loads only after a touch", () => {
  for (let s = 0; s <= 4; s++) assert.equal(subfolderLoaded(s, true), false);
  assert.equal(subfolderLoaded(5, true), true);
  assert.equal(subfolderLoaded(5, false), false);
  assert.equal(filesInContext(5, true), filesInContext(5, false) + 1);
});

test("launch files grow 0, 2, 4 and then stay at 4", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(launchFiles), [0, 2, 4, 4, 4]);
  assert.equal(filesInContext(7, false), 4);
  assert.equal(filesInContext(7, true), 5);
});

test("MEMORY.md loads at most 200 lines", () => {
  assert.equal(memoryLinesLoaded(240), 200);
  assert.equal(memoryLinesLoaded(50), 50);
  assert.equal(memoryAtStep(5), 0);
  assert.equal(memoryAtStep(6), 200);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "configure-claude-md");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = configureClaudeMdChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the switch", () => {
  assert.equal(configureClaudeMdChips(5, true)[0]?.value, "5");
  assert.equal(configureClaudeMdChips(5, false)[0]?.value, "4");
  assert.equal(configureClaudeMdChips(5, undefined)[0]?.value, "5");
  assert.equal(configureClaudeMdChips(4, true)[1]?.value, "0");
  assert.equal(configureClaudeMdChips(5, true)[1]?.value, "1");
  assert.equal(configureClaudeMdChips(6, true)[2]?.value, "200");
  assert.equal(configureClaudeMdChips(7, true)[3]?.value, "0");
});
