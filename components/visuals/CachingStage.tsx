"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_HIT_PERCENT, READS, SLIDER_STEP, averageMs, dbReads, hitPercentFor, sceneFor } from "@/lib/visuals/caching";
import { fmt } from "@/lib/visuals/caching-chips";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const W = 58;
const APP = { x: 170, y: 255 };
const REDIS = { x: 570, y: 135 };
const DB = { x: 570, y: 355 };

const LABELS: Record<number, { redis?: { en: string; bn: string }; db?: { en: string; bn: string } }> = {
  0: { redis: { en: "get key", bn: "key চাই" } },
  1: { redis: { en: "hit: data", bn: "hit: data" } },
  2: { redis: { en: "miss", bn: "miss" }, db: { en: "read", bn: "read" } },
  3: { redis: { en: "save + TTL", bn: "save + TTL" }, db: { en: "data", bn: "data" } },
  5: { redis: { en: "delete old copy", bn: "পুরোনো copy মুছুন" }, db: { en: "write first", bn: "আগে লিখুন" } },
  6: { redis: { en: "miss", bn: "miss" }, db: { en: "read", bn: "read" } },
};

type Pt = readonly [number, number];
/** A point on the edge of a cube, on the line toward another point. */
function edge(c: { x: number; y: number }, toward: Pt): Pt {
  const dx = toward[0] - c.x;
  const dy = toward[1] - c.y;
  const len = Math.hypot(dx, dy) || 1;
  return [c.x + (dx / len) * (W + 14), c.y + (dy / len) * (W + 14)];
}
const midOf = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09];

/** App, Redis, and database, with the path of the read in each step. */
export function CachingStage({ step, reduced, onLive }: StageProps) {
  const [slider, setSlider] = useState(DEFAULT_HIT_PERCENT);
  const sliderLabel = useBn("Hit rate", "Hit rate");
  const label = useBn("App, Redis cache, and database", "App, Redis cache ও database");
  const group = useBn("Hit rate", "Hit rate");
  const scene = sceneFor(step);
  const onSlider = step === SLIDER_STEP;
  const hit = hitPercentFor(step, slider);
  const miss = 100 - hit;
  const text = LABELS[step];
  const redisOn = scene.active.includes("appRedis");
  const dbOn = scene.active.includes("appDb");

  const aR = edge(APP, [REDIS.x, REDIS.y]);
  const rA = edge(REDIS, [APP.x, APP.y]);
  const aD = edge(APP, [DB.x, DB.y]);
  const dA = edge(DB, [APP.x, APP.y]);
  const redisBack = step === 1;
  const dbBack = step === 3;
  const redisState = !redisOn ? "idle" : redisBack ? "response" : "request";
  const dbState = !dbOn ? "idle" : dbBack ? "response" : "request";
  const redisMid = midOf(aR, rA);
  const dbMid = midOf(aD, dA);
  const cached = scene.cached;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={APP.x} y={APP.y + W * 0.75} w={W * 1.55} active={step === 0} />
        <Tile x={REDIS.x} y={REDIS.y + W * 0.75} w={W * 1.55} active={redisOn} />
        <Tile x={DB.x} y={DB.y + W * 0.75} w={W * 1.55} active={dbOn} />

        <Link id="cache-link-redis" from={aR} to={rA} state={redisState} />
        <Link id="cache-link-db" from={aD} to={dA} state={dbState} />
        {!reduced && redisOn ? <Traveller path={linkPath(aR, rA)} reverse={redisBack} colour={redisBack ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && dbOn ? <Traveller path={linkPath(aD, dA)} reverse={dbBack} colour={dbBack ? "#4f9a58" : "#d0683a"} /> : null}

        <IsoCube x={APP.x} y={APP.y} w={W} tone="blue" icon="server" active={step === 0} lines={[<SvgT key="a" en="App" bn="App" />]} />
        <IsoCube x={REDIS.x} y={REDIS.y} w={W} tone="yellow" icon="download" active={redisOn} dim={!redisOn} lines={[<SvgT key="a" en="Redis" bn="Redis" />, <SvgT key="b" en="cache" bn="cache" />]} />
        <IsoCube x={DB.x} y={DB.y} w={W} tone="green" icon="db" active={dbOn} dim={!dbOn} lines={[<SvgT key="a" en="Database" bn="Database" />]} />

        {/* The copy in Redis: a filled tag when it holds the key, a dashed one when it does not. */}
        <g transform={`translate(${REDIS.x + W + 18} ${REDIS.y - 14})`}>
          <rect width="46" height="26" rx="6" fill={cached ? "#cfe3b2" : "#fffaf2"} stroke={cached ? "#4f9a58" : "#46413b"} strokeWidth="2" strokeDasharray={cached ? undefined : "4 3"} />
          <text x="23" y="17.5" textAnchor="middle" fontSize="12" fontWeight="700" fill={cached ? "#1d1b18" : "#34302b"}>
            <SvgT en="key" bn="key" />
          </text>
        </g>

        {onSlider ? (
          <>
            <Pill className="dts-hop" x={redisMid[0]} y={redisMid[1]} en={`hit ${hit} %`} bn={`hit ${hit} %`} tone="green" />
            <Pill className="dts-hop" x={dbMid[0]} y={dbMid[1]} en={`miss ${miss} %`} bn={`miss ${miss} %`} />
          </>
        ) : text ? (
          <>
            {text.redis ? <Pill className="dts-hop" x={redisMid[0]} y={redisMid[1]} en={text.redis.en} bn={text.redis.bn} tone={step === 1 ? "green" : "paper"} /> : null}
            {text.db ? <Pill className="dts-hop" x={dbMid[0]} y={dbMid[1]} en={text.db.en} bn={text.db.bn} tone={step === 3 ? "green" : "paper"} /> : null}
          </>
        ) : null}
      </svg>
      {onSlider ? (
        <div className="dts-controls" role="group" aria-label={group}>
          <label className="mb-0 flex items-center justify-between gap-3 text-sm">
            <span>
              <T en="Hit rate" bn="Hit rate" />: <strong>{slider} %</strong>
            </span>
            <span>
              <T en="Average read" bn="গড় read" />: <strong>{fmt(averageMs(slider))}</strong>
            </span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={slider}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSlider(v);
              onLive(v);
            }}
            className="mt-2 w-full"
            style={{ accentColor: "#d0683a" }}
          />
          <p className="mb-0 mt-1 text-xs">
            <T en={`Database reads: ${dbReads(slider)} / ${READS}`} bn={`Database read: ${dbReads(slider)} / ${READS}`} />
          </p>
        </div>
      ) : null}
    </div>
  );
}
