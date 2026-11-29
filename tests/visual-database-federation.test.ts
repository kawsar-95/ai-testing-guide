import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-database-federation.ts";
import { databaseFederationChips } from "../lib/visuals/database-federation-chips.ts";
import { AREAS, DOWN_AREA, PAGE_IDS, areasDown, areasFor, databasesTotal, databasesTouched, isSplit, pageWorks, queriesSent, queryCount } from "../lib/visuals/database-federation.ts";

test("the page's example has three areas and the split starts at step 1", () => {
  assert.deepEqual(AREAS, ["students", "courses", "payments"]);
  assert.equal(isSplit(0), false);
  assert.equal(isSplit(1), true);
  assert.equal(databasesTotal(0), 1);
  assert.equal(databasesTotal(1), 3);
});

test("the aha: my invoices is 1 query before the split and 2 after; the course page stays at 1", () => {
  assert.equal(queryCount(0, "invoices"), 1);
  assert.equal(queryCount(4, "invoices"), 2);
  assert.equal(queryCount(4, "course"), 1);
  assert.deepEqual(areasFor("invoices"), ["payments", "courses"]);
  assert.deepEqual(areasFor("course"), ["courses"]);
});

test("queries sent grow with the steps and end at the total", () => {
  for (const page of PAGE_IDS) {
    let last = 0;
    for (let s = 0; s < 8; s++) {
      assert.ok(queriesSent(s, page) >= last);
      last = queriesSent(s, page);
    }
    assert.equal(queriesSent(7, page), queryCount(7, page));
  }
  assert.equal(queriesSent(3, "invoices"), 1);
});

test("databases touched never exceed the databases that exist", () => {
  for (const page of PAGE_IDS) for (let s = 0; s < 8; s++) assert.ok(databasesTouched(s, page) <= databasesTotal(s));
});

test("one area down: the course page works, my invoices fails", () => {
  assert.equal(areasDown(6), 0);
  assert.equal(areasDown(7), 1);
  assert.equal(pageWorks("course", DOWN_AREA), true);
  assert.equal(pageWorks("invoices", DOWN_AREA), false);
  assert.equal(pageWorks("invoices", null), true);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "database-federation");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips follow the page switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "course", "invoices"]) {
      const chips = databaseFederationChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(databaseFederationChips(0, "invoices")[0]?.value, "1");
  assert.equal(databaseFederationChips(4, "invoices")[0]?.value, "2");
  assert.equal(databaseFederationChips(4, "course")[0]?.value, "1");
  assert.equal(databaseFederationChips(4, undefined)[1]?.value, "2 / 3");
  assert.equal(databaseFederationChips(4, "course")[1]?.value, "1 / 3");
});

test("the last step shows the area down and whether the page works", () => {
  const inv = databaseFederationChips(7, "invoices");
  const course = databaseFederationChips(7, "course");
  assert.equal(inv.length, 4);
  assert.equal(inv[2]?.value, "1 / 3");
  assert.equal(inv[3]?.value, "DOWN");
  assert.equal(course[3]?.value, "OK");
  assert.equal(databaseFederationChips(6, "course")[2]?.value, "1 / 2");
});
