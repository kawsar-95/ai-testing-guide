import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-docker-images-compose.ts";
import { dockerImagesComposeChips as chips } from "../lib/visuals/docker-images-compose-chips.ts";
import { LAYERS, changedIndex, editCost, hitsAt, rebuiltAt, secondsAt, statusesAt } from "../lib/visuals/docker-images-compose.ts";

test("the aha: the same source edit costs 90 s in the bad order and 2 s in the good order", () => {
  assert.equal(editCost("bad", "source"), 90);
  assert.equal(editCost("good", "source"), 2);
  assert.equal(editCost("good", "deps"), 91);
});

test("rule: every layer from the changed one onward is rebuilt", () => {
  assert.equal(changedIndex("bad", "source"), 1);
  assert.equal(changedIndex("good", "source"), 3);
  assert.equal(changedIndex("good", "deps"), 1);
  assert.deepEqual(statusesAt(3, "source"), ["cached", "run", "run", "run"]);
  assert.deepEqual(statusesAt(5, "source"), ["cached", "cached", "cached", "run", "run"]);
  assert.deepEqual(statusesAt(5, "deps"), ["cached", "run", "run", "run", "run"]);
});

test("the layers follow the page's Dockerfile order", () => {
  assert.deepEqual(LAYERS.good.map((l) => l.id), ["from", "deps-copy", "install", "src-copy", "cmd"]);
  assert.equal(LAYERS.bad.length, 4);
});

test("first builds run every layer; a repeat build is all cache", () => {
  assert.equal(secondsAt(0, undefined), 94);
  assert.equal(rebuiltAt(0, undefined), 4);
  assert.equal(secondsAt(4, undefined), 95);
  assert.equal(hitsAt(1, undefined), 4);
  assert.equal(secondsAt(1, undefined), 0);
});

test("step 2 marks the layers stale and runs nothing yet", () => {
  assert.deepEqual(statusesAt(2, "source"), ["cached", "stale", "stale", "stale"]);
  assert.equal(secondsAt(2, "source"), 0);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "docker-images-compose");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "source", "deps"]) {
      const c = chips(s, live);
      assert.ok(c.length >= 2 && c.length <= 4);
      for (const chip of c) assert.ok(chip.label.en && chip.label.bn && chip.value);
    }
  }
});

test("chips follow the edited file and the step", () => {
  assert.equal(chips(3, "source")[2]?.value, "90 s");
  assert.equal(chips(5, "source")[2]?.value, "2 s");
  assert.equal(chips(5, "source")[0]?.value, "2 / 5");
  assert.equal(chips(5, "source")[1]?.value, "3 / 5");
  assert.equal(chips(5, "deps")[2]?.value, "91 s");
  assert.equal(chips(6, "source").length, 4);
  assert.equal(chips(6, "source")[3]?.value, "60 MB");
});
