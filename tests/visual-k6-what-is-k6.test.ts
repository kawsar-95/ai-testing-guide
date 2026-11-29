import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-what-is-k6.ts";
import { k6WhatIsK6Chips } from "../lib/visuals/k6-what-is-k6-chips.ts";
import { EXTENSION_TYPES, IMPORT_CHOICES, IMPORTS, PROTOCOLS, asChoice, importWorks, requestsSent, runReaches } from "../lib/visuals/k6-what-is-k6.ts";

test("the aha: k6/http works, the Node.js fs module does not, npm needs a bundler", () => {
  assert.equal(importWorks("http"), true);
  assert.equal(importWorks("fs"), false);
  assert.equal(importWorks("npm"), true);
  assert.equal(IMPORTS.npm.needsBundler, true);
  assert.equal(IMPORTS.http.needsBundler, false);
});

test("the page's lists: 4 protocols and 4 extension types", () => {
  assert.deepEqual(PROTOCOLS, ["HTTP/1.1", "HTTP/2", "WebSockets", "gRPC"]);
  assert.equal(EXTENSION_TYPES.length, 4);
});

test("requests: none before the script runs, 1 after if the import works, 0 if it fails", () => {
  assert.equal(requestsSent(0, "http"), 0);
  assert.equal(requestsSent(1, "http"), 0);
  assert.equal(requestsSent(2, "http"), 1);
  assert.equal(requestsSent(6, "npm"), 1);
  assert.equal(requestsSent(6, "fs"), 0);
  assert.equal(runReaches(3, "fs"), false);
});

test("asChoice falls back to http", () => {
  assert.equal(asChoice(undefined), "http");
  assert.equal(asChoice("fs"), "fs");
  assert.equal(asChoice(true), "http");
});

test("chips exist for every step and every import choice", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...IMPORT_CHOICES]) {
      const chips = k6WhatIsK6Chips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the import control", () => {
  const find = (step: number, live: unknown, label: string) => k6WhatIsK6Chips(step, live).find((c) => c.label.en === label)?.value;
  assert.equal(find(3, "http", "Requests sent"), "1");
  assert.equal(find(3, "fs", "Requests sent"), "0");
  assert.equal(find(3, "fs", "Import"), "fs");
  assert.equal(find(3, "npm", "Import"), "npm + bundler");
  assert.equal(find(0, "http", "Requests sent"), "0");
  assert.equal(find(4, undefined, "Protocols"), "4");
  assert.equal(find(3, undefined, "Protocols"), undefined);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-what-is-k6");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...(DEF.learn ?? []).map((l) => l.text)];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
