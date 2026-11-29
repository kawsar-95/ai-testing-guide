import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-hallucination-three-checks.ts";
import { hallucinationThreeChecksChips } from "../lib/visuals/hallucination-three-checks-chips.ts";
import {
  CLAIMS,
  TEMPERATURES,
  TOTAL_CLAIMS,
  agreement,
  distinct,
  failures,
  missedByConsistency,
  samples,
  supportedClaims,
} from "../lib/visuals/hallucination-three-checks.ts";

test("faithfulness is supported claims over all claims: 1 of 3", () => {
  assert.equal(TOTAL_CLAIMS, 3);
  assert.equal(supportedClaims(), 1);
});

test("the aha: a claim repeated every time passes self-consistency at every temperature but fails the external check", () => {
  for (const t of TEMPERATURES) {
    assert.deepEqual(samples(2, t), [9, 9, 9, 9, 9]);
    assert.equal(distinct(samples(2, t)), 1);
    assert.equal(agreement(samples(2, t)), 1);
    assert.ok(missedByConsistency(t).includes(2));
  }
  assert.equal(failures(0.7).external, 3);
});

test("the three failure counts are kept apart", () => {
  assert.deepEqual(failures(0), { grounding: 2, external: 3, consistency: 0 });
  assert.deepEqual(failures(0.7), { grounding: 2, external: 3, consistency: 1 });
  assert.deepEqual(failures(1), { grounding: 2, external: 3, consistency: 1 });
});

test("a higher temperature gives a wider spread of samples", () => {
  const spread = TEMPERATURES.map((t) => distinct(samples(3, t)));
  assert.deepEqual(spread, [1, 3, 4]);
  assert.ok(agreement(samples(3, 1)) < agreement(samples(3, 0.7)));
  assert.ok(agreement(samples(3, 0.7)) < 0.8);
});

test("a stale context passes grounding but fails the external check (claim 1)", () => {
  const c1 = CLAIMS[0];
  assert.ok(c1);
  assert.equal(c1.said, c1.context);
  assert.notEqual(c1.said, c1.live);
});

test("the DEF has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "hallucination-three-checks");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(((s.changed ?? [])?.length ?? 0) >= 1 && ((s.changed ?? [])?.length ?? 0) <= 2);
  }
});

test("every DEF text has Bangla letters in bn", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/, t.en);
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every temperature, and follow it", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...TEMPERATURES]) {
      const chips = hallucinationThreeChecksChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  const at = (step: number, live: unknown, label: string) => hallucinationThreeChecksChips(step, live).find((c) => c.label.en === label)?.value;
  assert.equal(at(1, 0, "Temperature"), "0");
  assert.equal(at(1, undefined, "Temperature"), "0.7");
  assert.equal(at(1, 1, "Supported"), "1 / 3");
  assert.equal(at(4, 0, "Distinct answers"), "1 / 5");
  assert.equal(at(4, 0.7, "Distinct answers"), "3 / 5");
  assert.equal(at(4, 1, "Distinct answers"), "4 / 5");
  assert.equal(at(6, 0, "Failures"), "2 · 3 · 0");
  assert.equal(at(6, 1, "Failures"), "2 · 3 · 1");
});
