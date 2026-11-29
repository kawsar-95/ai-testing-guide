import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-vector-databases.ts";
import { vectorDatabasesChips } from "../lib/visuals/vector-databases-chips.ts";
import { DIM, DOTS, EF_STEP, FILTER_DOTS, LIMIT, MAX_EF, MIN_EF, NEIGHBOURS, TOP_N, candidateRows, clampEf, foundNeighbours, recallPct, rowsReturned, timeMs } from "../lib/visuals/vector-databases.ts";

test("the aha: ef_search 40 with a 10% filter returns 4 rows of 5, an iterative scan returns 5", () => {
  assert.equal(candidateRows(40), 4);
  assert.equal(rowsReturned(40, false), 4);
  assert.equal(rowsReturned(40, true), LIMIT);
  assert.equal(rowsReturned(400, false), LIMIT);
  assert.equal(DIM, 1536);
});

test("exact search has perfect recall and the page's 2000 ms; the index has 30 ms at ef_search 40", () => {
  assert.equal(recallPct(40, true), 100);
  assert.equal(timeMs(40, true), 2000);
  assert.equal(timeMs(40), 30);
  assert.ok(timeMs(MAX_EF) < timeMs(40, true));
});

test("a higher ef_search never lowers recall and always costs more time", () => {
  let lastRecall = 0;
  let lastTime = 0;
  for (let ef = MIN_EF; ef <= MAX_EF; ef += EF_STEP) {
    assert.ok(recallPct(ef) >= lastRecall);
    assert.ok(timeMs(ef) > lastTime);
    assert.ok(recallPct(ef) <= 100);
    lastRecall = recallPct(ef);
    lastTime = timeMs(ef);
  }
  assert.ok(recallPct(MIN_EF) < 100);
});

test("clampEf keeps the slider value in range", () => {
  assert.equal(clampEf(undefined), 40);
  assert.equal(clampEf(1), MIN_EF);
  assert.equal(clampEf(9999), MAX_EF);
  assert.equal(clampEf(43), 40);
});

test("the sample dots: 40 vectors, 10 neighbours, 4 filter matches (10%)", () => {
  assert.equal(DOTS.length, 40);
  assert.equal(new Set(NEIGHBOURS).size, TOP_N);
  assert.equal(FILTER_DOTS.length, 4);
  assert.ok(foundNeighbours(MIN_EF) < TOP_N);
  assert.equal(foundNeighbours(40, true), TOP_N);
});

test("the DEF has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "vector-databases");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0 && s.title.bn.length > 0);
    assert.ok(((s.changed ?? [])?.length ?? 0) >= 1 && ((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("the learn items point at real steps", () => {
  assert.ok(((DEF.learn ?? [])?.length ?? 0) >= 3 && ((DEF.learn ?? [])?.length ?? 0) <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, MIN_EF, 40, 200, MAX_EF]) {
      const chips = vectorDatabasesChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the slider and the aha shows in the chips", () => {
  assert.equal(vectorDatabasesChips(0, undefined)[0]?.value, "1536");
  assert.equal(vectorDatabasesChips(3, 40)[1]?.value, "2000 ms");
  const at = (step: number, live: number) => Object.fromEntries(vectorDatabasesChips(step, live).map((c) => [c.label.en, c.value]));
  assert.equal(at(5, 40)["Query time"], "30 ms");
  assert.notEqual(at(5, 40)["Recall"], at(5, MAX_EF)["Recall"]);
  assert.equal(at(6, 40)["Rows returned"], "4 / 5");
  assert.equal(at(7, 40)["Rows returned"], "5 / 5");
});
