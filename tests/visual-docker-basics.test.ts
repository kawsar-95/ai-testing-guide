import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-docker-basics.ts";
import { dockerBasicsChips } from "../lib/visuals/docker-basics-chips.ts";
import { IMAGE_LAYERS, LAYER_MB, WRITE_KB, containerState, dataLeftKb, fileWhere, imageChanged, imageMb, readOnlyLayers, totalLayers, writableKb, writableLayers } from "../lib/visuals/docker-basics.ts";

test("the image has 4 read-only layers and the newest is the page's 1.65 MB", () => {
  assert.equal(IMAGE_LAYERS, 4);
  assert.equal(LAYER_MB[3], 1.65);
  assert.equal(imageMb(), 76.65);
  assert.equal(readOnlyLayers(0), 0);
  assert.equal(readOnlyLayers(2), 4);
});

test("the container adds one writable layer at step 3, loses it at step 6, gets a new one at step 7", () => {
  assert.equal(writableLayers(2), 0);
  assert.equal(writableLayers(3), 1);
  assert.equal(writableLayers(5), 1);
  assert.equal(writableLayers(6), 0);
  assert.equal(writableLayers(7), 1);
  assert.equal(totalLayers(3), 5);
  assert.deepEqual([3, 5, 6, 7].map(containerState), ["running", "stopped", "removed", "running"]);
});

test("the aha: after docker rm the file is gone without a volume and kept with one", () => {
  assert.equal(dataLeftKb(6, false), 0);
  assert.equal(dataLeftKb(6, true), WRITE_KB);
  assert.equal(dataLeftKb(7, false), 0);
  assert.equal(dataLeftKb(7, true), WRITE_KB);
  assert.equal(fileWhere(5, false), "writable");
  assert.equal(fileWhere(5, true), "volume");
  assert.equal(fileWhere(6, false), "none");
});

test("a stopped container keeps its writable data", () => {
  assert.equal(writableKb(4, false), WRITE_KB);
  assert.equal(writableKb(5, false), WRITE_KB);
  assert.equal(writableKb(4, true), 0);
});

test("the image layers never change", () => {
  assert.equal(imageChanged(), false);
  for (let s = 2; s <= 7; s++) assert.equal(readOnlyLayers(s), IMAGE_LAYERS);
});

test("the Docker Basics def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "docker-basics");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla letters and learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) {
    texts.push(l.text);
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  }
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips follow the volume switch on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = dockerBasicsChips(s, live);
      assert.ok(chips.length >= 1 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(dockerBasicsChips(3, undefined)[0]?.value, "4 + 1");
  assert.equal(dockerBasicsChips(4, false).find((c) => c.label.en === "Writable data")?.value, "4 KB");
  assert.equal(dockerBasicsChips(4, true).find((c) => c.label.en === "Writable data")?.value, "0 KB");
  assert.equal(dockerBasicsChips(6, false).find((c) => c.label.en === "Data left")?.value, "0 KB");
  assert.equal(dockerBasicsChips(6, true).find((c) => c.label.en === "Data left")?.value, "4 KB");
  assert.equal(dockerBasicsChips(6, true)[0]?.value, "4 + 0");
});
