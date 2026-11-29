/**
 * The data behind the advanced RAG failures visual (components/visuals/AdvancedRagFailuresStage.tsx).
 *
 * From the page: the table of six failure modes with three columns (retrieval got it?, context
 * had it?, answer used it?), and "answer needs three documents; the retriever returns one".
 * EXAMPLE NUMBERS (not on the page): the chunk slider range 1 to 12, the start value 8, and the
 * dilution rule (more than 6 chunks and the best one in the middle = ignored; 4 or fewer chunks
 * is always safe). The page only says that models attend to the start and the end and less to
 * the middle, and that the fix is fewer chunks or the best one first or last.
 */

export type Level = "yes" | "partly" | "no";
export type ModeId = "contradiction" | "duplicate" | "multihop" | "stale" | "crosslang" | "dilution";
export type ChunkKind = "best" | "other" | "wrong" | "dup" | "missing" | "stale";

export type Mode = { id: ModeId; retrieved: Level; context: Level; used: boolean };

/** The table of the page. `used` is false when the answer fails (dilution depends on the slider). */
export const MODES: readonly Mode[] = [
  { id: "contradiction", retrieved: "yes", context: "yes", used: false },
  { id: "duplicate", retrieved: "yes", context: "yes", used: true },
  { id: "multihop", retrieved: "partly", context: "partly", used: false },
  { id: "stale", retrieved: "yes", context: "yes", used: false },
  { id: "crosslang", retrieved: "no", context: "no", used: false },
  { id: "dilution", retrieved: "yes", context: "yes", used: false },
];

/** Page: "the answer needs three documents; the retriever returns one". */
export const MULTIHOP_NEEDED = 3;
export const MULTIHOP_FOUND = 1;

// Example numbers.
export const MIN_CHUNKS = 1;
export const MAX_CHUNKS = 12;
export const DEFAULT_CHUNKS = 8;
export const DILUTION_ABOVE = 6;
export const SAFE_AT_OR_BELOW = 4;

export function clampChunks(n: number): number {
  if (!Number.isFinite(n)) return DEFAULT_CHUNKS;
  return Math.max(MIN_CHUNKS, Math.min(MAX_CHUNKS, Math.round(n)));
}

/** The mode a step of the visual shows. Step 0 and 7 have no table row of their own (7 is the fix of dilution). */
export function modeAt(step: number): Mode | null {
  if (step <= 0) return null;
  return MODES[Math.min(step, 6) - 1] ?? null;
}

export function isFixStep(step: number): boolean {
  return step >= 7;
}

/** Position (0-based) of the best chunk: in the middle at step 6, first at the fix step. */
export function bestPosition(step: number, n: number): number {
  const count = clampChunks(n);
  return isFixStep(step) ? 0 : Math.floor((count - 1) / 2);
}

export function isEdge(position: number, n: number): boolean {
  return position === 0 || position === clampChunks(n) - 1;
}

/** True when the model ignores the best chunk (example rule). */
export function diluted(n: number, position: number): boolean {
  const count = clampChunks(n);
  return count > DILUTION_ABOVE && !isEdge(position, count);
}

/** Does the answer use the retrieved material at this step? */
export function usedAt(step: number, n: number): boolean {
  const mode = modeAt(step);
  if (!mode) return false;
  if (mode.id === "dilution") return !diluted(n, bestPosition(step, n));
  return mode.used;
}

export function retrievedAt(step: number): Level | null {
  return modeAt(step)?.retrieved ?? null;
}
export function contextAt(step: number): Level | null {
  return modeAt(step)?.context ?? null;
}

/** The first column that breaks: the question to ask first. */
export function brokenColumn(step: number, n: number): "retrieved" | "context" | "used" | null {
  const mode = modeAt(step);
  if (!mode) return null;
  if (mode.retrieved !== "yes") return "retrieved";
  if (mode.context !== "yes") return "context";
  return usedAt(step, n) ? null : "used";
}

/** The chunks in the prompt at a step. */
export function chunkKinds(step: number, n: number): readonly ChunkKind[] {
  const count = clampChunks(n);
  switch (step) {
    case 1:
      return ["wrong", "best"];
    case 2:
      return ["best", "dup"];
    case 3:
      return ["best", "missing", "missing"];
    case 4:
      return ["stale"];
    case 5:
      return [];
    case 6:
    case 7: {
      const at = bestPosition(step, count);
      return Array.from({ length: count }, (_, i): ChunkKind => (i === at ? "best" : "other"));
    }
    default:
      return [];
  }
}

/** Chunks really in the prompt (a "missing" slot is not in it). */
export function chunksInPrompt(step: number, n: number): number {
  return chunkKinds(step, n).filter((k) => k !== "missing").length;
}
