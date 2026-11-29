import assert from "node:assert/strict";
import { test } from "node:test";
import { cubeShape, distanceTo, laptopShape, snapPath, type Pt } from "../lib/visuals/iso-snap.ts";

const cube = cubeShape(350, 250, 50);
const store = cubeShape(650, 250, 50);
const laptop = laptopShape(100, 250);

function ends(d: string): { from: Pt; to: Pt } {
  const n = d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  return { from: [n[0], n[1]], to: [n[4], n[5]] };
}

test("an end that floats near a cube moves onto its outline", () => {
  const { to } = ends(snapPath("M188 236Q238 238 288 240", [cube, laptop]));
  assert.ok(distanceTo(cube, to) <= 1.5, `end at ${to} is ${distanceTo(cube, to)} from the cube`);
  assert.ok(to[0] > 288, "the end moved toward the cube");
});

test("an end inside a cube moves out to the outline", () => {
  const { to } = ends(snapPath("M412 250Q500 250 590 250", [cube, store]));
  assert.ok(Math.abs(to[0] - 600) <= 1.5);
  const inside = ends(snapPath("M360 250Q500 250 590 250", [cube, store]));
  assert.ok(Math.abs(inside.from[0] - 400) <= 0.01, "start inside the cube goes to the right edge");
});

test("both ends snap, each to its own node", () => {
  const { from, to } = ends(snapPath("M412 250Q500 250 588 250", [cube, store]));
  assert.ok(distanceTo(cube, from) < 0.01);
  assert.ok(distanceTo(store, to) <= 1.5);
});

test("an end far from every node stays where the stage put it", () => {
  const d = "M200 100Q250 100 300 100";
  assert.equal(snapPath(d, [cube, store]), d);
});

test("a link with both ends on one node, an odd path and no nodes stay as drawn", () => {
  const loop = "M360 250Q380 200 340 250";
  assert.equal(snapPath(loop, [cube]), loop);
  assert.equal(snapPath("M0 0L10 10", [cube]), "M0 0L10 10");
  assert.equal(snapPath("M188 236Q238 238 288 240", []), "M188 236Q238 238 288 240");
});

test("the laptop slab takes the start of a link", () => {
  const { from } = ends(snapPath("M188 236Q238 238 288 240", [laptop, cube]));
  assert.ok(distanceTo(laptop, from) < 0.01);
  assert.ok(from[0] < 188, "the start moved toward the laptop");
});

test("a database cylinder takes a link end on its curved side", async () => {
  const { cylinderShape } = await import("../lib/visuals/iso-snap.ts");
  const db = cylinderShape(650, 250, 50);
  const { to } = ends(snapPath("M412 250Q500 250 590 250", [cube, db]));
  assert.ok(distanceTo(db, to) <= 1.5);
});
