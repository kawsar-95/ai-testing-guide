/**
 * The data behind the context-engineering visual (components/visuals/AiSkillsContextEngineeringStage.tsx).
 *
 * The page says: the system prompt, every message (with tool results, images and documents) and
 * the tool definitions all use space in the context window; CLAUDE.md loads at the start of every
 * conversation; an @ import does not lower the cost because the imported file loads too; and as the
 * token count grows, accuracy and recall drop (context rot).
 *
 * EXAMPLE NUMBERS (the page gives none of these): the window size, the size of each part, the
 * import size and the accuracy curve are sample values. The page says only that very long
 * context lowers accuracy. The chips and the stage take every number from here.
 */

export type PartId = "system" | "tools" | "claude" | "messages" | "docs" | "import";

/** Example window size, in tokens. */
export const WINDOW_TOKENS = 200000;
/** Example sizes of the fixed parts, in tokens. */
export const SYSTEM_TOKENS = 3000;
export const TOOLS_TOKENS = 12000;
export const CLAUDE_TOKENS = 4000;
export const MESSAGES_TOKENS = 25000;
/** Example size of a file that CLAUDE.md pulls in with @path/to/import. */
export const IMPORT_TOKENS = 30000;

/** The slider: background documents as a share of the window, in percent. */
export const DOCS_MIN = 10;
export const DOCS_MAX = 100;
export const DOCS_STEP = 10;
export const DOCS_DEFAULT = 70;
/** Step 6 (trim): documents are cut to at most this share of the window. */
export const TRIM_PCT = 20;

export const LAST_STEP = 7;

export type Part = { id: PartId; tokens: number };

export function clampPct(pct: number): number {
  if (!Number.isFinite(pct)) return DOCS_DEFAULT;
  return Math.min(DOCS_MAX, Math.max(DOCS_MIN, Math.round(pct)));
}

/** The parts in the window at a step, from the bottom of the bar up. `docsPct` is the slider. */
export function partsFor(step: number, docsPct: number): readonly Part[] {
  const s = Math.max(0, Math.min(step, LAST_STEP));
  const parts: Part[] = [];
  if (s >= 1) parts.push({ id: "system", tokens: SYSTEM_TOKENS }, { id: "tools", tokens: TOOLS_TOKENS });
  if (s >= 2) parts.push({ id: "claude", tokens: CLAUDE_TOKENS });
  if (s >= 7) parts.push({ id: "import", tokens: IMPORT_TOKENS });
  if (s >= 3) parts.push({ id: "messages", tokens: MESSAGES_TOKENS });
  if (s >= 4) {
    const others = parts.reduce((sum, p) => sum + p.tokens, 0);
    const pct = s >= 6 ? Math.min(clampPct(docsPct), TRIM_PCT) : clampPct(docsPct);
    const wanted = Math.round((pct / 100) * WINDOW_TOKENS);
    parts.push({ id: "docs", tokens: Math.max(0, Math.min(wanted, WINDOW_TOKENS - others)) });
  }
  return parts;
}

/** Used = the sum of the parts. */
export function usedTokens(step: number, docsPct: number): number {
  return partsFor(step, docsPct).reduce((sum, p) => sum + p.tokens, 0);
}

export function usedPct(step: number, docsPct: number): number {
  return Math.round((usedTokens(step, docsPct) / WINDOW_TOKENS) * 100);
}

/** Free space left for the answer (the answer counts too). */
export function freeTokens(step: number, docsPct: number): number {
  return WINDOW_TOKENS - usedTokens(step, docsPct);
}

/**
 * Example accuracy (percent) for a used share of the window. Too little context: the model
 * guesses. Peak near 40% used. Then it falls: context rot. The shape is an example.
 */
export function accuracyAt(usedSharePct: number): number {
  const u = Math.max(0, Math.min(100, usedSharePct)) / 100;
  const peak = 0.4;
  const value = u <= peak ? 70 + (u / peak) * 22 : 92 - ((u - peak) / (1 - peak)) * 37;
  return Math.round(value);
}

export function accuracy(step: number, docsPct: number): number {
  return accuracyAt(usedPct(step, docsPct));
}

/** True when the window is full enough that accuracy has fallen below 70%. */
export function isRotting(step: number, docsPct: number): boolean {
  return accuracy(step, docsPct) < 70;
}

/** "62k" for 62000 (rounded to whole thousands). */
export function kLabel(tokens: number): string {
  return `${Math.round(tokens / 1000)}k`;
}

/** The tokens of one part at a step, or 0 when it is not in the window yet. */
export function tokensOf(id: PartId, step: number, docsPct: number): number {
  return partsFor(step, docsPct).find((p) => p.id === id)?.tokens ?? 0;
}
