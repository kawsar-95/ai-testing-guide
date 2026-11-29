"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CORPORA,
  DEFAULT_EF,
  EF_LEVELS,
  LAG_MS,
  TIMELINE_MAX_MS,
  WIDE_EF,
  corpusIdxFor,
  found,
  isLagScene,
  latencyMs,
  nearestEf,
  queryAtMs,
  recallPct,
  showLatency,
  showWide,
} from "@/lib/visuals/vector-db-quality-performance";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const INDEX = { x: 115, y: 200, w: 58 };
const LAPTOP = { x: 470, y: 175 };
const BASE_Y = 380;
const BAR_MAX = 190;
const BAR_W = 44;
const DEPTH = 12;
const CENTRES = [340, 520, 700] as const;
const MAX_MS = 100;
const T0 = 250;
const T1 = 700;
const timeX = (ms: number) => T0 + (ms / TIMELINE_MAX_MS) * (T1 - T0);

/** A small 3D bar: front, top and right side. (x, y) is the middle of the foot. */
function Bar({ x, height, front, top, side, dashed = false, reduced }: { x: number; height: number; front: string; top: string; side: string; dashed?: boolean; reduced: boolean }) {
  const y = BASE_Y - height;
  const style = reduced ? undefined : { transition: "all 400ms ease" };
  if (dashed) {
    return <rect x={x - BAR_W / 2} y={y} width={BAR_W} height={height} rx={3} fill="none" stroke="#46413b" strokeWidth={2} strokeDasharray="5 4" style={style} />;
  }
  return (
    <g>
      <rect x={x - BAR_W / 2} y={y} width={BAR_W} height={height} fill={front} stroke="#46413b" strokeWidth={2} style={style} />
      <polygon points={`${x - BAR_W / 2},${y} ${x - BAR_W / 2 + DEPTH},${y - DEPTH / 2} ${x + BAR_W / 2 + DEPTH},${y - DEPTH / 2} ${x + BAR_W / 2},${y}`} fill={top} stroke="#46413b" strokeWidth={1.5} strokeLinejoin="round" style={style} />
      <polygon points={`${x + BAR_W / 2},${y} ${x + BAR_W / 2 + DEPTH},${y - DEPTH / 2} ${x + BAR_W / 2 + DEPTH},${BASE_Y - DEPTH / 2} ${x + BAR_W / 2},${BASE_Y}`} fill={side} stroke="#46413b" strokeWidth={1.5} strokeLinejoin="round" style={style} />
    </g>
  );
}

/** Recall and query time for a growing corpus, then the write-then-query lag. A slider sets ef_search. */
export function VectorDbQualityPerformanceStage({ step, reduced, onLive }: StageProps) {
  const [ef, setEf] = useState(DEFAULT_EF);
  const idx = corpusIdxFor(step);
  const lag = isLagScene(step);
  const wide = showWide(step);
  const withTime = showLatency(step);
  const isFound = found(step);
  const recall = recallPct(ef, idx);
  const corpus = CORPORA[idx]?.label ?? "";
  const efIdx = Math.max(0, EF_LEVELS.indexOf(nearestEf(ef)));

  const label = useBn(
    lag ? `Index lag: a write, then a query at ${queryAtMs(step)} ms` : `Recall and query time for ${corpus} documents at ef_search ${ef}`,
    lag ? `ইনডেক্স লেগ: write, তারপর ${queryAtMs(step)} ms-এ query` : `${corpus} ডকুমেন্টে ef_search ${ef}-এ রিকল ও কোয়েরি সময়`,
  );
  const group = useBn("Search width", "সার্চ প্রস্থ");
  const sliderLabel = useBn(`ef_search, ${ef}`, `ef_search, ${ef}`);

  const a = [INDEX.x + INDEX.w + 12, INDEX.y] as const;
  const b = [LAPTOP.x - 84, LAPTOP.y + 4] as const;
  const linkMid: readonly [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 26];
  const path = linkPath(a, b, 0);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={INDEX.x} y={INDEX.y + INDEX.w * 0.75} w={INDEX.w * 1.55} active />
        <IsoCube x={INDEX.x} y={INDEX.y} w={INDEX.w} tone="blue" icon="db" active lines={[<SvgT key="a" en="Index" bn="ইনডেক্স" />, <SvgT key="b" en={`${corpus} docs`} bn={`${corpus} ডক`} />]} />
        <Pill className="dts-hop" x={INDEX.x} y={INDEX.y - INDEX.w * 1.155 - 18} en={`ef_search ${ef}`} bn={`সার্চ ef_search ${ef}`} />

        {!lag ? (
          <g>
            <Pill className="dts-hop" x={INDEX.x} y={INDEX.y + INDEX.w * 1.155 + 22} en={`recall ${recall}%`} bn={`রিকল ${recall}%`} tone={recall >= 90 ? "green" : "paper"} />
            <rect x={250} y={BASE_Y} width={510} height={12} rx={4} fill="#dfeccb" stroke="#b2d491" strokeWidth={1.5} />
            <Pill x={430} y={125} en="recall@k" bn="রিকল@k" tone="green" />
            {withTime ? <Pill className="dts-hop" x={590} y={125} en="query time" bn="কোয়েরি সময়" /> : null}
            {CORPORA.map((c, i) => {
              const cx = CENTRES[i] ?? 0;
              const shown = i <= idx;
              const r = recallPct(ef, i);
              const rh = (r / 100) * BAR_MAX;
              const ms = latencyMs(ef, i);
              const mh = (ms / MAX_MS) * BAR_MAX;
              return (
                <g key={c.label}>
                  {shown ? (
                    <g>
                      <Bar x={cx - 30} height={rh} front="#8fc58a" top="#cfe6c6" side="#5f9a5a" reduced={reduced} />
                      {wide ? <Bar x={cx - 30} height={(recallPct(WIDE_EF, i) / 100) * BAR_MAX} front="none" top="none" side="none" dashed reduced={reduced} /> : null}
                      <text x={cx - 30} y={BASE_Y - Math.max(rh, wide ? (recallPct(WIDE_EF, i) / 100) * BAR_MAX : 0) - 16} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d1b18">
                        {r}%
                      </text>
                      {withTime ? (
                        <g>
                          <Bar x={cx + 30} height={mh} front="#e59a70" top="#f3cdb4" side="#b9693f" reduced={reduced} />
                          <text x={cx + 30} y={BASE_Y - mh - 12} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d1b18">
                            {ms} ms
                          </text>
                        </g>
                      ) : null}
                    </g>
                  ) : (
                    <rect x={cx - 60} y={BASE_Y - 60} width={120} height={60} rx={6} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 5" />
                  )}
                  <text x={cx} y={BASE_Y + 34} textAnchor="middle" fontSize="13" fontWeight="700" fill="#34302b">
                    <SvgT en={`${c.label} docs`} bn={`${c.label} ডকুমেন্ট`} />
                  </text>
                </g>
              );
            })}
            {wide ? <Pill className="dts-hop" x={500} y={465} en="dashed: ef_search 256" bn="ড্যাশ: ef_search 256" /> : null}
          </g>
        ) : (
          <g>
            <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
            <Link id="vdb-link" from={a} to={b} state={isFound ? "response" : "request"} bend={0} />
            {!reduced ? <Traveller path={path} reverse colour={isFound ? "#4f9a58" : "#d0683a"} /> : null}
            <Pill className="dts-hop" x={linkMid[0]} y={linkMid[1]} en="write, query" bn="write, query" />
            <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
            <Pill x={LAPTOP.x} y={LAPTOP.y + 88} en="the test" bn="টেস্ট" tone="green" />
            <Pill className="dts-hop" x={INDEX.x} y={INDEX.y + INDEX.w * 1.155 + 22} en={isFound ? "new doc: indexed" : "new doc: waiting"} bn={isFound ? "নতুন ডক: ইনডেক্সড" : "নতুন ডক: অপেক্ষায়"} tone={isFound ? "green" : "paper"} />

            <rect x={T0} y={398} width={T1 - T0} height={10} rx={5} fill="#f0e6d6" stroke="#46413b" strokeWidth={1.5} />
            <rect x={T0} y={398} width={timeX(LAG_MS) - T0} height={10} rx={5} fill="#e59a70" stroke="#46413b" strokeWidth={1.5} />
            <line x1={timeX(0)} y1={388} x2={timeX(0)} y2={418} stroke="#1d1b18" strokeWidth={2.5} />
            <line x1={timeX(LAG_MS)} y1={388} x2={timeX(LAG_MS)} y2={418} stroke="#1d1b18" strokeWidth={2.5} />
            <line x1={timeX(queryAtMs(step))} y1={380} x2={timeX(queryAtMs(step))} y2={398} stroke={isFound ? "#4f9a58" : "#d0683a"} strokeWidth={3.5} />
            <Pill className="dts-hop" x={timeX(queryAtMs(step)) - (isFound ? 20 : 0)} y={358} en={`query · ${queryAtMs(step)} ms`} bn={`query · ${queryAtMs(step)} ms`} />
            <Pill className="dts-hop" x={isFound ? 330 : 470} y={310} en={isFound ? "found ✓" : "not found ✗"} bn={isFound ? "পাওয়া গেল ✓" : "পাওয়া যায়নি ✗"} tone={isFound ? "green" : "paper"} />
            <Pill x={timeX(0)} y={440} en="write ok" bn="write সফল" tone="green" />
            <Pill x={timeX(LAG_MS)} y={440} en="indexed" bn="ইনডেক্সড" tone="green" />
            <Pill x={(timeX(0) + timeX(LAG_MS)) / 2} y={470} en={`index lag · ${LAG_MS} ms`} bn={`ইনডেক্স লেগ · ${LAG_MS} ms`} />
          </g>
        )}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <T en="ef_search" bn="সার্চ প্রস্থ (ef_search)" />
          <input
            type="range"
            min={0}
            max={EF_LEVELS.length - 1}
            step={1}
            value={efIdx}
            aria-label={sliderLabel}
            aria-valuetext={`ef_search ${ef}`}
            onChange={(e) => {
              const next = EF_LEVELS[Number(e.target.value)] ?? DEFAULT_EF;
              setEf(next);
              onLive(next);
            }}
          />
          <strong>{ef}</strong>
        </label>
      </div>
    </div>
  );
}
