import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-rest-graphql-grpc.ts";
import { restGraphqlGrpcChips } from "../lib/visuals/rest-graphql-grpc-chips.ts";
import {
  CALLS,
  DEFAULT_NEEDED,
  MAX_NEEDED,
  MIN_NEEDED,
  callsSoFar,
  clampNeeded,
  fieldsReturned,
  fieldsNeeded,
  fieldsUnused,
  returnedSoFar,
  styleFor,
} from "../lib/visuals/rest-graphql-grpc.ts";

test("the aha: REST 3 calls, GraphQL 1, gRPC 1", () => {
  assert.equal(CALLS.rest, 3);
  assert.equal(CALLS.graphql, 1);
  assert.equal(CALLS.grpc, 1);
});

test("REST sends 30 fields whatever the screen needs; GraphQL sends only what is asked", () => {
  for (let n = MIN_NEEDED; n <= MAX_NEEDED; n++) {
    assert.equal(fieldsReturned("rest", n), 30);
    assert.equal(fieldsReturned("graphql", n), n);
    assert.equal(fieldsUnused("graphql", n), 0);
    assert.equal(fieldsUnused("rest", n), 30 - n);
  }
  assert.equal(fieldsReturned("graphql", DEFAULT_NEEDED), 6);
});

test("gRPC returns one 10-field message and needs at most 10", () => {
  assert.equal(fieldsReturned("grpc", 30), 10);
  assert.equal(fieldsNeeded("grpc", 30), 10);
  assert.equal(fieldsNeeded("grpc", 4), 4);
});

test("clampNeeded keeps the slider value in range", () => {
  assert.equal(clampNeeded(undefined), DEFAULT_NEEDED);
  assert.equal(clampNeeded(0), 1);
  assert.equal(clampNeeded(99), 30);
  assert.equal(clampNeeded(12.4), 12);
});

test("steps show REST, then GraphQL, then gRPC, then all three", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(styleFor), ["rest", "rest", "rest", "graphql", "grpc", null, null]);
  assert.equal(callsSoFar(2), 3);
  assert.equal(returnedSoFar(2, 6), 30);
  assert.equal(returnedSoFar(3, 6), 6);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "rest-graphql-grpc");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8, c.text.en);
  }
});

test("learn steps are in range and every bn has Bangla letters", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const texts = [DEF.title, DEF.promise, DEF.recap, ...learn.map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/, t.en);
});

test("chips exist for every step and every slider value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, MIN_NEEDED, DEFAULT_NEEDED, 17, MAX_NEEDED]) {
      const chips = restGraphqlGrpcChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chip values follow the slider", () => {
  assert.equal(restGraphqlGrpcChips(2, 6)[0]?.value, "3 / 3");
  assert.equal(restGraphqlGrpcChips(2, 6)[1]?.value, "30 / 6");
  assert.equal(restGraphqlGrpcChips(3, 12)[1]?.value, "12 / 12");
  assert.equal(restGraphqlGrpcChips(3, 12)[2]?.value, "JSON");
  assert.equal(restGraphqlGrpcChips(4, 30)[2]?.value, "Protobuf");
  assert.equal(restGraphqlGrpcChips(6, 6)[0]?.value, "3 · 1 · 1");
  assert.equal(restGraphqlGrpcChips(6, 6)[1]?.value, "30 · 6 · 10");
  assert.equal(restGraphqlGrpcChips(6, 20)[1]?.value, "30 · 20 · 10");
});
