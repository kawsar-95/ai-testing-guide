import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-esb.ts";
import { esbChips } from "../lib/visuals/esb-chips.ts";
import { appsAffected, busLinks, clampApps, directLinks, layoutAt, linksSaved, linksShown, MAX_APPS, MIN_APPS, newAppDirectLinks, pairs, ringPoint, targetApp } from "../lib/visuals/esb.ts";

test("the aha: 8 apps need 28 direct links but only 8 through the bus", () => {
  assert.equal(directLinks(8), 28);
  assert.equal(busLinks(8), 8);
  assert.equal(linksSaved(8), 20);
  assert.equal(directLinks(3), 3);
  assert.equal(linksSaved(3), 0);
});

test("the pairs list has n(n-1)/2 entries for every app count", () => {
  for (let n = MIN_APPS; n <= MAX_APPS; n++) assert.equal(pairs(n).length, directLinks(n));
});

test("a new app adds n-1 direct links, or 1 through the bus", () => {
  assert.equal(newAppDirectLinks(8), 7);
  assert.equal(appsAffected(8), 8);
});

test("the layout goes from none to direct to bus; links shown follow it", () => {
  assert.equal(layoutAt(0), "none");
  assert.equal(layoutAt(2), "direct");
  assert.equal(layoutAt(3), "bus");
  assert.equal(linksShown(0, 8), 0);
  assert.equal(linksShown(1, 8), 28);
  assert.equal(linksShown(3, 8), 8);
});

test("clampApps keeps the slider value in 3..8 and the target differs from the source", () => {
  assert.equal(clampApps(1), 3);
  assert.equal(clampApps(20), 8);
  assert.equal(clampApps("x"), 8);
  for (let n = MIN_APPS; n <= MAX_APPS; n++) assert.ok(targetApp(n) !== 0 && targetApp(n) < n);
});

test("ring points have at most 2 decimals", () => {
  for (let i = 0; i < 8; i++) {
    const p = ringPoint(i, 8);
    assert.equal(p.x, Math.round(p.x * 100) / 100);
    assert.equal(p.y, Math.round(p.y * 100) / 100);
  }
});

test("the esb def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "esb");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 48);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 3, 4, 5, 6, 7, 8]) {
      const chips = esbChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the slider", () => {
  assert.equal(esbChips(0, 8)[0]?.value, "8");
  assert.equal(esbChips(1, 8)[1]?.value, "28");
  assert.equal(esbChips(1, 4)[1]?.value, "6");
  assert.equal(esbChips(3, 8)[0]?.value, "28");
  assert.equal(esbChips(3, 8)[1]?.value, "8");
  assert.equal(esbChips(3, 8)[2]?.value, "20");
  assert.equal(esbChips(6, 8)[1]?.value, "1");
  assert.equal(esbChips(7, 5)[2]?.value, "5 / 5");
});
