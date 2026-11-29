"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CHUNK_SIZE,
  MAX_OVERLAP,
  MIN_OVERLAP,
  OVERLAP_STEP,
  SENTENCE,
  STEP_ENRICH,
  STEP_OVERLAP,
  STEP_POISON,
  STEP_TAG,
  activeCube,
  chunkCount,
  chunkEnd,
  chunkStart,
  chunksAt,
  reachedCube,
  sentenceFate,
  taggedAt,
} from "@/lib/visuals/ai-data-pipelines";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Cube = { x: number; tone: Tone; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const ROW_Y = 130;
const W = 38;
const CUBES: readonly Cube[] = [
  { x: 235, tone: "blue", icon: "download", face: [{ en: "Load", bn: "লোড" }, { en: "pages", bn: "পৃষ্ঠা" }] },
  { x: 345, tone: "violet", icon: "tick", face: [{ en: "Clean", bn: "পরিষ্কার" }, { en: "check", bn: "যাচাই" }] },
  { x: 455, tone: "yellow", icon: "steps", face: [{ en: "Chunk", bn: "চাংক" }, { en: "split", bn: "কাটা" }] },
  { x: 565, tone: "green", icon: "plus", face: [{ en: "Enrich", bn: "সমৃদ্ধ" }, { en: "& tag", bn: "ও ট্যাগ" }] },
  { x: 695, tone: "violet", icon: "db", face: [{ en: "Vector", bn: "ভেক্টর" }, { en: "store", bn: "স্টোর" }] },
];
const LAPTOP = { x: 85, y: ROW_Y };

/** The zoom window on the first cut: characters 700 to 1100 over x = 100 to 740. */
const WIN = { from: 700, to: 1100, x0: 100, x1: 740 };
const px = (c: number): number => Math.round((WIN.x0 + (Math.max(WIN.from, Math.min(WIN.to, c)) - WIN.from) * ((WIN.x1 - WIN.x0) / (WIN.to - WIN.from))) * 100) / 100;

const ROW1 = 318;
const ROW2 = 348;
const ROW3 = 378;
const ROW_H = 22;
const CELL_W = 30;
const CELL_GAP = 4;
const CELLS_X = 150;

function anchorRight(i: number): readonly [number, number] {
  return i < 0 ? [LAPTOP.x + 78, ROW_Y + 4] : [CUBES[i].x + W + 5, ROW_Y];
}
function anchorLeft(i: number): readonly [number, number] {
  return [CUBES[i].x - W - 5, ROW_Y];
}

/** One PDF goes through five cubes, then a zoom shows a key sentence at the first cut and the overlap slider. */
export function AiDataPipelinesStage({ step, reduced, onLive }: StageProps) {
  const [overlap, setOverlap] = useState(MIN_OVERLAP);
  const chunks = chunkCount(overlap);
  const shownChunks = chunksAt(step, overlap);
  const tagged = taggedAt(step, overlap);
  const fate = sentenceFate(overlap);
  const active = activeCube(step);
  const reached = reachedCube(step);
  const linkReach = reached + 1;
  const poisoned = step === STEP_POISON;
  const showZoom = step >= 2;

  const label = useBn(
    `Document pipeline: load, clean, chunk, enrich and tag. Overlap ${overlap}, ${chunks} chunks`,
    `ডকুমেন্ট পাইপলাইন: লোড, পরিষ্কার, চাংক, সমৃদ্ধ আর ট্যাগ। ওভারল্যাপ ${overlap}, ${chunks}টি চাংক`,
  );
  const group = useBn("Chunk overlap", "চাংক ওভারল্যাপ");
  const sliderLabel = useBn("chunk_overlap, characters", "chunk_overlap, অক্ষর");

  const start1 = chunkStart(1, overlap);
  const end0 = chunkEnd(0, overlap);
  const cutX = px(end0);
  const c1x0 = px(0);
  const c2x0 = px(start1);
  const c2x1 = px(chunkEnd(1, overlap));
  const sx0 = px(SENTENCE.start);
  const sx1 = px(SENTENCE.end);
  const trans = reduced ? undefined : { transition: "fill 300ms ease, stroke 300ms ease" };

  const linkDots = poisoned ? 1 : Math.min(linkReach - 1, 4);
  const lastRed = poisoned;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={ROW_Y + 28} w={104} active={step === 0} />
        {CUBES.map((c, i) => (
          <Tile key={i} x={c.x} y={ROW_Y + W * 0.75} w={W * 1.55} active={i === active} />
        ))}

        {[0, 1, 2, 3, 4].map((i) => {
          const a = anchorRight(i - 1);
          const b = anchorLeft(i);
          const done = i < linkReach;
          const state = !done ? "idle" : step >= STEP_TAG && !poisoned ? "response" : "request";
          const path = linkPath(a, b, 0);
          return (
            <g key={i}>
              <Link id={`dp-link-${i}`} from={a} to={b} state={state} bend={0} />
              {!reduced && i === linkDots && done ? <Traveller path={path} colour={lastRed ? "#d0683a" : step >= STEP_TAG ? "#4f9a58" : "#d0683a"} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={ROW_Y + 78} en="HR PDF" bn="HR PDF" tone="green" />
        {poisoned ? <Pill className="dts-hop" x={LAPTOP.x} y={40} en="white-on-white" bn="সাদা-সাদা লেখা" /> : null}

        {CUBES.map((c, i) => (
          <IsoCube key={i} x={c.x} y={ROW_Y} w={W} tone={c.tone} icon={c.icon} active={i === active} dim={i > reached} lines={c.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        ))}

        {/* One note above the lit cube, so notes never touch. */}
        {step === 0 ? <Pill className="dts-hop" x={CUBES[0].x} y={68} en="1 Document per page" bn="প্রতি পৃষ্ঠায় 1 Document" /> : null}
        {step === 1 ? <Pill className="dts-hop" x={CUBES[1].x} y={68} en="hidden text dropped" bn="লুকানো টেক্সট বাদ" /> : null}
        {poisoned ? <Pill className="dts-hop" x={CUBES[1].x + 40} y={68} en="hidden line dropped" bn="লুকানো লাইন বাদ" tone="green" /> : null}
        {step === 2 ? <Pill className="dts-hop" x={CUBES[2].x} y={68} en={`chunk_size ${CHUNK_SIZE}`} bn={`চাংক সাইজ ${CHUNK_SIZE}`} /> : null}
        {step === STEP_OVERLAP ? <Pill className="dts-hop" x={CUBES[2].x} y={68} en={`${chunks} chunks · overlap ${overlap}`} bn={`${chunks}টি চাংক · ওভারল্যাপ ${overlap}`} /> : null}
        {step === STEP_ENRICH ? <Pill className="dts-hop" x={CUBES[3].x} y={68} en="context · 50-100 tokens" bn="প্রসঙ্গ · 50-100 টোকেন" /> : null}
        {step === STEP_TAG ? <Pill className="dts-hop" x={CUBES[3].x} y={68} en="country · updated · audience" bn="country · updated · audience" tone="green" /> : null}
        {step === STEP_TAG ? <Pill className="dts-hop" x={CUBES[4].x} y={206} en={`${tagged} tagged`} bn={`${tagged}টি ট্যাগ করা`} tone="green" /> : null}

        {/* One cell for each chunk: the count rises with the overlap. */}
        {shownChunks > 0 ? (
          <text x={CELLS_X} y={233} fontSize="12" fontWeight="700" fill="#34302b">
            <SvgT en="chunks →" bn="চাংক →" />
          </text>
        ) : null}
        {Array.from({ length: shownChunks }, (_, i) => (
          <rect key={i} x={CELLS_X + i * (CELL_W + CELL_GAP)} y={240} width={CELL_W} height={22} rx={5} fill={i === 0 ? "#9dbde4" : i === 1 ? "#f0c460" : "#dfeccb"} stroke={i < 2 ? "#46413b" : "#b2d491"} strokeWidth={i < 2 ? 1.8 : 1.5} style={trans} />
        ))}

        {showZoom ? (
          <g>
            <text x={18} y={ROW1 + 15} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="chunk 1" bn="চাংক 1" />
            </text>
            <text x={18} y={ROW2 + 15} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="sentence" bn="বাক্য" />
            </text>
            <text x={18} y={ROW3 + 15} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="chunk 2" bn="চাংক 2" />
            </text>
            <rect x={c1x0} y={ROW1} width={cutX - c1x0} height={ROW_H} rx={4} fill="#e8f1fb" stroke="#46413b" strokeWidth="1.8" style={trans} />
            <rect x={c2x0} y={ROW3} width={c2x1 - c2x0} height={ROW_H} rx={4} fill="#fff1c4" stroke="#46413b" strokeWidth="1.8" style={trans} />
            {step >= STEP_ENRICH ? (
              <g>
                <rect x={c2x0} y={ROW3} width={52} height={ROW_H} rx={4} fill="#c7b5e6" stroke="#46413b" strokeWidth="1.8" />
                <text x={c2x0 + 26} y={ROW3 + 15} textAnchor="middle" fontSize="10" fontWeight="700" fill="#1d1b18">
                  <SvgT en="context" bn="প্রসঙ্গ" />
                </text>
              </g>
            ) : null}
            {fate.whole ? (
              <rect x={sx0} y={ROW2} width={sx1 - sx0} height={ROW_H} rx={4} fill="#cfe3b2" stroke="#4f9a58" strokeWidth="2" style={trans} />
            ) : (
              <g>
                <rect x={sx0} y={ROW2} width={cutX - sx0 - 2} height={ROW_H} rx={4} fill="#f3c9b5" stroke="#d0683a" strokeWidth="2" style={trans} />
                <rect x={cutX + 2} y={ROW2} width={sx1 - cutX - 2} height={ROW_H} rx={4} fill="#f3c9b5" stroke="#d0683a" strokeWidth="2" style={trans} />
              </g>
            )}
            <text x={(sx0 + sx1) / 2} y={ROW2 + 15} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d1b18">
              <SvgT en="Staff get 20 days" bn="কর্মীরা 20 দিন পায়" />
            </text>
            {step >= STEP_OVERLAP && overlap > 0 ? <rect x={c2x0} y={ROW1 - 8} width={cutX - c2x0} height={ROW3 - ROW1 + ROW_H + 16} rx={4} fill="#7fa9d6" fillOpacity="0.28" stroke="#46413b" strokeWidth="1.2" strokeDasharray="4 4" /> : null}
            <line x1={cutX} y1={ROW1 - 12} x2={cutX} y2={ROW3 + ROW_H + 12} stroke="#d0683a" strokeWidth="2" strokeDasharray="5 4" />
            <Pill className="dts-hop" x={420} y={290} en={fate.whole ? "sentence whole in chunk 2" : "sentence cut in two"} bn={fate.whole ? "বাক্য চাংক 2-এ পুরো" : "বাক্য দুই টুকরো"} tone={fate.whole ? "green" : "paper"} />
            {step >= STEP_OVERLAP ? <Pill className="dts-hop" x={420} y={436} en={overlap > 0 ? `shared · ${overlap} chars` : "nothing shared"} bn={overlap > 0 ? `শেয়ার · ${overlap} অক্ষর` : "কিছু শেয়ার নয়"} /> : null}
            {step >= STEP_TAG ? <Pill className="dts-hop" x={420} y={470} en="country · updated · audience" bn="country · updated · audience" tone="green" /> : null}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex w-full flex-col gap-1 text-sm">
          <span>
            <T en="chunk_overlap" bn="চাংক ওভারল্যাপ (chunk_overlap)" />: <strong>{overlap}</strong> / <T en="chunk_size" bn="চাংক সাইজ (chunk_size)" /> {CHUNK_SIZE}
          </span>
          <input
            type="range"
            min={MIN_OVERLAP}
            max={MAX_OVERLAP}
            step={OVERLAP_STEP}
            value={overlap}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setOverlap(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
