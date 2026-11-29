import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-object-storage.ts";
import { objectStorageChips } from "../lib/visuals/object-storage-chips.ts";
import { KEY, PRESIGN_SECONDS, REQUESTS, SERVERS, linkLeft, loads, okLoads, parseMode, serversWithFile, showPercent } from "../lib/visuals/object-storage.ts";

test("the aha: a local disk shows the image for 1/N of the loads, a bucket for all", () => {
  assert.equal(SERVERS, 2);
  assert.equal(showPercent("local"), 50);
  assert.equal(showPercent("bucket"), 100);
  assert.equal(showPercent("local", 4), 25);
  assert.equal(showPercent("local", 3), 33);
});

test("the page loads alternate between the servers, Server 2 first", () => {
  const l = loads("local");
  assert.equal(l.length, REQUESTS);
  assert.equal(l[0]?.server, 2);
  assert.equal(l[1]?.server, 1);
  assert.equal(okLoads("local"), 3);
  assert.equal(okLoads("bucket"), REQUESTS);
  assert.ok(loads("bucket").every((x) => x.ok));
});

test("servers with the file: none before the upload is saved, then 1 local or all with a bucket", () => {
  assert.equal(serversWithFile(0, "local"), 0);
  assert.equal(serversWithFile(1, "local"), 1);
  assert.equal(serversWithFile(1, "bucket"), SERVERS);
});

test("the presigned link has 300 s (example) and expires at the last step", () => {
  assert.equal(PRESIGN_SECONDS, 300);
  assert.equal(linkLeft(6), 300);
  assert.equal(linkLeft(7), 0);
  assert.equal(KEY, "profiles/42.jpg");
});

test("parseMode defaults to local", () => {
  assert.equal(parseMode(undefined), "local");
  assert.equal(parseMode("local"), "local");
  assert.equal(parseMode("bucket"), "bucket");
  assert.equal(parseMode(true), "local");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "object-storage");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has real Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("learn steps are in range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips follow the storage switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "local", "bucket"]) {
      const chips = objectStorageChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(objectStorageChips(1, "local")[0]?.value, "1 / 2");
  assert.equal(objectStorageChips(1, "bucket")[0]?.value, "2 / 2");
  assert.equal(objectStorageChips(0, undefined)[0]?.value, "0 / 2");
  assert.equal(objectStorageChips(5, "local")[1]?.value, "3 / 6");
  assert.equal(objectStorageChips(5, "local")[2]?.value, "50%");
  assert.equal(objectStorageChips(5, "bucket")[2]?.value, "100%");
});

test("the link chip shows only with a bucket from step 6", () => {
  assert.equal(objectStorageChips(6, "bucket")[3]?.value, "300 s");
  assert.equal(objectStorageChips(7, "bucket")[3]?.value, "0 s");
  assert.equal(objectStorageChips(6, "local").length, 3);
  assert.equal(objectStorageChips(4, "bucket").length, 2);
});
