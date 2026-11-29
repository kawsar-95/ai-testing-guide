import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-typescript-strict-checks.ts";
import { typescriptStrictChecksChips } from "../lib/visuals/typescript-strict-checks-chips.ts";
import { LAST_STEP, codeFor, crashesFor, errorsFor, runResult, sceneFor, variantFor, verdictFor } from "../lib/visuals/typescript-strict-checks.ts";

test("the aha: deleting the null check is an error with strict on, silent with strict off", () => {
  assert.equal(errorsFor("noCheck", true), 1);
  assert.equal(errorsFor("noCheck", false), 0);
  assert.equal(verdictFor(5, true), "caught");
  assert.equal(verdictFor(5, false), "late");
});

test("node crashes the same way whatever the strict flag is", () => {
  assert.equal(crashesFor("noCheck"), 1);
  assert.equal(runResult("noCheck"), "crash");
  assert.equal(sceneFor(5, true).crashes, sceneFor(5, false).crashes);
});

test("a bad role is a tsc error with strict on or off, and node still runs it", () => {
  assert.equal(errorsFor("badRole", true), 1);
  assert.equal(errorsFor("badRole", false), 1);
  assert.equal(runResult("badRole"), "wrong");
  assert.equal(crashesFor("badRole"), 0);
});

test("the clean file and the narrowed file have no errors and no crashes", () => {
  for (const v of ["clean", "narrowed"] as const) {
    assert.equal(errorsFor(v, true), 0);
    assert.equal(crashesFor(v), 0);
    assert.equal(runResult(v), "ok");
  }
  assert.equal(variantFor(6), "narrowed");
});

test("any is not checked: no error even with strict on", () => {
  assert.equal(variantFor(LAST_STEP), "any");
  assert.equal(errorsFor("any", true), 0);
  assert.equal(verdictFor(LAST_STEP, true), "unchecked");
});

test("nothing has run before step 3, and every step has a code excerpt", () => {
  for (let s = 0; s < 3; s++) {
    assert.equal(sceneFor(s, true).ran, false);
    assert.equal(sceneFor(s, true).errors, 0);
  }
  for (let s = 0; s <= LAST_STEP; s++) {
    const c = codeFor(s);
    assert.ok(c.lines.length >= 1 && c.hot < c.lines.length);
  }
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "typescript-strict-checks");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, LAST_STEP + 1);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every def text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.match(l.text.bn, bangla);
  }
  for (const s of DEF.steps) {
    assert.match(s.title.bn, bangla);
    assert.match(s.body.bn, bangla);
    for (const c of s.changed ?? []) assert.match(c.text.bn, bangla);
  }
  assert.match(DEF.recap.bn, bangla);
});

test("the chips follow the strict switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = typescriptStrictChecksChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(typescriptStrictChecksChips(5, undefined)[0]?.value, "1");
  assert.equal(typescriptStrictChecksChips(5, true)[0]?.value, "1");
  assert.equal(typescriptStrictChecksChips(5, false)[0]?.value, "0");
  assert.equal(typescriptStrictChecksChips(5, false)[1]?.value, "1");
  assert.equal(typescriptStrictChecksChips(5, true)[2]?.value, "1 / 1");
  assert.equal(typescriptStrictChecksChips(5, false)[2]?.value, "0 / 1");
  assert.equal(typescriptStrictChecksChips(6, true)[1]?.value, "0");
});
