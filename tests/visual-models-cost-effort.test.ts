import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-models-cost-effort.ts";
import { modelsCostEffortChips } from "../lib/visuals/models-cost-effort-chips.ts";
import {
  barPx,
  baseCost,
  costUsd,
  effortFor,
  formatUsd,
  MAX_OUTPUT_TOKENS,
  PRICE,
  priceFor,
  ratioToSonnet,
  SIZES,
  tokensFor,
  WINDOW_TOKENS,
} from "../lib/visuals/models-cost-effort.ts";

const LAST = SIZES.length - 1;

test("prices are the page's per-MTok prices", () => {
  assert.deepEqual(PRICE.fable, { input: 8, output: 40 });
  assert.deepEqual(PRICE.opus, { input: 4, output: 20 });
  assert.deepEqual(PRICE.sonnet, { input: 2, output: 10 });
  assert.deepEqual(PRICE.haiku, { input: 0.1, output: 0.5 });
  assert.equal(WINDOW_TOKENS, 1_000_000);
});

test("the aha: Fable : Opus : Sonnet cost 4 : 2 : 1 at every task size", () => {
  for (let i = 0; i < SIZES.length; i++) {
    assert.equal(ratioToSonnet("fable", i), 4);
    assert.equal(ratioToSonnet("opus", i), 2);
    assert.equal(ratioToSonnet("sonnet", i), 1);
  }
});

test("cost = input/1M x input price + output/1M x output price", () => {
  assert.equal(tokensFor(LAST).total, 1_000_000);
  assert.ok(tokensFor(LAST).output <= MAX_OUTPUT_TOKENS);
  assert.equal(formatUsd(costUsd("sonnet", LAST)), "$2.80");
  assert.equal(formatUsd(costUsd("fable", LAST)), "$11.20");
  assert.equal(formatUsd(costUsd("opus", LAST)), "$5.60");
});

test("Haiku price rises over 100,000 prompt tokens", () => {
  assert.deepEqual(priceFor("haiku", 2), PRICE.haiku);
  assert.deepEqual(priceFor("haiku", 3), { input: 0.5, output: 2.5 });
  assert.equal(ratioToSonnet("haiku", 0), 0.05);
  assert.equal(ratioToSonnet("haiku", LAST), 0.25);
  assert.ok(baseCost("haiku", 3) > baseCost("haiku", 2) * 2);
});

test("effort is medium until step 5, high at 5, max at 6; effort raises cost", () => {
  assert.equal(effortFor(0), "medium");
  assert.equal(effortFor(4), "medium");
  assert.equal(effortFor(5), "high");
  assert.equal(effortFor(6), "max");
  assert.ok(costUsd("opus", 2, "max") > costUsd("opus", 2, "high"));
  assert.ok(costUsd("opus", 2, "high") > costUsd("opus", 2, "medium"));
  assert.equal(barPx("fable", 2, "medium").extra, 0);
  assert.ok(barPx("fable", 2, "max").extra > 0);
});

test("the Fable bar at max effort fits under the price pill (under 200 px)", () => {
  for (let i = 0; i < SIZES.length; i++) {
    const b = barPx("fable", i, "max");
    assert.ok(b.base + b.extra < 200);
  }
});

test("chips follow the step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...SIZES.map((_, i) => i)]) {
      const chips = modelsCostEffortChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(modelsCostEffortChips(0, 0)[0]?.value, "1M tok");
  assert.equal(modelsCostEffortChips(2, LAST)[0]?.value, "1M tok");
  assert.equal(modelsCostEffortChips(2, LAST)[1]?.value, "$2.80");
  assert.equal(modelsCostEffortChips(2, LAST)[2]?.value, "$11.20");
  assert.notEqual(modelsCostEffortChips(2, 0)[1]?.value, modelsCostEffortChips(2, LAST)[1]?.value);
  assert.equal(modelsCostEffortChips(6, 2).at(-1)?.value, "max");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "models-cost-effort");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every Bangla text has Bangla letters", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
