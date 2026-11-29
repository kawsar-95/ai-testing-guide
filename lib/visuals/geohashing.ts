/**
 * The data behind the geohashing visual (components/visuals/GeohashingStage.tsx).
 *
 * From the page: a longer code names a smaller cell; Elasticsearch accepts a geohash precision
 * from 1 to 12; a quadkey has the length of its level, a tile splits into 4 tiles at the next
 * level (2^L by 2^L = 4^L tiles); the first digits of a quadkey are the key of its parent; the
 * tile (3, 5) at level 3 has the quadkey "213"; Redis checks 1+8 areas to cover a search shape.
 *
 * EXAMPLE NUMBERS (not on the page): the toy map is the unit square, the user and the eight
 * cafes sit at the positions below, and the cafe B is "about 20 m" away. The map is cut like a
 * quadkey grid (level L = 2^L cells in a row) so the cell counts are the page's own arithmetic.
 * With a fixed block of 1+8 cells, cells much smaller than the gap to B no longer reach it:
 * that is this toy model's own geometry, not a claim of the sources.
 */

export type Search = "own" | "nine";
export type Cell = { x: number; y: number };
export type Point = { u: number; v: number };
export type Cafe = Point & { id: string };

/** The slider goes from level 1 to 6 (4096 tiles); the stage cannot draw much finer. */
export const MAX_LEVEL = 6;
/** Elasticsearch accepts a geohash precision from 1 to 12 (page). */
export const GEOHASH_MIN = 1;
export const GEOHASH_MAX = 12;
/** Every cell edge at u = 0.5 splits the map in two halves, at every level from 1. */
export const EDGE_U = 0.5;

/** Example position of the user (map unit square, v grows downward like a tile Y). */
export const USER: Point = { u: 0.45, v: 0.4 };

/** Example cafes. B is the nearest and sits just across the edge at u = 0.5. */
export const CAFES: readonly Cafe[] = [
  { id: "A", u: 0.18, v: 0.22 },
  { id: "B", u: 0.55, v: 0.4 },
  { id: "C", u: 0.38, v: 0.49 },
  { id: "D", u: 0.3, v: 0.28 },
  { id: "E", u: 0.78, v: 0.3 },
  { id: "F", u: 0.7, v: 0.75 },
  { id: "G", u: 0.25, v: 0.78 },
  { id: "H", u: 0.88, v: 0.12 },
];

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.u - b.u, a.v - b.v);
}

/** The cafe nearest to the user. */
export const NEAREST: Cafe = CAFES.reduce((best, c) => (distance(c, USER) < distance(best, USER) ? c : best));
export const NEAREST_ID = NEAREST.id;

/** The level the stage shows at each step, when the user has not moved the slider. */
export const STEP_LEVEL: readonly number[] = [0, 2, 3, 1, 3, 3, 3, 6];

export function minLevel(step: number): number {
  return step <= 0 ? 0 : step >= 7 ? 5 : 1;
}

/** The level shown: the slider value if it was moved, else the step's own level. Step 0 is one cell. */
export function levelAt(step: number, chosen: number | null): number {
  if (step <= 0) return 0;
  const preset = STEP_LEVEL[Math.min(step, STEP_LEVEL.length - 1)] ?? 3;
  const raw = chosen === null ? preset : Math.round(chosen);
  return Math.min(MAX_LEVEL, Math.max(minLevel(step), raw));
}

/** Own cell only before the 1+8 step, 1+8 from step 6, unless the user chose. */
export function searchAt(step: number, chosen: Search | null): Search {
  return chosen ?? (step >= 6 ? "nine" : "own");
}

export function tilesPerSide(level: number): number {
  return 2 ** level;
}

/** Tiles at a level: 2^L by 2^L = 4^L (page arithmetic). */
export function tiles(level: number): number {
  return 4 ** level;
}

export function cellOf(level: number, p: Point): Cell {
  const n = tilesPerSide(level);
  return { x: Math.min(n - 1, Math.floor(p.u * n)), y: Math.min(n - 1, Math.floor(p.v * n)) };
}

/** Interleave the bits of tile Y and X, one base-4 digit per level (page). Length = level. */
export function quadkeyOfTile(x: number, y: number, level: number): string {
  let key = "";
  for (let bit = level - 1; bit >= 0; bit--) key += String(((y >> bit) & 1) * 2 + ((x >> bit) & 1));
  return key;
}

export function quadkey(level: number, cell: Cell): string {
  return quadkeyOfTile(cell.x, cell.y, level);
}

/** The key of the parent tile is the key without its last digit. */
export function parentKey(key: string): string {
  return key.slice(0, -1);
}

/** The cells searched: the own cell, or the own cell and the 8 around it that exist on the map. */
export function searchedCells(level: number, search: Search): readonly Cell[] {
  const own = cellOf(level, USER);
  if (search === "own") return [own];
  const n = tilesPerSide(level);
  const cells: Cell[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const x = own.x + dx;
      const y = own.y + dy;
      if (x >= 0 && y >= 0 && x < n && y < n) cells.push({ x, y });
    }
  }
  return cells;
}

export function cafesIn(level: number, cells: readonly Cell[]): readonly string[] {
  return CAFES.filter((c) => {
    const cell = cellOf(level, c);
    return cells.some((k) => k.x === cell.x && k.y === cell.y);
  }).map((c) => c.id);
}

export type Scene = {
  level: number;
  search: Search;
  own: Cell;
  key: string;
  cells: readonly Cell[];
  /** The cafes inside the searched cells. */
  checked: readonly string[];
  /** The cafes inside the user's own cell. */
  inOwn: readonly string[];
  found: boolean;
  tiles: number;
  nearestCell: Cell;
};

export function sceneFor(step: number, level: number | null, search: Search | null): Scene {
  const lv = levelAt(step, level);
  const sr = searchAt(step, search);
  const own = cellOf(lv, USER);
  const cells = searchedCells(lv, sr);
  const checked = cafesIn(lv, cells);
  return {
    level: lv,
    search: sr,
    own,
    key: quadkey(lv, own),
    cells,
    checked,
    inOwn: cafesIn(lv, [own]),
    found: checked.includes(NEAREST_ID),
    tiles: tiles(lv),
    nearestCell: cellOf(lv, NEAREST),
  };
}

/** The live value of the controls: the slider level and the search, null while not chosen. */
export type Live = { level: number | null; search: Search | null };

export function parseLive(live: unknown): Live {
  if (typeof live !== "object" || live === null) return { level: null, search: null };
  const o = live as Record<string, unknown>;
  const level = typeof o.level === "number" && Number.isFinite(o.level) ? o.level : null;
  const search = o.search === "own" || o.search === "nine" ? o.search : null;
  return { level, search };
}
