/**
 * The data behind the ESB visual (components/visuals/EsbStage.tsx).
 *
 * The page says that without an ESB each application owner wires every service it needs
 * and does its own transformation, so each link is point to point. With an ESB, each
 * application connects to the bus and the bus does the rest. The link counts are plain
 * arithmetic: n applications wired in pairs need n(n-1)/2 links; through a bus they need n.
 * The number of applications (3 to 8) is an example, not a number from the page.
 */

export const MIN_APPS = 3;
export const MAX_APPS = 8;
/** Example number: the stage starts with the most apps, where the gap is widest. */
export const DEFAULT_APPS = 8;

/** Keeps the app count a whole number between 3 and 8. `live` may be anything. */
export function clampApps(value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : DEFAULT_APPS;
  return Math.max(MIN_APPS, Math.min(MAX_APPS, n));
}

/** Point to point: one link for each pair of applications. */
export function directLinks(n: number): number {
  return (n * (n - 1)) / 2;
}

/** Through the bus: one link for each application. */
export function busLinks(n: number): number {
  return n;
}

export function linksSaved(n: number): number {
  return directLinks(n) - busLinks(n);
}

/** A new application joining n-1 others needs this many new direct links. */
export function newAppDirectLinks(n: number): number {
  return n - 1;
}

/** A new application joining the bus needs one link. */
export const NEW_APP_BUS_LINKS = 1;

/** In this model every application talks through the bus, so a change on the bus can touch all of them. */
export function appsAffected(n: number): number {
  return n;
}

/** The app that sends the sample message (the first), and the app that receives it. */
export const SOURCE_APP = 0;
export function targetApp(n: number): number {
  return Math.floor(n / 2);
}

/** The app that "joins" in the steps about a new application: the last one. */
export function newApp(n: number): number {
  return n - 1;
}

/** The bus appears at step 3 (0-based) and the adapters at step 4. */
export const BUS_STEP = 3;
export const ADAPTER_STEP = 4;

export type Layout = "none" | "direct" | "bus";

/** What links the stage draws at a step. */
export function layoutAt(step: number): Layout {
  if (step <= 0) return "none";
  return step < BUS_STEP ? "direct" : "bus";
}

/** The number of links drawn at a step. */
export function linksShown(step: number, n: number): number {
  const layout = layoutAt(step);
  return layout === "none" ? 0 : layout === "direct" ? directLinks(n) : busLinks(n);
}

const round2 = (v: number) => Math.round(v * 100) / 100;

export const CENTRE = { x: 400, y: 235 } as const;
const RX = 290;
const RY = 150;

/** The place of app i of n on the ring (an ellipse, to look isometric). Rounded so Node and the browser agree. */
export function ringPoint(i: number, n: number): { x: number; y: number } {
  const angle = Math.PI + (2 * Math.PI * i) / n;
  return { x: round2(CENTRE.x + RX * Math.cos(angle)), y: round2(CENTRE.y + RY * Math.sin(angle)) };
}

/** Every pair (i, j) with i < j. */
export function pairs(n: number): readonly (readonly [number, number])[] {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]);
  return out;
}
