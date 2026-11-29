import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-blast-radius.ts";
import { blastRadiusChips } from "../lib/visuals/blast-radius-chips.ts";
import { CALLERS, CALLER_LIST, CATEGORIES, ENDPOINTS, ENDPOINT_PAGES, PAGES, callersAt, capForStep, endpointsAt, itemsAt, pagesAt, scenariosAt, shownDepth } from "../lib/visuals/blast-radius.ts";

test("the page's chain is 3 callers, 3 endpoints, 5 pages", () => {
  assert.equal(CALLERS, 3);
  assert.equal(ENDPOINTS, 3);
  assert.equal(PAGES, 5);
  assert.equal(CATEGORIES, 6);
  assert.equal(ENDPOINT_PAGES.flat().length, PAGES);
  assert.equal(new Set(ENDPOINT_PAGES.flat()).size, PAGES);
});

test("the aha: Payment and Withdraw are callers whose code did not change", () => {
  const unchanged = CALLER_LIST.filter((c) => c.unchanged).map((c) => c.id);
  assert.deepEqual(unchanged, ["payment", "withdraw"]);
  assert.equal(callersAt(1), 3);
});

test("each hop reaches more of the tree", () => {
  assert.deepEqual([0, 1, 2, 3].map(callersAt), [0, 3, 3, 3]);
  assert.deepEqual([0, 1, 2, 3].map(endpointsAt), [0, 0, 3, 3]);
  assert.deepEqual([0, 1, 2, 3].map(pagesAt), [0, 0, 0, 5]);
  assert.deepEqual([0, 1, 2, 3].map((d) => itemsAt(4, d)), [1, 4, 7, 12]);
});

test("scenarios are items x 6", () => {
  assert.equal(scenariosAt(6, 3), 13 * 6);
  assert.equal(scenariosAt(4, 3), 12 * 6);
  assert.ok(scenariosAt(6, 0) < scenariosAt(6, 3));
});

test("the step limits the depth the slider can show", () => {
  assert.equal(capForStep(1), 0);
  assert.equal(shownDepth(2, 3), 1);
  assert.equal(shownDepth(4, 3), 3);
  assert.equal(shownDepth(4, undefined), 3);
  assert.equal(shownDepth(7, 0), 0);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "blast-radius");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn && /[\u0980-\u09FF]/.test(s.body.bn));
    assert.ok((s.changed?.length ?? 0) <= 2);
  }
});

test("learn steps are inside the step range", () => {
  assert.ok(DEF.learn && DEF.learn.length >= 3 && DEF.learn.length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, 0, 1, 2, 3]) {
      const chips = blastRadiusChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && /[\u0980-\u09FF]/.test(c.label.bn) && c.value);
    }
  }
});

test("chips follow the slider", () => {
  assert.equal(blastRadiusChips(4, 3)[2]?.value, "5 / 5");
  assert.equal(blastRadiusChips(4, 2)[2]?.value, "0 / 5");
  assert.equal(blastRadiusChips(4, 1)[0]?.value, "3 / 3");
  assert.equal(blastRadiusChips(6, 3)[3]?.value, "78");
  assert.equal(blastRadiusChips(6, 0)[3]?.value, "12");
});
