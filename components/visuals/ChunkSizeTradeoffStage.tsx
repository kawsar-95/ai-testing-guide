"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ANSWER_SPAN, DOC_TOKENS, K, STEP, chunkCount, chunksFor, holdsWhole, isBest, isRelevant, overlapFor, overlapOn, rowFor, sentenceWhole, SIZES } from "@/lib/visuals/chunk-size-tradeoff";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const STRIP = { x: 60, w: 680 };
const STORE = { x: 360, y: 340, w: 62 };
const LAPTOP = { x: 110, y: 360 };
const BARS = { base: 400, max: 140, xs: [560, 650, 740] as const };

const sx = (tokens: number) => Math.round((STRIP.x + (tokens / DOC_TOKENS) * STRIP.w) * 100) / 100;

/** A flat-topped bar with a side and a top face, so it matches the isometric look. */
function Bar({ x, v, colour, ghost = false }: { x: number; v: number; colour: string; ghost?: boolean }) {
  const h = Math.round(v * BARS.max * 100) / 100;
  const top = BARS.base - h;
  if (ghost) return <rect x={x - 24} y={top} width={48} height={h} fill="none" stroke="#46413b" strokeWidth={2} strokeDasharray="5 4" />;
  return (
    <g>
      <rect x={x - 18} y={top} width={36} height={h} fill={colour} stroke="#46413b" strokeWidth={2} />
      <polygon points={`${x + 18},${top} ${x + 28},${top - 5} ${x + 28},${BARS.base - 5} ${x + 18},${BARS.base}`} fill="#1d1b18" opacity={0.25} />
      <polygon points={`${x - 18},${top} ${x - 8},${top - 5} ${x + 28},${top - 5} ${x + 18},${top}`} fill="#ffffff" opacity={0.45} />
      <text x={x} y={top - 12} textAnchor="middle" fontSize={14} fontWeight={800} fill="#1d1b18">
        {v.toFixed(2)}
      </text>
    </g>
  );
}

/** A document cut into chunks, a store, and the precision and recall bars, with a chunk-size switch. */
export function ChunkSizeTradeoffStage({ step, reduced, onLive }: StageProps) {
  const [size, setSize] = useState<number>(SIZES[0]!);
  const on = overlapOn(step);
  const other = SIZES.find((s) => s !== size) ?? size;
  const row = rowFor(size, on);
  const otherRow = rowFor(other, on);
  const chunks = chunksFor(size, on);
  const count = chunkCount(size, on);
  const whole = sentenceWhole(size, on);
  const best = isBest(size, on);
  const showEmbed = step >= STEP.embed;
  const showQuery = step >= STEP.query;
  const showTruth = step >= STEP.truth;
  const showBars = step >= STEP.measure;
  const showGhost = step >= STEP.trade && step < STEP.sweep;
  const showSweep = step >= STEP.sweep;
  const overlap = overlapFor(size, on);

  const label = useBn(`A document cut into chunks of ${size} tokens, precision ${row.precision} and recall ${row.recall}`, `${size} টোকেনের চাঙ্কে কাটা ডকুমেন্ট, প্রিসিশন ${row.precision} ও রিকল ${row.recall}`);
  const group = useBn("Chunk size", "চাঙ্কের আকার");
  const sizeLabels = SIZES.map((s) => `${s}`);
  const small = useBn(`Size ${SIZES[0]}`, `আকার ${SIZES[0]}`);
  const large = useBn(`Size ${SIZES[1]}`, `আকার ${SIZES[1]}`);

  const a1: readonly [number, number] = [STORE.x, 134];
  const b1: readonly [number, number] = [STORE.x, STORE.y - STORE.w * 1.155 - 10];
  const a2: readonly [number, number] = [LAPTOP.x + 92, LAPTOP.y + 4];
  const b2: readonly [number, number] = [STORE.x - STORE.w - 10, STORE.y];
  const a3: readonly [number, number] = [STORE.x + STORE.w + 10, STORE.y + 10];
  const b3: readonly [number, number] = [505, 380];
  const p1 = linkPath(a1, b1, 0);
  const p2 = linkPath(a2, b2, 0);
  const p3 = linkPath(a3, b3, 0);
  const rowH = on ? 30 : 46;
  const rowY = (i: number) => (on ? 50 + (i % 2) * 36 : 58);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={showQuery && step < STEP.measure} />
        <Tile x={STORE.x} y={STORE.y + STORE.w * 0.75} w={STORE.w * 1.55} active={showEmbed} />
        <Tile x={650} y={BARS.base + 10} w={150} active={showBars} />

        <rect x={STRIP.x - 10 + 2.5} y={42 + 4} width={STRIP.w + 20} height={88} rx={10} fill="#1d1b18" opacity={0.18} />
        <rect x={STRIP.x - 10} y={42} width={STRIP.w + 20} height={88} rx={10} fill="#f4ece0" stroke="#46413b" strokeWidth={2.2} />
        {chunks.map((c, i) => {
          const rel = showTruth && isRelevant(c);
          const x1 = sx(c.start);
          const x2 = sx(c.end);
          return (
            <g key={`${size}-${on}-${i}`}>
              <rect x={x1 + 1} y={rowY(i)} width={Math.max(2, x2 - x1 - 2)} height={rowH} rx={4} fill={rel ? "#cfe3b2" : "#fffaf2"} stroke={rel ? "#4f9a58" : "#46413b"} strokeWidth={rel ? 3 : 1.6} />
              {on && step >= STEP.overlap && holdsWhole(c) ? <Glyph name="tick" x={(x1 + x2) / 2} y={rowY(i) + rowH / 2} size={18} colour="#4f9a58" /> : null}
            </g>
          );
        })}
        {showTruth ? <rect x={sx(ANSWER_SPAN.start)} y={134} width={sx(ANSWER_SPAN.end) - sx(ANSWER_SPAN.start)} height={7} fill="#d0683a" stroke="#46413b" strokeWidth={1.2} /> : null}
        {showTruth ? <Pill className="dts-hop" x={sx(200)} y={160} en="answer sentence" bn="উত্তরের বাক্য" /> : null}
        <Pill className="dts-hop" x={150} y={22} en={`document · ${DOC_TOKENS} tokens`} bn={`ডকুমেন্ট · ${DOC_TOKENS} টোকেন`} />
        <Pill className="dts-hop" x={640} y={22} en={`size ${size} · overlap ${overlap}`} bn={`আকার ${size} · ওভারল্যাপ ${overlap}`} tone="green" />

        {showEmbed ? <Link id="cs-link-embed" from={a1} to={b1} state={showQuery ? "idle" : "request"} bend={0} /> : null}
        {showEmbed ? <Pill className="dts-hop" x={STORE.x} y={(a1[1] + b1[1]) / 2 + 6} en="embed" bn="embed" /> : null}
        {!reduced && step === STEP.embed ? <Traveller path={p1} colour="#d0683a" /> : null}
        {showQuery ? <Link id="cs-link-query" from={a2} to={b2} state={showBars ? "idle" : "request"} bend={0} /> : null}
        {!reduced && step === STEP.query ? <Traveller path={p2} colour="#d0683a" /> : null}
        {showQuery ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={(a2[1] + b2[1]) / 2 - 26} en={`top k = ${K}`} bn={`top k = ${K}`} /> : null}
        {showBars ? <Link id="cs-link-bars" from={a3} to={b3} state="response" bend={0} /> : null}
        {!reduced && step >= STEP.measure && step < STEP.sweep ? <Traveller path={p3} colour="#4f9a58" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={showQuery && step < STEP.measure} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 84} en="question" bn="প্রশ্ন" tone="green" />

        <IsoCube x={STORE.x} y={STORE.y} w={STORE.w} tone="blue" icon="db" active={showEmbed} dim={!showEmbed} lines={[<SvgT key="a" en="Vector" bn="ভেক্টর" />, <SvgT key="b" en="store" bn="স্টোর" />]} />
        <Pill className="dts-hop" x={STORE.x} y={STORE.y + 100} en={`${count} chunks`} bn={`${count}টি চাঙ্ক`} tone="green" />
        {showTruth ? <Pill className="dts-hop" x={STORE.x} y={STORE.y + 134} en={whole ? "sentence kept whole" : "sentence split"} bn={whole ? "বাক্য আস্ত" : "বাক্য ভাঙা"} tone={whole ? "green" : "paper"} /> : null}

        {showBars ? (
          <g>
            <Bar x={BARS.xs[0]} v={row.precision} colour="#7fa9d6" />
            <Bar x={BARS.xs[1]} v={row.recall} colour="#4f9a58" />
            {showSweep ? <Bar x={BARS.xs[2]} v={row.ndcg} colour="#e0b040" /> : null}
            {showGhost ? <Bar x={BARS.xs[0]} v={otherRow.precision} colour="none" ghost /> : null}
            {showGhost ? <Bar x={BARS.xs[1]} v={otherRow.recall} colour="none" ghost /> : null}
            <Pill x={BARS.xs[0]} y={BARS.base + 40} en="Precision" bn="প্রিসিশন" />
            <Pill x={BARS.xs[1]} y={BARS.base + 40} en="Recall" bn="রিকল" />
            {showSweep ? <Pill x={BARS.xs[2]} y={BARS.base + 40} en="nDCG" bn="nDCG" /> : null}
            {showGhost ? <Pill className="dts-hop" x={650} y={228} en={`dashed = size ${other}`} bn={`ড্যাশ = আকার ${other}`} /> : null}
            {showSweep ? <Pill className="dts-hop" x={690} y={228} en={best ? "best of the 4" : "not the best"} bn={best ? "চারটির সেরা" : "সেরা নয়"} tone={best ? "green" : "paper"} /> : null}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={size === SIZES[0]} aria-label={small} onClick={() => { setSize(SIZES[0]!); onLive(SIZES[0]!); }}>
          <T en={`Size ${sizeLabels[0]}`} bn={`আকার ${sizeLabels[0]}`} />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={size === SIZES[1]} aria-label={large} onClick={() => { setSize(SIZES[1]!); onLive(SIZES[1]!); }}>
          <T en={`Size ${sizeLabels[1]}`} bn={`আকার ${sizeLabels[1]}`} />
        </button>
      </div>
    </div>
  );
}
