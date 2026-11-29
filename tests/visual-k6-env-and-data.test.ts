import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-k6-env-and-data.ts";
import { k6EnvAndDataChips } from "../lib/visuals/k6-env-and-data-chips.ts";
import { ENVS, EXAMPLE_ITER, REDACTED, ROWS, TOKEN, activeEnvs, hostsReached, rowFor, rowIndex, tokenInLog, tokenVisible, vusAt } from "../lib/visuals/k6-env-and-data.ts";

test("one fixed host at first, then the same script reaches Dev, QA and Prod", () => {
  assert.deepEqual(activeEnvs(0), ["dev"]);
  assert.deepEqual(activeEnvs(3), ["dev", "qa", "prod"]);
  assert.equal(hostsReached(2), 1);
  assert.equal(hostsReached(3), ENVS.length);
  assert.equal(hostsReached(7), 3);
});

test("VUs fall back to 1 and the K6_ prefix sets 5", () => {
  assert.equal(vusAt(2), 1);
  assert.equal(vusAt(4), 1);
  assert.equal(vusAt(5), 5);
  assert.equal(vusAt(7), 5);
});

test("__ITER % length wraps back to the first row", () => {
  assert.deepEqual(ROWS, ["1001", "1002", "1003"]);
  assert.equal(rowIndex(2), 2);
  assert.equal(rowIndex(3), 0);
  assert.equal(rowFor(EXAMPLE_ITER), "1001");
});

test("the aha: a token from -e shows in the log, from a secret source it is redacted", () => {
  assert.equal(tokenInLog(false), TOKEN);
  assert.equal(tokenInLog(true), REDACTED);
  assert.equal(REDACTED, "***SECRET_REDACTED***");
  assert.equal(tokenVisible(false), true);
  assert.equal(tokenVisible(true), false);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, false, true]) {
      const chips = k6EnvAndDataChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("the chips follow the token switch from step 6", () => {
  assert.equal(k6EnvAndDataChips(5, true).length, 2);
  assert.equal(k6EnvAndDataChips(6, false)[2]?.value, TOKEN);
  assert.equal(k6EnvAndDataChips(6, true)[2]?.value, "***");
  assert.equal(k6EnvAndDataChips(7, undefined)[2]?.value, TOKEN);
});

test("the host and VU chips follow the step", () => {
  assert.equal(k6EnvAndDataChips(0, undefined)[0]?.value, "1 / 3");
  assert.equal(k6EnvAndDataChips(3, undefined)[0]?.value, "3 / 3");
  assert.equal(k6EnvAndDataChips(2, undefined)[1]?.value, "1");
  assert.equal(k6EnvAndDataChips(5, undefined)[1]?.value, "5");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "k6-env-and-data");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range and every text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
