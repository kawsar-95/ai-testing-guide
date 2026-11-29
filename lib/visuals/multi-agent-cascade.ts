/**
 * The data behind the multi-agent cascade visual (components/visuals/MultiAgentCascadeStage.tsx).
 *
 * The page names a pipeline: a researcher gathers, a writer drafts, a reviewer critiques, a
 * publisher posts. The handoffs are: findings with source ids, a draft plus the findings it
 * claims to have used, a verdict. The cascade test plants a finding with a source id that does
 * not exist and expects the reviewer to reject the draft and name the missing source.
 *
 * Numbers from the page: the multi-agent chain used 3 calls, 4,200 tokens, quality 0.88
 * (marked illustrative); the single agent used 1 call, 1,100 tokens, quality 0.84.
 * EXAMPLE NUMBERS (not on the page): the source ids S1, S2, S3 and the fake id S99, and how
 * many findings the researcher returns. The page's own fake id is "policy-v5#chunk-99"; S99
 * is a short stand-in.
 */

export type AgentId = "researcher" | "writer" | "reviewer" | "publisher";

export const AGENT_IDS: readonly AgentId[] = ["researcher", "writer", "reviewer", "publisher"];

/** The sources that really exist (example ids). The reviewer checks against this list. */
export const SOURCES: readonly string[] = ["S1", "S2", "S3"];
/** The planted source id: it does not exist (example id). */
export const FAKE_ID = "S99";

/** The illustrative cost comparison of the page. */
export const MULTI = { calls: 3, tokens: 4200, quality: 0.88 } as const;
export const SINGLE = { calls: 1, tokens: 1100, quality: 0.84 } as const;

/** Tokens of the chain over tokens of one agent, to one decimal (about 3.8). */
export function tokenRatio(): number {
  return Math.round((MULTI.tokens / SINGLE.tokens) * 10) / 10;
}

/** The step (0-based) at which the defect is planted, and the last step of the visual. */
export const PLANT_STEP = 3;
export const LAST_STEP = 7;

export function planted(step: number): boolean {
  return step >= PLANT_STEP;
}

/** The source ids of the findings the researcher returns at a step. */
export function researcherList(step: number): readonly string[] {
  return planted(step) ? [...SOURCES, FAKE_ID] : SOURCES;
}

/** The source ids the writer's draft cites at a step. Empty until the writer drafts (step 2). */
export function writerCites(step: number): readonly string[] {
  if (step < 2) return [];
  return step >= 4 ? [...SOURCES, FAKE_ID] : SOURCES;
}

/** The reviewer's rule: every cited source id must be in the list of real sources. */
export function missingSources(cited: readonly string[]): readonly string[] {
  return cited.filter((id) => !SOURCES.includes(id));
}

/** How many of the findings the writer received. The contract holds: nothing is dropped. */
export function receivedByWriter(step: number): number {
  return step >= 1 ? researcherList(step).length : 0;
}

export type Verdict = "reject" | "pass";

/** The reviewer's verdict, or null before the reviewer decides (step 5). */
export function verdict(step: number, checkOn: boolean): Verdict | null {
  if (step < 5) return null;
  return checkOn && missingSources(writerCites(step)).length > 0 ? "reject" : "pass";
}

export function published(step: number, checkOn: boolean): boolean {
  return step >= 6 && verdict(step, checkOn) === "pass";
}

/** Is the fake claim live? Only when the draft passed the reviewer. */
export function badClaimLive(step: number, checkOn: boolean): boolean {
  return published(step, checkOn) && missingSources(writerCites(step)).length > 0;
}

/** Defects caught: the planted defect counts once, and only a rejection catches it. */
export function defectsCaught(step: number, checkOn: boolean): number {
  return verdict(step, checkOn) === "reject" ? 1 : 0;
}

export const DEFECTS_PLANTED = 1;

/** How many of the four agents have run at a step. The publisher runs only if the draft passed. */
export function agentsRun(step: number, checkOn: boolean): number {
  if (step < 1) return 1;
  if (step < 5) return 2;
  if (step < 6) return 3;
  return checkOn && verdict(step, checkOn) === "reject" ? 3 : 4;
}

/** The index (0-3) of the furthest agent reached at a step. */
export function reachedAgent(step: number, checkOn: boolean): number {
  return agentsRun(step, checkOn) - 1;
}

/** Real sources over listed sources in the researcher's output. */
export function realSources(step: number): { real: number; listed: number } {
  const list = researcherList(step);
  return { real: list.filter((id) => SOURCES.includes(id)).length, listed: list.length };
}
