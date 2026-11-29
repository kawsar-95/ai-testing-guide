import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-web-app-security-proxy.ts";
import { webAppSecurityProxyChips } from "../lib/visuals/web-app-security-proxy-chips.ts";
import { OTHER_ORDER, OWN_ORDER, answer, ownerCheckOn, requestOrder, sceneFor, showsResult } from "../lib/visuals/web-app-security-proxy.ts";

test("the aha: the same edited request gets 200 with foreign data off, 403 on", () => {
  const off = answer(OTHER_ORDER, false);
  const on = answer(OTHER_ORDER, true);
  assert.equal(off.status, 200);
  assert.equal(off.foreignRows, 1);
  assert.equal(on.status, 403);
  assert.equal(on.foreignRows, 0);
});

test("the own order is answered either way", () => {
  assert.equal(answer(OWN_ORDER, false).status, 200);
  assert.equal(answer(OWN_ORDER, true).status, 200);
  assert.equal(answer(OWN_ORDER, true).foreignRows, 0);
});

test("the ID is edited at step 2 and stays edited", () => {
  assert.equal(requestOrder(0), OWN_ORDER);
  assert.equal(requestOrder(1), OWN_ORDER);
  assert.equal(requestOrder(2), OTHER_ORDER);
  assert.equal(requestOrder(6), OTHER_ORDER);
  assert.equal(OTHER_ORDER, 1002);
});

test("untouched, the owner check turns on at step 5; the switch wins", () => {
  assert.equal(ownerCheckOn(4, undefined), false);
  assert.equal(ownerCheckOn(5, undefined), true);
  assert.equal(ownerCheckOn(4, true), true);
  assert.equal(ownerCheckOn(6, false), false);
});

test("the story shows a leak at step 4 and a refusal at step 6", () => {
  assert.ok(showsResult(4) && showsResult(6) && !showsResult(5));
  assert.equal(sceneFor(4, undefined).status, 200);
  assert.equal(sceneFor(4, undefined).foreignRows, 1);
  assert.equal(sceneFor(6, undefined).status, 403);
  assert.equal(sceneFor(6, undefined).foreignRows, 0);
});

test("the chips follow the switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = webAppSecurityProxyChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  const value = (s: number, live: unknown, i: number) => webAppSecurityProxyChips(s, live)[i]?.value;
  assert.equal(value(0, undefined, 0), "1001");
  assert.equal(value(4, false, 0), "1002");
  assert.equal(value(4, false, 1), "200");
  assert.equal(value(4, false, 2), "1");
  assert.equal(value(4, false, 3), "0");
  assert.equal(value(4, true, 1), "403");
  assert.equal(value(4, true, 2), "0");
  assert.equal(value(4, true, 3), "1");
  assert.equal(value(6, undefined, 1), "403");
});

test("the last step shows the owner check fixes 1 of 3 flaws", () => {
  const chips = webAppSecurityProxyChips(7, undefined);
  assert.equal(chips[0]?.value, "3");
  assert.equal(chips[1]?.value, "1 / 3");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "web-app-security-proxy");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.bn);
});
