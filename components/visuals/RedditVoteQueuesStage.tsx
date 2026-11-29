"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  HOT_STEP,
  JOB_SPLIT_STEP,
  SPLIT_STEP,
  MAX_QUEUES,
  MIN_QUEUES,
  PAGE_QUEUES,
  PROCESSORS_BASE,
  effectiveQueues,
  fightersAt,
  formatMinutes,
  isFresh,
  lagMin,
  p99Min,
  perLane,
  processorsAt,
} from "@/lib/visuals/reddit-vote-queues";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 90, y: 150 };
const QUEUE = { x: 300, y: 150, w: 52 };
const PROC = { x: 500, y: 150, w: 52 };
const LIST = { x: 690, y: 150, w: 46 };

const LANES_X = 80;
const LANES_W = 640;
const LANE_GAP = 8;
const LANE_TOP = 300;
const LANE_H = 92;
const BAR_Y = 374;
const BAND_Y = 400;
const FIGHT_MAX = 30;

const r2 = (n: number) => Math.round(n * 100) / 100;

/** A small padlock, centred on (x, y). */
function Lock({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x - 5} ${y - 2}V${y - 6}a5 5 0 0 1 10 0V${y - 2}`} fill="none" stroke="#46413b" strokeWidth="2.2" strokeLinecap="round" />
      <rect x={x - 9} y={y - 2} width="18" height="13" rx="3" fill="#f0c460" stroke="#46413b" strokeWidth="2" />
      <circle cx={x} cy={y + 4.5} r="1.8" fill="#46413b" />
    </g>
  );
}

/** Vote jobs, the queues, the processors and the lock on a ranked list. */
export function RedditVoteQueuesStage({ step, reduced, onLive }: StageProps) {
  const [queues, setQueues] = useState(PAGE_QUEUES);
  const n = effectiveQueues(step, queues);
  const processors = processorsAt(step);
  const fighters = fightersAt(step, queues);
  const lag = formatMinutes(lagMin(step, queues));
  const p99 = formatMinutes(p99Min(step, queues));
  const fresh = isFresh(step, queues);
  const lanes = perLane(processors, n);
  const laneW = r2((LANES_W - LANE_GAP * (n - 1)) / n);
  const cols = Math.max(1, Math.min(15, Math.floor((laneW - 10) / 11)));
  const hasLock = step >= 1;
  const hot = step === HOT_STEP;
  const jobSplit = step >= JOB_SPLIT_STEP;
  const barColour = fighters >= 10 ? "#d0683a" : "#4f9a58";

  const label = useBn(
    `Vote queues: ${n} queue${n === 1 ? "" : "s"}, ${processors} processors, score lag ${lag}`,
    `ভোট কিউ: ${n}টা কিউ, ${processors}টা প্রসেসর, স্কোর দেরি ${lag}`,
  );
  const group = useBn("Number of queues", "কিউয়ের সংখ্যা");
  const sliderLabel = useBn("Number of queues, 1 to 10", "কিউয়ের সংখ্যা, 1 থেকে 10");

  const a1 = [LAPTOP.x + 82, LAPTOP.y + 4] as const;
  const b1 = [QUEUE.x - QUEUE.w - 10, QUEUE.y] as const;
  const a2 = [QUEUE.x + QUEUE.w + 10, QUEUE.y] as const;
  const b2 = [PROC.x - PROC.w - 10, PROC.y] as const;
  const a3 = [PROC.x + PROC.w + 10, PROC.y] as const;
  const b3 = [LIST.x - LIST.w - 10, LIST.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const path3 = linkPath(a3, b3, 0);
  const linkState = fresh && step >= 3 ? "response" : "request";
  const dotColour = fresh && step >= 3 ? "#4f9a58" : "#d0683a";

  let globalIndex = 0;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={QUEUE.x} y={QUEUE.y + QUEUE.w * 0.75} w={QUEUE.w * 1.55} active={step <= 2} />
        <Tile x={PROC.x} y={PROC.y + PROC.w * 0.75} w={PROC.w * 1.55} active={hasLock} />
        <Tile x={LIST.x} y={LIST.y + LIST.w * 0.75} w={LIST.w * 1.55} active={hot} />

        <Link id="rvq-link-votes" from={a1} to={b1} state={linkState} bend={0} />
        <Link id="rvq-link-jobs" from={a2} to={b2} state={linkState} bend={0} />
        <Link id="rvq-link-lock" from={a3} to={b3} state={hasLock ? linkState : "idle"} bend={0} />
        {!reduced ? <Traveller path={path1} colour={dotColour} /> : null}
        {!reduced ? <Traveller path={path2} colour={dotColour} /> : null}
        {!reduced && hasLock ? <Traveller path={path3} colour={dotColour} /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 22} en="votes" bn="ভোট" />
        <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 22} en="jobs" bn="জব" />
        <Pill className="dts-hop" x={(a3[0] + b3[0]) / 2} y={a3[1] - 22} en={hasLock ? "lock" : "update"} bn={hasLock ? "লক" : "আপডেট"} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="voters" bn="ভোটার" tone="green" />

        <IsoCube x={QUEUE.x} y={QUEUE.y} w={QUEUE.w} tone="yellow" icon="steps" active={step <= 3} lines={[<SvgT key="a" en="Vote" bn="ভোট" />, <SvgT key="b" en="queue" bn="কিউ" />]} />
        <Pill className="dts-hop" x={QUEUE.x} y={QUEUE.y - QUEUE.w * 1.155 - 18} en={`${n} queue${n === 1 ? "" : "s"}`} bn={`${n}টা কিউ`} tone={n > 1 ? "green" : "paper"} />

        <IsoCube x={PROC.x} y={PROC.y} w={PROC.w} tone="blue" icon="server" active={step === 2} lines={[<SvgT key="a" en="Processors" bn="প্রসেসর" />]} />
        <Pill className="dts-hop" x={PROC.x} y={PROC.y + PROC.w * 1.155 + 22} en={`${processors} processors`} bn={`${processors}টা প্রসেসর`} />

        <IsoCube x={LIST.x} y={LIST.y} w={LIST.w} tone={hot ? "yellow" : "green"} icon="db" dim={false} active={hot} lines={[<SvgT key="a" en={step >= HOT_STEP ? "Domain" : "Ranked"} bn={step >= HOT_STEP ? "ডোমেইন" : "র‍্যাংক"} />, <SvgT key="b" en="list" bn="লিস্ট" />]} />
        {hasLock ? <Lock x={LIST.x} y={LIST.y - LIST.w * 1.155 - 14} /> : null}
        {step >= 3 && step < HOT_STEP ? <Pill className="dts-hop" x={LIST.x} y={LIST.y + LIST.w * 1.155 + 22} en={fresh ? "scores fresh" : "scores late"} bn={fresh ? "স্কোর নতুন" : "স্কোর দেরিতে"} tone={fresh ? "green" : "paper"} /> : null}
        {step < 3 && hasLock ? <Pill className="dts-hop" x={LIST.x} y={LIST.y + LIST.w * 1.155 + 22} en="scores late" bn="স্কোর দেরিতে" /> : null}

        {/* The queues: one lane for each, with its processors and the bar of those that wait for the lock. */}
        <text x={LANES_X} y={LANE_TOP - 10} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="queues · processors waiting for a lock" bn="কিউ · লকের জন্য অপেক্ষায় প্রসেসর" />
        </text>
        {lanes.map((count, i) => {
          const x = r2(LANES_X + i * (laneW + LANE_GAP));
          const dots = Array.from({ length: count }, (_, k) => {
            const idx = globalIndex++;
            const extra = step === 2 && idx >= PROCESSORS_BASE;
            return (
              <circle key={k} cx={r2(x + 10 + (k % cols) * 11)} cy={r2(LANE_TOP + 14 + Math.floor(k / cols) * 12)} r="4.2" fill={extra ? "#d0683a" : "#7fa9d6"} stroke="#46413b" strokeWidth="1" />
            );
          });
          const barW = r2(Math.max(3, (laneW - 12) * Math.min(1, fighters / FIGHT_MAX)));
          return (
            <g key={i}>
              <rect x={x} y={LANE_TOP} width={laneW} height={LANE_H} rx="8" fill="#fffaf2" stroke="#46413b" strokeWidth="1.8" />
              {dots}
              <rect x={r2(x + 6)} y={BAR_Y} width={r2(laneW - 12)} height="10" rx="5" fill="#efe4d4" />
              <rect x={r2(x + 6)} y={BAR_Y} width={barW} height="10" rx="5" fill={barColour} style={reduced ? undefined : { transition: "width 300ms ease, fill 300ms ease" }} />
              {n <= 5 && hasLock ? <Lock x={r2(x + laneW - 16)} y={r2(LANE_TOP + LANE_H - 38)} /> : null}
            </g>
          );
        })}

        {/* The domain list crosses every queue until each job is split. */}
        {hot ? <rect x={LANES_X} y={BAND_Y} width={LANES_W} height="12" rx="6" fill="#f3d2c2" stroke="#d0683a" strokeWidth="2" strokeDasharray="6 4" /> : null}
        {jobSplit
          ? lanes.map((_, i) => <rect key={i} x={r2(LANES_X + i * (laneW + LANE_GAP))} y={BAND_Y} width={laneW} height="12" rx="6" fill="#cfe3b2" stroke="#4f9a58" strokeWidth="2" />)
          : null}

        {step >= SPLIT_STEP && n > 1 ? <Pill className="dts-hop" x={220} y={438} en={`board ID mod ${n}`} bn={`বোর্ড ID mod ${n}`} tone="green" /> : null}
        {hot ? <Pill className="dts-hop" x={560} y={438} en={`domain list · p99 ${p99}`} bn={`ডোমেইন লিস্ট · p99 ${p99}`} /> : null}
        {jobSplit ? <Pill className="dts-hop" x={560} y={438} en={`split jobs · p99 ${p99}`} bn={`ভাগ করা জব · p99 ${p99}`} tone="green" /> : null}
        <Pill x={400} y={476} en={`score lag · ${lag}`} bn={`স্কোর দেরি · ${lag}`} tone={fresh ? "green" : "paper"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Queues (used from step 4)" bn="কিউ (ধাপ 4 থেকে কাজ করে)" />: <strong>{queues}</strong>
          </span>
          <input
            type="range"
            min={MIN_QUEUES}
            max={MAX_QUEUES}
            step={1}
            value={queues}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setQueues(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
