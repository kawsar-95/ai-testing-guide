/**
 * The data behind the "Which CLAUDE.md files load" visual (components/visuals/ConfigureClaudeMdStage.tsx).
 *
 * From the page: Claude Code loads CLAUDE.md files in this order, broadest first: managed policy,
 * user, project, local. It joins them; no file overrides another. A CLAUDE.md in a subdirectory
 * below the working directory does not load at launch; it loads when Claude reads, writes, or
 * edits a file there. The first 200 lines or the first 25KB of MEMORY.md load at the start.
 * CLAUDE.md is context, not enforced configuration, so a hook enforces; CLAUDE.md only asks.
 *
 * EXAMPLE NUMBERS (not on the page): the project has all four layers present, so 4 files load at
 * launch; the example MEMORY.md has 240 lines. Cap values (200 lines, 25KB) are from the page.
 */

export type LayerId = "managed" | "user" | "project" | "local";

/** Load order from the broadest scope to the most specific. */
export const LAYERS: readonly LayerId[] = ["managed", "user", "project", "local"];

/** Cap on MEMORY.md at the start of a conversation (page: 200 lines or 25KB). */
export const MEMORY_LINE_CAP = 200;
export const MEMORY_KB_CAP = 25;
/** Example number: the lines in the example MEMORY.md. */
export const MEMORY_LINES_EXAMPLE = 240;

/** The step at which each layer loads (0-based). */
export const LAYER_STEP: Readonly<Record<LayerId, number>> = { managed: 1, user: 1, project: 2, local: 2 };
/** The step at which Claude touches a file in tests/e2e/. */
export const TOUCH_STEP = 5;
export const MEMORY_STEP = 6;
export const RULE_STEP = 7;

export function layerLoaded(id: LayerId, step: number): boolean {
  return step >= LAYER_STEP[id];
}

/** CLAUDE.md files loaded at launch (the four layers present in the example). */
export function launchFiles(step: number): number {
  return LAYERS.filter((id) => layerLoaded(id, step)).length;
}

/** tests/e2e/CLAUDE.md loads only after Claude touches a file in tests/e2e/. */
export function subfolderLoaded(step: number, touched: boolean): boolean {
  return step >= TOUCH_STEP && touched;
}

export function subfolderFiles(step: number, touched: boolean): number {
  return subfolderLoaded(step, touched) ? 1 : 0;
}

/** All CLAUDE.md files in the context at a step. */
export function filesInContext(step: number, touched: boolean): number {
  return launchFiles(step) + subfolderFiles(step, touched);
}

/** MEMORY.md lines that load: at most the cap. */
export function memoryLinesLoaded(lines: number = MEMORY_LINES_EXAMPLE): number {
  return Math.min(lines, MEMORY_LINE_CAP);
}

/** Lines of MEMORY.md at a step (0 before it loads). */
export function memoryAtStep(step: number): number {
  return step >= MEMORY_STEP ? memoryLinesLoaded() : 0;
}

/** Rules that CLAUDE.md alone can enforce: none. Only a hook blocks an action. */
export const ENFORCED_BY_CLAUDE_MD = 0;
