import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-geohashing.ts";
import { geohashingChips } from "../lib/visuals/geohashing-chips.ts";
import { CAFES, MAX_LEVEL, NEAREST_ID, cellOf, levelAt, minLevel, parentKey, quadkeyOfTile, sceneFor, searchedCells, tiles, USER } from "../lib/visuals/geohashing.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("quadkey arithmetic: 4^L tiles, key length = level, page example (3, 5) at level 3 is 213", () => {
  assert.equal(tiles(1), 4);
  assert.equal(tiles(3), 64);
  assert.equal(tiles(6), 4096);
  assert.equal(quadkeyOfTile(3, 5, 3), "213");
  for (let l = 0; l <= MAX_LEVEL; l++) assert.equal(sceneFor(1, l, "own").key.length, sceneFor(1, l, "own").level);
});

test("a parent key is the start of the child key at every level", () => {
  for (let l = 2; l <= MAX_LEVEL; l++) {
    const child = sceneFor(2, l, "own").key;
    const parent = sceneFor(2, l - 1, "own").key;
    assert.equal(parentKey(child), parent);
  }
});

test("the aha: own cell misses the nearest cafe B across the edge, 1+8 cells find it", () => {
  assert.equal(NEAREST_ID, "B");
  assert.equal(sceneFor(5, 3, "own").found, false);
  assert.equal(sceneFor(6, 3, "nine").found, true);
  assert.equal(sceneFor(5, 3, "own").cells.length, 1);
  assert.equal(sceneFor(6, 3, "nine").cells.length, 9);
  for (let l = 1; l <= 6; l++) assert.equal(sceneFor(5, l, "own").found, false);
  for (let l = 1; l <= 4; l++) assert.equal(sceneFor(6, l, "nine").found, true);
});

test("the cell edge at u = 0.5 separates the user from B at every level", () => {
  for (let l = 1; l <= MAX_LEVEL; l++) {
    const nearest = CAFES.find((c) => c.id === NEAREST_ID)!;
    assert.notEqual(cellOf(l, USER).x, cellOf(l, nearest).x);
  }
  assert.equal(searchedCells(1, "nine").length, 4);
});

test("a longer code means fewer cafes in the own cell; level 0 is one cell with all cafes", () => {
  assert.equal(sceneFor(0, null, null).level, 0);
  assert.equal(sceneFor(0, null, null).inOwn.length, CAFES.length);
  assert.ok(sceneFor(2, 1, null).inOwn.length >= sceneFor(2, 3, null).inOwn.length);
  assert.ok(sceneFor(2, 3, null).inOwn.length >= sceneFor(2, 5, null).inOwn.length);
});

test("level follows step presets, the slider and the step limits", () => {
  assert.equal(levelAt(0, 4), 0);
  assert.equal(levelAt(7, 2), 5);
  assert.equal(levelAt(7, null), 6);
  assert.equal(levelAt(2, 99), MAX_LEVEL);
  assert.equal(minLevel(3), 1);
});

test("the chips follow the slider and the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, null, { level: 1, search: "own" }, { level: 4, search: "nine" }, { level: 6, search: null }, { level: null, search: "nine" }]) {
      const chips = geohashingChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(geohashingChips(2, { level: 3, search: null })[0]?.value, "64");
  assert.equal(geohashingChips(2, { level: 3, search: null })[1]?.value, "3");
  assert.equal(geohashingChips(2, { level: 5, search: null })[0]?.value, "1024");
  const own = geohashingChips(5, { level: 3, search: "own" });
  const nine = geohashingChips(5, { level: 3, search: "nine" });
  assert.equal(own[1]?.value, "1");
  assert.equal(nine[1]?.value, "9");
  assert.equal(own[3]?.value, "✗");
  assert.equal(nine[3]?.value, "✓");
  assert.equal(geohashingChips(7, undefined)[3]?.value, "1 to 12");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "geohashing");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every Bangla text has Bangla letters", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const texts = [DEF.title, DEF.promise, DEF.recap, ...learn.map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(BANGLA.test(t.bn), t.en);
});
