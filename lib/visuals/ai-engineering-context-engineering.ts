/**
 * The data behind the context-engineering visual (components/visuals/AiEngineeringContextEngineeringStage.tsx).
 *
 * The page states: a test-case generator whose first version sends the whole API spec (300 pages),
 * all 40 old test plans and the story; the rebuilt version puts the system prompt and 3 good
 * examples first, the story last, loads only 2 endpoints just in time, counts tokens before each
 * call and puts the acceptance criteria at the end. Prompt caching reuses the prefix (order:
 * tools, system, messages); a timestamp at the top of the system prompt changes the prefix.
 *
 * EXAMPLE NUMBERS (not on the page): the window size, tokens per page and per plan, the sizes of
 * the system prompt, examples, story and criteria, the 4 pages of the 2 endpoints, the timestamp
 * size, the order of the blocks in the first version, and both prices. The page gives no token
 * or price figure. The chips and the stage take every number from here.
 */

export type BlockId = "timestamp" | "system" | "examples" | "spec" | "plans" | "story" | "criteria";

/** Example window size, in tokens. */
export const WINDOW_TOKENS = 128000;
/** Example: tokens in one page of the API spec. */
export const PAGE_TOKENS = 500;
/** The page's spec size, in pages. The slider goes from 0 to this. */
export const MAX_PAGES = 300;
export const DEFAULT_PAGES = MAX_PAGES;
/** The page: all 40 old test plans. Example: 1,000 tokens each. */
export const PLAN_COUNT = 40;
export const PLAN_TOKENS = 1000;
/** Example sizes of the stable part (the team format, then 3 good examples). */
export const SYSTEM_TOKENS = 1000;
export const EXAMPLES_TOKENS = 1000;
/** Example: the user story and its acceptance criteria. */
export const STORY_ONLY_TOKENS = 200;
export const CRITERIA_TOKENS = 300;
export const STORY_TOKENS = STORY_ONLY_TOKENS + CRITERIA_TOKENS;
/** The page: the model loads only the 2 endpoints the story names. Example: 4 pages for both. */
export const ENDPOINT_COUNT = 2;
export const ENDPOINT_PAGES = 4;
/** Example: a timestamp line at the top of the system prompt. */
export const TIMESTAMP_TOKENS = 20;
/** Example prices, in US dollars per million input tokens: normal, and read from the cache. */
export const INPUT_PER_MILLION = 3;
export const CACHED_PER_MILLION = 0.3;

export const LAST_STEP = 7;

export type Block = { id: BlockId; tokens: number };

/** Pages of the spec that are in the prompt: from step 4 on only the wanted endpoints are loaded. */
export function specPages(step: number, pages: number): number {
  const p = Math.max(0, Math.min(MAX_PAGES, Math.round(pages)));
  return step >= 4 ? Math.min(p, ENDPOINT_PAGES) : p;
}

/** The blocks of the prompt at a step, first to last. */
export function blocks(step: number, pages: number): readonly Block[] {
  const s = Math.max(0, Math.min(LAST_STEP, step));
  const spec: Block = { id: "spec", tokens: specPages(s, pages) * PAGE_TOKENS };
  const plans: Block = { id: "plans", tokens: PLAN_COUNT * PLAN_TOKENS };
  const system: Block = { id: "system", tokens: SYSTEM_TOKENS };
  const examples: Block = { id: "examples", tokens: EXAMPLES_TOKENS };
  const story: Block = { id: "story", tokens: STORY_TOKENS };
  if (s <= 1) return [story, spec, plans]; // first version (example order)
  if (s === 2) return [system, examples, story, spec, plans];
  if (s === 3) return [system, examples, spec, plans, story];
  if (s <= 5) return [system, examples, spec, story];
  const split: Block[] = [system, examples, spec, { id: "story", tokens: STORY_ONLY_TOKENS }, { id: "criteria", tokens: CRITERIA_TOKENS }];
  if (s === 6) return split;
  return [{ id: "timestamp", tokens: TIMESTAMP_TOKENS }, ...split];
}

export function totalTokens(step: number, pages: number): number {
  return blocks(step, pages).reduce((sum, b) => sum + b.tokens, 0);
}

/**
 * The cached prefix: the stable blocks (system prompt, examples) that lead the prompt.
 * Anything else first (a story, a timestamp) leaves nothing to reuse.
 */
export function prefixTokens(step: number, pages: number): number {
  let sum = 0;
  for (const b of blocks(step, pages)) {
    if (b.id !== "system" && b.id !== "examples") break;
    sum += b.tokens;
  }
  return sum;
}

/** cached share, in % = prefix / total, rounded. */
export function cachedShare(step: number, pages: number): number {
  const total = totalTokens(step, pages);
  return total === 0 ? 0 : Math.round((prefixTokens(step, pages) / total) * 100);
}

export function overflowBy(step: number, pages: number): number {
  return Math.max(0, totalTokens(step, pages) - WINDOW_TOKENS);
}

/** Cost of one request in US dollars, with the prefix read from the cache. */
export function costUsd(step: number, pages: number): number {
  const prefix = prefixTokens(step, pages);
  const rest = totalTokens(step, pages) - prefix;
  return (rest * INPUT_PER_MILLION + prefix * CACHED_PER_MILLION) / 1_000_000;
}

export function formatTokens(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function formatCost(usd: number): string {
  return `$${usd.toFixed(4)}`;
}
