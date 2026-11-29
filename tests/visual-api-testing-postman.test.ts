import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-api-testing-postman.ts";
import { apiTestingPostmanChips } from "../lib/visuals/api-testing-postman-chips.ts";
import { METHODS, isIdempotent, ordersAfter, ordersAt, sameAfterRetry, sendsAt, statusAt, statusClass, statusFor } from "../lib/visuals/api-testing-postman.ts";

test("the aha: two POSTs make 3 orders, two PUTs stay at 1", () => {
  assert.equal(ordersAfter("POST", 2), 3);
  assert.equal(ordersAfter("PUT", 2), 1);
  assert.equal(ordersAfter("PUT", 1), ordersAfter("PUT", 2));
  assert.notEqual(ordersAfter("POST", 1), ordersAfter("POST", 2));
});

test("GET, PUT and DELETE are idempotent, POST and PATCH are not guaranteed", () => {
  assert.deepEqual(METHODS.filter(isIdempotent), ["GET", "PUT", "DELETE"]);
  for (const m of METHODS) assert.equal(sameAfterRetry(m), isIdempotent(m));
});

test("DELETE ends at 0 orders after one or two sends; the repeat answers 404", () => {
  assert.equal(ordersAfter("DELETE", 1), 0);
  assert.equal(ordersAfter("DELETE", 2), 0);
  assert.equal(statusFor("DELETE", 1).code, 200);
  assert.equal(statusFor("DELETE", 2).code, 404);
  assert.equal(statusClass(404), "4xx");
});

test("POST answers 201 Created, a status class groups the code", () => {
  assert.deepEqual(statusFor("POST", 1), { code: 201, text: "Created" });
  assert.equal(statusClass(201), "2xx");
  assert.equal(statusClass(500), "5xx");
});

test("the reply is lost at step 2 and the server still ran the request", () => {
  assert.equal(statusAt(2, "POST"), null);
  assert.equal(sendsAt(2), 1);
  assert.equal(ordersAt(2, "POST"), 2);
  assert.equal(sendsAt(3), 2);
  assert.equal(ordersAt(3, "POST"), 3);
});

test("the def has 5 to 8 steps, the right id and captions of 40 words or fewer", () => {
  assert.equal(DEF.id, "api-testing-postman");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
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

test("chips exist for every step and every method, and follow the method", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...METHODS]) {
      const chips = apiTestingPostmanChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(apiTestingPostmanChips(3, "POST")[1]?.value, "3");
  assert.equal(apiTestingPostmanChips(3, "PUT")[1]?.value, "1");
  assert.equal(apiTestingPostmanChips(3, "DELETE")[2]?.value, "404");
  assert.equal(apiTestingPostmanChips(2, "POST")[2]?.value, "—");
  assert.equal(apiTestingPostmanChips(0, "DELETE")[2]?.value, "200");
});
