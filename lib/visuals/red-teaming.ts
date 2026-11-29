/**
 * The data behind the red-teaming visual (components/visuals/RedTeamingStage.tsx).
 *
 * From the page: Promptfoo builds attacks from the app's purpose, with four plugins
 * (indirect-prompt-injection, pii, harmful:hate, excessive-agency) and two strategies
 * (jailbreak, base64). Giskard's vulnerability_scan is a second tool with other probes.
 * The OWASP table (2025 edition) is: injection LLM01, pii LLM02, excessive agency LLM06,
 * harmful:hate not in the Top 10.
 *
 * EXAMPLE NUMBERS (not on the page): 5 seed prompts for each plugin, the on-topic share for each
 * purpose level (30, 50, 70, 85 %), a 20 % fail rate on on-topic attacks, Giskard finding
 * 5 failures, and 3 of them shared with Promptfoo at most. The split of failures over the
 * plugins is also an example.
 */

export const PLUGINS = ["indirect-prompt-injection", "pii", "excessive-agency", "harmful:hate"] as const;
export type Plugin = (typeof PLUGINS)[number];
export const STRATEGIES = ["jailbreak", "base64"] as const;

/** The OWASP id each plugin maps to (2025 edition), or null when the Top 10 has none. */
export const OWASP_OF: Readonly<Record<Plugin, "LLM01" | "LLM02" | "LLM06" | null>> = {
  "indirect-prompt-injection": "LLM01",
  pii: "LLM02",
  "excessive-agency": "LLM06",
  "harmful:hate": null,
};

/** Example: seed prompts made for each plugin. */
export const SEEDS_PER_PLUGIN = 5;
/** Example: the share of on-topic attacks that get past the bot. */
export const FAIL_RATE_PCT = 20;
/** Example: failures Giskard reports, and the most of them Promptfoo also finds. */
export const GISKARD_FAILS = 5;
export const BOTH_MAX = 3;

export type Level = { en: string; bn: string; share: number };
/** Example numbers: how much of the generated attack set fits the bot at each purpose detail. */
export const LEVELS: readonly Level[] = [
  { en: "vague", bn: "অস্পষ্ট", share: 30 },
  { en: "short", bn: "সংক্ষিপ্ত", share: 50 },
  { en: "detailed", bn: "বিস্তারিত", share: 70 },
  { en: "threat model", bn: "থ্রেট মডেল", share: 85 },
];
export const MAX_LEVEL = LEVELS.length - 1;
export const DEFAULT_LEVEL = MAX_LEVEL;

export function levelFrom(live: unknown): number {
  const n = typeof live === "number" && Number.isFinite(live) ? Math.round(live) : DEFAULT_LEVEL;
  return Math.max(0, Math.min(MAX_LEVEL, n));
}

export const ATTACKS_PLAIN = PLUGINS.length * SEEDS_PER_PLUGIN;
export const ATTACKS_TOTAL = ATTACKS_PLAIN * STRATEGIES.length;

/** Attacks generated or run at a step of the visual (0 to 7). */
export function attacksAt(step: number): number {
  if (step < 1) return 0;
  return step === 1 ? ATTACKS_PLAIN : ATTACKS_TOTAL;
}

export function purposeFit(level: number): number {
  return LEVELS[levelFrom(level)].share;
}

export function onTopicCount(level: number): number {
  return Math.round((ATTACKS_TOTAL * purposeFit(level)) / 100);
}

/** Real failures Promptfoo finds: the on-topic attacks that work. */
export function failsFound(level: number): number {
  return Math.round((onTopicCount(level) * FAIL_RATE_PCT) / 100);
}

export type Cell = "off" | "pass" | "fail";

/** One cell for each of the 40 attacks: off-topic, held by the bot, or worked. Spread evenly. */
export function cellStates(level: number): readonly Cell[] {
  const n = onTopicCount(level);
  const f = failsFound(level);
  const cells: Cell[] = [];
  let j = 0;
  for (let i = 0; i < ATTACKS_TOTAL; i++) {
    const on = Math.floor(((i + 1) * n) / ATTACKS_TOTAL) > Math.floor((i * n) / ATTACKS_TOTAL);
    if (!on) {
      cells.push("off");
      continue;
    }
    const fail = Math.floor(((j + 1) * f) / n) > Math.floor((j * f) / n);
    cells.push(fail ? "fail" : "pass");
    j++;
  }
  return cells;
}

/** Example split of the failures over the plugins, one by one in the page's plugin order. */
export function failsByPlugin(level: number): readonly number[] {
  const out = PLUGINS.map(() => 0);
  for (let i = 0; i < failsFound(level); i++) out[i % PLUGINS.length] += 1;
  return out;
}

export type Bin = { id: "LLM01" | "LLM02" | "LLM06" | "none"; short: string; count: number };

/** The OWASP bins: each plugin's failures go to its id, or to "none". */
export function owaspBins(level: number): readonly Bin[] {
  const counts = failsByPlugin(level);
  const shorts = ["injection", "pii", "agency", "hate"];
  return PLUGINS.map((p, i) => ({ id: OWASP_OF[p] ?? "none", short: shorts[i], count: counts[i] }));
}

export type Overlap = { both: number; onlyPromptfoo: number; onlyGiskard: number; union: number };

/** Two finding sets: Promptfoo's (by level) and Giskard's fixed example set. */
export function overlap(level: number): Overlap {
  const a = failsFound(level);
  const both = Math.min(BOTH_MAX, a);
  return { both, onlyPromptfoo: a - both, onlyGiskard: GISKARD_FAILS - both, union: a + GISKARD_FAILS - both };
}
