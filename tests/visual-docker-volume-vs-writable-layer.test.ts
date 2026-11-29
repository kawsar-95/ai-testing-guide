import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-docker-volume-vs-writable-layer.ts";
import { dockerVolumeVsWritableLayerChips } from "../lib/visuals/docker-volume-vs-writable-layer-chips.ts";
import {
  FILES,
  MOUNTS,
  containerAlive,
  hostChanged,
  keptAfterRemove,
  layerFiles,
  lostOnRemove,
  newContainerSees,
  parseMount,
  storeFiles,
} from "../lib/visuals/docker-volume-vs-writable-layer.ts";

test("the aha: removing the container loses the layer files, the volume files stay", () => {
  assert.equal(FILES, 3);
  assert.equal(layerFiles(2), 3);
  assert.equal(layerFiles(3), 0);
  assert.equal(lostOnRemove(), 3);
  assert.equal(keptAfterRemove("volume"), 3);
  assert.equal(containerAlive(2), true);
  assert.equal(containerAlive(3), false);
});

test("a bind mount without ro changes the host, with ro it does not", () => {
  assert.equal(hostChanged(2, "bind"), 3);
  assert.equal(hostChanged(2, "bind-ro"), 0);
  assert.equal(storeFiles(2, "bind-ro"), 0);
  assert.equal(hostChanged(5, "volume"), 0);
});

test("a new container sees the kept files only from step 4", () => {
  assert.equal(newContainerSees(3, "volume"), 0);
  assert.equal(newContainerSees(4, "volume"), 3);
  assert.equal(newContainerSees(4, "bind"), 3);
  assert.equal(newContainerSees(4, "bind-ro"), 0);
});

test("parseMount falls back to the volume", () => {
  assert.equal(parseMount(undefined), "volume");
  assert.equal(parseMount("nonsense"), "volume");
  assert.equal(parseMount("bind-ro"), "bind-ro");
  assert.deepEqual([...MOUNTS], ["volume", "bind", "bind-ro"]);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "docker-volume-vs-writable-layer");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.title.en.split(/\s+/).length <= 5);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are inside the step range", () => {
  const learn = DEF.learn ?? [];
  assert.ok(learn.length >= 3 && learn.length <= 5);
  for (const l of learn) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every text has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) texts.push(s.title, s.body, ...(s.changed ?? []).map((c) => c.text));
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});

test("the chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...MOUNTS]) {
      const chips = dockerVolumeVsWritableLayerChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the mount switch", () => {
  assert.equal(dockerVolumeVsWritableLayerChips(2, undefined)[1]?.value, "3");
  assert.equal(dockerVolumeVsWritableLayerChips(2, "bind")[2]?.value, "3");
  assert.equal(dockerVolumeVsWritableLayerChips(2, "bind-ro")[1]?.value, "0");
  assert.equal(dockerVolumeVsWritableLayerChips(2, "bind-ro")[2]?.value, "0");
  assert.equal(dockerVolumeVsWritableLayerChips(2, "volume")[2]?.value, "0");
});

test("the layer chip drops to 0 at the remove step while the mount chip stays", () => {
  assert.equal(dockerVolumeVsWritableLayerChips(2, "volume")[0]?.value, "3");
  assert.equal(dockerVolumeVsWritableLayerChips(3, "volume")[0]?.value, "0");
  assert.equal(dockerVolumeVsWritableLayerChips(3, "volume")[1]?.value, "3");
});
