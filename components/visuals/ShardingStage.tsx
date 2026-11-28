"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  RUNS,
  RUN_COUNT,
  assignment,
  counts,
  hotLoadPercent,
  hotShard,
  isHot,
  weekIndexes,
  weekShards,
} from "@/lib/visuals/sharding";
import type { Strategy } from "@/lib/visuals/sharding";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const COLOR = ["#d0683a", "#4f9a58", "#5a82bd", "#8f6bc0"] as const;
const TONE: readonly Tone[] = ["yellow", "blue", "violet", "green"];
const SHARDS = [0, 1, 2, 3] as const;
const SX = (s: number) => 125 + s * 183;
const CUBE_Y = 250;
const CUBE_W = 52;
const ROUTER = { x: 400, y: 105, w: 46 };
const GRID_Y = 352;
const CELL = 10;
const PITCH = 14;
const COLS = 6;
const TRAY_COLS = 12;
const TRAY_PITCH = 22;

/** Where a row sits (its top left corner): in the tray under one server, or in the grid under its shard. */
function place(i: number, step: number, strategy: Strategy): { x: number; y: number } {
  if (step <= 1) {
    return { x: 400 - (TRAY_COLS * TRAY_PITCH) / 2 + (i % TRAY_COLS) * TRAY_PITCH + 6, y: GRID_Y + Math.floor(i / TRAY_COLS) * 28 };
  }
  const a = assignment(strategy);
  const shard = a[i];
  const slot = a.slice(0, i).filter((s) => s === shard).length;
  return { x: SX(shard) - (COLS * PITCH) / 2 + 2 + (slot % COLS) * PITCH, y: GRID_Y + Math.floor(slot / COLS) * PITCH };
}

const KEY_NAME = {
  range: { en: "Date key", bn: "ডেট কী" },
  hash: { en: "Hash key", bn: "হ্যাশ কী" },
} as const;

/** One bar of the comparison: a small isometric prism standing on the tile. */
function Bar({ x, base, h, colour, hot }: { x: number; base: number; h: number; colour: string; hot: boolean }) {
  const w = 26;
  const d = 10;
  const top = base - h;
  return (
    <g>
      <polygon points={`${x},${base} ${x + w},${base} ${x + w + d},${base - d / 2} ${x + w + d},${top - d / 2} ${x + w},${top} ${x},${top}`} fill={colour} stroke="#46413b" strokeWidth={hot ? 3 : 1.6} strokeLinejoin="round" />
      <polygon points={`${x + w},${base} ${x + w + d},${base - d / 2} ${x + w + d},${top - d / 2} ${x + w},${top}`} fill="#1d1b18" opacity="0.2" />
      <polygon points={`${x},${top} ${x + w},${top} ${x + w + d},${top - d / 2} ${x + d},${top - d / 2}`} fill="#ffffff" opacity="0.45" stroke="#46413b" strokeWidth="1.2" strokeLinejoin="round" />
    </g>
  );
}

/** The 24 rows, the shards, and the key switch of the sharding visual. */
export function ShardingStage({ step, reduced, onLive }: StageProps) {
  const [strategy, setStrategy] = useState<Strategy>("range");
  const transition = reduced ? undefined : "transform 420ms cubic-bezier(.2,.7,.2,1), fill 340ms ease, opacity 340ms ease";
  const showSwitch = step >= 1 && step <= 4;
  const routed = step >= 2;
  const comparing = step === 5;
  const week = new Set(weekIndexes());
  const asked = new Set(weekShards(strategy));
  const hotOn = step === 3 && isHot(strategy);
  const hot = hotOn ? hotShard(strategy) : -1;
  const c = counts(strategy);
  const a = assignment(strategy);
  const label = useBn(`${RUN_COUNT} test runs on ${step === 0 ? 1 : 4} shards`, `${step === 0 ? 1 : 4}টি শার্ডে ${RUN_COUNT}টি টেস্ট রান`);
  const labelCompare = useBn("Load per shard with each key", "প্রতিটি কী-তে শার্ড অনুযায়ী লোড");
  const keyGroup = useBn("Shard key", "শার্ড কী");
  const rangeLabel = useBn("Shard key: run date, ranged", "শার্ড কী: রান ডেট, ranged");
  const hashLabel = useBn("Shard key: hash of run ID", "শার্ড কী: রান আইডির হ্যাশ");

  if (comparing) {
    return (
      <div>
        <svg role="img" aria-label={labelCompare} viewBox="0 0 800 500" fontFamily="inherit">
          <IsoDefs />
          {(["range", "hash"] as const).map((key, g) => {
            const cx = 200 + g * 400;
            const cs = counts(key);
            const mx = Math.max(...cs);
            const warm = isHot(key);
            return (
              <g key={key}>
                <Tile x={cx} y={330} w={170} />
                <Pill x={cx} y={70} en={KEY_NAME[key].en} bn={KEY_NAME[key].bn} tone={warm ? "paper" : "green"} />
                {cs.map((n, s) => (
                  <g key={s}>
                    <Bar x={cx - 92 + s * 46} base={340} h={Math.max(4, n * 6.5)} colour={COLOR[s]} hot={warm && n === mx} />
                    <text x={cx - 79 + s * 46} y={340 - Math.max(4, n * 6.5) - 12} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d1b18">{n}</text>
                    <text x={cx - 79 + s * 46} y={366} textAnchor="middle" fontSize="12" fill="#34302b"><SvgT en={`S${s + 1}`} bn={`শা${s + 1}`} /></text>
                  </g>
                ))}
                <Pill x={cx} y={425} en={`hottest shard: ${hotLoadPercent(key)} %`} bn={`সবচেয়ে ব্যস্ত শার্ড: ${hotLoadPercent(key)} %`} tone={warm ? "paper" : "green"} />
                <Pill x={cx} y={465} en={`week: ${weekShards(key).length} / 4 shards`} bn={`সপ্তাহ: ${weekShards(key).length} / 4 শার্ড`} tone={weekShards(key).length === 1 ? "green" : "paper"} />
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {step === 0 ? (
          <g>
            <Tile x={400} y={250 + CUBE_W * 0.75} w={CUBE_W * 1.8} active />
            <IsoCube x={400} y={250} w={CUBE_W + 8} tone="yellow" icon="db" active lines={[<SvgT key="a" en="One server" bn="একটি সার্ভার" />, <SvgT key="b" en={`${RUN_COUNT} rows`} bn={`${RUN_COUNT}টি সারি`} />]} />
            <Pill x={400} y={160} en="all the data on one machine" bn="সব ডেটা একটি মেশিনে" />
          </g>
        ) : (
          <g>
            {routed ? (
              <g>
                <Tile x={ROUTER.x} y={ROUTER.y + ROUTER.w * 0.75} w={ROUTER.w * 1.6} active={step === 4} />
                {SHARDS.map((s) => {
                  const isAsked = step === 4 && asked.has(s);
                  const state = step === 2 ? "idle" : step === 3 ? (hotOn && hot !== s ? "skipped" : "request") : isAsked ? "request" : "skipped";
                  const from: readonly [number, number] = [ROUTER.x + (SX(s) - ROUTER.x) * 0.18, ROUTER.y + ROUTER.w * 1.155 + 6];
                  const to: readonly [number, number] = [SX(s), CUBE_Y - CUBE_W * 1.155 - 8];
                  return (
                    <g key={s}>
                      <Link id={`shard-link-${s}`} from={from} to={to} state={state} bend={0.08} />
                      {!reduced && state === "request" ? <Traveller path={linkPath(from, to, 0.08)} /> : null}
                    </g>
                  );
                })}
                <IsoCube x={ROUTER.x} y={ROUTER.y} w={ROUTER.w} tone="blue" icon="steps" active={step >= 3} lines={[<SvgT key="a" en="Router" bn="রাউটার" />, <SvgT key="b" en={KEY_NAME[strategy].en} bn={KEY_NAME[strategy].bn} />]} />
              </g>
            ) : null}
            {step === 2 ? <Pill x={620} y={ROUTER.y} en={`${RUN_COUNT} new runs`} bn={`${RUN_COUNT}টি নতুন রান`} /> : null}
            {step === 3 ? (
              <Pill x={620} y={ROUTER.y} en={hotOn ? `all writes → Shard ${hot + 1}` : "writes spread out"} bn={hotOn ? `সব রাইট → শার্ড ${hot + 1}` : "রাইট ছড়িয়ে যায়"} tone={hotOn ? "paper" : "green"} />
            ) : null}
            {step === 4 ? <Pill x={200} y={ROUTER.y} en="runs this week" bn="এই সপ্তাহের রান" /> : null}
            {step === 1 ? <Pill x={400} y={160} en="pick a shard key" bn="একটি শার্ড কী বাছুন" /> : null}
            {SHARDS.map((s) => {
              const isHotShard = hot === s;
              const isAsked = step === 4 && asked.has(s);
              const dim = step === 1 || (step === 4 && !asked.has(s));
              return (
                <g key={s}>
                  <Tile x={SX(s)} y={CUBE_Y + CUBE_W * 0.75} w={CUBE_W * 1.6} active={isAsked || isHotShard} />
                  {isHotShard ? (
                    <polygon points={`${SX(s)},${CUBE_Y - CUBE_W * 1.155 - 9} ${SX(s) + CUBE_W + 8},${CUBE_Y - CUBE_W * 0.577 - 5} ${SX(s) + CUBE_W + 8},${CUBE_Y + CUBE_W * 0.577 + 5} ${SX(s)},${CUBE_Y + CUBE_W * 1.155 + 9} ${SX(s) - CUBE_W - 8},${CUBE_Y + CUBE_W * 0.577 + 5} ${SX(s) - CUBE_W - 8},${CUBE_Y - CUBE_W * 0.577 - 5}`} fill="none" stroke="#d0683a" strokeWidth="3.5" strokeDasharray="7 5" strokeLinejoin="round" />
                  ) : null}
                  <IsoCube
                    x={SX(s)}
                    y={CUBE_Y}
                    w={CUBE_W}
                    tone={TONE[s]}
                    icon="db"
                    active={isAsked || isHotShard}
                    dim={dim}
                    lines={[<SvgT key="a" en={`Shard ${s + 1}`} bn={`শার্ড ${s + 1}`} />, routed ? <SvgT key="b" en={`${c[s]} rows`} bn={`${c[s]}টি সারি`} /> : <SvgT key="b" en="empty" bn="খালি" />]}
                  />
                  {step >= 3 && step <= 3 ? (
                    <Pill x={SX(s)} y={440} en={`${isHotShard ? "hot · " : ""}${Math.round((c[s] / RUN_COUNT) * 100)} %`} bn={`${isHotShard ? "হট · " : ""}${Math.round((c[s] / RUN_COUNT) * 100)} %`} tone={isHotShard ? "paper" : "green"} />
                  ) : null}
                  {step === 4 ? (
                    <Pill x={SX(s)} y={440} en={isAsked ? "asked" : "not asked"} bn={isAsked ? "জিজ্ঞেস করা হয়েছে" : "জিজ্ঞেস করা হয়নি"} tone={isAsked ? "green" : "paper"} />
                  ) : null}
                </g>
              );
            })}
          </g>
        )}
        {RUNS.map((run, i) => {
          const p = place(i, step, strategy);
          const isWeek = week.has(i);
          const fill = routed ? COLOR[a[i]] : "#a39a8c";
          const ring = step === 4 && isWeek;
          return (
            <g key={run.id} style={{ transform: `translate(${p.x}px, ${p.y}px)`, transition }} opacity={step === 4 && !isWeek ? 0.35 : 1}>
              <rect width={CELL} height={CELL} rx="2" fill={fill} stroke={ring ? "#1d1b18" : "#46413b"} strokeWidth={ring ? 2.4 : 1} style={{ transition: reduced ? undefined : "fill 340ms ease" }} />
            </g>
          );
        })}
        {step <= 1 ? (
          <text x={400} y={420} textAnchor="middle" fontSize="12" fill="#34302b">
            <SvgT en="each square is one test run" bn="প্রতিটি চৌকো একটি টেস্ট রান" />
          </text>
        ) : null}
      </svg>
      {showSwitch ? (
        <div className="dts-controls" role="group" aria-label={keyGroup}>
          <button type="button" className="btn btn-outline" aria-pressed={strategy === "range"} aria-label={rangeLabel} onClick={() => {
            setStrategy("range");
            onLive("range");
          }}>
            <T en="Run date (ranged)" bn="রান ডেট (ranged)" />
          </button>
          <button type="button" className="btn btn-outline" aria-pressed={strategy === "hash"} aria-label={hashLabel} onClick={() => {
            setStrategy("hash");
            onLive("hash");
          }}>
            <T en="Hash of run ID" bn="রান আইডির হ্যাশ" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
