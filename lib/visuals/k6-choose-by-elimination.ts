/**
 * The data behind the "choose by elimination" visual (components/visuals/K6ChooseByElimination Stage).
 *
 * Every fact comes from content/k6/choosing-a-tool.mdx: eleven tools, the tutorial's own
 * method (its owner's view, "not a rule"), and the 66 % of the Stack Overflow Developer
 * Survey 2025. No number here is an invented example. The page says its first notes dropped
 * Gatling at the language gate, which is out of date; this model follows the notes for the
 * final answer (k6) and marks Gatling as "check its docs".
 */

export type ToolId =
  | "loadrunner" | "blazemeter" | "neoload" | "stormforge"
  | "jmeter" | "locust" | "grinder" | "wrk"
  | "k6" | "artillery" | "gatling";

export type Language = "javascript" | "python";

export type Tool = {
  id: ToolId;
  name: string;
  /** Free or open source in the owner's view (gate 1). */
  free: boolean;
  /** Languages the page says you can write tests in. Empty: the page does not say. */
  langs: readonly string[];
};

/** In the layout order of the stage: three rows (4 + 4 + 3). */
export const TOOLS: readonly Tool[] = [
  { id: "loadrunner", name: "LoadRunner", free: false, langs: [] },
  { id: "blazemeter", name: "BlazeMeter", free: false, langs: [] },
  { id: "neoload", name: "NeoLoad", free: false, langs: [] },
  { id: "stormforge", name: "StormForge", free: false, langs: [] },
  { id: "jmeter", name: "JMeter", free: true, langs: ["java"] },
  { id: "locust", name: "Locust", free: true, langs: ["python"] },
  { id: "grinder", name: "Grinder", free: true, langs: [] },
  { id: "wrk", name: "wrk", free: true, langs: ["lua"] },
  { id: "k6", name: "k6", free: true, langs: ["javascript"] },
  { id: "artillery", name: "Artillery", free: true, langs: ["yaml", "typescript", "javascript"] },
  { id: "gatling", name: "Gatling", free: true, langs: ["java", "javascript", "typescript", "kotlin", "scala"] },
];

export const TOTAL_TOOLS = TOOLS.length;
/** Share of Stack Overflow Developer Survey 2025 respondents who did extensive work in JavaScript. */
export const JS_SHARE_PERCENT = 66;

export const LANGUAGES: readonly Language[] = ["javascript", "python"];
export const LANGUAGE_NAME: Readonly<Record<Language, string>> = { javascript: "JavaScript", python: "Python" };
/** The tool each language leaves at the end. */
export const FINAL_TOOL: Readonly<Record<Language, ToolId>> = { javascript: "k6", python: "locust" };

export function toLanguage(live: unknown): Language {
  return live === "python" ? "python" : "javascript";
}

/** How many gates have been applied at a step (0 to 3). */
const GATES_DONE = [0, 1, 1, 2, 2, 3, 3] as const;
/** The gate in focus at a step, or -1. */
const ACTIVE_GATE = [-1, 0, 1, 1, 2, 2, -1] as const;

export function gatesDone(step: number): number {
  return GATES_DONE[Math.min(Math.max(step, 0), GATES_DONE.length - 1)] ?? 0;
}
export function activeGate(step: number): number {
  return ACTIVE_GATE[Math.min(Math.max(step, 0), ACTIVE_GATE.length - 1)] ?? -1;
}

function supports(tool: Tool, lang: Language): boolean {
  return tool.langs.includes(lang);
}

/** The tools still in after the gates applied at this step. */
export function survivors(step: number, lang: Language): readonly ToolId[] {
  const done = gatesDone(step);
  let list = TOOLS.filter((t) => done < 1 || t.free);
  if (done >= 2) list = list.filter((t) => supports(t, lang));
  // Gate 3, the notes' run: the beginner test leaves k6 (JavaScript) or the one tool (Python).
  if (done >= 3) list = list.filter((t) => t.id === FINAL_TOOL[lang]);
  return list.map((t) => t.id);
}

/** Tools drawn green: the ones that fit the language at step 2, the shortlist from step 4 on. */
export function highlighted(step: number, lang: Language): readonly ToolId[] {
  if (step === 2) return TOOLS.filter((t) => t.free && supports(t, lang)).map((t) => t.id);
  if (step >= 4) return survivors(step, lang);
  return [];
}

export function leftCount(step: number, lang: Language): number {
  return survivors(step, lang).length;
}

export function removedCount(step: number, lang: Language): number {
  return TOTAL_TOOLS - leftCount(step, lang);
}

/** How many tools a gate (0, 1 or 2) removes, or null when it is not applied yet. */
export function droppedByGate(gate: number, step: number, lang: Language): number | null {
  if (gatesDone(step) <= gate) return null;
  const before = gate === 0 ? TOTAL_TOOLS : leftAfterGate(gate, lang);
  return before - leftAfterGate(gate + 1, lang);
}

/** Tools left after `n` gates. */
export function leftAfterGate(n: number, lang: Language): number {
  const step = n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 3 : 5;
  return leftCount(step, lang);
}

/** Gatling is the tool the notes skipped; a current run checks its docs. Shown from step 5, JavaScript only. */
export function gatlingUnchecked(step: number, lang: Language): boolean {
  return lang === "javascript" && step >= 5;
}
