import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-node-express-request.ts";
import { nodeExpressRequestChips } from "../lib/visuals/node-express-request-chips.ts";
import { TOTAL_MIDDLEWARE, bodyValue, parseLive, sceneFor, statusLabel } from "../lib/visuals/node-express-request.ts";

const LIVES = [undefined, { callsNext: true, typeMatches: true }, { callsNext: false, typeMatches: true }, { callsNext: true, typeMatches: false }, { callsNext: false, typeMatches: false }];

test("the aha: with next() the request reaches the route and gets 201; without it, it hangs", () => {
  const ok = sceneFor(4, { callsNext: true, typeMatches: true });
  assert.equal(ok.reached, TOTAL_MIDDLEWARE);
  assert.equal(ok.status, 201);
  assert.equal(ok.hung, false);
  const stuck = sceneFor(4, { callsNext: false, typeMatches: true });
  assert.equal(stuck.reached, 2);
  assert.equal(stuck.status, null);
  assert.equal(stuck.hung, true);
});

test("step 6 always hangs in the auth middleware, whatever the switch says", () => {
  for (const live of LIVES) {
    const s = sceneFor(6, live);
    assert.equal(s.hung, true);
    assert.equal(s.reached, 2);
    assert.equal(s.status, null);
  }
});

test("a wrong Content-Type leaves req.body undefined, and the route answers 400", () => {
  const s = sceneFor(4, { callsNext: true, typeMatches: false });
  assert.equal(s.body, "undefined");
  assert.equal(s.status, 400);
  assert.equal(bodyValue(s.body), "undefined");
  assert.equal(bodyValue(sceneFor(1, undefined).body), "{ total: 500 }");
  assert.equal(sceneFor(0, undefined).body, "none");
});

test("an unknown path gets 404 and a throw gets 500 from the error handler", () => {
  const nf = sceneFor(5, undefined);
  assert.equal(nf.status, 404);
  assert.equal(nf.unknownPath, true);
  assert.equal(nf.reached, 0);
  const err = sceneFor(7, { callsNext: false, typeMatches: false });
  assert.equal(err.status, 500);
  assert.equal(err.thrown, true);
  assert.equal(err.reached, 3);
  assert.equal(statusLabel(404), "404 Not Found");
});

test("progress through the chain never goes backwards on steps 0 to 4", () => {
  for (const live of LIVES) {
    let last = 0;
    for (let s = 0; s <= 4; s++) {
      const r = sceneFor(s, live).reached;
      assert.ok(r >= last);
      last = r;
    }
  }
  assert.deepEqual(parseLive("x"), { callsNext: true, typeMatches: true });
  assert.deepEqual(parseLive({ callsNext: false }), { callsNext: false, typeMatches: true });
});

test("the chips follow both switches on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of LIVES) {
      const chips = nodeExpressRequestChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  const ok = nodeExpressRequestChips(4, { callsNext: true, typeMatches: true });
  assert.equal(ok[0]?.value, "{ total: 500 }");
  assert.equal(ok[1]?.value, "3 / 3");
  assert.equal(ok[2]?.value, "201");
  const stuck = nodeExpressRequestChips(4, { callsNext: false, typeMatches: true });
  assert.equal(stuck[1]?.value, "2 / 3");
  assert.equal(stuck[2]?.value, "…");
  const wrongType = nodeExpressRequestChips(4, { callsNext: true, typeMatches: false });
  assert.equal(wrongType[0]?.value, "undefined");
  assert.equal(wrongType[2]?.value, "400");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "node-express-request");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn text has Bangla", () => {
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
