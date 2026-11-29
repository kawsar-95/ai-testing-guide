import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-reddit-vote-queues.ts";
import { redditVoteQueuesChips } from "../lib/visuals/reddit-vote-queues-chips.ts";
import { contenders, effectiveQueues, fightersAt, isFresh, lagMin, p99Min, perLane, processorsAt, queueFor } from "../lib/visuals/reddit-vote-queues.ts";

test("a vote goes to the queue board ID mod N", () => {
  assert.equal(queueFor(1234, 10), 4);
  assert.equal(queueFor(7, 1), 0);
  for (let id = 0; id < 50; id++) assert.ok(queueFor(id, 10) >= 0 && queueFor(id, 10) < 10);
});

test("the aha: splitting into 10 queues cuts the fight per lock from 30 to 3 with the same processors", () => {
  assert.equal(processorsAt(2), processorsAt(5));
  assert.equal(fightersAt(2, 10), 30);
  assert.equal(fightersAt(4, 10), 3);
  assert.equal(contenders(30, 10), 3);
  assert.ok(lagMin(4, 10) < lagMin(2, 10));
  assert.equal(lagMin(4, 10), 36);
  assert.equal(lagMin(2, 10), 360);
});

test("more processors on one queue make the lag worse", () => {
  assert.equal(processorsAt(0), 20);
  assert.equal(processorsAt(2), 30);
  assert.ok(lagMin(2, undefined) > lagMin(1, undefined));
});

test("the queues are one before the split and follow the slider after it", () => {
  for (let s = 0; s < 3; s++) assert.equal(effectiveQueues(s, 7), 1);
  assert.equal(effectiveQueues(3, undefined), 10);
  assert.equal(effectiveQueues(4, 4), 4);
  assert.equal(effectiveQueues(4, 99), 10);
  assert.equal(effectiveQueues(4, -3), 1);
});

test("the lanes hold all the processors", () => {
  for (let n = 1; n <= 10; n++) {
    const lanes = perLane(30, n);
    assert.equal(lanes.length, n);
    assert.equal(lanes.reduce((a, b) => a + b, 0), 30);
  }
});

test("the hot domain list keeps the p99 slow until the job is split", () => {
  assert.equal(p99Min(6, 10), 360);
  assert.ok(p99Min(6, 10) > lagMin(6, 10));
  assert.equal(p99Min(7, 10), lagMin(7, 10));
  assert.ok(p99Min(7, 10) < p99Min(6, 10));
  assert.ok(isFresh(5, 10));
  assert.ok(!isFresh(1, 10));
});

test("the chips follow the steps and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let live = 1; live <= 10; live++) {
      const chips = redditVoteQueuesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
      assert.equal(chips[0]?.value, `${effectiveQueues(s, live)}`);
    }
    assert.ok(redditVoteQueuesChips(s, undefined).length >= 3);
  }
  assert.equal(redditVoteQueuesChips(0, 10)[2]?.value, "4 h");
  assert.equal(redditVoteQueuesChips(4, 10)[1]?.value, "3");
  assert.equal(redditVoteQueuesChips(4, 10)[2]?.value, "36 min");
  assert.equal(redditVoteQueuesChips(4, 3)[1]?.value, "10");
  assert.equal(redditVoteQueuesChips(6, 10).length, 4);
  assert.equal(redditVoteQueuesChips(6, 10)[3]?.value, "6 h");
  assert.equal(redditVoteQueuesChips(7, 10)[3]?.value, "36 min");
});

test("the def has 5 to 8 steps, short captions and the right id", () => {
  assert.equal(DEF.id, "reddit-vote-queues");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length && bangla.test(l.text.bn));
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
});
