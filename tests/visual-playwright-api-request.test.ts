import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-playwright-api-request.ts";
import { playwrightApiRequestChips } from "../lib/visuals/playwright-api-request-chips.ts";
import { STATUSES, isOk, parseLive, statusText, throwsOnStatus } from "../lib/visuals/playwright-api-request.ts";

test("ok() is true exactly for 200..299", () => {
  assert.equal(isOk(200), true);
  assert.equal(isOk(201), true);
  assert.equal(isOk(299), true);
  assert.equal(isOk(300), false);
  assert.equal(isOk(404), false);
  assert.equal(isOk(500), false);
});

test("the aha: a 404 returns a response unless failOnStatusCode is on", () => {
  assert.equal(throwsOnStatus(404, false), false);
  assert.equal(throwsOnStatus(404, true), true);
  assert.equal(throwsOnStatus(500, true), true);
  assert.equal(throwsOnStatus(500, false), false);
});

test("failOnStatusCode does not throw on 2xx or 3xx", () => {
  for (const s of [200, 201, 204, 301, 302, 399]) assert.equal(throwsOnStatus(s, true), false);
  for (const s of [400, 404, 500]) assert.equal(throwsOnStatus(s, true), true);
});

test("parseLive falls back to 200 and off", () => {
  assert.deepEqual(parseLive(undefined), { status: 200, fail: false });
  assert.deepEqual(parseLive({ status: 404, fail: true }), { status: 404, fail: true });
  assert.deepEqual(parseLive({ status: 999, fail: "x" }), { status: 200, fail: false });
});

test("every status has a name that starts with its code", () => {
  for (const s of STATUSES) {
    assert.ok(statusText(s).en.startsWith(`${s}`));
    assert.ok(statusText(s).bn.startsWith(`${s}`));
  }
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "playwright-api-request");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn items point at steps in range", () => {
  const items = DEF.learn ?? [];
  assert.ok(items.length >= 3 && items.length <= 5);
  for (const l of items) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const status of STATUSES) {
      for (const fail of [false, true]) {
        const chips = playwrightApiRequestChips(s, { status, fail });
        assert.ok(chips.length >= 2 && chips.length <= 4);
        for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
      }
    }
    assert.ok(playwrightApiRequestChips(s, undefined).length >= 2);
  }
});

test("chips follow the control: 404 with the option off or on", () => {
  const off = playwrightApiRequestChips(7, { status: 404, fail: false });
  assert.deepEqual(off.map((c) => c.value), ["404", "false", "off", "false"]);
  const on = playwrightApiRequestChips(7, { status: 404, fail: true });
  assert.deepEqual(on.map((c) => c.value), ["—", "—", "on", "true"]);
  const good = playwrightApiRequestChips(7, { status: 201, fail: true });
  assert.deepEqual(good.map((c) => c.value), ["201", "true", "on", "false"]);
});

test("nothing is known before the response step", () => {
  const early = playwrightApiRequestChips(1, { status: 404, fail: true });
  assert.equal(early[0]?.value, "—");
  assert.equal(early[3]?.value, "—");
  assert.equal(playwrightApiRequestChips(3, { status: 200, fail: false })[1]?.value, "—");
});
