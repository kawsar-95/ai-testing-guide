import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-cncf-runtime-data.ts";
import { cncfRuntimeDataChips } from "../lib/visuals/cncf-runtime-data-chips.ts";
import { COMPARE, DEFAULT_MONS, MAX_MONS, MIN_MONS, hasQuorum, majority, normalizeCount, quorumAt, stoppedAt, tolerated, upAt } from "../lib/visuals/cncf-runtime-data.ts";

test("the page's range and default: 1 to 9, most commonly 3", () => {
  assert.equal(MIN_MONS, 1);
  assert.equal(MAX_MONS, 9);
  assert.equal(DEFAULT_MONS, 3);
  assert.equal(normalizeCount(undefined), 3);
  assert.equal(normalizeCount(0), 1);
  assert.equal(normalizeCount(12), 9);
});

test("majority is more than half and tolerated is count minus majority", () => {
  const expected: Record<number, [number, number]> = { 1: [1, 0], 2: [2, 0], 3: [2, 1], 4: [3, 1], 5: [3, 2], 6: [4, 2], 7: [4, 3], 8: [5, 3], 9: [5, 4] };
  for (let n = MIN_MONS; n <= MAX_MONS; n++) {
    assert.deepEqual([majority(n), tolerated(n)], expected[n]);
    assert.ok(majority(n) * 2 > n);
  }
});

test("the aha: 3 and 4 mons both tolerate one failure", () => {
  assert.deepEqual(COMPARE, [3, 4]);
  assert.equal(tolerated(3), 1);
  assert.equal(tolerated(4), 1);
  assert.equal(tolerated(5), tolerated(6) - 0);
});

test("the quorum holds with a majority up and is lost below it", () => {
  assert.equal(hasQuorum(2, 3), true);
  assert.equal(hasQuorum(1, 3), false);
  assert.equal(hasQuorum(2, 4), false);
  assert.equal(hasQuorum(3, 4), true);
});

test("steps: nothing up before the operator, quorum at step 2, lost after two stops of 3", () => {
  assert.equal(upAt(0, 3), 0);
  assert.equal(upAt(1, 3), 3);
  assert.equal(quorumAt(1, 3), false);
  assert.equal(quorumAt(2, 3), true);
  assert.equal(stoppedAt(4, 3), 1);
  assert.equal(quorumAt(4, 3), true);
  assert.equal(stoppedAt(5, 3), 2);
  assert.equal(quorumAt(5, 3), false);
  assert.equal(quorumAt(5, 5), true);
  assert.equal(quorumAt(6, 4), true);
  assert.equal(stoppedAt(6, 4), 1);
});

test("stopped mons never exceed the count and never decrease before the last step", () => {
  for (let n = MIN_MONS; n <= MAX_MONS; n++) {
    for (let s = 0; s < DEF.steps.length; s++) {
      assert.ok(stoppedAt(s, n) >= 0 && stoppedAt(s, n) <= n);
      assert.ok(upAt(s, n) >= 0 && upAt(s, n) <= n);
    }
    assert.ok(stoppedAt(5, n) >= stoppedAt(4, n));
  }
});

test("the chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...Array.from({ length: 9 }, (_, i) => i + 1)]) {
      const chips = cncfRuntimeDataChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the slider", () => {
  assert.equal(cncfRuntimeDataChips(1, undefined)[0]?.value, "3 / 3");
  assert.equal(cncfRuntimeDataChips(1, 5)[0]?.value, "5 / 5");
  assert.equal(cncfRuntimeDataChips(3, 4)[1]?.value, "3");
  assert.equal(cncfRuntimeDataChips(3, 4)[2]?.value, "1");
  assert.equal(cncfRuntimeDataChips(5, 3)[3]?.value, "✗");
  assert.equal(cncfRuntimeDataChips(5, 5)[3]?.value, "✓");
  assert.equal(cncfRuntimeDataChips(5, 3)[0]?.value, "1 / 3");
});

test("the def has 5 to 8 steps with the right id, short captions and valid learn steps", () => {
  assert.equal(DEF.id, "cncf-runtime-data");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has real Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
