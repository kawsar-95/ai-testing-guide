/**
 * The data behind the structured-outputs visual (components/visuals/StructuredOutputsStage.tsx).
 *
 * The page names three validation layers (parse, schema, semantics), two output modes
 * (JSON mode: valid JSON, the model picks the keys; schema-constrained output: completed,
 * non-refusal output stays inside the schema), the truncated reply (`stop_reason` is
 * `max_tokens`), and the reply `{"order_id": "0000", "status": "shipped"}` that passes every
 * schema check. The sample replies below are examples. `end_turn` as a normal stop reason, the
 * extra field `eta`, and the order ids 1001 / 1002 are example values, not from the page.
 */

export type Mode = "json" | "schema";

export const GATE_COUNT = 3;

/** The three layers of the page, in order. */
export const GATES = ["parse", "schema", "meaning"] as const;
export type Gate = (typeof GATES)[number];

/** The sample replies of the visual. */
export type ReplyKind = "wrong-id" | "truncated" | "wrong-account" | "extra-field";

/** How many gates the service itself guarantees: JSON mode gives layer 1, a schema gives layers 1 and 2. */
export function guaranteed(mode: Mode): number {
  return mode === "schema" ? 2 : 1;
}

export type Outcome = {
  /** How many gates the reply passes before it fails (0 to 3). */
  passed: number;
  /** The gate (0-based) where it fails, or null if it passes all three. */
  failsAt: number | null;
  /** The status of the reply. */
  status: "valid" | "extra field" | "wrong value" | "truncated";
};

/** What happens to a sample reply in each mode. */
export function outcome(kind: ReplyKind, mode: Mode): Outcome {
  if (kind === "truncated") return { passed: 0, failsAt: 0, status: "truncated" };
  if (kind === "extra-field") {
    // JSON mode: the model picks the keys, so an invented key breaks layer 2.
    // Schema mode: the schema holds, so the reply gets to layer 3, where the id is still wrong.
    return mode === "json" ? { passed: 1, failsAt: 1, status: "extra field" } : { passed: 2, failsAt: 2, status: "wrong value" };
  }
  // "wrong-id" and "wrong-account": valid JSON, valid schema, wrong value (layer 3 only).
  return { passed: 2, failsAt: 2, status: "wrong value" };
}

export type Scene = {
  kind: ReplyKind;
  /** How many gates the reply has been shown to (0 to 3). */
  reveal: number;
  /** Whether the stop reason has been checked yet. */
  stopChecked: boolean;
  stopReason: "end_turn" | "max_tokens";
};

/** What the stage shows at each of the 8 steps. */
export function sceneFor(step: number): Scene {
  const s = Math.max(0, Math.min(step, 7));
  const kind: ReplyKind = s === 5 ? "truncated" : s === 6 ? "wrong-account" : s === 7 ? "extra-field" : "wrong-id";
  const reveal = s <= 1 ? 0 : s === 2 ? 1 : s === 3 ? 2 : 3;
  return { kind, reveal, stopChecked: s >= 1, stopReason: kind === "truncated" ? "max_tokens" : "end_turn" };
}

/** The gates the reply has passed so far at a step. */
export function passedSoFar(step: number, mode: Mode): number {
  const scene = sceneFor(step);
  return Math.min(scene.reveal, outcome(scene.kind, mode).passed);
}

/** The gate where the reply has failed at this step, or null if not failed (yet). */
export function failedAt(step: number, mode: Mode): number | null {
  const scene = sceneFor(step);
  const out = outcome(scene.kind, mode);
  if (out.failsAt === null || scene.reveal === 0) return null;
  return out.failsAt < scene.reveal ? out.failsAt : null;
}

/** The text of the reply as the stage prints it (code, so the same in both languages). */
export function replyText(kind: ReplyKind): string {
  switch (kind) {
    case "truncated":
      return '{"order_id": "10';
    case "wrong-account":
      return 'cancel_order(order_id: "1002")';
    case "extra-field":
      return '{"order_id": "0000", "status": "shipped", "eta": "2 days"}';
    default:
      return '{"order_id": "0000", "status": "shipped"}';
  }
}

/** The order the user asked about in the tool-call step (example). */
export const ASKED_ORDER = "1001";
