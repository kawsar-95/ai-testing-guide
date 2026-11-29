import { test } from "node:test";
import assert from "node:assert/strict";
import { DEF } from "../lib/visuals/def-harness-permission-rules.ts";
import { harnessPermissionRulesChips } from "../lib/visuals/harness-permission-rules-chips.ts";
import {
  CALLS,
  ORDER,
  RULES,
  callFor,
  checkedCount,
  decide,
  decideAllowFirst,
  fitting,
  gateState,
  matchedSoFar,
  reachesShell,
} from "../lib/visuals/harness-permission-rules.ts";

const byPill = (p: string) => CALLS.find((c) => c.pill === p)!;

test("the check order is deny, ask, allow", () => {
  assert.deepEqual(ORDER, ["deny", "ask", "allow"]);
});

test("the aha: a call that fits deny and allow is denied", () => {
  const c = byPill("Bash(aws s3 ls)");
  const lists = fitting(c).map((r) => r.list).sort();
  assert.deepEqual(lists, ["allow", "deny"]);
  const d = decide(c);
  assert.equal(d.outcome, "deny");
  assert.equal(d.by, "deny");
  assert.equal(d.winner?.pattern, "Bash(aws *)");
  assert.equal(decideAllowFirst(c), "allow");
});

test("page rules: npm run * is allowed, Read(./.env) is denied", () => {
  assert.equal(decide(byPill("Bash(npm run test)")).outcome, "allow");
  assert.equal(fitting(byPill("Bash(npm run test)")).length, 1);
  assert.equal(decide(byPill("Read(./.env)")).by, "deny");
  assert.ok(RULES.some((r) => r.pattern === "Bash(npm run *)" && r.fromPage));
  assert.ok(RULES.some((r) => r.pattern === "Read(./.env)" && r.fromPage));
  assert.ok(RULES.some((r) => r.pattern === "Bash(aws *)" && r.fromPage));
});

test("no rule fits: the mode decides (default mode asks)", () => {
  const d = decide(byPill("Bash(git push)"));
  assert.equal(d.by, "mode");
  assert.equal(d.outcome, "ask");
  assert.equal(fitting(byPill("Bash(git push)")).length, 0);
});

test("only a Bash call that is not denied reaches the sandboxed shell", () => {
  assert.equal(reachesShell(byPill("Bash(npm run test)")), true);
  assert.equal(reachesShell(byPill("Bash(aws s3 ls)")), false);
  assert.equal(reachesShell(byPill("Read(./.env)")), false);
});

test("gates stop at the first match and the checks grow with the step", () => {
  const c = byPill("Bash(aws s3 ls)");
  assert.equal(checkedCount(0), 0);
  assert.equal(checkedCount(1), 1);
  assert.equal(gateState(1, c, 0), "match");
  assert.equal(gateState(2, c, 1), "skipped");
  assert.equal(gateState(2, c, 2), "skipped");
  assert.equal(gateState(0, c, 0), "idle");
  assert.equal(matchedSoFar(1, c), 1);
  assert.equal(matchedSoFar(2, c), 2);
});

test("the chips follow the chosen call on every step", () => {
  for (let s = 0; s < DEF.steps.length; s++) {
    for (const live of [undefined, ...CALLS.map((c) => c.id)]) {
      const chips = harnessPermissionRulesChips(s, live);
      assert.ok(chips.length >= 2 && chips.length <= 4);
      for (const ch of chips) assert.ok(ch.label.en && ch.label.bn && ch.value);
    }
  }
  const aws = CALLS[0].id;
  assert.equal(callFor(undefined).id, aws);
  assert.equal(harnessPermissionRulesChips(0, aws)[0]?.value, "0 / 4");
  assert.equal(harnessPermissionRulesChips(3, aws)[0]?.value, "2 / 4");
  assert.equal(harnessPermissionRulesChips(3, aws)[1]?.value, "deny");
  assert.equal(harnessPermissionRulesChips(3, aws)[2]?.value, "✗");
  const git = byPill("Bash(git push)").id;
  assert.equal(harnessPermissionRulesChips(3, git)[1]?.value, "–");
  assert.equal(harnessPermissionRulesChips(4, git)[1]?.value, "mode");
  const npm = byPill("Bash(npm run test)").id;
  assert.equal(harnessPermissionRulesChips(6, npm).length, 4);
  assert.equal(harnessPermissionRulesChips(6, npm)[3]?.value, "✓");
  assert.equal(harnessPermissionRulesChips(6, aws)[3]?.value, "✗");
});

test("the def has 5 to 8 steps, the right id and short captions", () => {
  assert.equal(DEF.id, "harness-permission-rules");
  assert.ok(DEF.steps.length >= 5 && DEF.steps.length <= 8);
  for (const s of DEF.steps) {
    assert.ok(s.body.en.split(/\s+/).length <= 40);
    for (const ch of s.changed ?? []) assert.ok(ch.text.en.split(/\s+/).length <= 8);
  }
});

test("learn steps are in range and every def text has Bangla", () => {
  for (const l of DEF.learn ?? []) assert.ok(l.step >= 0 && l.step < DEF.steps.length);
  const bangla = /[\u0980-\u09FF]/;
  const texts = [DEF.title, DEF.promise, DEF.recap, ...DEF.steps.flatMap((s) => [s.title, s.body, ...(s.changed ?? []).map((x) => x.text)]), ...(DEF.learn ?? []).map((l) => l.text)];
  for (const t of texts) assert.ok(bangla.test(t.bn), t.en);
});
