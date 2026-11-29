import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-episodic-memory.ts";
import { episodicMemoryChips } from "../lib/visuals/episodic-memory-chips.ts";
import { ageOf, bestScore, crossoverDays, DECAY, DEFAULT_DAYS, K, MAX_DAYS, partsOf, promptIds, ranked, savedCount } from "../lib/visuals/episodic-memory.ts";

test("a score is relevance + recency + importance", () => {
  const p = partsOf("networkWait", 3);
  assert.equal(p.relevance, 0.9);
  assert.equal(p.importance, 0.8);
  assert.equal(p.recency, 0.86);
  assert.equal(p.score, 2.56);
  assert.equal(DECAY, 0.95);
});

test("recency falls as the episode gets older", () => {
  let last = Infinity;
  for (let d = 0; d <= MAX_DAYS; d++) {
    const r = partsOf("networkWait", d).recency;
    assert.ok(r <= last);
    last = r;
  }
  assert.equal(partsOf("networkWait", 0).recency, 1);
});

test("the aha: the network-wait episode wins at 3 days, the Wednesday one wins when it is older", () => {
  assert.deepEqual(promptIds(5, DEFAULT_DAYS), ["networkWait"]);
  assert.deepEqual(promptIds(5, 60), ["otherFile"]);
  assert.equal(ageOf("otherFile", 60), 1);
  assert.equal(ageOf("networkWait", 60), 60);
});

test("the crossover is at 16 days, as the last step says", () => {
  assert.equal(crossoverDays(), 16);
  assert.equal(ranked(6, 15)[0], "networkWait");
  assert.equal(ranked(6, 16)[0], "otherFile");
  assert.ok(DEF.steps[6]!.body.en.includes(`${crossoverDays()} days`));
});

test("the log fills as the steps go and k = 1 episode goes to the prompt", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(savedCount), [0, 0, 2, 3, 3]);
  assert.equal(K, 1);
  assert.deepEqual(promptIds(4, 3), []);
  assert.equal(promptIds(5, 3).length, 1);
  assert.equal(bestScore(5, 3), 2.56);
});

test("the DEF has 5 to 8 steps with the right id, short captions and in-range learn steps", () => {
  assert.equal(DEF.id, "episodic-memory");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.length > 0 && /[\u0980-\u09FF]/.test(s.body.bn));
    assert.ok((s.changed?.length ?? 0) >= 1 && (s.changed?.length ?? 0) <= 2);
  }
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 3, 16, 60]) {
      const chips = episodicMemoryChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the slider", () => {
  const at3 = episodicMemoryChips(6, 3);
  const at30 = episodicMemoryChips(6, 30);
  assert.equal(at3[0]?.value, "3");
  assert.equal(at3[1]?.value, "3 d");
  assert.equal(at30[1]?.value, "30 d");
  assert.equal(at3[2]?.value, "2.56");
  assert.equal(at30[2]?.value, "2.15");
  assert.equal(at3[3]?.value, "1 / 1");
  assert.equal(episodicMemoryChips(0, undefined).length, 2);
});
