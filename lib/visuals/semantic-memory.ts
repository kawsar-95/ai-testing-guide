/**
 * The data behind the semantic-memory visual (components/visuals/SemanticMemoryStage.tsx).
 *
 * The page's example: in session 1 the user says the team uses pytest and the staging server,
 * and the chatbot writes both facts. In a later session it reads the memory first and answers
 * with the pytest option. Then the user says the team moved to a new runner. If the chatbot
 * only adds the new fact, memory holds two facts that disagree (the over-insert problem).
 * The page gives no counts; "2 starting facts, 1 changed" is the tutorial's example numbers.
 * The stage and the chips take every number from here.
 */

export type Fact = { subject: "tests" | "server"; value: "pytest" | "new runner" | "staging" };

export const PYTEST: Fact = { subject: "tests", value: "pytest" };
export const STAGING: Fact = { subject: "server", value: "staging" };
export const NEW_RUNNER: Fact = { subject: "tests", value: "new runner" };

/** The step where the chatbot writes the first two facts. */
export const WRITE_STEP = 1;
/** The step where the user changes a fact (said, not yet written). */
export const CHANGE_STEP = 4;
/** The step where the chatbot writes the changed fact. */
export const UPDATE_STEP = 5;
/** The step where the next answer is given. */
export const ANSWER_STEP = 6;

/** The facts in memory at a step. `update` is true when the chatbot replaces the old fact. */
export function factsAt(step: number, update: boolean): readonly Fact[] {
  if (step < WRITE_STEP) return [];
  if (step < UPDATE_STEP) return [PYTEST, STAGING];
  return update ? [NEW_RUNNER, STAGING] : [PYTEST, STAGING, NEW_RUNNER];
}

/** How many facts are stored. */
export function factCount(step: number, update: boolean): number {
  return factsAt(step, update).length;
}

/** Items that share a subject with another item but hold a different value. */
export function conflictCount(step: number, update: boolean): number {
  const facts = factsAt(step, update);
  return facts.filter((f) => facts.some((g) => g !== f && g.subject === f.subject && g.value !== f.value)).length;
}

export function isConflict(fact: Fact, step: number, update: boolean): boolean {
  const facts = factsAt(step, update);
  return facts.some((g) => g !== fact && g.subject === fact.subject && g.value !== fact.value);
}

/** The values the next answer could use for the test tool: one fact, or two that disagree. */
export function possibleAnswers(step: number, update: boolean): readonly string[] {
  return Array.from(new Set(factsAt(step, update).filter((f) => f.subject === "tests").map((f) => f.value)));
}

/** True when the answer at this step has one clear value. */
export function answerIsClear(step: number, update: boolean): boolean {
  return possibleAnswers(step, update).length === 1;
}
