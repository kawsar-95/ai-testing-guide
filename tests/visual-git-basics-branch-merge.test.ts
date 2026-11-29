import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-git-basics-branch-merge.ts";
import { gitBasicsBranchMergeChips } from "../lib/visuals/git-basics-branch-merge-chips.ts";
import {
  CASES,
  aheadOfMain,
  caseFromLive,
  commitsAt,
  isAncestor,
  mergeKind,
  mergePaused,
  parentsOfMainTip,
  pointersAt,
  unmergedFiles,
} from "../lib/visuals/git-basics-branch-merge.ts";

const BANGLA = /[\u0980-\u09FF]/;

test("the same merge is a fast-forward or a merge commit, from how the branches stand", () => {
  assert.equal(mergeKind("fast-forward"), "fast-forward");
  assert.equal(mergeKind("merge-commit"), "merge-commit");
  assert.equal(mergeKind("conflict"), "conflict");
  assert.ok(isAncestor("C2", "C3"));
  assert.ok(!isAncestor("C4", "C3"));
});

test("the aha: fast-forward keeps 1 parent and adds no commit, a merge commit has 2 parents", () => {
  assert.equal(parentsOfMainTip(6, "fast-forward"), 1);
  assert.equal(parentsOfMainTip(6, "merge-commit"), 2);
  assert.equal(parentsOfMainTip(6, "conflict"), 2);
  assert.equal(commitsAt(6, "fast-forward").length, 3);
  assert.equal(commitsAt(6, "merge-commit").length, 5);
  assert.deepEqual(pointersAt(6, "fast-forward").main, "C3");
  assert.deepEqual(pointersAt(6, "merge-commit").main, "C5");
});

test("a branch moves with each commit and HEAD follows the switch", () => {
  assert.deepEqual(pointersAt(0, "merge-commit"), { main: "C2", feature: null, head: "main" });
  assert.deepEqual(pointersAt(1, "merge-commit"), { main: "C2", feature: "C2", head: "feature" });
  assert.deepEqual(pointersAt(2, "merge-commit"), { main: "C2", feature: "C3", head: "feature" });
  assert.equal(pointersAt(3, "merge-commit").head, "main");
  assert.equal(aheadOfMain(2, "merge-commit"), 1);
  assert.equal(aheadOfMain(6, "merge-commit"), 0);
});

test("a conflict pauses the merge at step 5 with one unmerged file, then it is resolved", () => {
  assert.ok(mergePaused(5, "conflict"));
  assert.ok(!mergePaused(5, "merge-commit"));
  assert.equal(unmergedFiles(5, "conflict"), 1);
  assert.equal(unmergedFiles(6, "conflict"), 0);
  assert.equal(parentsOfMainTip(5, "conflict"), 1);
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "nonsense", ...CASES]) {
      const chips = gitBasicsBranchMergeChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && BANGLA.test(c.label.bn) && c.value);
    }
  }
});

test("the chips follow the control", () => {
  assert.equal(gitBasicsBranchMergeChips(6, "fast-forward")[0]?.value, "1");
  assert.equal(gitBasicsBranchMergeChips(6, "merge-commit")[0]?.value, "2");
  assert.equal(gitBasicsBranchMergeChips(5, "conflict")[2]?.value, "1");
  assert.equal(gitBasicsBranchMergeChips(5, "merge-commit")[2]?.value, "0");
  assert.equal(gitBasicsBranchMergeChips(7, undefined).length, 4);
  assert.equal(caseFromLive(undefined), "merge-commit");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "git-basics-branch-merge");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    for (const ch of s.changed ?? []) assert.ok(ch.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has real Bangla", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(BANGLA.test(t.bn), t.en);
});

test("learn steps are in range", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});
