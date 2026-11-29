/**
 * The data behind the vector-db-basics visual (components/visuals/VectorDbBasicsStage.tsx).
 *
 * The page teaches three similarity metrics: cosine similarity (the angle, scale-independent),
 * dot product (the length times the cosine, favours large vectors) and euclidean distance (the
 * straight-line distance, sensitive to length). It also names the metadata filter and the restart test.
 *
 * EXAMPLE NUMBERS (not on the page): the 2D vectors below, the three chunk letters, their
 * "source" values and the slider range. They are chosen so the three metrics disagree.
 * Query q = (1, 0). A = (0.9, 0.4). B = (0.5, 0.1) times a length factor. C = (0.3, 0.9).
 */

export type PointId = "A" | "B" | "C";
export type Metric = "cosine" | "dot" | "euclidean";

export const POINT_IDS: readonly PointId[] = ["A", "B", "C"];
export const METRICS: readonly Metric[] = ["cosine", "dot", "euclidean"];

/** The query vector. Its length is 1, so the dot product with it is the length of the shadow on its line. */
export const QUERY: readonly [number, number] = [1, 0];

/** Example vectors of the stored chunks. B is stretched by the slider. */
export const BASE: Readonly<Record<PointId, readonly [number, number]>> = {
  A: [0.9, 0.4],
  B: [0.5, 0.1],
  C: [0.3, 0.9],
};

/** Example "source" metadata of each chunk (the page's filter example uses a source field). */
export const SOURCE: Readonly<Record<PointId, string>> = { A: "returns", B: "returns", C: "shipping" };
export const FILTER_SOURCE = "returns";

/** Chroma's `space` defaults to l2 (squared L2); cosine and ip are the other values (page). */
export const CHROMA_DEFAULT_SPACE = "l2";

/** The slider: the length of vector B as a factor of its base length. */
export const SCALE_MIN = 0.5;
export const SCALE_MAX = 3;
export const SCALE_STEP = 0.25;
export const DEFAULT_SCALE = 1;
export const SCALES: readonly number[] = Array.from({ length: Math.round((SCALE_MAX - SCALE_MIN) / SCALE_STEP) + 1 }, (_, i) => SCALE_MIN + i * SCALE_STEP);

/** Reads the live value of the slider; anything else gives the default. */
export function scaleFrom(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_SCALE;
  return Math.min(SCALE_MAX, Math.max(SCALE_MIN, live));
}

export function vectorOf(id: PointId, scale: number): readonly [number, number] {
  const [x, y] = BASE[id];
  const k = id === "B" ? scale : 1;
  return [x * k, y * k];
}

export function lengthOf(id: PointId, scale: number): number {
  const [x, y] = vectorOf(id, scale);
  return Math.hypot(x, y);
}

export function dot(id: PointId, scale: number): number {
  const [x, y] = vectorOf(id, scale);
  return x * QUERY[0] + y * QUERY[1];
}

export function cosine(id: PointId, scale: number): number {
  return dot(id, scale) / (lengthOf(id, scale) * Math.hypot(QUERY[0], QUERY[1]));
}

export function distance(id: PointId, scale: number): number {
  const [x, y] = vectorOf(id, scale);
  return Math.hypot(x - QUERY[0], y - QUERY[1]);
}

/** The score a metric shows. Higher is closer for cosine and dot; lower is closer for euclidean. */
export function score(metric: Metric, id: PointId, scale: number): number {
  return metric === "cosine" ? cosine(id, scale) : metric === "dot" ? dot(id, scale) : distance(id, scale);
}

/** The chunks the search looks at. With the metadata filter on (applied before the search) C is out. */
export function candidates(filtered: boolean): readonly PointId[] {
  return filtered ? POINT_IDS.filter((id) => SOURCE[id] === FILTER_SOURCE) : POINT_IDS;
}

/** The chunks from nearest to farthest under a metric. */
export function ranking(metric: Metric, scale: number, filtered: boolean): readonly PointId[] {
  const sign = metric === "euclidean" ? 1 : -1;
  return [...candidates(filtered)].sort((a, b) => sign * (score(metric, a, scale) - score(metric, b, scale)));
}

/** Position of a chunk, 1 is nearest. 0 if the filter removed it. */
export function rankOf(id: PointId, metric: Metric, scale: number, filtered: boolean): number {
  return ranking(metric, scale, filtered).indexOf(id) + 1;
}

/** The step (0 to 7) where each part of the stage appears. */
export const STEP = { store: 0, query: 1, cosine: 2, dot: 3, euclidean: 4, filter: 5, restart: 6, model: 7 } as const;

export function queryShown(step: number): boolean {
  return step >= STEP.query;
}

/** How many metric rows are open at a step: none, cosine, cosine and dot, then all three. */
export function metricsShown(step: number): number {
  return step < STEP.cosine ? 0 : Math.min(3, step - STEP.cosine + 1);
}

export function filterOn(step: number): boolean {
  return step >= STEP.filter;
}

export function restarted(step: number): boolean {
  return step >= STEP.restart;
}

/** The metrics (other than cosine) whose top-1 differs from the top-1 of cosine. */
export function disagreeing(scale: number, filtered: boolean): readonly Metric[] {
  const best = ranking("cosine", scale, filtered)[0];
  return (["dot", "euclidean"] as const).filter((m) => ranking(m, scale, filtered)[0] !== best);
}

/** A number as the stage prints it. */
export function fmt(n: number): string {
  return n.toFixed(2);
}
