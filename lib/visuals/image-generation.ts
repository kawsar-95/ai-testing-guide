/**
 * The data behind the image generation visual (components/visuals/ImageGenerationStage.tsx).
 *
 * The page names this flow: prompt, safety filter, image model, safety filter, image file, and the
 * marks on the file (a watermark in the pixels, and Content Credentials: signed C2PA metadata).
 * Numbers from the page: 2 safety filters, "up to 2 minutes" for a complex prompt, the error code
 * `moderation_blocked`, and a test path of 5 steps (upload, resize, compress, download, share).
 * Example, not from the page: the example file loses its Content Credentials after a resize and
 * re-save. The page only says that credentials can be removed from a file.
 */

export type NodeId = "laptop" | "promptFilter" | "model" | "outputFilter" | "file";

export const NODE_IDS: readonly NodeId[] = ["laptop", "promptFilter", "model", "outputFilter", "file"];

/** The page: the API filters all prompts and all generated images, so there are two filters. */
export const FILTER_COUNT = 2;
/** The page: a complex prompt can take up to 2 minutes. */
export const MAX_GENERATION_MIN = 2;
/** The page: a blocked request returns an error with this code. */
export const ERROR_CODE = "moderation_blocked";
/** The page: the full path to test provenance. */
export const TEST_PATH: readonly string[] = ["upload", "resize", "compress", "download", "share"];
/** The visual step where the two marks are added to the file. */
export const MARKS_STEP = 4;
/** The visual step where the tester resizes and re-saves the file. */
export const BREAK_STEP = 6;
/** The visual step of the blocked prompt. */
export const BLOCKED_STEP = 7;

/** How many nodes of the flow are lit at a step (1 to 5). */
export function litCount(step: number): number {
  const byStep = [2, 2, 3, 4, 5, 5, 5, 2];
  return byStep[Math.max(0, Math.min(step, byStep.length - 1))] ?? 2;
}

/** The node that does the work at a step. */
export function activeNode(step: number): NodeId {
  const byStep: readonly NodeId[] = ["promptFilter", "promptFilter", "model", "outputFilter", "file", "laptop", "file", "promptFilter"];
  return byStep[Math.max(0, Math.min(step, byStep.length - 1))] ?? "laptop";
}

/** A blocked prompt stops at the prompt filter and returns an error. */
export function isBlocked(step: number): boolean {
  return step === BLOCKED_STEP;
}

/** The file exists, with its marks, from step 4 to step 6. */
export function hasMarks(step: number): boolean {
  return step >= MARKS_STEP && step < BLOCKED_STEP;
}

/** True when the Content Credentials are still on the file. `resized` is the switch (resize and re-save). */
export function credentialsIntact(step: number, resized: boolean): boolean {
  if (!hasMarks(step)) return false;
  return !(resized && step >= BREAK_STEP);
}

/** 1 or 0, the value of the chip. */
export function credentialsValue(step: number, resized: boolean): number {
  return credentialsIntact(step, resized) ? 1 : 0;
}

/** The tester reads the credentials from step 5; a missing credential proves nothing about a real photo. */
export function testerReads(step: number): boolean {
  return step === 5 || step === 6;
}
