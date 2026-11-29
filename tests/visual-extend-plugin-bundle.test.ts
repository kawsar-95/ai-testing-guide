import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-extend-plugin-bundle.ts";
import { extendPluginBundleChips } from "../lib/visuals/extend-plugin-bundle-chips.ts";
import {
  COMPONENTS,
  CONTEXT_ITEMS,
  REGISTERED_AS,
  TOTAL_COMPONENTS,
  componentsInstalled,
  contextItems,
  parseNaming,
  toolFound,
  toolNameFor,
} from "../lib/visuals/extend-plugin-bundle.ts";

test("the example plugin has 7 components", () => {
  assert.deepEqual(COMPONENTS, { skills: 2, agents: 2, hooks: 1, servers: 2 });
  assert.equal(TOTAL_COMPONENTS, 7);
});

test("one install brings all components at once", () => {
  assert.equal(componentsInstalled(0), 0);
  assert.equal(componentsInstalled(1), 0);
  assert.equal(componentsInstalled(2), 7);
  assert.equal(componentsInstalled(6), 7);
});

test("skill and agent names are in context from step 5", () => {
  assert.equal(CONTEXT_ITEMS, 4);
  assert.equal(contextItems(4), 0);
  assert.equal(contextItems(5), 4);
});

test("the full tool name follows the page's rule, the short one fails", () => {
  assert.equal(toolNameFor("full"), "mcp__plugin_qa-toolkit_atlassian__<tool>");
  assert.equal(toolNameFor("short"), "mcp__atlassian");
  assert.equal(REGISTERED_AS, "plugin:qa-toolkit:atlassian");
  assert.equal(toolFound("full"), true);
  assert.equal(toolFound("short"), false);
  assert.equal(parseNaming(undefined), "short");
  assert.equal(parseNaming("full"), "full");
});

test("the def has 5 to 8 steps with the right id and short captions", () => {
  assert.equal(DEF.id, "extend-plugin-bundle");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    assert.ok((s.changed ?? []).length <= 2);
  }
});

test("learn steps are in range", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
});

test("every def text has Bangla letters", () => {
  const texts = [DEF.title, DEF.promise, DEF.recap];
  for (const s of DEF.steps) {
    texts.push(s.title, s.body);
    for (const c of s.changed ?? []) texts.push(c.text);
  }
  for (const l of DEF.learn ?? []) texts.push(l.text);
  for (const t of texts) assert.match(t.bn, /[\u0980-\u09FF]/);
});

test("chips exist for every step and every live value", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, "short", "full"]) {
      const chips = extendPluginBundleChips(s, live);
      assert.ok(chips.length >= 2 || s < 5 ? chips.length >= 1 : false);
      assert.ok(chips.length <= 4);
      for (const c of chips) assert.ok(c.label.en && c.label.bn && c.value);
    }
  }
});

test("chips: components 0 / 7 then 7 / 7, context 4, tool call follows the switch", () => {
  assert.equal(extendPluginBundleChips(0, undefined)[0]?.value, "0 / 7");
  assert.equal(extendPluginBundleChips(2, undefined)[0]?.value, "7 / 7");
  assert.equal(extendPluginBundleChips(5, undefined)[1]?.value, "4");
  assert.equal(extendPluginBundleChips(6, "short")[2]?.value, "✗");
  assert.equal(extendPluginBundleChips(6, "full")[2]?.value, "✓");
  assert.equal(extendPluginBundleChips(6, undefined).length, 3);
});
