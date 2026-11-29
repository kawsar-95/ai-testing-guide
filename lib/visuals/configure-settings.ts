/**
 * The data behind the "Which setting wins" visual (components/visuals/ConfigureSettingsStage.tsx).
 *
 * The page names five levels, highest first: managed settings, the command line (--settings),
 * project local, shared project, user. A single-value key such as `model` uses the value of the
 * highest level that sets it. A list key such as `permissions.allow` merges: the lists are combined.
 * Environment variables are not a level: ANTHROPIC_MODEL applies over the `model` key of any file.
 *
 * From the page: shared project sets "sonnet", project local sets "opus" (the page's own example).
 * EXAMPLE NUMBERS, not on the page: the model of the other levels (user, command line, managed),
 * the ANTHROPIC_MODEL value, and how many `permissions.allow` rules each level holds.
 */

export type LevelId = "managed" | "cli" | "local" | "shared" | "user";

/** The levels, highest first (the page's order). */
export const LEVELS: readonly LevelId[] = ["managed", "cli", "local", "shared", "user"];

/** The `model` value each level sets. Shared "sonnet" and local "opus" are from the page; the rest are examples. */
export const MODEL: Readonly<Record<LevelId, string>> = {
  managed: "haiku",
  cli: "opusplan",
  local: "opus",
  shared: "sonnet",
  user: "haiku",
};

/** Example number of `permissions.allow` rules in each level (example numbers). */
export const ALLOW_RULES: Readonly<Record<LevelId, number>> = {
  managed: 1,
  cli: 0,
  local: 1,
  shared: 2,
  user: 1,
};

/** The step (0-based) of the visual at which a level starts to set `model`. */
export const REVEAL_STEP: Readonly<Record<LevelId, number>> = {
  user: 1,
  shared: 2,
  local: 3,
  cli: 4,
  managed: 5,
};

/** The step at which the allow lists show and merge. */
export const ALLOW_STEP = 6;
/** The step at which the environment variable shows. */
export const ENV_STEP = 7;
/** Example value of ANTHROPIC_MODEL (example number, not on the page). */
export const ENV_MODEL = "opus";
export const LEVEL_COUNT = LEVELS.length;

export type Enabled = Readonly<Record<LevelId, boolean>>;

export const ALL_ON: Enabled = { managed: true, cli: true, local: true, shared: true, user: true };

/** Reads the value of the stage's toggles. Anything that is not a toggle record means "all on". */
export function toEnabled(live: unknown): Enabled {
  if (typeof live !== "object" || live === null) return ALL_ON;
  const rec = live as Partial<Record<LevelId, unknown>>;
  const out = { ...ALL_ON } as Record<LevelId, boolean>;
  for (const id of LEVELS) if (typeof rec[id] === "boolean") out[id] = rec[id] as boolean;
  return out;
}

/** True when the level is switched on and its file has the model key at this step. */
export function setsModel(level: LevelId, step: number, on: Enabled): boolean {
  return on[level] && step >= REVEAL_STEP[level];
}

/** The levels that set `model`, highest first. */
export function levelsSetting(step: number, on: Enabled): readonly LevelId[] {
  return LEVELS.filter((id) => setsModel(id, step, on));
}

/** The level whose file wins, ignoring the environment variable. */
export function fileWinner(step: number, on: Enabled): LevelId | null {
  return levelsSetting(step, on)[0] ?? null;
}

export type Winner = { source: LevelId | "env" | null; value: string | null };

/** The model a session uses: the environment variable if it shows, else the highest level. */
export function winner(step: number, on: Enabled): Winner {
  if (step >= ENV_STEP) return { source: "env", value: ENV_MODEL };
  const level = fileWinner(step, on);
  return level ? { source: level, value: MODEL[level] } : { source: null, value: null };
}

/** Allow rules a level holds at this step (0 before the lists show, or when the level is off). */
export function allowFrom(level: LevelId, step: number, on: Enabled): number {
  return step >= ALLOW_STEP && on[level] ? ALLOW_RULES[level] : 0;
}

/** The merged list: every level adds its rules, none replaces another. */
export function allowTotal(step: number, on: Enabled): number {
  return LEVELS.reduce((sum, id) => sum + allowFrom(id, step, on), 0);
}
