"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_EF, DOTS, EF_STEP, EXACT_MS, FILTER_DOTS, LIMIT, MATCH_PCT, MAX_EF, MIN_EF, NEIGHBOURS, QUERY_DOT, TOP_N, clampEf, foundNeighbours, recallPct, rowsReturned, sceneFor, timeMs } from "@/lib/visuals/vector-databases";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 170 };
const INDEX = { x: 400, y: 170, w: 62 };
const RESULT = { x: 690, y: 170, w: 52 };
const BAR_X = 520;
const BAR_W = 180;
const SLOT_W = 30;
const SLOT_GAP = 6;

/** The query, the table or index, the sample vectors, the result rows and two bars. */
export function VectorDatabasesStage({ step, reduced, onLive }: StageProps) {
  const [ef, setEf] = useState(DEFAULT_EF);
  const scene = sceneFor(step);
  const exact = scene.mode === "exact";
  const rows = scene.filtered ? rowsReturned(ef, scene.iterative) : LIMIT;
  const recall = recallPct(ef, !scene.approximate);
  const ms = timeMs(ef, !scene.approximate);
  const found = foundNeighbours(ef, !scene.approximate);
  const tone: Tone = scene.mode === "table" ? "yellow" : exact ? "blue" : "violet";
  const face: readonly [{ en: string; bn: string }, { en: string; bn: string }] =
    scene.mode === "table" ? [{ en: "Table", bn: "টেবিল" }, { en: "chunks", bn: "chunks" }] : exact ? [{ en: "Exact", bn: "এক্স্যাক্ট" }, { en: "scan", bn: "স্ক্যান" }] : [{ en: "HNSW", bn: "HNSW" }, { en: "index", bn: "ইনডেক্স" }];

  const label = useBn(
    `Vector search: ${scene.mode === "hnsw" ? "approximate" : scene.mode === "exact" ? "exact" : "no search yet"}, ef_search ${ef}, ${rows} of ${LIMIT} rows`,
    `ভেক্টর সার্চ: ef_search ${ef}, ${LIMIT}টির মধ্যে ${rows}টি সারি`,
  );
  const group = useBn("Index setting", "ইনডেক্স সেটিং");
  const sliderLabel = useBn("ef_search value", "ef_search-এর মান");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [INDEX.x - INDEX.w - 10, INDEX.y] as const;
  const a2 = [INDEX.x + INDEX.w + 10, INDEX.y] as const;
  const b2 = [RESULT.x - RESULT.w - 10, RESULT.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const slotX0 = RESULT.x - (LIMIT * SLOT_W + (LIMIT - 1) * SLOT_GAP) / 2;
  const legend = !scene.hasDots
    ? { en: "◆ the query as a vector", bn: "◆ ভেক্টর হিসেবে কুয়েরি" }
    : scene.filtered
      ? { en: "◆ query · green = neighbour · orange = matches filter", bn: "◆ কুয়েরি · সবুজ = প্রতিবেশী · কমলা = ফিল্টারে মেলে" }
      : scene.approximate
        ? { en: "◆ query · green = found · red ring = missed", bn: "◆ কুয়েরি · সবুজ = পাওয়া · লাল রিং = বাদ" }
        : scene.showNearest
          ? { en: "◆ query · green = nearest neighbour", bn: "◆ কুয়েরি · সবুজ = সবচেয়ে কাছের" }
          : { en: "◆ query · 40 sample vectors", bn: "◆ কুয়েরি · ৪০টা নমুনা ভেক্টর" };
  const filterShown = scene.filtered;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 2} />
        <Tile x={INDEX.x} y={INDEX.y + INDEX.w * 0.75} w={INDEX.w * 1.55} active={step >= 3} />
        <Tile x={RESULT.x} y={RESULT.y + RESULT.w * 0.75} w={RESULT.w * 1.55} active={step >= 2} />

        <Link id="vd-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="vd-link-out" from={a2} to={b2} state={scene.showNearest ? "response" : "idle"} bend={0} />
        {!reduced ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && scene.showNearest ? <Traveller path={path2} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 24} en="1536 numbers" bn="1536টা সংখ্যা" />
        {scene.showNearest ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en="by distance" bn="দূরত্বে" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 2} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="query" bn="কুয়েরি" tone="green" />

        <IsoCube x={INDEX.x} y={INDEX.y} w={INDEX.w} tone={tone} icon="db" active={step >= 3} lines={face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        {exact ? <Pill className="dts-hop" x={INDEX.x} y={INDEX.y - INDEX.w * 1.155 - 18} en="every row checked" bn="প্রতিটা সারি দেখা" /> : null}
        {scene.approximate && !scene.iterative ? <Pill className="dts-hop" x={INDEX.x} y={INDEX.y - INDEX.w * 1.155 - 18} en={`ef_search · ${ef}`} bn={`ef_search · ${ef}`} /> : null}
        {scene.iterative ? <Pill className="dts-hop" x={INDEX.x} y={INDEX.y - INDEX.w * 1.155 - 18} en="iterative scan on" bn="iterative scan চালু" tone="green" /> : null}
        {filterShown ? <Pill className="dts-hop" x={INDEX.x} y={INDEX.y + 118} en={`filter · ${MATCH_PCT}% match`} bn={`ফিল্টার · ${MATCH_PCT}% মেলে`} /> : null}

        <IsoCube x={RESULT.x} y={RESULT.y} w={RESULT.w} tone="green" icon="tick" dim={!scene.showNearest} lines={[<SvgT key="a" en="Result" bn="ফল" />, <SvgT key="b" en="rows" bn="সারি" />]} />
        {scene.showNearest ? <Pill className="dts-hop" x={RESULT.x} y={RESULT.y - RESULT.w * 1.155 - 18} en={`${rows} / ${LIMIT} rows`} bn={`${rows} / ${LIMIT} সারি`} tone={rows === LIMIT ? "green" : "paper"} /> : null}
        {scene.showNearest
          ? Array.from({ length: LIMIT }, (_, i) => (
              <rect key={i} x={slotX0 + i * (SLOT_W + SLOT_GAP)} y={268} width={SLOT_W} height={24} rx={5} fill={i < rows ? "#4f9a58" : "none"} stroke={i < rows ? "#46413b" : "#d0683a"} strokeWidth={1.5} strokeDasharray={i < rows ? undefined : "4 4"} />
            ))
          : null}

        {/* The sample vectors as dots, with the query as a diamond. */}
        {scene.hasDots
          ? DOTS.map((d, i) => {
              const rank = NEIGHBOURS.indexOf(i);
              const isNeighbour = scene.showNearest && rank >= 0;
              const missed = isNeighbour && scene.approximate && rank >= found;
              const hit = isNeighbour && !missed;
              const matches = filterShown && FILTER_DOTS.includes(i);
              return (
                <g key={i}>
                  {matches ? <circle cx={d.x} cy={d.y} r={11} fill="none" stroke="#d0683a" strokeWidth={2.5} /> : null}
                  <circle cx={d.x} cy={d.y} r={7} fill={hit ? "#4f9a58" : missed ? "#fffaf2" : "#e3d8c8"} stroke={missed ? "#d0683a" : "#46413b"} strokeWidth={missed ? 3 : 1.5} />
                </g>
              );
            })
          : null}
        <path d={`M${QUERY_DOT.x} ${QUERY_DOT.y - 10}L${QUERY_DOT.x + 8} ${QUERY_DOT.y}L${QUERY_DOT.x} ${QUERY_DOT.y + 10}L${QUERY_DOT.x - 8} ${QUERY_DOT.y}z`} fill="#d0683a" stroke="#1d1b18" strokeWidth={1.8} strokeLinejoin="round" />
        <text x={62} y={474} fontSize="12" fill="#34302b">
          <SvgT en={legend.en} bn={legend.bn} />
        </text>

        {/* Bars: recall and query time. */}
        {scene.showBars ? (
          <g>
            <text x={440} y={359} fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en="recall" bn="রিকল" />
            </text>
            <rect x={BAR_X} y={346} width={BAR_W} height={18} rx={4} fill="#fffaf2" stroke="#46413b" strokeWidth={1.5} />
            <rect x={BAR_X} y={346} width={(BAR_W * recall) / 100} height={18} rx={4} fill="#4f9a58" stroke="#46413b" strokeWidth={1.5} />
            <text x={712} y={359} fontSize="12" fontWeight="700" fill="#1d1b18">
              {recall}%
            </text>
            <text x={440} y={409} fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en="time" bn="সময়" />
            </text>
            <rect x={BAR_X} y={396} width={BAR_W} height={18} rx={4} fill="#fffaf2" stroke="#46413b" strokeWidth={1.5} />
            <rect x={BAR_X} y={396} width={Math.max(3, (BAR_W * ms) / EXACT_MS)} height={18} rx={4} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} />
            <text x={712} y={409} fontSize="12" fontWeight="700" fill="#1d1b18">
              {ms} ms
            </text>
            <text x={440} y={448} fontSize="12" fill="#34302b">
              <SvgT en={`found ${found} of top ${TOP_N} · example numbers`} bn={`${TOP_N}-এর মধ্যে ${found}টা পাওয়া · উদাহরণ সংখ্যা`} />
            </text>
          </g>
        ) : (
          <g>
            <Pill x={600} y={380} en={step === 0 ? "[0.01, -0.02, …]" : step === 1 ? "vector(1536)" : "<=> … LIMIT 5"} bn={step === 0 ? "[0.01, -0.02, …]" : step === 1 ? "vector(1536)" : "<=> … LIMIT 5"} />
            <Glyph name="level" x={600} y={420} size={22} />
          </g>
        )}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span>
            <T en="ef_search" bn="ef_search (প্রস্থ)" /> · {ef}
          </span>
          <input
            type="range"
            min={MIN_EF}
            max={MAX_EF}
            step={EF_STEP}
            value={ef}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampEf(Number(e.target.value));
              setEf(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
