/**
 * The data behind the capstone-setup-routing visual (components/visuals/CapstoneSetupRoutingStage.tsx).
 *
 * route(), the three branches, the 3 collections x n_results 3 and the order_id kept in state come
 * from the page's code. The questions are the page's test cases, plus one follow-up question that
 * is an example (it has the word "order" but no number). The "30 days" and "14 days" of the
 * source-conflict step are example numbers, not from the page.
 */

export type Branch = "search_docs" | "check_order" | "escalate";
export const BRANCHES: readonly Branch[] = ["search_docs", "check_order", "escalate"];

export const HANDOFF_PHRASES: readonly string[] = ["speak to a manager", "talk to a human"];
export const COLLECTIONS = 3;
export const N_RESULTS = 3;
/** Chunks merged by search_docs: 3 collections x n_results 3. */
export const CHUNKS_MERGED = COLLECTIONS * N_RESULTS;

export function extractOrderId(text: string): string | null {
  const match = /#(\d+)/.exec(text);
  return match ? (match[1] ?? null) : null;
}

/** The page's route(): the question plus the order_id saved in state. */
export function route(question: string, savedOrderId: string | null): Branch {
  const q = question.toLowerCase();
  if (HANDOFF_PHRASES.some((phrase) => phrase.length > 0 && q.includes(phrase))) return "escalate";
  if (q.includes("order") && extractOrderId(q)) return "check_order";
  if (savedOrderId && (q.includes("order") || q.includes("status"))) return "check_order";
  return "search_docs";
}

type Text = { en: string; bn: string };
export const Q_POLICY: Text = { en: "What is your return policy?", bn: "আপনাদের রিটার্ন নীতি কী?" };
export const Q_ORDER: Text = { en: "Where is order #4821?", bn: "অর্ডার #4821 কোথায়?" };
/** Example follow-up: it names no order number. */
export const Q_FOLLOW: Text = { en: "What is the status of my order?", bn: "আমার অর্ডারের স্ট্যাটাস কী?" };
export const Q_MANAGER: Text = { en: "I want to speak to a manager", bn: "আমি ম্যানেজারের সাথে কথা বলব" };
export const ORDER_ID = "4821";

/** Example numbers for the source-conflict step. */
export const CONFLICT = { kb: "30 days", faq: "14 days" } as const;

/** The question asked at each step (0 to 7). */
export function questionAt(step: number): Text {
  if (step <= 2 || step === 7) return Q_POLICY;
  if (step <= 4) return Q_ORDER;
  if (step === 5) return Q_FOLLOW;
  return Q_MANAGER;
}

export type Snapshot = {
  /** The branch route() returned for this step's question; null before it has run. */
  branch: Branch | null;
  orderId: string | null;
  toolCalls: number;
  chunks: number;
};

/** The state at a step. `keep` is the switch: true keeps the saved order_id, false clears it before the follow-up (step 5). */
export function stateAt(step: number, keep: boolean): Snapshot {
  const s = Math.max(0, Math.min(step, 7));
  const orderId = s < 4 ? null : s < 5 || keep ? ORDER_ID : null;
  const branch = s === 0 ? null : route(questionAt(s).en, orderId);
  // the follow-up turn (step 5) routes with the order_id that state holds at that moment
  const followBranch = route(Q_FOLLOW.en, keep ? ORDER_ID : null);
  const toolCalls = (s >= 3 ? 1 : 0) + (s >= 5 && followBranch === "check_order" ? 1 : 0);
  return { branch, orderId, toolCalls, chunks: s >= 2 ? CHUNKS_MERGED : 0 };
}
