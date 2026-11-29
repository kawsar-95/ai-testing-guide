import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-tags-and-groups.ts";
import { k6TagsAndGroupsChips } from "../lib/visuals/k6-tags-and-groups-chips.ts";
import { HEADERS_P95, LIMIT_LOOSE, LIMIT_STRICT, MIXED_P95, QUOTES_P95, REQUESTS, lineCount, mixedP95, passes, slowEndpoint, survivingLimit, tagsActive, thresholdKeys, thresholdsActive } from "../lib/visuals/k6-tags-and-groups.ts";

test("the aha: the mixed p95 shows the slow endpoint's number, so it hides who is slow", () => {
  assert.equal(QUOTES_P95, 180);
  assert.equal(HEADERS_P95, 770);
  assert.equal(MIXED_P95, 770);
  assert.equal(mixedP95(100, 300), 300);
  assert.equal(REQUESTS, 72);
});

test("tags give three lines (the mix plus one for each tag value), no tags give one", () => {
  assert.equal(lineCount(3, true), 3);
  assert.equal(lineCount(3, false), 1);
  assert.equal(lineCount(0, true), 1);
  assert.equal(lineCount(6, true), 1);
  assert.equal(tagsActive(2, true), true);
  assert.equal(tagsActive(2, false), false);
});

test("the slow endpoint is known only with tagged lines", () => {
  assert.equal(slowEndpoint(3, true), "headers");
  assert.equal(slowEndpoint(3, false), null);
  assert.equal(slowEndpoint(1, true), null);
});

test("a repeated threshold key counts once and the last limit stays", () => {
  assert.equal(thresholdKeys(6).length, 2);
  assert.equal(thresholdsActive(6), 1);
  assert.equal(survivingLimit(), LIMIT_STRICT);
  assert.equal(passes(MIXED_P95, LIMIT_LOOSE), true);
  assert.equal(passes(MIXED_P95, LIMIT_STRICT), false);
});

test("thresholds grow from 1 to 2 to 3 keys, then fall to 1", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(thresholdsActive), [1, 1, 1, 1, 2, 3, 1]);
});

test("the chips are valid on every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = k6TagsAndGroupsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the tags switch", () => {
  assert.equal(k6TagsAndGroupsChips(3, true)[0]?.value, "3");
  assert.equal(k6TagsAndGroupsChips(3, false)[0]?.value, "1");
  assert.equal(k6TagsAndGroupsChips(3, undefined)[0]?.value, "3");
  assert.equal(k6TagsAndGroupsChips(3, true)[1]?.value, "headers");
  assert.equal(k6TagsAndGroupsChips(3, false)[1]?.value, "?");
  assert.equal(k6TagsAndGroupsChips(4, true)[2]?.value, "2");
  assert.equal(k6TagsAndGroupsChips(6, true)[2]?.value, "1");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-tags-and-groups");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
