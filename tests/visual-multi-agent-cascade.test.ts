import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-multi-agent-cascade.ts";
import { multiAgentCascadeChips } from "../lib/visuals/multi-agent-cascade-chips.ts";
import {
  FAKE_ID,
  MULTI,
  SINGLE,
  agentsRun,
  badClaimLive,
  defectsCaught,
  missingSources,
  published,
  receivedByWriter,
  researcherList,
  tokenRatio,
  verdict,
  writerCites,
} from "../lib/visuals/multi-agent-cascade.ts";

test("the page's cost numbers: 4200 vs 1100 tokens, about 3.8 times", () => {
  assert.equal(MULTI.tokens, 4200);
  assert.equal(SINGLE.tokens, 1100);
  assert.equal(MULTI.quality, 0.88);
  assert.equal(SINGLE.quality, 0.84);
  assert.equal(tokenRatio(), 3.8);
});

test("the reviewer's rule names a source id that is not in the list", () => {
  assert.deepEqual(missingSources(["S1", "S2"]), []);
  assert.deepEqual(missingSources(["S1", FAKE_ID]), [FAKE_ID]);
});

test("the handoff contract holds while the defect slips through", () => {
  assert.equal(researcherList(2).length, 3);
  assert.equal(researcherList(3).length, 4);
  assert.equal(receivedByWriter(3), researcherList(3).length);
  assert.ok(writerCites(4).includes(FAKE_ID));
  assert.ok(!writerCites(2).includes(FAKE_ID));
});

test("the aha: check on rejects and blocks, check off passes and the fake claim goes live", () => {
  assert.equal(verdict(5, true), "reject");
  assert.equal(verdict(5, false), "pass");
  assert.equal(verdict(4, true), null);
  assert.equal(published(6, true), false);
  assert.equal(published(6, false), true);
  assert.equal(badClaimLive(6, true), false);
  assert.equal(badClaimLive(6, false), true);
  assert.equal(defectsCaught(7, true), 1);
  assert.equal(defectsCaught(7, false), 0);
});

test("the publisher runs only when the draft passes", () => {
  assert.equal(agentsRun(0, true), 1);
  assert.equal(agentsRun(5, true), 3);
  assert.equal(agentsRun(6, true), 3);
  assert.equal(agentsRun(6, false), 4);
});

test("the chips follow the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = multiAgentCascadeChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4, `step ${s}`);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(multiAgentCascadeChips(0, undefined)[0]?.value, "3 / 3");
  assert.equal(multiAgentCascadeChips(4, true)[0]?.value, "3 / 4");
});

test("the defects and bad-claim chips change with the switch", () => {
  const on = multiAgentCascadeChips(6, true);
  const off = multiAgentCascadeChips(6, false);
  assert.equal(on.find((c) => c.label.en === "Defects caught")?.value, "1 / 1");
  assert.equal(off.find((c) => c.label.en === "Defects caught")?.value, "0 / 1");
  assert.equal(on.find((c) => c.label.en === "Bad claims live")?.value, "0");
  assert.equal(off.find((c) => c.label.en === "Bad claims live")?.value, "1");
  assert.equal(multiAgentCascadeChips(7, true).find((c) => c.label.en.startsWith("Tokens"))?.value, "4200 vs 1100");
});

test("the def has 5 to 8 steps, the right id, captions of 40 words or fewer", () => {
  assert.equal(DEF.id, "multi-agent-cascade");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(((s.changed ?? [])?.length ?? 0) >= 1 && ((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("learn items point at real steps and every text has Bangla letters", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...learn.map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
