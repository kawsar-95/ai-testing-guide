/**
 * The data behind the RAG failure-triage visual (components/visuals/RagFailureTriageStage.tsx).
 *
 * From the page: precision@k = relevant found / found, recall@k = relevant found / all relevant,
 * the example test asserts recall >= 0.9 and precision >= 0.6 with k=5, the cost test asserts
 * fewer than 800 tokens, and the triage asks four questions in order; the first "no" names the
 * failure mode.
 *
 * EXAMPLE NUMBERS (not on the page): 3 relevant chunks exist for the question, and every chunk
 * is 150 tokens long. In "context mismatch" the prompt builder keeps only 2 of the 5 chunks.
 */

export type Mode = "retrieval" | "mismatch" | "generation" | "gap";
export const MODES: readonly Mode[] = ["retrieval", "mismatch", "generation", "gap"];
export const DEFAULT_MODE: Mode = "retrieval";

/** k of the page's example test. */
export const K = 5;
/** Example: relevant chunks that exist in the knowledge base for the question (gap case: 0). */
export const RELEVANT_EXISTING = 3;
/** Example: tokens in one chunk. */
export const CHUNK_TOKENS = 150;
/** The page's cost test: total tokens must stay under this. */
export const TOKEN_LIMIT = 800;
export const RECALL_MIN = 0.9;
export const PRECISION_MIN = 0.6;

/** The answer to each triage question: yes, no, or not asked (the first "no" stops the walk). */
export type Answer = "yes" | "no" | "skip";

export type Chunk = { relevant: boolean; inPrompt: boolean };

export type Scene = {
  chunks: readonly Chunk[];
  expected: number;
  found: number;
  precision: number | null;
  recall: number | null;
  answers: readonly [Answer, Answer, Answer, Answer];
  /** Index (0 to 3) of the first "no": the question that names the failure mode. */
  verdict: number;
  promptChunks: number;
  tokens: number;
};

export function parseMode(live: unknown): Mode {
  return MODES.includes(live as Mode) ? (live as Mode) : DEFAULT_MODE;
}

function chunks(relevant: readonly number[], inPrompt: readonly number[]): Chunk[] {
  return Array.from({ length: K }, (_, i) => ({ relevant: relevant.includes(i), inPrompt: inPrompt.includes(i) }));
}

const ALL = [0, 1, 2, 3, 4];

export function sceneFor(mode: Mode): Scene {
  let list: Chunk[];
  let expected = RELEVANT_EXISTING;
  let answers: [Answer, Answer, Answer, Answer];
  switch (mode) {
    case "retrieval":
      list = chunks([], ALL);
      answers = ["no", "skip", "skip", "skip"];
      break;
    case "mismatch":
      list = chunks([0, 2, 4], [1, 3]);
      answers = ["yes", "no", "skip", "skip"];
      break;
    case "generation":
      list = chunks([0, 2, 4], ALL);
      answers = ["yes", "yes", "no", "skip"];
      break;
    default:
      list = chunks([], ALL);
      expected = 0;
      answers = ["skip", "skip", "skip", "no"];
  }
  const found = list.filter((c) => c.relevant).length;
  const promptChunks = list.filter((c) => c.inPrompt).length;
  return {
    chunks: list,
    expected,
    found,
    precision: found / K,
    recall: expected === 0 ? null : found / expected,
    answers,
    verdict: answers.indexOf("no"),
    promptChunks,
    tokens: promptChunks * CHUNK_TOKENS,
  };
}

/** How many triage questions are on the stage at a step (steps 2 to 5 reveal Q1 to Q4). */
export function revealed(step: number): number {
  if (step < 2) return 0;
  return Math.min(4, step - 1);
}

/** The first "no" if the walk has reached it by this step, else null. */
export function verdictAt(step: number, mode: Mode): number | null {
  const v = sceneFor(mode).verdict;
  return v < revealed(step) ? v : null;
}

/** What the retriever test would say about a number. */
export function passes(scene: Scene): { precision: boolean; recall: boolean } {
  return {
    precision: scene.precision !== null && scene.precision >= PRECISION_MIN,
    recall: scene.recall !== null && scene.recall >= RECALL_MIN,
  };
}

export function fmt(n: number | null): string {
  return n === null ? "—" : n.toFixed(2);
}
