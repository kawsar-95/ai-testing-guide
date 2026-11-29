/**
 * The data behind the permissions visual (components/visuals/QaWorkspacePermissionsStage.tsx).
 *
 * The page: an allow rule lets a tool run, an ask rule prompts, a deny rule blocks. Claude Code
 * checks deny first, then ask, then allow, and the first match wins. An allow rule cannot carve
 * an exception out of a deny rule. The example rules are the page's own settings.json.
 * Example (not on the page): the three concrete tool calls below, written to match those rules.
 */

export type GateId = "deny" | "ask" | "allow";
export type Outcome = "block" | "ask" | "run";

/** The order Claude Code checks the rules (page: deny first, then ask, then allow). */
export const GATES: readonly GateId[] = ["deny", "ask", "allow"];

export const OUTCOME_OF: Readonly<Record<GateId, Outcome>> = { deny: "block", ask: "ask", allow: "run" };

/** The rules of the page's example settings.json that the visual shows. */
export const RULES: Readonly<Record<GateId, readonly string[]>> = {
  deny: ["Read(./.env)", "Edit(./src/**)"],
  ask: ["Bash(git push *)"],
  allow: ["Bash(npx playwright test *)"],
};

/** The rule the toggle adds to the allow list. */
export const EXTRA_ALLOW = "Read(./.env)";

export type Call = { short: string; tool: string };

/** Example calls (example numbers and commands, not on the page). */
export const CALLS: readonly Call[] = [
  { short: "Read .env", tool: "Read(./.env)" },
  { short: "git push", tool: "Bash(git push origin main)" },
  { short: "playwright test", tool: "Bash(npx playwright test login.spec.ts)" },
];

/** The rules of a gate; with `allowEnv` the allow list also holds Read(./.env). */
export function rulesOf(gate: GateId, allowEnv: boolean): readonly string[] {
  return gate === "allow" && allowEnv ? [...RULES.allow, EXTRA_ALLOW] : RULES[gate];
}

/** Does a rule such as `Bash(git push *)` match a call? `*` matches any text. */
export function matches(rule: string, tool: string): boolean {
  const escaped = rule.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*\*?/g, ".*");
  return new RegExp(`^${escaped}$`).test(tool);
}

export type Verdict = { gate: GateId; rule: string; outcome: Outcome; index: number };

/** The first gate with a matching rule decides. Null when no rule matches. */
export function decide(call: number, allowEnv: boolean): Verdict | null {
  const tool = CALLS[call]?.tool ?? "";
  for (let index = 0; index < GATES.length; index++) {
    const gate = GATES[index] as GateId;
    const rule = rulesOf(gate, allowEnv).find((r) => matches(r, tool));
    if (rule) return { gate, rule, outcome: OUTCOME_OF[gate], index };
  }
  return null;
}

export type Phase = "arrive" | "pass" | "decide";

/** Which call, and what is happening to it, at each of the 7 steps. */
export const STEPS: readonly { call: number; phase: Phase }[] = [
  { call: 0, phase: "arrive" },
  { call: 0, phase: "decide" },
  { call: 1, phase: "pass" },
  { call: 1, phase: "decide" },
  { call: 2, phase: "pass" },
  { call: 2, phase: "decide" },
  { call: 0, phase: "decide" }, // the .env call again, now with the extra allow rule
];

export type Scene = {
  call: number;
  phase: Phase;
  /** Gates looked at so far for this call. */
  checked: number;
  /** The gate the call is at now (0 to 2). */
  current: number;
  verdict: Verdict | null;
  /** Set only in the decide phase. */
  outcome: Outcome | null;
  /** Calls blocked up to and including this step. */
  blocked: number;
};

export function sceneFor(step: number, allowEnv: boolean): Scene {
  const s = Math.max(0, Math.min(step, STEPS.length - 1));
  const { call, phase } = STEPS[s] as { call: number; phase: Phase };
  const verdict = decide(call, allowEnv);
  const at = verdict ? verdict.index : GATES.length - 1;
  const checked = phase === "arrive" ? 0 : phase === "pass" ? at : at + 1;
  const current = phase === "decide" ? at : checked;
  let blocked = 0;
  for (let i = 0; i <= s; i++) {
    const st = STEPS[i] as { call: number; phase: Phase };
    if (st.phase === "decide" && decide(st.call, allowEnv)?.outcome === "block") blocked++;
  }
  return { call, phase, checked, current, verdict, outcome: phase === "decide" && verdict ? verdict.outcome : null, blocked };
}
