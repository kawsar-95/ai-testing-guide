"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_NODES, MAX_NODES, MIN_NODES, clampNodes, copiesRunning, leftHasQuorum, nodeName, quorumNeeded, rightHasQuorum, sceneAt, splitSizes } from "@/lib/visuals/clustering";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LEFT_X = 210;
const RIGHT_X = 590;
const ROW_Y = [228, 312] as const;
const COL_DX = 38;
const CUBE_W = 30;
const TILE_Y = 300;
const LINK_Y = 285;
const LINK_FROM: readonly [number, number] = [362, LINK_Y];
const LINK_TO: readonly [number, number] = [438, LINK_Y];

/** Position of the k-th node of a side: two columns, up to two rows. */
function spot(cx: number, k: number): readonly [number, number] {
  return [cx + (k % 2 === 0 ? -COL_DX : COL_DX), ROW_Y[Math.floor(k / 2)] ?? ROW_Y[1]];
}

/** A small round badge with a power symbol: a node that is off. */
function OffBadge({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill="#fffaf2" stroke="#d0683a" strokeWidth={2} />
      <path d={`M${x} ${y - 5.5}V${y + 0.5}M${x - 3.8} ${y - 3.2}A5 5 0 1 0 ${x + 3.8} ${y - 3.2}`} fill="none" stroke="#d0683a" strokeWidth={1.8} strokeLinecap="round" />
    </g>
  );
}

/** A cluster of nodes that a network cut splits in two: quorum, split brain and fencing. */
export function ClusteringStage({ step, reduced, onLive }: StageProps) {
  const [n, setN] = useState(DEFAULT_NODES);
  const size = clampNodes(n);
  const scene = sceneAt(step, size);
  const split = splitSizes(size);
  const need = quorumNeeded(size);
  const leftQ = leftHasQuorum(size);
  const rightQ = rightHasQuorum(size);
  const copies = copiesRunning(step, size);
  const decided = step === 4 || step === 5;
  const broken = !scene.linkUp;

  const label = useBn("Cluster of nodes split by a broken network", "ভাঙা নেটওয়ার্কে দুই ভাগ হওয়া নোডের ক্লাস্টার");
  const group = useBn("Cluster size", "ক্লাস্টারের আকার");
  const sliderLabel = useBn("Number of nodes in the cluster", "ক্লাস্টারে নোডের সংখ্যা");

  const sideStatus = (has: boolean, isRight: boolean): { en: string; bn: string; good: boolean } | null => {
    if (!scene.showQuorumStatus) return null;
    if (step === 6) return { en: "takes writes", bn: "রাইট নেয়", good: false };
    if (step === 3) return has ? { en: "has quorum", bn: "কোরাম আছে", good: true } : { en: "no quorum", bn: "কোরাম নেই", good: false };
    if (step === 5 && isRight && scene.rightOff) return { en: "powered off", bn: "পাওয়ার বন্ধ", good: false };
    return has ? { en: "keeps service", bn: "সার্ভিস রাখে", good: true } : { en: "no service", bn: "সার্ভিস নেই", good: false };
  };
  const leftStatus = sideStatus(leftQ, false);
  const rightStatus = sideStatus(rightQ, true);

  const copyPill =
    step >= 2
      ? copies >= 2
        ? { en: `split brain · ${copies} copies`, bn: `স্প্লিট ব্রেইন · ${copies} কপি`, tone: "paper" as const }
        : copies === 1
          ? { en: `${copies} copy runs`, bn: `${copies} কপি চলছে`, tone: "green" as const }
          : { en: "no copy runs", bn: "কোনো কপি নেই", tone: "paper" as const }
      : null;

  const renderSide = (cx: number, count: number, offset: number, isRight: boolean) => {
    const serviceAt = isRight ? scene.serviceRight : scene.serviceLeft;
    return (
      <g key={isRight ? "right" : "left"}>
        {Array.from({ length: count }, (_, k) => {
          const [x, y] = spot(cx, k);
          const running = k === serviceAt;
          const failed = !isRight && k === 0 && scene.failedFirst;
          const off = isRight && scene.rightOff;
          const letter = nodeName(offset + k);
          return (
            <g key={k}>
              <IsoCube x={x} y={y} w={CUBE_W} tone={running ? "yellow" : isRight ? "violet" : "blue"} icon="server" active={running} dim={failed || off} lines={[<SvgT key="n" en={letter} bn={letter} />]} />
              {failed || off ? <OffBadge x={x + 26} y={y - 26} /> : null}
            </g>
          );
        })}
        {serviceAt >= 0 ? <Pill className="dts-hop" x={spot(cx, serviceAt)[0]} y={ROW_Y[0] - CUBE_W * 1.155 - 17} en="service" bn="সার্ভিস" tone="green" /> : null}
      </g>
    );
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LEFT_X} y={TILE_Y} w={150} active={scene.serviceLeft >= 0} />
        <Tile x={RIGHT_X} y={TILE_Y} w={150} active={scene.serviceRight >= 0} />

        <Link id="cl-link" from={LINK_FROM} to={LINK_TO} state={broken ? "idle" : "response"} bend={0} />
        {!broken && !reduced ? <Traveller path={linkPath(LINK_FROM, LINK_TO, 0)} colour="#4f9a58" /> : null}
        {!broken && !reduced ? <Traveller path={linkPath(LINK_TO, LINK_FROM, 0)} colour="#4f9a58" /> : null}
        {!broken ? <Pill className="dts-hop" x={400} y={LINK_Y - 34} en="heartbeat" bn="হার্টবিট" tone="green" /> : null}
        {broken ? (
          <g>
            <path d={`M${400 - 14} ${LINK_Y - 14}L${400 + 14} ${LINK_Y + 14}M${400 + 14} ${LINK_Y - 14}L${400 - 14} ${LINK_Y + 14}`} stroke="#d0683a" strokeWidth={6} strokeLinecap="round" />
            <Pill className="dts-hop" x={400} y={LINK_Y - 38} en="network cut" bn="নেটওয়ার্ক কাটা" />
          </g>
        ) : null}

        {renderSide(LEFT_X, split.left, 0, false)}
        {renderSide(RIGHT_X, split.right, split.left, true)}

        {scene.showCounts ? <Pill className="dts-hop" x={LEFT_X} y={135} en={`${split.left} of ${size} nodes`} bn={`${size}-এর ${split.left} নোড`} /> : null}
        {scene.showCounts ? <Pill className="dts-hop" x={RIGHT_X} y={135} en={`${split.right} of ${size} nodes`} bn={`${size}-এর ${split.right} নোড`} /> : null}
        {leftStatus ? <Pill className="dts-hop" x={LEFT_X} y={410} en={leftStatus.en} bn={leftStatus.bn} tone={leftStatus.good ? "green" : "paper"} /> : null}
        {rightStatus ? <Pill className="dts-hop" x={RIGHT_X} y={410} en={rightStatus.en} bn={rightStatus.bn} tone={rightStatus.good ? "green" : "paper"} /> : null}

        {step === 3 ? <Pill className="dts-hop" x={400} y={60} en={`need ${need} of ${size}`} bn={`লাগবে ${size}-এর ${need}`} /> : null}
        {scene.fencing === "on" ? <Pill className="dts-hop" x={400} y={60} en="fencing on" bn="ফেন্সিং চালু" tone="green" /> : null}
        {scene.fencing === "off" ? <Pill className="dts-hop" x={400} y={60} en="fencing off" bn="ফেন্সিং বন্ধ" /> : null}
        {copyPill ? <Pill className="dts-hop" x={400} y={462} en={copyPill.en} bn={copyPill.bn} tone={copyPill.tone} /> : null}
        {decided && step === 4 && !leftQ && !rightQ ? <Pill className="dts-hop" x={400} y={100} en="no side has quorum" bn="কোনো পক্ষের কোরাম নেই" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Nodes in the cluster" bn="ক্লাস্টারে নোড" />: <strong>{size}</strong>
          </span>
          <input
            type="range"
            min={MIN_NODES}
            max={MAX_NODES}
            step={1}
            value={size}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampNodes(Number(e.target.value));
              setN(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
