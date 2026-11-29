/**
 * The data behind the skills visual (components/visuals/ExtendSkillsStage.tsx).
 *
 * The page says: by default, a skill's description is always in context and the full skill
 * loads when someone invokes it. With `disable-model-invocation: true` the description is not
 * in context, and the full skill still loads when you invoke it. `allowed-tools` lets Claude
 * use the listed tools without a permission prompt during the turn that invokes the skill;
 * the grant clears when you send your next message.
 *
 * EXAMPLE NUMBERS (not on the page): each description counts as 1 line, and the body sizes
 * below are made up to show the cost. The page only says to keep SKILL.md under 500 lines.
 * The skills and the allowed tools (`find-bug`: Read Grep Glob) are the page's own examples.
 */

export type SkillId = "find-bug" | "test-design" | "analyze-security";

export type Skill = { id: SkillId; bodyLines: number };

/** Three of the page's six example skills. Body sizes are example numbers. */
export const SKILLS: readonly Skill[] = [
  { id: "find-bug", bodyLines: 18 },
  { id: "test-design", bodyLines: 25 },
  { id: "analyze-security", bodyLines: 20 },
];

/** The skill this session uses, and the one the switch can hide. */
export const USED_SKILL: SkillId = "find-bug";

/** Example number: one line of context for each description. */
export const DESC_LINES = 1;

/** The `allowed-tools` of the page's find-bug example. */
export const ALLOWED_TOOLS: readonly string[] = ["Read", "Grep", "Glob"];

/** Example number: the room the context bar draws, in lines. */
export const CONTEXT_CAPACITY_LINES = 40;

/** The steps of the visual. */
export const STEP = { start: 0, ask: 1, pick: 2, load: 3, approve: 4, run: 5, end: 6 } as const;

export function usedBodyLines(): number {
  return SKILLS.find((s) => s.id === USED_SKILL)?.bodyLines ?? 0;
}

/** `hidden` = the switch `disable-model-invocation: true` is on for the used skill. */
export function descriptionCount(hidden: boolean): number {
  return SKILLS.length - (hidden ? 1 : 0);
}

/** Does the description of this skill sit in context? */
export function descriptionInContext(id: SkillId, hidden: boolean): boolean {
  return !(hidden && id === USED_SKILL);
}

/** Who starts the skill: Claude (from the description) or you (with /name). */
export function startedBy(hidden: boolean): "claude" | "you" {
  return hidden ? "you" : "claude";
}

/** How many full bodies are loaded at a step. Only the used skill loads, from step 3 on. */
export function bodiesLoaded(step: number): number {
  return step >= STEP.load ? 1 : 0;
}

export function bodyLinesLoaded(step: number): number {
  return bodiesLoaded(step) * usedBodyLines();
}

/** Lines of context the skills take at a step: the descriptions plus the loaded body. */
export function contextLines(step: number, hidden: boolean): number {
  return descriptionCount(hidden) * DESC_LINES + bodyLinesLoaded(step);
}

/** Tools that need no permission prompt at a step: the grant lasts from step 4 to step 5. */
export function preApproved(step: number): number {
  return step >= STEP.approve && step < STEP.end ? ALLOWED_TOOLS.length : 0;
}

/** Context lines that the two unused bodies would add if they were loaded too (they are not). */
export function unusedBodyLines(): number {
  return SKILLS.filter((s) => s.id !== USED_SKILL).reduce((sum, s) => sum + s.bodyLines, 0);
}
