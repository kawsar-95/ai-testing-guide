import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-choose-by-elimination.ts";
import { k6ChooseByEliminationChips } from "../lib/visuals/k6-choose-by-elimination-chips.ts";
import { FINAL_TOOL, JS_SHARE_PERCENT, TOOLS, TOTAL_TOOLS, droppedByGate, gatesDone, leftCount, survivors } from "../lib/visuals/k6-choose-by-elimination.ts";

test("the page lists eleven tools and 66 % use JavaScript", () => {
  assert.equal(TOTAL_TOOLS, 11);
  assert.equal(TOOLS.length, 11);
  assert.equal(JS_SHARE_PERCENT, 66);
});

test("gate 1 removes the four non-free tools", () => {
  assert.deepEqual(TOOLS.filter((t) => !t.free).map((t) => t.id), ["loadrunner", "blazemeter", "neoload", "stormforge"]);
  assert.equal(leftCount(1, "javascript"), 7);
  assert.equal(droppedByGate(0, 1, "javascript"), 4);
});

test("JavaScript: 11 -> 7 -> 3 -> 1 and k6 remains", () => {
  assert.deepEqual([0, 1, 3, 5].map((s) => leftCount(s, "javascript")), [11, 7, 3, 1]);
  assert.deepEqual([...survivors(3, "javascript")], ["k6", "artillery", "gatling"]);
  assert.deepEqual([...survivors(5, "javascript")], ["k6"]);
});

test("the aha: Python leaves Locust, not k6", () => {
  assert.deepEqual([...survivors(5, "python")], ["locust"]);
  assert.equal(FINAL_TOOL.python, "locust");
  assert.equal(FINAL_TOOL.javascript, "k6");
  assert.notEqual(FINAL_TOOL.python, FINAL_TOOL.javascript);
});

test("gates are applied in order and the language step removes nothing yet", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(gatesDone), [0, 1, 1, 2, 2, 3, 3]);
  assert.equal(leftCount(2, "javascript"), leftCount(1, "javascript"));
  assert.equal(droppedByGate(2, 5, "python"), 0);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-choose-by-elimination");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(/[\u0980-\u09FF]/.test(t.bn), t.en);
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every language, and follow the switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "javascript", "python"]) {
      const chips = k6ChooseByEliminationChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(k6ChooseByEliminationChips(0, undefined)[0]?.value, "11 / 11");
  assert.equal(k6ChooseByEliminationChips(5, "javascript")[0]?.value, "1 / 11");
  assert.equal(k6ChooseByEliminationChips(5, "javascript")[1]?.value, "10");
  assert.equal(k6ChooseByEliminationChips(3, "python")[0]?.value, "1 / 11");
  assert.equal(k6ChooseByEliminationChips(3, "javascript")[0]?.value, "3 / 11");
  assert.equal(k6ChooseByEliminationChips(2, "javascript").length, 4);
  assert.equal(k6ChooseByEliminationChips(2, "python").length, 3);
});
