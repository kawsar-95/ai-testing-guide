import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-n-tier.ts";
import { nTierChips } from "../lib/visuals/n-tier-chips.ts";
import { HOP_MS, couplings, hops, hopsSoFar, latencyMs, pathFor, reachedCount, visited } from "../lib/visuals/n-tier.ts";

const BN = /[\u0980-\u09FF]/;

test("strict goes through all three tiers, relaxed skips the middle tier", () => {
  assert.deepEqual(pathFor("strict"), ["web", "middle", "data"]);
  assert.deepEqual(pathFor("relaxed"), ["web", "data"]);
});

test("the aha: relaxed saves a hop but adds a coupling", () => {
  assert.equal(hops("strict"), 2);
  assert.equal(hops("relaxed"), 1);
  assert.equal(couplings("strict"), 1);
  assert.equal(couplings("relaxed"), 2);
  assert.ok(latencyMs("relaxed") < latencyMs("strict"));
  assert.ok(couplings("relaxed") > couplings("strict"));
});

test("latency is hops times the example 20 ms", () => {
  assert.equal(HOP_MS, 20);
  assert.equal(latencyMs("strict"), 40);
  assert.equal(latencyMs("relaxed"), 20);
});

test("progress grows with the step and ends at the totals", () => {
  for (const mode of ["strict", "relaxed"] as const) {
    let last = 0;
    for (let s = 0; s <= 6; s++) {
      assert.ok(reachedCount(s, mode) >= last);
      last = reachedCount(s, mode);
    }
    assert.equal(hopsSoFar(6, mode), hops(mode));
  }
  assert.deepEqual(visited(1, "strict"), ["web", "middle"]);
  assert.deepEqual(visited(1, "relaxed"), ["web", "data"]);
});

test("the n-tier def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "n-tier");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(t.en && BN.test(t.bn), t.en);
});

test("the chips follow the model switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "strict", "relaxed"]) {
      const chips = nTierChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && BN.test(c.label.bn) && c.value);
    }
  }
  assert.equal(nTierChips(0, undefined)[0]?.value, "2");
  assert.equal(nTierChips(0, "strict")[1]?.value, "40 ms");
  assert.equal(nTierChips(0, "relaxed")[0]?.value, "1");
  assert.equal(nTierChips(0, "relaxed")[1]?.value, "20 ms");
});

test("couplings chip appears from the skip step and follows the switch", () => {
  assert.equal(nTierChips(3, "strict").length, 2);
  assert.equal(nTierChips(4, "strict")[2]?.value, "1");
  assert.equal(nTierChips(6, "relaxed")[2]?.value, "2");
});
