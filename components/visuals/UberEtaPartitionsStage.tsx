"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BAY_AREA_BORDER,
  BAY_AREA_NODES,
  R_DEFAULT,
  R_MAX,
  R_MIN,
  edges,
  isBorder,
  modeAt,
  nodeCount,
  points,
  visitedAt,
} from "@/lib/visuals/uber-eta-partitions";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

/** Centre of the example city and the size of one grid step, in SVG units. */
const CX = 255;
const CY = 275;
const S = 15;
const r2 = (n: number) => Math.round(n * 100) / 100;
const px = (i: number, j: number): number => r2(CX + (i - j) * S);
const py = (i: number, j: number): number => r2(CY + ((i + j) * S) / 2);

const UROUTE = { x: 610, y: 78, w: 46 };
const ENGINE = { x: 610, y: 250, w: 52 };
const DEEP = { x: 610, y: 415, w: 46 };

/** The label above the city at each step. */
const TOP: readonly { en: string; bn: string }[] = [
  { en: "node = intersection", bn: "নোড = মোড়" },
  { en: "edge = road, 10 min", bn: "এজ = রাস্তা, 10 min" },
  { en: "Dijkstra starts here", bn: "Dijkstra শুরু এখানে" },
  { en: "work ~ n log n", bn: "কাজ ~ n log n" },
  { en: "cut into pieces", bn: "টুকরো করে কাটা" },
  { en: "inside: precomputed", bn: "ভেতর: আগেই হিসাব" },
  { en: "visit only the borders", bn: "শুধু সীমানায় ঘোরা" },
  { en: "rush hour: 10 → 40 min", bn: "রাশ আওয়ার: 10 → 40 min" },
];

/** The example city (a disc of grid nodes), the routing engine and DeepETA, with a radius slider. */
export function UberEtaPartitionsStage({ step, reduced, onLive }: StageProps) {
  const [r, setR] = useState(R_DEFAULT);
  const mode = modeAt(step);
  const pts = points(r);
  const n = nodeCount(r);
  const visited = visitedAt(step, r);
  const top = TOP[Math.max(0, Math.min(step, TOP.length - 1))] ?? TOP[0];
  const label = useBn("Example city graph, routing engine and DeepETA", "উদাহরণ শহরের গ্রাফ, routing engine আর DeepETA");
  const sliderGroup = useBn("City size", "শহরের আকার");
  const sliderLabel = useBn("Radius of the example city", "উদাহরণ শহরের ব্যাসার্ধ (radius)");
  const countEn = step < 2 ? `${n} nodes` : `visited ${visited} of ${n}`;
  const countBn = step < 2 ? `${n}টি নোড` : `ঘোরা ${visited} / ${n}`;
  const showBay = step === 3 || step >= 6;
  const bayEn = step === 3 ? `Bay Area: n ≈ ${BAY_AREA_NODES.toLocaleString("en-US")}` : `Bay Area: ${BAY_AREA_NODES.toLocaleString("en-US")} → ~${BAY_AREA_BORDER}`;
  const bayBn = step === 3 ? `Bay Area: n ≈ ${BAY_AREA_NODES.toLocaleString("en-US")}` : `Bay Area: ${BAY_AREA_NODES.toLocaleString("en-US")} → ~${BAY_AREA_BORDER}`;
  const rush = step >= 7;

  const edgePath = edges(r)
    .map(([a, c]) => `M${px(a.i, a.j)} ${py(a.i, a.j)}L${px(c.i, c.j)} ${py(c.i, c.j)}`)
    .join("");
  const reach = r + 0.6;
  const cutPath = `M${px(-reach, 0)} ${py(-reach, 0)}L${px(reach, 0)} ${py(reach, 0)}M${px(0, -reach)} ${py(0, -reach)}L${px(0, reach)} ${py(0, reach)}`;

  const engineIn: readonly [number, number] = [552, 256];
  const cityOut: readonly [number, number] = [500, 268];
  const cityLink = linkPath(cityOut, engineIn, 0.1);
  const linkA = { from: [UROUTE.x, UROUTE.y + 58] as const, to: [ENGINE.x, ENGINE.y - 62] as const };
  const linkC = { from: [ENGINE.x, ENGINE.y + 62] as const, to: [DEEP.x, DEEP.y - 56] as const };
  const pathA = linkPath(linkA.from, linkA.to, 0);
  const pathC = linkPath(linkC.from, linkC.to, 0);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CX} y={CY} w={245} active={step >= 2} />
        {step >= 1 ? <path d={edgePath} fill="none" stroke={rush ? "#d0683a" : "#c6bbac"} strokeWidth={rush ? 1.8 : 1.2} opacity={rush ? 0.7 : 1} /> : null}
        {step >= 1 ? <path d={`M${px(2, 0)} ${py(2, 0)}L${px(3, 0)} ${py(3, 0)}`} fill="none" stroke="#d0683a" strokeWidth={4.5} strokeLinecap="round" /> : null}
        {step >= 4 ? <path d={cutPath} fill="none" stroke="#d0683a" strokeWidth={2} strokeDasharray="6 5" /> : null}
        {pts.map((p) => {
          const edge = isBorder(p.i, p.j, r);
          let fill = "#fffaf2";
          let stroke = "#8a8173";
          if (mode === "all") {
            fill = "#f0c460";
            stroke = "#46413b";
          } else if (mode === "cut" || mode === "inner" || mode === "border") {
            if (edge) {
              fill = "#d0683a";
              stroke = "#46413b";
            } else if (mode === "cut") {
              fill = "#f0c460";
              stroke = "#46413b";
            } else if (mode === "inner") {
              fill = "#a9d08a";
              stroke = "#4f9a58";
            } else {
              fill = "#fffaf2";
              stroke = "#c6bbac";
            }
          }
          return <circle key={`${p.i},${p.j}`} cx={px(p.i, p.j)} cy={py(p.i, p.j)} r={edge && mode !== "plain" && mode !== "all" ? 5 : 4} fill={fill} stroke={stroke} strokeWidth={1.4} />;
        })}
        {step >= 2 ? <circle cx={px(0, 0)} cy={py(0, 0)} r={9} fill="none" stroke="#d0683a" strokeWidth={3} /> : null}

        <Pill className="dts-hop" x={CX} y={118} en={top.en} bn={top.bn} />
        <Pill className="dts-hop" x={CX} y={432} en={countEn} bn={countBn} tone={step >= 6 ? "green" : "paper"} />
        {showBay ? <Pill className="dts-hop" x={CX} y={468} en={bayEn} bn={bayBn} tone={step >= 6 ? "green" : "paper"} /> : null}

        <path d={cityLink} fill="none" stroke={step >= 2 ? "#d0683a" : "#c6bbac"} strokeWidth={step >= 2 ? 3 : 2} strokeDasharray={step >= 2 ? undefined : "5 6"} strokeLinecap="round" markerEnd={`url(#dts-arrow-${step >= 2 ? "rust" : "faint"})`} />
        <Link id="uep-link-a" from={linkA.from} to={linkA.to} state="request" bend={0} />
        <Link id="uep-link-c" from={linkC.from} to={linkC.to} state={rush ? "response" : "idle"} bend={0} />
        {!reduced && step === 0 ? <Traveller path={pathA} /> : null}
        {!reduced && rush ? <Traveller path={pathC} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={700} y={161} en="route request" bn="রুট অনুরোধ" />
        <Pill className="dts-hop" x={700} y={336} en="first ETA" bn="প্রথম ETA" tone={rush ? "green" : "paper"} />

        <Tile x={UROUTE.x} y={UROUTE.y + UROUTE.w * 0.75} w={UROUTE.w * 1.55} active={step === 0} />
        <Tile x={ENGINE.x} y={ENGINE.y + ENGINE.w * 0.75} w={ENGINE.w * 1.55} active={step >= 1 && step <= 6} />
        <Tile x={DEEP.x} y={DEEP.y + DEEP.w * 0.75} w={DEEP.w * 1.55} active={rush} />
        <IsoCube x={UROUTE.x} y={UROUTE.y} w={UROUTE.w} tone="yellow" icon="server" active={step === 0} lines={[<SvgT key="u" en="uRoute" bn="uRoute" />]} />
        <IsoCube
          x={ENGINE.x}
          y={ENGINE.y}
          w={ENGINE.w}
          tone="blue"
          icon="hops"
          active={step >= 1 && step <= 6}
          lines={[<SvgT key="a" en="Routing" bn="রাউটিং" />, <SvgT key="b" en="engine" bn="ইঞ্জিন" />]}
        />
        <IsoCube x={DEEP.x} y={DEEP.y} w={DEEP.w} tone="violet" icon="clock" active={rush} dim={!rush} lines={[<SvgT key="d" en="DeepETA" bn="DeepETA" />]} />
      </svg>
      <div className="dts-controls" role="group" aria-label={sliderGroup}>
        <label>
          <T en="Radius" bn="ব্যাসার্ধ (radius)" /> · {r}{" "}
          <input
            type="range"
            min={R_MIN}
            max={R_MAX}
            step={1}
            value={r}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setR(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
