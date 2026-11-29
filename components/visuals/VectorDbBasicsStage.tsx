"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_SCALE,
  FILTER_SOURCE,
  METRICS,
  POINT_IDS,
  QUERY,
  SCALE_MAX,
  SCALE_MIN,
  SCALE_STEP,
  SOURCE,
  STEP,
  candidates,
  disagreeing,
  filterOn,
  fmt,
  metricsShown,
  queryShown,
  ranking,
  restarted,
  score,
  vectorOf,
  dot as dotOf,
  type Metric,
  type PointId,
} from "@/lib/visuals/vector-db-basics";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const INK = "#1d1b18";
const EDGE = "#46413b";
const RUST = "#d0683a";
const GREEN = "#4f9a58";
const PAPER = "#fffaf2";

const FILL: Record<PointId, string> = { A: "#c7b5e6", B: "#f0c460", C: "#9dbde4" };

/** The floor of the 2D vector space: a diamond. Vectors run from its bottom corner. */
const PLANE = { x: 270, y: 300, w: 200 };
const SPAN = 1.6;
const LAPTOP = { x: 110, y: 110 };
const DB = { x: 410, y: 90, w: 46 };
const ROW_X = 530;
const ROW_W = 260;
const ROW_H = 62;
const ROW_Y = [140, 235, 330] as const;
const SLOTS = [662, 717, 772] as const;
const R = 12;

type Pt = readonly [number, number];

const r2 = (n: number) => Math.round(n * 100) / 100;

/** The screen position of a point (u, v) of the vector space. */
function project(u: number, v: number): Pt {
  const k = PLANE.w / SPAN;
  return [r2(PLANE.x + (u - v) * k), r2(PLANE.y + PLANE.w / 2 - ((u + v) * k) / 2)];
}

const ORIGIN = project(0, 0);
const QPOS = project(QUERY[0], QUERY[1]);

function unit(from: Pt, to: Pt): Pt {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

/** The point `back` before `to` on the line from `from`. */
function shorten(from: Pt, to: Pt, back: number): Pt {
  const [ux, uy] = unit(from, to);
  return [r2(to[0] - ux * back), r2(to[1] - uy * back)];
}

/** A small arc round the origin from the direction of q to the direction of a point. */
function arcPath(to: Pt, radius: number): string {
  const ua = unit(ORIGIN, QPOS);
  const ub = unit(ORIGIN, to);
  const mx = ua[0] + ub[0];
  const my = ua[1] + ub[1];
  const ml = Math.hypot(mx, my) || 1;
  const bis: Pt = [mx / ml, my / ml];
  const cosHalf = Math.max(0.3, ua[0] * bis[0] + ua[1] * bis[1]);
  const p1: Pt = [r2(ORIGIN[0] + ua[0] * radius), r2(ORIGIN[1] + ua[1] * radius)];
  const p2: Pt = [r2(ORIGIN[0] + ub[0] * radius), r2(ORIGIN[1] + ub[1] * radius)];
  const c: Pt = [r2(ORIGIN[0] + (bis[0] * radius) / cosHalf), r2(ORIGIN[1] + (bis[1] * radius) / cosHalf)];
  return `M${p1[0]} ${p1[1]}Q${c[0]} ${c[1]} ${p2[0]} ${p2[1]}`;
}

const NAME: Record<Metric, { en: string; bn: string }> = {
  cosine: { en: "Cosine", bn: "কোসাইন" },
  dot: { en: "Dot product", bn: "ডট প্রোডাক্ট" },
  euclidean: { en: "Euclidean", bn: "ইউক্লিডিয়ান" },
};
const SUB: Record<Metric, { en: string; bn: string }> = {
  cosine: { en: "angle", bn: "কোণ" },
  dot: { en: "length × cosine", bn: "দৈর্ঘ্য × cos" },
  euclidean: { en: "distance", bn: "দূরত্ব" },
};

/** One chunk: a coloured disc with its letter. */
function Mark({ x, y, id, dim = false }: { x: number; y: number; id: PointId; dim?: boolean }) {
  return (
    <g opacity={dim ? 0.3 : 1}>
      <circle cx={x + 1.5} cy={y + 2.5} r={R} fill={INK} opacity={0.25} />
      <circle cx={x} cy={y} r={R} fill={FILL[id]} stroke={INK} strokeWidth={2} />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>
        <SvgT en={id} bn={id} />
      </text>
    </g>
  );
}

/** The 2D space of vectors, the chunks, the query, and the picture of the metric of this step. */
export function VectorDbBasicsStage({ step, reduced, onLive }: StageProps) {
  const [scale, setScale] = useState(DEFAULT_SCALE);
  const label = useBn("Chunks A, B and C and a query as vectors, ranked by cosine, dot product and euclidean distance", "A, B, C চাঙ্ক আর একটা কোয়েরি ভেক্টর হিসেবে, কোসাইন, ডট প্রোডাক্ট ও ইউক্লিডিয়ান দূরত্বে র‍্যাঙ্ক করা");
  const group = useBn("Vector B", "ভেক্টর B");
  const sliderLabel = useBn("Length of vector B", "ভেক্টর B-এর দৈর্ঘ্য");

  const filtered = filterOn(step);
  const shown = metricsShown(step);
  const hasQuery = queryShown(step);
  const pos = {} as Record<PointId, Pt>;
  for (const id of POINT_IDS) {
    const [u, v] = vectorOf(id, scale);
    pos[id] = project(u, v);
  }
  const live = candidates(filtered);
  const differs = step >= STEP.model ? disagreeing(scale, filtered) : [];

  const dbActive = step === STEP.store || step === STEP.restart;
  const aEmbed = [192, 118] as const;
  const bEmbed = shorten(aEmbed, QPOS, 15);
  const aStore = [DB.x, DB.y + 62] as const;
  const bStore = [362, 258] as const;
  const embedPath = linkPath(aEmbed, bEmbed, 0);
  const storePath = linkPath(aStore, bStore, 0);
  const storeState = step === STEP.store ? "request" : restarted(step) ? "response" : "idle";
  const embedMid: Pt = [(aEmbed[0] + bEmbed[0]) / 2, (aEmbed[1] + bEmbed[1]) / 2];
  const storeMid: Pt = [(aStore[0] + bStore[0]) / 2, (aStore[1] + bStore[1]) / 2];
  const dbNote = restarted(step) ? { en: "restarted · 3 chunks kept", bn: "রিস্টার্ট · 3টি চাঙ্ক আছে" } : { en: "3 chunks stored", bn: "3টি চাঙ্ক জমা" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <defs>
          <marker id="vdb-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M1 1.5L9 5L1 8.5z" fill={EDGE} />
          </marker>
        </defs>

        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === STEP.query} />
        <Tile x={DB.x} y={DB.y + DB.w * 0.75} w={DB.w * 1.55} active={dbActive} />
        <Tile x={PLANE.x} y={PLANE.y} w={PLANE.w} active={step >= STEP.cosine && step <= STEP.euclidean} />

        <Link id="vdb-link-embed" from={aEmbed} to={bEmbed} state={step === STEP.query ? "request" : "idle"} bend={0} />
        <Link id="vdb-link-store" from={aStore} to={bStore} state={storeState} bend={0} />
        {!reduced && step === STEP.query ? <Traveller path={embedPath} colour={RUST} /> : null}
        {!reduced && step === STEP.store ? <Traveller path={storePath} colour={RUST} /> : null}
        {!reduced && step === STEP.restart ? <Traveller path={storePath} colour={GREEN} reverse /> : null}
        {hasQuery ? <Pill className="dts-hop" x={embedMid[0]} y={embedMid[1]} en="same model" bn="একই মডেল" /> : null}
        {step === STEP.store ? <Pill className="dts-hop" x={storeMid[0]} y={storeMid[1]} en="store" bn="জমা" /> : null}
        {step === STEP.restart ? <Pill className="dts-hop" x={storeMid[0]} y={storeMid[1]} en="reload" bn="আবার লোড" tone="green" /> : null}

        {/* What the metric of this step looks at. */}
        {step === STEP.cosine
          ? POINT_IDS.map((id, i) => <path key={`arc-${id}`} d={arcPath(pos[id], 60 + i * 20)} fill="none" stroke={FILL[id]} strokeWidth={5} strokeLinecap="round" opacity={0.95} />)
          : null}
        {step === STEP.dot ? (
          <g>
            {POINT_IDS.map((id) => {
              const foot = project(dotOf(id, scale), 0);
              return (
                <g key={`dot-${id}`}>
                  <path d={`M${pos[id][0]} ${pos[id][1]}L${foot[0]} ${foot[1]}`} stroke={EDGE} strokeWidth={1.8} strokeDasharray="4 4" fill="none" />
                  {id === "B" ? <path d={`M${ORIGIN[0]} ${ORIGIN[1]}L${foot[0]} ${foot[1]}`} stroke={FILL.B} strokeWidth={7} strokeLinecap="round" fill="none" /> : null}
                  <circle cx={foot[0]} cy={foot[1]} r={4.5} fill={FILL[id]} stroke={INK} strokeWidth={1.5} />
                </g>
              );
            })}
          </g>
        ) : null}
        {step === STEP.euclidean
          ? POINT_IDS.map((id) => <path key={`dist-${id}`} d={`M${QPOS[0]} ${QPOS[1]}L${pos[id][0]} ${pos[id][1]}`} stroke={id === "B" ? INK : EDGE} strokeWidth={id === "B" ? 3.2 : 1.8} strokeDasharray="5 5" fill="none" opacity={id === "B" ? 1 : 0.7} />)
          : null}

        {/* The vectors: arrows from the origin. */}
        {POINT_IDS.map((id) => {
          const end = shorten(ORIGIN, pos[id], R + 2);
          const out = filtered && !live.includes(id);
          return <path key={`arrow-${id}`} d={`M${ORIGIN[0]} ${ORIGIN[1]}L${end[0]} ${end[1]}`} stroke={EDGE} strokeWidth={id === "B" ? 3.4 : 2.4} strokeDasharray={out ? "4 5" : undefined} opacity={out ? 0.3 : 1} fill="none" markerEnd="url(#vdb-ink)" />;
        })}
        {hasQuery ? <path d={`M${ORIGIN[0]} ${ORIGIN[1]}L${shorten(ORIGIN, QPOS, 16)[0]} ${shorten(ORIGIN, QPOS, 16)[1]}`} stroke={RUST} strokeWidth={3} fill="none" markerEnd="url(#dts-arrow-rust)" /> : null}
        <circle cx={ORIGIN[0]} cy={ORIGIN[1]} r={4.5} fill={INK} />
        {POINT_IDS.map((id) => (
          <Mark key={`mark-${id}`} x={pos[id][0]} y={pos[id][1]} id={id} dim={filtered && !live.includes(id)} />
        ))}
        {hasQuery ? (
          <g>
            <polygon points={`${QPOS[0] + 1.5},${QPOS[1] - 13 + 2.5} ${QPOS[0] + 14.5},${QPOS[1] + 2.5} ${QPOS[0] + 1.5},${QPOS[1] + 15.5} ${QPOS[0] - 11.5},${QPOS[1] + 2.5}`} fill={INK} opacity={0.25} />
            <polygon points={`${QPOS[0]},${QPOS[1] - 14} ${QPOS[0] + 14},${QPOS[1]} ${QPOS[0]},${QPOS[1] + 14} ${QPOS[0] - 14},${QPOS[1]}`} fill={RUST} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <text x={QPOS[0]} y={QPOS[1] + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill={PAPER}>
              <SvgT en="q" bn="q" />
            </text>
          </g>
        ) : null}
        {filtered ? <Pill className="dts-hop" x={pos.C[0]} y={pos.C[1] + 30} en="filtered out" bn="বাদ পড়েছে" /> : null}
        <Pill x={PLANE.x} y={438} en="arrow = vector" bn="তীর = ভেক্টর" />

        {/* The laptop that asks, and the database. */}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === STEP.query} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="query" bn="কোয়েরি" tone="green" />
        {hasQuery ? <Pill className="dts-hop" x={LAPTOP.x} y={24} en="“return window”" bn="“return window”" /> : null}

        <IsoCube x={DB.x} y={DB.y} w={DB.w} tone={restarted(step) ? "green" : "blue"} icon={restarted(step) ? "tick" : "db"} active={dbActive} lines={[<SvgT key="a" en="Vector" bn="ভেক্টর" />, <SvgT key="b" en="database" bn="ডেটাবেস" />]} />
        <Pill className="dts-hop" x={DB.x} y={DB.y - DB.w * 1.155 - 18} en={dbNote.en} bn={dbNote.bn} tone={restarted(step) ? "green" : "paper"} />

        {/* The panel: the stored records first, then one row for each metric. */}
        <text x={ROW_X + ROW_W / 2} y={94} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
          {shown === 0 ? <SvgT en="id · vector · metadata" bn="id · ভেক্টর · মেটাডেটা" /> : <SvgT en="nearest → farthest" bn="কাছে → দূরে" />}
        </text>
        {ROW_Y.map((y, i) => {
          const metric = METRICS[i];
          const open = i < shown;
          const bad = !!metric && differs.includes(metric);
          const id = POINT_IDS[i];
          return (
            <g key={`row-${i}`} opacity={shown > 0 && !open ? 0.4 : 1}>
              <rect x={ROW_X + 1.5} y={y - ROW_H / 2 + 2.5} width={ROW_W} height={ROW_H} rx={12} fill={INK} />
              <rect x={ROW_X} y={y - ROW_H / 2} width={ROW_W} height={ROW_H} rx={12} fill={PAPER} stroke={bad ? RUST : INK} strokeWidth={bad ? 4 : 2} />
              {shown === 0 && id ? (
                <g>
                  <Mark x={ROW_X + 30} y={y} id={id} />
                  <text x={ROW_X + 56} y={y - 12} fontSize="12" fontWeight="800" fill={INK}>
                    <SvgT en={`chunk ${id}`} bn={`চাঙ্ক ${id}`} />
                  </text>
                  <text x={ROW_X + 56} y={y + 4} fontSize="11" fill="#34302b">
                    <SvgT en={`vector (${vectorOf(id, scale).map((n) => Number(n.toFixed(2))).join(", ")})`} bn={`ভেক্টর (${vectorOf(id, scale).map((n) => Number(n.toFixed(2))).join(", ")})`} />
                  </text>
                  <text x={ROW_X + 56} y={y + 19} fontSize="11" fill="#34302b">
                    <SvgT en={`source: ${SOURCE[id]}`} bn={`সোর্স: ${SOURCE[id]}`} />
                  </text>
                </g>
              ) : null}
              {shown > 0 && metric ? (
                <g>
                  <text x={ROW_X + 12} y={y - 4} fontSize="12" fontWeight="800" fill={INK}>
                    <SvgT en={NAME[metric].en} bn={NAME[metric].bn} />
                  </text>
                  <text x={ROW_X + 12} y={y + 12} fontSize="11" fill="#34302b">
                    <SvgT en={SUB[metric].en} bn={SUB[metric].bn} />
                  </text>
                  {open
                    ? ranking(metric, scale, filtered).map((cid, k) => {
                        const cx = SLOTS[k] ?? SLOTS[2];
                        return (
                          <g key={`rank-${metric}-${k}`}>
                            <circle cx={cx} cy={y - 7} r={13} fill={FILL[cid]} stroke={k === 0 ? GREEN : INK} strokeWidth={k === 0 ? 4 : 2} />
                            <text x={cx} y={y - 2.5} textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>
                              <SvgT en={cid} bn={cid} />
                            </text>
                            <text x={cx} y={y + 22} textAnchor="middle" fontSize="11" fontWeight="600" fill="#34302b">
                              <SvgT en={fmt(score(metric, cid, scale))} bn={fmt(score(metric, cid, scale))} />
                            </text>
                          </g>
                        );
                      })
                    : null}
                </g>
              ) : null}
            </g>
          );
        })}
        {filtered ? <Pill className="dts-hop" x={ROW_X + ROW_W / 2} y={410} en={`filter: source = ${FILTER_SOURCE}`} bn={`ফিল্টার: source = ${FILTER_SOURCE}`} /> : null}
        {step === STEP.restart ? <Pill className="dts-hop" x={ROW_X + ROW_W / 2} y={455} en="same ranks after restart" bn="রিস্টার্টের পরেও একই র‍্যাঙ্ক" tone="green" /> : null}
        {step >= STEP.model ? <Pill className="dts-hop" x={ROW_X + ROW_W / 2} y={455} en="orange = differs from cosine" bn="কমলা = কোসাইনের থেকে আলাদা" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="B length" bn="B-এর দৈর্ঘ্য" /> · {scale}×
          </span>
          <input
            type="range"
            min={SCALE_MIN}
            max={SCALE_MAX}
            step={SCALE_STEP}
            value={scale}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.currentTarget.value);
              setScale(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
