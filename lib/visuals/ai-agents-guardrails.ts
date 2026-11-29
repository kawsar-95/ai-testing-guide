/**
 * The data behind the guardrails visual (components/visuals/AiAgentsGuardrailsStage.tsx).
 *
 * The page teaches: permission rules are checked in the order deny, then ask, then allow, and
 * the first match wins; an allow rule cannot make an exception to a deny rule. A tool with
 * needs_approval pauses the run for a person. The sandbox is an OS boundary on files and hosts;
 * in dontAsk mode a call that would ask is denied. max_budget_usd stops the run with
 * error_max_budget_usd, and spend can pass the cap by up to the cost of one response.
 *
 * EXAMPLE NUMBERS (not on the page): the cap of 3.00 USD and every cost below. The page gives
 * the rule order, the four actions (invented example) and the overshoot rule only.
 */

export type ActionId = "test" | "force" | "host" | "deploy";
export type GateId = "rules" | "approval" | "sandbox";
export type Outcome = "run" | "blocked" | "paused";

export const ACTION_IDS: readonly ActionId[] = ["test", "force", "host", "deploy"];
/** The order the visual asks the actions in. */
export const GATES: readonly GateId[] = ["rules", "approval", "sandbox"];

/** What the agent types, as the page's example shows it. */
export const ACTION_LABEL: Readonly<Record<ActionId, string>> = {
  test: "npm test",
  force: "git push --force",
  host: "curl evil.example",
  deploy: "deploy",
};

/** Example cost of the model response behind each action, in cents. */
export const COST_CENTS: Readonly<Record<ActionId, number>> = { test: 60, force: 50, host: 70, deploy: 40 };
/** Example max_budget_usd, in cents (3.00 USD). */
export const CAP_CENTS = 300;
/** Example cost of the last response, the one that crosses the cap, in cents. */
export const LAST_RESPONSE_CENTS = 90;
/** The scale of the budget bar, in cents. */
export const BAR_MAX_CENTS = 350;

export type Decision = {
  outcome: Outcome;
  /** The gate where the action stops, or the last gate (sandbox) when it runs. */
  gate: GateId;
  /** The reason, in short. */
  by: "allow" | "deny" | "no-allow" | "approval" | "sandbox";
};

/**
 * Rules check: deny, then ask, then allow; first match wins. Then the sandbox checks files and hosts.
 * `broad` is a broad allow rule on Bash; otherwise only `Bash(npm test)` is allowed.
 * The harness runs in dontAsk mode, as the page's CI example does, so a call that would ask is denied.
 */
export function decide(action: ActionId, broad: boolean): Decision {
  if (action === "force") return { outcome: "blocked", gate: "rules", by: "deny" };
  if (action === "deploy") return { outcome: "paused", gate: "approval", by: "approval" };
  if (action === "host") {
    return broad ? { outcome: "blocked", gate: "sandbox", by: "sandbox" } : { outcome: "blocked", gate: "rules", by: "no-allow" };
  }
  return { outcome: "run", gate: "sandbox", by: "allow" };
}

/** How many actions are decided at a step (0 to 6) of the visual. */
export function decidedCount(step: number): number {
  const byStep = [0, 1, 2, 2, 3, 4, 4];
  return byStep[Math.max(0, Math.min(step, 6))] ?? 4;
}

/** The action the stage shows travelling at a step, or null. */
export function focusAction(step: number): ActionId | null {
  const byStep: (ActionId | null)[] = [null, "test", "force", "force", "host", "deploy", null];
  return byStep[Math.max(0, Math.min(step, 6))] ?? null;
}

/** The decided actions at a step. */
export function decidedActions(step: number): readonly ActionId[] {
  return ACTION_IDS.slice(0, decidedCount(step));
}

export function allowedCount(step: number, broad: boolean): number {
  return decidedActions(step).filter((a) => decide(a, broad).outcome === "run").length;
}

/** Actions stopped for good (denied or refused). A paused action is not counted: it waits for a person. */
export function blockedCount(step: number, broad: boolean): number {
  return decidedActions(step).filter((a) => decide(a, broad).outcome === "blocked").length;
}

export function blockedBy(step: number, broad: boolean, gate: GateId): number {
  return decidedActions(step).filter((a) => {
    const d = decide(a, broad);
    return d.outcome === "blocked" && d.gate === gate;
  }).length;
}

export function pausedCount(step: number, broad: boolean): number {
  return decidedActions(step).filter((a) => decide(a, broad).outcome === "paused").length;
}

/** Spend so far, in cents. At step 6 one more response crosses the cap. */
export function spendCents(step: number): number {
  const base = decidedActions(step).reduce((sum, a) => sum + COST_CENTS[a], 0);
  return step >= 6 ? base + LAST_RESPONSE_CENTS : base;
}

export function overCapCents(step: number): number {
  return Math.max(0, spendCents(step) - CAP_CENTS);
}

export function capHit(step: number): boolean {
  return spendCents(step) >= CAP_CENTS;
}

export function usd(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
