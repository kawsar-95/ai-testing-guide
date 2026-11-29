import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-devops-lifecycle-loop.ts";
import { devopsLifecycleLoopChips } from "../lib/visuals/devops-lifecycle-loop-chips.ts";
import {
  BAD_COMMIT,
  COMMITS_PER_WEEK,
  activeNode,
  clampBatch,
  deploysPerWeek,
  failRatePercent,
  isSuspect,
  leadLabel,
  leadMinutes,
  linksUsed,
  suspects,
  travelLink,
} from "../lib/visuals/devops-lifecycle-loop.ts";

test("the aha: batch 1 gives 30 deploys, 1 h lead time and 1 suspect; batch 30 gives 1 deploy, 20.3 h and 30 suspects", () => {
  assert.equal(deploysPerWeek(1), 30);
  assert.equal(leadLabel(1), "1 h");
  assert.equal(suspects(1), 1);
  assert.equal(deploysPerWeek(30), 1);
  assert.equal(leadLabel(30), "20.3 h");
  assert.equal(suspects(30), 30);
});

test("a bigger batch never gives more deploys, a shorter lead time or fewer suspects", () => {
  for (let b = 1; b < 30; b++) {
    assert.ok(deploysPerWeek(b + 1) <= deploysPerWeek(b));
    assert.ok(leadMinutes(b + 1) > leadMinutes(b));
    assert.ok(suspects(b) >= 1 && suspects(b) <= b);
    assert.ok(failRatePercent(b + 1) >= failRatePercent(b));
  }
});

test("the suspects are exactly the commits of the deployment with the bad commit", () => {
  for (const b of [1, 3, 7, 10, 16, 30]) {
    let count = 0;
    for (let i = 0; i < COMMITS_PER_WEEK; i++) if (isSuspect(i, b)) count++;
    assert.equal(count, suspects(b));
    assert.ok(isSuspect(BAD_COMMIT, b));
  }
  assert.equal(suspects(10), 10);
});

test("the change fail rate is one failed deployment out of the week's deployments", () => {
  assert.equal(failRatePercent(1), 3);
  assert.equal(failRatePercent(10), 33);
  assert.equal(failRatePercent(30), 100);
});

test("clampBatch keeps the slider value in range and has a default", () => {
  assert.equal(clampBatch(undefined), 10);
  assert.equal(clampBatch(0), 1);
  assert.equal(clampBatch(99), 30);
  assert.equal(clampBatch(4.4), 4);
});

test("the ring: phase and link in focus follow the step", () => {
  assert.equal(activeNode(0), 0);
  assert.equal(activeNode(3), 3);
  assert.equal(travelLink(4), 3);
  assert.equal(travelLink(0), -1);
  assert.equal(linksUsed(0), 0);
  assert.equal(linksUsed(4), 4);
});

test("the DevOps loop def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "devops-lifecycle-loop");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 50);
    assert.ok((s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla letters in bn", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips follow the slider on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let b = 1; b <= 30; b++) {
      const chips = devopsLifecycleLoopChips(s, b);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(devopsLifecycleLoopChips(s, undefined).length >= 2);
  }
  assert.equal(devopsLifecycleLoopChips(0, 1)[0]?.value, "30");
  assert.equal(devopsLifecycleLoopChips(0, 30)[0]?.value, "1");
  assert.equal(devopsLifecycleLoopChips(0, 30)[1]?.value, "20.3 h");
  assert.equal(devopsLifecycleLoopChips(0, undefined)[0]?.value, "3");
  assert.equal(devopsLifecycleLoopChips(7, 1).length, 4);
  assert.equal(devopsLifecycleLoopChips(7, 1)[2]?.value, "1");
  assert.equal(devopsLifecycleLoopChips(7, 30)[2]?.value, "30");
  assert.equal(devopsLifecycleLoopChips(7, 30)[3]?.value, "100%");
});
