import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-vm-containers.ts";
import { vmContainersChips } from "../lib/visuals/vm-containers-chips.ts";
import {
  DEFAULT_APPS,
  MAX_APPS,
  MIN_APPS,
  appsFromLive,
  clampApps,
  containerBlast,
  containerMemoryMb,
  gb,
  vmKernels,
  vmMemoryMb,
} from "../lib/visuals/vm-containers.ts";

test("VMs pile up one kernel per app, containers keep one", () => {
  for (let n = MIN_APPS; n <= MAX_APPS; n++) assert.equal(vmKernels(n), n);
  assert.equal(vmKernels(8), 8);
});

test("the aha: with 8 apps the VM side needs 9.6 GB and the container side 2.6 GB (example numbers)", () => {
  assert.equal(vmMemoryMb(8), 9600);
  assert.equal(containerMemoryMb(8), 2600);
  assert.equal(gb(vmMemoryMb(8)), "9.6");
  assert.equal(gb(containerMemoryMb(8)), "2.6");
  assert.ok(vmMemoryMb(8) > containerMemoryMb(8));
});

test("with one app the container side is not lighter, the gap grows with every app", () => {
  assert.ok(containerMemoryMb(1) <= vmMemoryMb(1));
  let gap = -Infinity;
  for (let n = MIN_APPS; n <= MAX_APPS; n++) {
    const g = vmMemoryMb(n) - containerMemoryMb(n);
    assert.ok(g >= gap);
    gap = g;
  }
});

test("the blast radius of a kernel flaw: 1 guest for VMs, all containers for containers", () => {
  assert.equal(containerBlast(5), 5);
  assert.equal(chipValue(7, 5, "Flaw reaches"), "1 / 5");
});

test("the slider value is clamped and defaults to 3", () => {
  assert.equal(appsFromLive(undefined), DEFAULT_APPS);
  assert.equal(appsFromLive(99), MAX_APPS);
  assert.equal(appsFromLive(0), MIN_APPS);
  assert.equal(clampApps(Number.NaN), DEFAULT_APPS);
});

function chipValue(step: number, live: unknown, label: string): string | undefined {
  return vmContainersChips(step, live).find((c) => c.label.en === label)?.value;
}

test("chips exist for every step and every slider value, with 2 to 4 chips", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (let n = MIN_APPS; n <= MAX_APPS; n++) {
      const chips = vmContainersChips(s, n);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
    assert.ok(vmContainersChips(s, undefined).length >= 2);
  }
});

test("the chips follow the slider", () => {
  assert.equal(chipValue(0, undefined, "Apps"), "3");
  assert.equal(chipValue(0, 6, "Apps"), "6");
  assert.equal(chipValue(2, 4, "Kernels"), "4");
  assert.equal(chipValue(3, 8, "Kernels"), "8 / 1");
  assert.equal(chipValue(3, 8, "Memory"), "9.6 / 2.6 GB");
  assert.equal(chipValue(3, undefined, "Memory"), "3.6 / 1.6 GB");
  assert.equal(chipValue(0, 3, "Kernels"), undefined);
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "vm-containers");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok(s.body.bn.split(/\s+/).length <= 60);
    assert.ok((s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn));
  }
  assert.ok(bangla.test(DEF.recap.bn) && bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn));
});
