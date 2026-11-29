import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-configure-settings.ts";
import { configureSettingsChips } from "../lib/visuals/configure-settings-chips.ts";
import { ALL_ON, LEVELS, MODEL, allowTotal, fileWinner, levelsSetting, toEnabled, winner } from "../lib/visuals/configure-settings.ts";

const only = (...ids: (typeof LEVELS)[number][]) => toEnabled(Object.fromEntries(LEVELS.map((id) => [id, ids.includes(id)])));

test("the levels run managed, command line, project local, shared project, user", () => {
  assert.deepEqual(LEVELS, ["managed", "cli", "local", "shared", "user"]);
});

test("the page's example: shared sonnet, local opus, local wins", () => {
  assert.equal(MODEL.shared, "sonnet");
  assert.equal(MODEL.local, "opus");
  assert.equal(fileWinner(3, only("shared", "local")), "local");
  assert.deepEqual(winner(3, only("shared", "local")), { source: "local", value: "opus" });
  assert.deepEqual(winner(2, ALL_ON), { source: "shared", value: "sonnet" });
});

test("the winner is the highest level and changes when a layer is switched off", () => {
  assert.equal(winner(5, ALL_ON).source, "managed");
  assert.equal(winner(5, only("cli", "local", "shared", "user")).source, "cli");
  assert.equal(winner(5, only("user")).value, MODEL.user);
  assert.equal(winner(5, only()).value, null);
  assert.equal(levelsSetting(5, ALL_ON).length, 5);
});

test("the aha: the winner changes with one switch, but list rules add up", () => {
  assert.equal(allowTotal(5, ALL_ON), 0);
  assert.equal(allowTotal(6, ALL_ON), 5);
  const noLocal = toEnabled({ ...ALL_ON, local: false });
  assert.notEqual(winner(6, ALL_ON).value, undefined);
  assert.equal(allowTotal(6, noLocal), 4);
  assert.equal(allowTotal(6, only("shared", "user")), 3);
});

test("an environment variable is not a level and beats every file", () => {
  assert.equal(winner(7, ALL_ON).source, "env");
  assert.equal(winner(7, only()).source, "env");
  assert.equal(winner(7, ALL_ON).value, "opus");
  assert.equal(levelsSetting(7, ALL_ON).length, 5);
});

test("toEnabled reads a toggle record and treats other values as all on", () => {
  assert.deepEqual(toEnabled(undefined), ALL_ON);
  assert.deepEqual(toEnabled(null), ALL_ON);
  assert.equal(toEnabled({ shared: false }).shared, false);
  assert.equal(toEnabled({ shared: false }).user, true);
});

test("the configure-settings def has 5 to 8 steps with the right id", () => {
  assert.equal(DEF.id, "configure-settings");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  assert.equal(DEF.steps.length, 8);
});

test("captions are at most 40 words and changed lines are short", () => {
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40, s.title.en);
    assert.ok((s.changed ?? []).length >= 1 && (s.changed ?? []).length <= 2);
    for (const c of s.changed ?? []) assert.ok(c.text.en.split(/\s+/).length <= 8);
  }
});

test("every def text has Bangla letters and the learn steps are in range", () => {
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((c) => c.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(t.en && bangla.test(t.bn), t.en);
  assert.ok((DEF.learn ?? []).length >= 3 && (DEF.learn ?? []).length <= 5);
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("the chips follow every step and every switch", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ALL_ON, only(), only("user"), only("managed", "local")]) {
      const chips = configureSettingsChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
  assert.equal(configureSettingsChips(0, undefined)[0]?.value, "unset");
  assert.equal(configureSettingsChips(3, undefined)[0]?.value, "opus");
  assert.equal(configureSettingsChips(3, undefined)[1]?.value, "3 / 5");
  assert.equal(configureSettingsChips(3, only("shared"))[0]?.value, "sonnet");
  assert.equal(configureSettingsChips(3, undefined).length, 2);
  assert.equal(configureSettingsChips(6, undefined)[2]?.value, "5");
  assert.equal(configureSettingsChips(6, only("shared", "user"))[2]?.value, "3");
  assert.equal(configureSettingsChips(7, only())[0]?.value, "opus");
});
