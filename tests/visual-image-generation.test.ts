import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-image-generation.ts";
import { imageGenerationChips } from "../lib/visuals/image-generation-chips.ts";
import { activeNode, credentialsIntact, credentialsValue, ERROR_CODE, FILTER_COUNT, hasMarks, isBlocked, litCount, MAX_GENERATION_MIN, TEST_PATH } from "../lib/visuals/image-generation.ts";

const hasBangla = (s: string) => /[\u0980-\u09FF]/.test(s);
const words = (s: string) => s.trim().split(/\s+/).length;

test("the page's numbers: 2 filters, up to 2 minutes, a 5-step test path, the error code", () => {
  assert.equal(FILTER_COUNT, 2);
  assert.equal(MAX_GENERATION_MIN, 2);
  assert.deepEqual(TEST_PATH, ["upload", "resize", "compress", "download", "share"]);
  assert.equal(ERROR_CODE, "moderation_blocked");
});

test("the aha: credentials are intact on the fresh file and gone after a re-save", () => {
  assert.equal(credentialsIntact(5, true), true);
  assert.equal(credentialsIntact(6, true), false);
  assert.equal(credentialsIntact(6, false), true);
  assert.equal(credentialsValue(6, true), 0);
  assert.equal(credentialsValue(6, false), 1);
});

test("marks exist only from step 4 to step 6; a blocked prompt has no file", () => {
  assert.equal(hasMarks(3), false);
  assert.equal(hasMarks(4), true);
  assert.equal(hasMarks(6), true);
  assert.equal(hasMarks(7), false);
  assert.equal(isBlocked(7), true);
  assert.equal(isBlocked(6), false);
  assert.equal(litCount(7), 2);
  assert.equal(activeNode(7), "promptFilter");
});

test("the lit nodes grow through the flow", () => {
  assert.equal(litCount(0), 2);
  assert.equal(litCount(2), 3);
  assert.equal(litCount(3), 4);
  assert.equal(litCount(4), 5);
});

test("chips exist on every step and for every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = imageGenerationChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the credentials chip follows the switch", () => {
  const find = (s: number, live: unknown) => imageGenerationChips(s, live).find((c) => c.label.en === "Credentials intact")?.value;
  assert.equal(find(5, true), "1");
  assert.equal(find(6, true), "0");
  assert.equal(find(6, false), "1");
  assert.equal(find(6, undefined), "0");
  assert.equal(find(2, true), undefined);
});

test("the blocked step shows the error code chip", () => {
  assert.equal(imageGenerationChips(7, undefined).find((c) => c.label.en === "Error code")?.value, "moderation_blocked");
  assert.equal(imageGenerationChips(2, undefined).find((c) => c.label.en === "Up to")?.value, "2 min");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "image-generation");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(words(s.body.en) <= 40);
    for (const c of s.changed ?? []) assert.ok(words(c.text.en) <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(hasBangla(l.text.bn));
  }
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const t of texts) assert.ok(hasBangla(t.bn), t.en);
});
