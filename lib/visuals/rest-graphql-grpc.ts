/**
 * The data behind the REST / GraphQL / gRPC visual (components/visuals/RestGraphqlGrpcStage.tsx).
 *
 * The page's example: an exam platform app shows an exam, its teacher and the score of a student.
 * REST: the app asks for each at its own address (3 calls). GraphQL: one query names the fields
 * it needs from all three. gRPC: a grading service calls GetScore on a scoring service.
 *
 * The page gives NO numbers. All counts below are EXAMPLE numbers: 10 fields in each resource or
 * message, and a screen that needs 6 fields by default (the slider sets 1 to 30). The addresses
 * (/exams/7 and so on) are example names too. The chips and the stage take every number from here.
 */

export type Style = "rest" | "graphql" | "grpc";

export const STYLES: readonly Style[] = ["rest", "graphql", "grpc"];

export type Resource = "exam" | "teacher" | "score";

export const RESOURCES: readonly Resource[] = ["exam", "teacher", "score"];

/** Example: fields in each resource (REST) and in the Score message (gRPC). */
export const FIELDS_PER_RESOURCE = 10;
/** Example: fields the screen needs by default. */
export const DEFAULT_NEEDED = 6;
export const MIN_NEEDED = 1;
export const MAX_NEEDED = FIELDS_PER_RESOURCE * RESOURCES.length;

/** Example addresses, one per resource, for the REST design. */
export const ADDRESS: Readonly<Record<Resource, string>> = {
  exam: "/exams/7",
  teacher: "/teachers/3",
  score: "/scores/42",
};

/** Round trips for the page's job. gRPC: the one GetScore call of the example. */
export const CALLS: Readonly<Record<Style, number>> = { rest: 3, graphql: 1, grpc: 1 };

/** The data on the wire, as the page says (REST: a media type, shown as JSON in the example). */
export const WIRE: Readonly<Record<Style, string>> = { rest: "JSON", graphql: "JSON", grpc: "Protobuf" };

export const LAST_STEP = 6;
/** From this step the stage compares the three styles side by side. */
export const COMPARE_FROM = 5;

export function clampNeeded(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : DEFAULT_NEEDED;
  return Math.max(MIN_NEEDED, Math.min(MAX_NEEDED, v));
}

/** The style a step shows. The last two steps show all three, so they return null. */
export function styleFor(step: number): Style | null {
  if (step <= 2) return "rest";
  if (step === 3) return "graphql";
  if (step === 4) return "grpc";
  return null;
}

/** Fields that come back for the whole job. REST sends whole resources, GraphQL what is asked, gRPC its message. */
export function fieldsReturned(style: Style, needed: unknown): number {
  const n = clampNeeded(needed);
  if (style === "rest") return FIELDS_PER_RESOURCE * RESOURCES.length;
  if (style === "graphql") return n;
  return FIELDS_PER_RESOURCE;
}

/** Fields the call can use. gRPC returns one message, so at most its 10 fields. */
export function fieldsNeeded(style: Style, needed: unknown): number {
  const n = clampNeeded(needed);
  return style === "grpc" ? Math.min(n, FIELDS_PER_RESOURCE) : n;
}

export function fieldsUnused(style: Style, needed: unknown): number {
  return fieldsReturned(style, needed) - fieldsNeeded(style, needed);
}

/** Calls made so far at a step (0 to 4). */
export function callsSoFar(step: number): number {
  return [0, 1, 3, 1, 1][Math.max(0, Math.min(step, 4))] ?? 0;
}

/** Fields back so far at a step. */
export function returnedSoFar(step: number, needed: unknown): number {
  if (step <= 0) return 0;
  if (step === 1) return FIELDS_PER_RESOURCE;
  if (step === 2) return fieldsReturned("rest", needed);
  if (step === 3) return fieldsReturned("graphql", needed);
  return fieldsReturned("grpc", needed);
}

/** Which resource calls (0 to 3) have been made at a step of the REST design. */
export function restCallsDone(step: number): number {
  return step <= 0 ? 0 : step === 1 ? 1 : 3;
}
