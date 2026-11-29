/**
 * The data behind the Docker image visual (components/visuals/DockerImagesComposeStage.tsx).
 *
 * The page's rule: "If a layer changes, all other layers that come after it are also affected."
 * So a build re-runs every layer from the first changed one onward, and takes the rest from the
 * cache. The page's advice: copy the package files first, install, then copy the source.
 *
 * EXAMPLE NUMBERS (not on the page, not measured): the seconds per layer, and the image sizes
 * (60 MB final stage, 900 MB build stage). The layer order and the rule are from the page.
 */

export type Order = "bad" | "good";
export type Edit = "source" | "deps";
export type Status = "run" | "cached" | "stale";
export type LayerId = "from" | "deps-copy" | "install" | "src-copy" | "cmd";

export type Layer = { id: LayerId; instr: string; secs: number };

const FROM: Layer = { id: "from", instr: "FROM python:3.12-alpine", secs: 4 };
const DEPS_COPY: Layer = { id: "deps-copy", instr: "COPY requirements.txt", secs: 1 };
const INSTALL: Layer = { id: "install", instr: "RUN pip install", secs: 88 };
const SRC_COPY: Layer = { id: "src-copy", instr: "COPY . .", secs: 2 };
const CMD: Layer = { id: "cmd", instr: "CMD flask run", secs: 0 };

/** Bad order: all the source is copied before the install. Good order: the page's order. */
export const LAYERS: Readonly<Record<Order, readonly Layer[]>> = {
  bad: [FROM, SRC_COPY, INSTALL, CMD],
  good: [FROM, DEPS_COPY, INSTALL, SRC_COPY, CMD],
};

/** Example sizes in MB. */
export const FINAL_MB = 60;
export const BUILD_STAGE_MB = 900;

/** Steps 0 to 3 use the bad order, steps 4 and later the good order. */
export function orderFor(step: number): Order {
  return step >= 4 ? "good" : "bad";
}

export function editFor(live: unknown): Edit {
  return live === "deps" ? "deps" : "source";
}

/** The steps where an edit is on the stage. */
export function showsEdit(step: number): boolean {
  return step === 2 || step === 3 || step === 5;
}

/** The first layer whose input changed. Every layer from here onward is rebuilt. */
export function changedIndex(order: Order, edit: Edit): number {
  const layers = LAYERS[order];
  const id: LayerId = edit === "source" || order === "bad" ? "src-copy" : "deps-copy";
  return layers.findIndex((l) => l.id === id);
}

/** The status of each layer at a step of the visual. */
export function statusesAt(step: number, live: unknown): readonly Status[] {
  const order = orderFor(step);
  const layers = LAYERS[order];
  if (step === 0 || step === 4) return layers.map(() => "run" as const);
  if (step === 1) return layers.map(() => "cached" as const);
  const from = changedIndex(order, editFor(live));
  if (step === 2) return layers.map((_, i) => (i >= from ? ("stale" as const) : ("cached" as const)));
  return layers.map((_, i) => (i >= from ? ("run" as const) : ("cached" as const)));
}

export function rebuiltAt(step: number, live: unknown): number {
  return statusesAt(step, live).filter((s) => s === "run").length;
}

export function hitsAt(step: number, live: unknown): number {
  return statusesAt(step, live).filter((s) => s === "cached").length;
}

export function layerCount(step: number): number {
  return LAYERS[orderFor(step)].length;
}

/** The build time: the sum of the layers that ran. A cached layer costs 0. */
export function secondsAt(step: number, live: unknown): number {
  const layers = LAYERS[orderFor(step)];
  return statusesAt(step, live).reduce((sum, s, i) => sum + (s === "run" ? (layers[i]?.secs ?? 0) : 0), 0);
}

/** The cost of one edit and rebuild in a given order. This is the aha. */
export function editCost(order: Order, edit: Edit): number {
  const layers = LAYERS[order];
  return layers.slice(changedIndex(order, edit)).reduce((sum, l) => sum + l.secs, 0);
}
