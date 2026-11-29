/**
 * The data behind the permission-rules visual (components/visuals/HarnessPermissionRulesStage.tsx).
 *
 * The page teaches: a rule is `Tool` or `Tool(specifier)` in one of three lists (allow, ask, deny).
 * Claude Code checks deny, then ask, then allow. The first match sets the outcome. If no rule
 * matches, the permission mode decides (`default` prompts before most shell commands). Claude Code
 * enforces the rules, not the model. The sandbox wraps shell commands only.
 *
 * From the page: allow Bash(npm run *), deny Read(./.env), deny Bash(aws *).
 * EXAMPLE (not on the page): the allow rule Bash(aws s3 *) and the four sample calls. They show
 * a call that fits a deny rule and an allow rule at once. The stage and the chips take every
 * number from these rules.
 */

export type ListName = "deny" | "ask" | "allow";
export type Outcome = "deny" | "ask" | "allow";
export type DecidedBy = ListName | "mode";

/** The order in which Claude Code checks the lists. */
export const ORDER: readonly ListName[] = ["deny", "ask", "allow"];

/** The permission mode of the example. In `default` mode a call that no rule decides prompts the user. */
export const MODE_NAME = "default";
export const MODE_OUTCOME: Outcome = "ask";

export type Rule = { id: string; list: ListName; tool: string; spec: string; pattern: string; fromPage: boolean };

function rule(list: ListName, tool: string, spec: string, fromPage: boolean): Rule {
  return { id: `${list}-${tool}-${spec}`, list, tool, spec, pattern: `${tool}(${spec})`, fromPage };
}

export const RULES: readonly Rule[] = [
  rule("deny", "Read", "./.env", true),
  rule("deny", "Bash", "aws *", true),
  rule("allow", "Bash", "npm run *", true),
  // Example rule, not on the page: it lets a call fit a deny rule and an allow rule at once.
  rule("allow", "Bash", "aws s3 *", false),
];

export type Call = { id: string; tool: string; arg: string; pill: string };

function call(tool: string, arg: string): Call {
  return { id: `${tool}:${arg}`, tool, arg, pill: `${tool}(${arg})` };
}

/** Example calls (not on the page). The default one is the "deny beats allow" case. */
export const CALLS: readonly Call[] = [
  call("Bash", "aws s3 ls"),
  call("Bash", "npm run test"),
  call("Read", "./.env"),
  call("Bash", "git push"),
];
export const DEFAULT_CALL_ID = CALLS[0].id;

export function callFor(live: unknown): Call {
  return CALLS.find((c) => c.id === live) ?? CALLS[0];
}

/** In a rule specifier `*` matches any text, spaces too. Everything else must match exactly. */
export function matchesRule(c: Call, r: Rule): boolean {
  if (c.tool !== r.tool) return false;
  const re = new RegExp("^" + r.spec.split("*").map((p) => p.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$");
  return re.test(c.arg);
}

/** Every rule whose pattern fits the call, in any list. */
export function fitting(c: Call): readonly Rule[] {
  return RULES.filter((r) => matchesRule(c, r));
}

export type Decision = { winner: Rule | null; by: DecidedBy; outcome: Outcome; winnerIndex: number };

/** First match wins, in the order deny, ask, allow. No match: the mode decides. */
export function decide(c: Call): Decision {
  for (let i = 0; i < ORDER.length; i++) {
    const hit = RULES.find((r) => r.list === ORDER[i] && matchesRule(c, r));
    if (hit) return { winner: hit, by: ORDER[i], outcome: ORDER[i], winnerIndex: i };
  }
  return { winner: null, by: "mode", outcome: MODE_OUTCOME, winnerIndex: ORDER.length };
}

/** What the order would give if allow were checked first. It shows why the order matters. */
export function decideAllowFirst(c: Call): Outcome {
  const allowHit = RULES.some((r) => r.list === "allow" && matchesRule(c, r));
  return allowHit ? "allow" : decide(c).outcome;
}

/** How many lists have been checked at a step (0 to 6): none, deny only, then all three. */
export function checkedCount(step: number): number {
  if (step <= 0) return 0;
  if (step === 1) return 1;
  return ORDER.length;
}

export type GateState = "idle" | "match" | "pass" | "skipped";

/** The state of one gate (0 deny, 1 ask, 2 allow) at a step. */
export function gateState(step: number, c: Call, gate: number): GateState {
  if (gate >= checkedCount(step)) return "idle";
  const w = decide(c).winnerIndex;
  if (gate > w) return "skipped";
  return gate === w ? "match" : "pass";
}

/** Rules that fit the call, counted over the lists checked so far. */
export function matchedSoFar(step: number, c: Call): number {
  const n = checkedCount(step);
  return fitting(c).filter((r) => ORDER.indexOf(r.list) < n).length;
}

/** Who decided, once the decision is made: a list, or the mode (from step 4). */
export function decidedBy(step: number, c: Call): DecidedBy | null {
  const d = decide(c);
  if (d.winnerIndex < ORDER.length) return checkedCount(step) > d.winnerIndex ? d.by : null;
  return step >= 4 ? "mode" : null;
}

/** ✓ allowed, ✗ denied, ? asks the user, – not decided yet. */
export function outcomeSymbol(step: number, c: Call): string {
  if (!decidedBy(step, c)) return "–";
  const o = decide(c).outcome;
  return o === "allow" ? "✓" : o === "deny" ? "✗" : "?";
}

/** Does the call end in the sandboxed shell? Only a Bash call that is not denied. */
export function reachesShell(c: Call): boolean {
  return c.tool === "Bash" && decide(c).outcome !== "deny";
}

export function sandboxSymbol(c: Call): string {
  return reachesShell(c) ? "✓" : "✗";
}
