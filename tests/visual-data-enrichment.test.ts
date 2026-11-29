import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-data-enrichment.ts";
import { dataEnrichmentChips } from "../lib/visuals/data-enrichment-chips.ts";
import {
  BATCH_MAX_MB,
  BATCH_MAX_REQUESTS,
  ROWS,
  SEED,
  badRows,
  batchRequests,
  callsPerRow,
  cellState,
  costText,
  fillRatePct,
  filledRows,
  rowsAsked,
  validRows,
} from "../lib/visuals/data-enrichment.ts";

test("the page's numbers: seed 42 and a batch of 100,000 requests or 256 MB", () => {
  assert.equal(SEED, 42);
  assert.equal(BATCH_MAX_REQUESTS, 100000);
  assert.equal(BATCH_MAX_MB, 256);
});

test("each source only gets the rows the earlier ones left empty", () => {
  assert.equal(rowsAsked(0), 100);
  assert.equal(rowsAsked(1), 40);
  assert.equal(rowsAsked(2), 20);
});

test("the aha: more sources fill more rows but add calls", () => {
  assert.deepEqual([1, 2, 3].map((n) => fillRatePct(n, 7)), [60, 80, 100]);
  assert.deepEqual([1, 2, 3].map((n) => callsPerRow(n, 7)), ["1.0", "1.4", "1.6"]);
  assert.deepEqual([1, 2, 3].map((n) => costText(n, 7)), ["$5.00", "$6.20", "$6.40"]);
});

test("validation: the model's bad rows are rejected, so valid rows stay below the fill", () => {
  assert.equal(badRows(3), 2);
  assert.equal(badRows(2), 0);
  assert.equal(validRows(3), 98);
  assert.equal(validRows(2), 80);
  assert.ok(validRows(3) < filledRows(3, 7));
});

test("the row grid matches the counts", () => {
  const count = (n: number, step: number, s: string) => Array.from({ length: ROWS }, (_, i) => cellState(i, n, step)).filter((c) => c === s).length;
  assert.equal(count(3, 4, "a"), 60);
  assert.equal(count(3, 4, "b"), 20);
  assert.equal(count(3, 4, "model"), 20);
  assert.equal(count(3, 7, "bad"), 2);
  assert.equal(count(1, 7, "empty"), 40);
  assert.equal(count(3, 1, "empty"), 100);
  assert.equal(batchRequests(3), 20);
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "data-enrichment");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every Text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 1, 2, 3]) {
      const chips = dataEnrichmentChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the slider", () => {
  assert.equal(dataEnrichmentChips(4, undefined)[0]?.value, "100%");
  assert.equal(dataEnrichmentChips(4, 1)[0]?.value, "60%");
  assert.equal(dataEnrichmentChips(4, 2)[1]?.value, "1.4");
  assert.equal(dataEnrichmentChips(5, 3)[1]?.value, "20 / 100000");
  assert.equal(dataEnrichmentChips(7, 3)[1]?.value, "98 / 100");
  assert.equal(dataEnrichmentChips(7, 2)[1]?.value, "80 / 100");
  assert.equal(dataEnrichmentChips(7, 3)[3]?.value, "$6.40");
});
