/**
 * The data behind the prompt-four-parts visual (components/visuals/PromptFourPartsStage.tsx).
 *
 * The page names four parts of a prompt: role or context, the task, the format, and examples.
 * It also says a bad example teaches the wrong pattern, that chain-of-thought asks for the
 * reasoning before the answer, and that each language needs its own check.
 *
 * The page gives NO pass-rate numbers. Every pass rate below is an EXAMPLE number made up for
 * this picture (more parts, higher rate; a bad example, a lower rate; Bangla, 10 points lower).
 */

export type PartId = "role" | "task" | "format" | "examples";
export type Language = "en" | "bn";

export const PART_ORDER: readonly PartId[] = ["role", "task", "format", "examples"];
export const TOTAL_PARTS = PART_ORDER.length;

export type Scene = { parts: readonly PartId[]; badExample: boolean; cot: boolean };

/** What the prompt holds at each step of the visual (7 steps). */
export const SCENES: readonly Scene[] = [
  { parts: ["task"], badExample: false, cot: false },
  { parts: ["role", "task"], badExample: false, cot: false },
  { parts: ["role", "task", "format"], badExample: false, cot: false },
  { parts: ["role", "task", "format", "examples"], badExample: false, cot: false },
  { parts: ["role", "task", "format", "examples"], badExample: true, cot: false },
  { parts: ["role", "task", "format", "examples"], badExample: false, cot: true },
  { parts: ["role", "task", "format", "examples"], badExample: false, cot: true },
];

export const LAST_STEP = SCENES.length - 1;

/** The step where each part first appears. */
export const ADDED_AT: Readonly<Record<PartId, number>> = { task: 0, role: 1, format: 2, examples: 3 };

/** EXAMPLE numbers: pass rate (%) of an eval set by number of parts present. */
export const PASS_BY_PARTS: Readonly<Record<number, number>> = { 1: 40, 2: 55, 3: 75, 4: 92 };
/** EXAMPLE number: pass rate (%) when the one example is a bad one. */
export const BAD_EXAMPLE_PASS = 55;
/** EXAMPLE number: points lost when the prompt and the eval set are Bangla and nobody tuned them. */
export const BANGLA_DROP = 10;

export function sceneAt(step: number): Scene {
  return SCENES[Math.max(0, Math.min(step, LAST_STEP))] ?? SCENES[0]!;
}

export function partsCount(step: number): number {
  return sceneAt(step).parts.length;
}

export function hasPart(step: number, part: PartId): boolean {
  return sceneAt(step).parts.includes(part);
}

/** Does the output follow the requested format? True once the prompt asks for one. */
export function formatMatch(step: number): boolean {
  return hasPart(step, "format");
}

/** How many examples the prompt holds (one at most in this picture). */
export function examplesCount(step: number): number {
  return hasPart(step, "examples") ? 1 : 0;
}

/** Example pass rate, in percent, at a step and in a language. */
export function passRate(step: number, language: Language): number {
  const scene = sceneAt(step);
  const base = scene.badExample ? BAD_EXAMPLE_PASS : (PASS_BY_PARTS[scene.parts.length] ?? 0);
  return language === "bn" ? base - BANGLA_DROP : base;
}

export type Spread = "loose" | "narrower" | "narrow" | "tight" | "wrong";

/** How narrow the likely answers are: more context, a narrower continuation. */
export function spreadAt(step: number): Spread {
  const scene = sceneAt(step);
  if (scene.badExample) return "wrong";
  return (["loose", "narrower", "narrow", "tight"] as const)[scene.parts.length - 1] ?? "loose";
}

export type OutputKind = "loose" | "role" | "json" | "example" | "copied" | "reasoned";

/** Which sample answer the output card shows at a step. */
export function outputKind(step: number): OutputKind {
  const scene = sceneAt(step);
  if (scene.cot) return "reasoned";
  if (scene.badExample) return "copied";
  if (scene.parts.includes("examples")) return "example";
  if (scene.parts.includes("format")) return "json";
  if (scene.parts.includes("role")) return "role";
  return "loose";
}
