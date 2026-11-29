"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { COMPARE, DEFAULT_MONS, MAX_MONS, MIN_MONS, majority, normalizeCount, quorumAt, stoppedAt, tolerated, upAt } from "@/lib/visuals/cncf-runtime-data";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CLUSTER = { x: 130, y: 150, w: 52 };
const OPERATOR = { x: 400, y: 130, w: 48 };
const QUORUM = { x: 680, y: 150, w: 52 };
const ROW_Y = 330;
const SPACING = 70;
const MON_W = 24;

const monX = (i: number, n: number): number => 400 + (i - (n - 1) / 2) * SPACING;
const cubeTop = (c: { y: number; w: number }): number => c.y - c.w * 1.155 - 18;

/** The Ceph monitors of a CephCluster, a count slider, and the majority that keeps the quorum. */
export function CncfRuntimeDataStage({ step, reduced, onLive }: StageProps) {
  const [count, setCount] = useState(DEFAULT_MONS);
  const n = count;
  const started = step >= 1;
  const stopped = stoppedAt(step, n);
  const up = upAt(step, n);
  const maj = majority(n);
  const quorum = quorumAt(step, n);
  const showMajority = step >= 3;

  const label = useBn(
    `Ceph monitors: ${up} of ${n} up, quorum ${quorum ? "yes" : "no"}`,
    `Ceph মনিটর: ${n}টির মধ্যে ${up}টি চালু, কোরাম ${quorum ? "আছে" : "নেই"}`,
  );
  const group = useBn("Mon count", "mon সংখ্যা");
  const sliderLabel = useBn("Number of mons", "mon-এর সংখ্যা");

  const a1 = [CLUSTER.x + CLUSTER.w + 10, CLUSTER.y - 5] as const;
  const b1 = [OPERATOR.x - OPERATOR.w - 10, OPERATOR.y] as const;
  const a2 = [OPERATOR.x, OPERATOR.y + OPERATOR.w * 1.155 + 14] as const;
  const b2 = [OPERATOR.x, ROW_Y - 44] as const;
  const a3 = [monX(n - 1, n) + 30, ROW_Y - 10] as const;
  const b3 = [QUORUM.x - 6, QUORUM.y + QUORUM.w * 1.155 + 14] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const path3 = linkPath(a3, b3, 0.1);

  const bx0 = monX(0, n) - 26;
  const bx1 = monX(maj - 1, n) + 26;
  const bracketColour = quorum ? "#4f9a58" : "#d0683a";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CLUSTER.x} y={CLUSTER.y + CLUSTER.w * 0.75} w={CLUSTER.w * 1.55} active={step === 0} />
        <Tile x={OPERATOR.x} y={OPERATOR.y + OPERATOR.w * 0.75} w={OPERATOR.w * 1.55} active={step === 1} />
        <Tile x={QUORUM.x} y={QUORUM.y + QUORUM.w * 0.75} w={QUORUM.w * 1.55} active={quorum && step === 2} />
        {Array.from({ length: n }, (_, i) => (
          <Tile key={i} x={monX(i, n)} y={ROW_Y + 22} w={34} active={started && i >= n - stopped} />
        ))}

        <Link id="rd-link-cluster" from={a1} to={b1} state={started ? "request" : "idle"} bend={0} />
        <Link id="rd-link-mons" from={a2} to={b2} state={!started ? "idle" : step === 1 ? "request" : "response"} bend={0} />
        <Link id="rd-link-quorum" from={a3} to={b3} state={step < 2 ? "idle" : quorum ? "response" : "skipped"} bend={0.1} />
        {!reduced && step === 1 ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && step === 1 ? <Traveller path={path2} colour="#d0683a" /> : null}
        {!reduced && quorum ? <Traveller path={path3} colour="#4f9a58" /> : null}
        {started ? <Pill className="dts-hop" x={OPERATOR.x} y={(a2[1] + b2[1]) / 2} en={`starts ${n} mons`} bn={`${n}টি mon চালু করে`} /> : <Pill className="dts-hop" x={OPERATOR.x} y={(a2[1] + b2[1]) / 2} en="no mons yet" bn="এখনও mon নেই" />}

        <IsoCube x={CLUSTER.x} y={CLUSTER.y} w={CLUSTER.w} tone="blue" icon="db" active={step === 0} lines={[<SvgT key="a" en="CephCluster" bn="CephCluster" />]} />
        <Pill className="dts-hop" x={CLUSTER.x} y={cubeTop(CLUSTER)} en={`count: ${n}`} bn={`count: ${n}`} tone="green" />

        <IsoCube x={OPERATOR.x} y={OPERATOR.y} w={OPERATOR.w} tone="violet" icon="server" active={step === 1} dim={!started} lines={[<SvgT key="a" en="Rook" bn="Rook" />, <SvgT key="b" en="operator" bn="অপারেটর" />]} />

        <IsoCube
          x={QUORUM.x}
          y={QUORUM.y}
          w={QUORUM.w}
          tone={quorum ? "green" : "yellow"}
          icon="tick"
          active={step >= 2}
          dim={!quorum}
          lines={[<SvgT key="a" en="Quorum" bn="কোরাম" />, <SvgT key="b" en={step < 2 ? "not yet" : quorum ? "yes" : "no"} bn={step < 2 ? "এখনও না" : quorum ? "হ্যাঁ" : "না"} />]}
        />
        {showMajority ? <Pill className="dts-hop" x={QUORUM.x} y={cubeTop(QUORUM)} en={`need ${maj} of ${n}`} bn={`লাগবে ${maj} / ${n}`} tone={quorum ? "green" : "paper"} /> : null}

        {Array.from({ length: n }, (_, i) => {
          if (!started) return null;
          const isUp = i < n - stopped;
          return <IsoCube key={i} x={monX(i, n)} y={ROW_Y} w={MON_W} tone="green" dim={!isUp} active={isUp && step === 1} lines={[isUp ? `${i + 1}` : "✗"]} />;
        })}

        {showMajority ? (
          <g>
            <path d={`M${bx0} ${ROW_Y + 62}v8H${bx1}v-8`} fill="none" stroke={bracketColour} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <Pill className="dts-hop" x={(bx0 + bx1) / 2} y={ROW_Y + 96} en={`majority: ${maj}`} bn={`সংখ্যাগরিষ্ঠ: ${maj}`} tone={quorum ? "green" : "paper"} />
          </g>
        ) : null}

        {started ? <Pill className="dts-hop" x={400} y={470} en={`up ${up} of ${n}`} bn={`চালু ${up} / ${n}`} tone={quorum ? "green" : "paper"} /> : null}
        {step >= 6
          ? COMPARE.map((c, k) => (
              <Pill key={c} className="dts-hop" x={k === 0 ? 200 : 600} y={470} en={`${c} mons · tolerates ${tolerated(c)}`} bn={`${c}টি mon · সহ্য ${tolerated(c)}`} />
            ))
          : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <T en="Mon count" bn="mon সংখ্যা" />
          <input
            type="range"
            min={MIN_MONS}
            max={MAX_MONS}
            step={1}
            value={count}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = normalizeCount(Number(e.target.value));
              setCount(v);
              onLive(v);
            }}
          />
          <strong>{count}</strong>
        </label>
      </div>
    </div>
  );
}
