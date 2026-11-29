import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-nextjs-server-client.ts";
import { nextjsServerClientChips } from "../lib/visuals/nextjs-server-client-chips.ts";
import { BUTTONS, CLIENT_FILE_KB, IMPORTS_KB, SECRETS_EXPOSED, bundleKb, bundleKbAt, cartCountAt, hydratedAt, interactiveAt } from "../lib/visuals/nextjs-server-client.ts";

test("a Server Component adds 0 to the bundle, a client file adds itself plus its imports", () => {
  assert.equal(bundleKb(false), 0);
  assert.equal(bundleKb(true), CLIENT_FILE_KB + IMPORTS_KB);
  assert.equal(bundleKb(true), 55);
});

test("the bundle is empty until it loads at step 3", () => {
  assert.equal(bundleKbAt(2, true), 0);
  assert.equal(bundleKbAt(3, true), 55);
  assert.equal(bundleKbAt(6, false), 0);
});

test("the aha: the button is live only after hydration, and only for a client file", () => {
  assert.equal(hydratedAt(3, true), false);
  assert.equal(hydratedAt(4, true), true);
  assert.equal(hydratedAt(6, false), false);
  assert.equal(interactiveAt(4, true), BUTTONS);
  assert.equal(interactiveAt(6, false), 0);
});

test("a click changes the count only on a hydrated button", () => {
  assert.equal(cartCountAt(4, true), 0);
  assert.equal(cartCountAt(5, true), 1);
  assert.equal(cartCountAt(5, false), 0);
});

test("no secrets reach the client", () => {
  assert.equal(SECRETS_EXPOSED, 0);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "nextjs-server-client");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every Text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  for (const l of DEF.learn ?? []) assert.ok(bangla.test(l.text.bn));
  assert.ok(bangla.test(DEF.recap.bn));
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, true, false]) {
      const chips = nextjsServerClientChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the switch", () => {
  assert.equal(nextjsServerClientChips(4, undefined)[0]?.value, "55 KB");
  assert.equal(nextjsServerClientChips(4, true)[1]?.value, "1 / 1");
  assert.equal(nextjsServerClientChips(4, false)[0]?.value, "0 KB");
  assert.equal(nextjsServerClientChips(4, false)[1]?.value, "0 / 1");
  assert.equal(nextjsServerClientChips(2, true)[1]?.value, "0 / 1");
  assert.equal(nextjsServerClientChips(6, true)[2]?.value, "0");
});
