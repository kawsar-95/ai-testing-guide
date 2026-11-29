import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-git-workflows-merge-vs-rebase.ts";
import { gitWorkflowsMergeVsRebaseChips } from "../lib/visuals/git-workflows-merge-vs-rebase-chips.ts";
import {
  MAX_RANGE,
  MIN_RANGE,
  bisectRun,
  bisectTests,
  commitsBefore,
  mergeLog,
  normalizeRange,
  rangeChain,
  rebaseLog,
  rebaseNew,
  sceneFor,
} from "../lib/visuals/git-workflows-merge-vs-rebase.ts";

test("the page's history: 5 commits, merge adds 1, rebase makes 2 new ones", () => {
  assert.equal(commitsBefore(), 5);
  assert.equal(rebaseNew(), 2);
  assert.equal(mergeLog(), 6);
  assert.equal(rebaseLog(), 5);
  assert.ok(rebaseLog() < mergeLog());
});

test("bisect needs ceil(log2 n) tests: 8 -> 3, 64 -> 6", () => {
  assert.equal(bisectTests(8), 3);
  assert.equal(bisectTests(64), 6);
  assert.equal(bisectTests(2), 1);
  assert.equal(bisectTests(33), 6);
  for (let n = MIN_RANGE; n <= MAX_RANGE; n++) assert.equal(bisectTests(n), Math.ceil(Math.log2(n)));
});

test("the sample run takes the worst-case number of tests and ends on the first bad commit", () => {
  for (let n = MIN_RANGE; n <= MAX_RANGE; n++) {
    const run = bisectRun(n);
    assert.equal(run.probes.length, bisectTests(n));
    assert.ok(run.firstBad >= 1 && run.firstBad <= n);
  }
  assert.equal(bisectRun(8).firstBad, 6);
  assert.deepEqual(bisectRun(8).probes.map((p) => p.index), [4, 6, 5]);
});

test("the range chain halves down to 1", () => {
  assert.deepEqual(rangeChain(64), [64, 32, 16, 8, 4, 2, 1]);
  assert.equal(rangeChain(10).length - 1, bisectTests(10));
  assert.equal(normalizeRange(1000), MAX_RANGE);
  assert.equal(normalizeRange("x"), 8);
});

test("scenes: merge at step 1, rebase at 2, orphans at 3, bisect from 6", () => {
  assert.equal(sceneFor(0).merged, false);
  assert.equal(sceneFor(1).merged, true);
  assert.equal(sceneFor(1).rebased, false);
  assert.equal(sceneFor(2).rebased, true);
  assert.equal(sceneFor(3).orphaned, true);
  assert.equal(sceneFor(5).teammate, true);
  assert.equal(sceneFor(6).bisect, true);
  assert.equal(sceneFor(7).retest, true);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "git-workflows-merge-vs-rebase");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every text has Bangla letters and learn steps are in range", () => {
  const bangla = /[\u0985-\u09B9]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  for (const l of DEF.learn ?? []) {
    assert.ok(bangla.test(l.text.bn));
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});

test("chips exist for every step and follow the slider", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, MIN_RANGE, 8, 33, MAX_RANGE]) {
      const chips = gitWorkflowsMergeVsRebaseChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(gitWorkflowsMergeVsRebaseChips(0, undefined)[0]?.value, "5");
  assert.equal(gitWorkflowsMergeVsRebaseChips(1, 8)[0]?.value, "6");
  assert.equal(gitWorkflowsMergeVsRebaseChips(2, 8)[1]?.value, "5");
});

test("the bisect chips: 64 commits need 6 tests", () => {
  const chips = gitWorkflowsMergeVsRebaseChips(6, 64);
  assert.equal(chips[0]?.value, "64");
  assert.equal(chips[1]?.value, "6 / 64");
  assert.equal(gitWorkflowsMergeVsRebaseChips(6, 8)[1]?.value, "3 / 8");
});
