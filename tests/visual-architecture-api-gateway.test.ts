import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-architecture-api-gateway.ts";
import { architectureApiGatewayChips } from "../lib/visuals/architecture-api-gateway-chips.ts";
import { CALLS_WITHOUT_GATEWAY, CALLS_WITH_GATEWAY, SERVICE_IDS, TIMEOUT_MS, pageMs, sceneFor, sectionsAnswered } from "../lib/visuals/architecture-api-gateway.ts";

test("one client call with a gateway, four without", () => {
  assert.equal(CALLS_WITH_GATEWAY, 1);
  assert.equal(CALLS_WITHOUT_GATEWAY, 4);
  assert.equal(SERVICE_IDS.length, 4);
});

test("calls run in parallel: the page waits for the slowest service", () => {
  assert.equal(pageMs(false, true), 120);
  assert.equal(pageMs(false, false), 120);
});

test("the aha: slow payment with a timeout gives 3 of 4 sections at 1000 ms", () => {
  assert.equal(sectionsAnswered(true, true), 3);
  assert.equal(pageMs(true, true), TIMEOUT_MS);
  const s = sceneFor(5, true);
  assert.equal(s.status.payment, "timedOut");
  assert.equal(s.responded, true);
  assert.equal(s.sections, 3);
});

test("without a timeout the page waits for the slow service", () => {
  assert.equal(pageMs(true, false), 3000);
  assert.equal(sectionsAnswered(true, false), 4);
  const s = sceneFor(6, false);
  assert.equal(s.waiting, true);
  assert.equal(s.responded, false);
});

test("the scene grows with the step", () => {
  assert.equal(sceneFor(0, true).tokenChecked, false);
  assert.equal(sceneFor(1, true).tokenChecked, true);
  assert.equal(sceneFor(2, true).fannedOut, true);
  assert.equal(sceneFor(3, true).joined, 4);
  assert.equal(sceneFor(4, true).responded, true);
  assert.equal(sceneFor(4, true).pageMs, 120);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "architecture-api-gateway");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every Bangla text has a Bangla letter", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(/[\u0980-\u09FF]/.test(t.bn), t.bn);
});

test("chips follow the timeout switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = architectureApiGatewayChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(architectureApiGatewayChips(0, undefined)[0]?.value, "1 / 4");
  const on = architectureApiGatewayChips(5, true);
  const off = architectureApiGatewayChips(5, false);
  assert.equal(on[1]?.value, "3 / 4");
  assert.equal(on[2]?.value, "1000 ms");
  assert.equal(off[1]?.value, "4 / 4");
  assert.equal(off[2]?.value, "3000 ms");
  assert.equal(architectureApiGatewayChips(4, true)[2]?.value, "120 ms");
});
