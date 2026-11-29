/**
 * Pure geometry for the isometric stages: where a link meets the outline of a cube or a laptop.
 *
 * Stages place link ends by hand (a number such as 288 next to a cube edge at 300), so the ends
 * float in the air or sit inside the cube. `snapPath` moves an end that is near a drawn node onto
 * that node's outline, so a link always touches the thing it connects. Used by Link and
 * Traveller in components/visuals/iso.tsx; no JSX here so `node --test` can load it.
 */

export type Pt = readonly [number, number];

/** A convex outline and a point inside it to cast rays from. */
export type Shape = { centre: Pt; points: readonly Pt[] };

/** How far from an outline an end may be and still count as "meant for this node" (user units). */
export const SNAP_REACH = 26;
/** Space left between the arrow tip and the outline, so the head sits on the stroke. */
export const TIP_GAP = 1;

const round = (v: number) => Math.round(v * 100) / 100;

/** The hexagon of IsoCube: `w` is the half width, `x, y` the middle. */
export function cubeShape(x: number, y: number, w: number): Shape {
  const h = w * 1.155;
  return {
    centre: [x, y],
    points: [
      [x, y - h],
      [x + w, y - h / 2],
      [x + w, y + h / 2],
      [x, y + h],
      [x - w, y + h / 2],
      [x - w, y - h / 2],
    ],
  };
}

/** The outline of the cylinder IsoCube draws for a database: two ellipses joined by straight sides. */
export function cylinderShape(x: number, y: number, w: number): Shape {
  const h = w * 1.155;
  const rx = w * 1.0;
  const ry = rx / 2;
  const top = y - h * 0.62;
  const bottom = y + h * 0.55;
  const points: Pt[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI + (Math.PI * i) / steps; // upper half of the top ellipse, left to right
    points.push([round(x + rx * Math.cos(a)), round(top + ry * Math.sin(a))]);
  }
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI * i) / steps; // lower half of the bottom ellipse, right to left
    points.push([round(x + rx * Math.cos(a)), round(bottom + ry * Math.sin(a))]);
  }
  return { centre: [x, y], points };
}

/** The slab of IsoLaptop with its thickness. The screen stands on the slab, so links meet the slab. */
export function laptopShape(x: number, y: number): Shape {
  return {
    centre: [x, y + 4],
    points: [
      [x, y - 32],
      [x + 74, y + 4],
      [x + 74, y + 16],
      [x, y + 52],
      [x - 74, y + 16],
      [x - 74, y + 4],
    ],
  };
}

function segmentDistance(p: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

/** 0 when `p` is inside the outline, else the distance to it. */
export function distanceTo(shape: Shape, p: Pt): number {
  const pts = shape.points;
  let sign = 0;
  let inside = true;
  let best = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const cross = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (cross !== 0) {
      if (sign === 0) sign = Math.sign(cross);
      else if (Math.sign(cross) !== sign) inside = false;
    }
    best = Math.min(best, segmentDistance(p, a, b));
  }
  return inside ? 0 : best;
}

/** The point where the ray from the shape's centre through `p` leaves the outline. */
export function boundaryToward(shape: Shape, p: Pt): Pt | null {
  const [cx, cy] = shape.centre;
  const dx = p[0] - cx;
  const dy = p[1] - cy;
  if (dx === 0 && dy === 0) return null;
  const pts = shape.points;
  let far = -1;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    const det = dx * ey - dy * ex;
    if (det === 0) continue;
    const s = ((a[0] - cx) * ey - (a[1] - cy) * ex) / det;
    const u = ((a[0] - cx) * dy - (a[1] - cy) * dx) / det;
    if (s > 0 && u >= -1e-9 && u <= 1 + 1e-9 && s > far) far = s;
  }
  return far < 0 ? null : [cx + dx * far, cy + dy * far];
}

function nearest(shapes: readonly Shape[], p: Pt): Shape | null {
  let pick: Shape | null = null;
  let best = SNAP_REACH;
  for (const shape of shapes) {
    const d = distanceTo(shape, p);
    if (d <= best) {
      best = d;
      pick = shape;
    }
  }
  return pick;
}

/** Move `p` to the outline of the node it is meant for. `gap` keeps an arrow tip off the stroke. */
export function snapPoint(shape: Shape, p: Pt, gap = 0): Pt {
  const edge = boundaryToward(shape, p);
  if (!edge) return p;
  if (gap === 0) return edge;
  const [cx, cy] = shape.centre;
  const len = Math.hypot(edge[0] - cx, edge[1] - cy);
  const k = (len + gap) / len;
  return [cx + (edge[0] - cx) * k, cy + (edge[1] - cy) * k];
}

const NUM = "(-?\\d+(?:\\.\\d+)?)";
const QUAD = new RegExp(`^M${NUM}[ ,]${NUM}Q${NUM}[ ,]${NUM}[ ,]${NUM}[ ,]${NUM}$`);

/**
 * Snap both ends of a `M x y Q cx cy x y` path (the shape linkPath makes) to the nodes they are
 * near. A path in any other form, or one with no node near an end, is returned unchanged.
 */
export function snapPath(d: string, shapes: readonly Shape[]): string {
  if (shapes.length === 0) return d;
  const m = QUAD.exec(d.trim());
  if (!m) return d;
  const [x1, y1, cx, cy, x2, y2] = m.slice(1).map(Number);
  const a: Pt = [x1, y1];
  const b: Pt = [x2, y2];
  const from = nearest(shapes, a);
  const to = nearest(shapes, b);
  if (from && from === to) return d;
  const s = from ? snapPoint(from, a) : a;
  const e = to ? snapPoint(to, b, TIP_GAP) : b;
  return `M${round(s[0])} ${round(s[1])}Q${cx} ${cy} ${round(e[0])} ${round(e[1])}`;
}
