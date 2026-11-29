import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-problem-solving-patterns.ts";
import { problemSolvingPatternsChips } from "../lib/visuals/problem-solving-patterns-chips.ts";
import {
  checkedCount,
  countWords,
  distinctWords,
  firstDuplicate,
  LETTER_LENGTH,
  LETTER_REVERSED,
  NUMBERS,
  orderAt,
  outOfOrder,
  rowsAt,
  sceneOf,
  sortWith,
  WORDS,
} from "../lib/visuals/problem-solving-patterns.ts";

test("the aha: default sort gives [1, 10, 100, 9], a - b gives [1, 9, 10, 100]", () => {
  assert.deepEqual(sortWith("text"), [1, 10, 100, 9]);
  assert.deepEqual(sortWith("numeric"), [1, 9, 10, 100]);
  assert.equal(outOfOrder(sortWith("text")), 1);
  assert.equal(outOfOrder(sortWith("numeric")), 0);
  assert.equal(outOfOrder(NUMBERS), 2);
});

test("sort() works in place, toSorted() keeps the input", () => {
  assert.deepEqual(rowsAt(1, "text").array, [1, 10, 100, 9]);
  assert.equal(rowsAt(1, "text").copy, null);
  assert.deepEqual(rowsAt(3, "numeric").array, [10, 9, 1, 100]);
  assert.deepEqual(rowsAt(3, "numeric").copy, [1, 9, 10, 100]);
  assert.deepEqual([...NUMBERS], [10, 9, 1, 100]);
  assert.deepEqual(orderAt(0, "numeric"), [10, 9, 1, 100]);
});

test("the Map has 5 keys without toLowerCase() and 3 with it", () => {
  assert.deepEqual([...WORDS], ["Test", "the", "test", "TEST", "plan"]);
  assert.equal(distinctWords(false), 5);
  assert.equal(distinctWords(true), 3);
  assert.deepEqual(countWords(true), [["test", 3], ["the", 1], ["plan", 1]]);
});

test("firstDuplicate finds 1 at the 4th of 6 items", () => {
  const dup = firstDuplicate();
  assert.equal(dup?.value, 1);
  assert.equal(dup?.index, 3);
  assert.deepEqual(dup?.seen, [3, 1, 4]);
  assert.equal(checkedCount(), 4);
  assert.equal(firstDuplicate([1, 2, 3]), null);
});

test("the letter has length 2 and reverses with the vowel sign first", () => {
  assert.equal(LETTER_LENGTH, 2);
  assert.equal(LETTER_REVERSED, "\u09BF\u0995");
});

test("steps belong to the four scenes", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(sceneOf), ["numbers", "numbers", "numbers", "numbers", "words", "words", "set", "units"]);
});

test("the chips follow the compare switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "text", "numeric"]) {
      const chips = problemSolvingPatternsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(problemSolvingPatternsChips(1, "text")[0]?.value, "1, 10, 100, 9");
  assert.equal(problemSolvingPatternsChips(1, undefined)[0]?.value, "1, 10, 100, 9");
  assert.equal(problemSolvingPatternsChips(1, "numeric")[0]?.value, "1, 9, 10, 100");
  assert.equal(problemSolvingPatternsChips(1, "text")[1]?.value, "1");
  assert.equal(problemSolvingPatternsChips(2, "numeric")[1]?.value, "0");
  assert.equal(problemSolvingPatternsChips(0, "numeric")[1]?.value, "2");
  assert.equal(problemSolvingPatternsChips(1, "numeric")[2]?.value, "a - b");
  assert.equal(problemSolvingPatternsChips(4, "text")[0]?.value, "5");
  assert.equal(problemSolvingPatternsChips(5, "text")[0]?.value, "3");
  assert.equal(problemSolvingPatternsChips(6, "text")[0]?.value, "4 / 6");
  assert.equal(problemSolvingPatternsChips(7, "text")[0]?.value, "2");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "problem-solving-patterns");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has real Bangla and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
