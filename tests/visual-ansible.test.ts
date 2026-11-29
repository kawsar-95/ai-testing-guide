import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-ansible.ts";
import { ansibleChips } from "../lib/visuals/ansible-chips.ts";
import { HANDLER_COUNT, HOSTS, LAST_STEP, TASK_COUNT, diskAt, recapLine, runAt } from "../lib/visuals/ansible.ts";

test("the page's numbers: 1 host, 2 tasks, 1 handler", () => {
  assert.equal(HOSTS, 1);
  assert.equal(TASK_COUNT, 2);
  assert.equal(HANDLER_COUNT, 1);
});

test("first real run: ok=3 changed=3, the handler runs once", () => {
  const run = runAt(3, false);
  assert.ok(run);
  assert.equal(recapLine(run), "ok=3 changed=3");
  assert.equal(run.handlerRuns, 1);
  assert.deepEqual(run.tasks, ["changed", "changed"]);
  assert.equal(runAt(2, false)?.handler, "queued");
});

test("the aha: the second real run is ok=2 changed=0 and the handler stays silent", () => {
  const run = runAt(4, false);
  assert.ok(run);
  assert.equal(recapLine(run), "ok=2 changed=0");
  assert.equal(run.handlerRuns, 0);
  assert.equal(run.handler, "silent");
  assert.equal(run.wrote, false);
});

test("check mode reports changes but writes nothing", () => {
  for (const step of [2, 3, 4]) {
    assert.deepEqual(diskAt(step, true), { dir: false, env: "absent", log: false });
    assert.equal(runAt(step, true)?.wrote, false);
  }
  assert.equal(runAt(4, true)?.changed, 3);
  assert.equal(runAt(6, true)?.wrote, false);
  assert.equal(diskAt(6, true).env, "edited");
});

test("after a hand edit a real run reports changed=1 and repairs the file", () => {
  assert.equal(diskAt(5, false).env, "edited");
  const run = runAt(6, false);
  assert.ok(run);
  assert.equal(recapLine(run), "ok=3 changed=1");
  assert.deepEqual(run.tasks, ["ok", "changed"]);
  assert.equal(diskAt(6, false).env, "ok");
  assert.equal(runAt(5, false), null);
});

test("the ansible def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "ansible");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, LAST_STEP + 1);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok(s.body.bn.length > 0);
    assert.ok((s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every bn has Bangla letters", () => {
  const bangla = /[\u0980-\u09FF]/;
  for (const l of DEF.learn ?? []) {
    assert.ok(l.step >= 0 && l.step < DEF.steps.length);
    assert.ok(bangla.test(l.text.bn));
  }
  assert.ok(bangla.test(DEF.title.bn) && bangla.test(DEF.promise.bn) && bangla.test(DEF.recap.bn));
  for (const s of DEF.steps) {
    assert.ok(bangla.test(s.title.bn) && bangla.test(s.body.bn));
    for (const c of s.changed ?? []) assert.ok(bangla.test(c.text.bn), c.text.en);
  }
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = ansibleChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips follow the check mode switch", () => {
  assert.deepEqual(ansibleChips(4, false).map((c) => c.value), ["0", "2", "0"]);
  assert.deepEqual(ansibleChips(4, true).map((c) => c.value), ["3", "3", "1"]);
  assert.deepEqual(ansibleChips(3, undefined).map((c) => c.value), ["3", "3", "1"]);
  assert.deepEqual(ansibleChips(0, undefined).map((c) => c.value), ["1", "2", "1"]);
  assert.equal(ansibleChips(5, false)[0]?.value, "–");
});
