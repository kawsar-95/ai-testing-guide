"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  barPx,
  clampSize,
  costUsd,
  DEFAULT_SIZE,
  effortFor,
  formatPrice,
  formatRatio,
  formatTokens,
  formatUsd,
  HAIKU_THRESHOLD,
  MODEL_IDS,
  priceFor,
  PRICE,
  ratioToSonnet,
  SIZES,
  tokensFor,
  WINDOW_TOKENS,
  FABLE_PX,
  type ModelId,
} from "@/lib/visuals/models-cost-effort";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Pill, SvgT, Tile, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; tone: Tone; icon: IconName; fill: string; name: string; version: string; job: { en: string; bn: string } };

const BASE_Y = 435;
const CUBE_Y = 105;
const CUBE_W = 44;

const PLACES: Readonly<Record<ModelId, Place>> = {
  fable: { x: 130, tone: "violet", icon: "globe", fill: "#c7b5e6", name: "Fable", version: "5.2", job: { en: "hardest work", bn: "কঠিন কাজ" } },
  opus: { x: 310, tone: "blue", icon: "db", fill: "#9dbde4", name: "Opus", version: "5.5", job: { en: "start here", bn: "এখান থেকে শুরু" } },
  sonnet: { x: 490, tone: "yellow", icon: "server", fill: "#f0c460", name: "Sonnet", version: "5.5", job: { en: "daily coding", bn: "দৈনিক কোডিং" } },
  haiku: { x: 670, tone: "green", icon: "clock", fill: "#a9d08a", name: "Haiku", version: "5.5", job: { en: "routing, volume", bn: "রাউটিং, ভলিউম" } },
};

/** An isometric bar standing on (x, y): its sides, its top, and an optional extra part for the thinking tokens. */
function Prism({ x, y, h, fill, edge = "#46413b" }: { x: number; y: number; h: number; fill: string; edge?: string }) {
  const bw = 26;
  const bh = 13;
  const left = `${x - bw},${y} ${x},${y + bh} ${x},${y + bh - h} ${x - bw},${y - h}`;
  const right = `${x},${y + bh} ${x + bw},${y} ${x + bw},${y - h} ${x},${y + bh - h}`;
  const top = `${x - bw},${y - h} ${x},${y - h - bh} ${x + bw},${y - h} ${x},${y + bh - h}`;
  return (
    <g>
      <polygon points={left} fill={fill} stroke={edge} strokeWidth={2} strokeLinejoin="round" />
      <polygon points={right} fill={fill} stroke={edge} strokeWidth={2} strokeLinejoin="round" />
      <polygon points={right} fill="#503c23" opacity={0.14} />
      <polygon points={top} fill={fill} stroke={edge} strokeWidth={2} strokeLinejoin="round" />
      <polygon points={top} fill="#ffffff" opacity={0.4} />
    </g>
  );
}

/** Four models, a cost bar under each, and a slider for the task size. */
export function ModelsCostEffortStage({ step, onLive }: StageProps) {
  const [size, setSize] = useState(DEFAULT_SIZE);
  const index = clampSize(size);
  const effort = effortFor(step);
  const tokens = tokensFor(index);
  const showBars = step >= 2;
  const showPrices = step >= 1;
  const longHaiku = tokens.input > HAIKU_THRESHOLD;
  const sizeText = formatTokens(tokens.total);

  const label = useBn("Four Claude models, their prices, and the cost of one task", "চারটি Claude মডেল, তাদের দাম, আর একটি কাজের খরচ");
  const group = useBn("Task size", "কাজের আকার");
  const sliderLabel = useBn("Task size in tokens", "টোকেনে কাজের আকার");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 505" fontFamily="inherit">
        <IsoDefs />

        {/* Top row: the window, the task, the effort */}
        <Pill x={170} y={24} en={`${formatTokens(WINDOW_TOKENS)} tokens · all four`} bn={`${formatTokens(WINDOW_TOKENS)} টোকেন · সবাই`} tone="green" />
        {showBars ? <Pill className="dts-hop" x={400} y={24} en={`task · ${sizeText} tokens`} bn={`কাজ · ${sizeText} টোকেন`} /> : null}
        {step >= 5 ? <Pill className="dts-hop" x={640} y={24} en={`effort: ${effort}`} bn={`এফোর্ট: ${effort}`} tone={step >= 6 ? "paper" : "green"} /> : null}

        {MODEL_IDS.map((id) => {
          const p = PLACES[id];
          const price = priceFor(id, index);
          const bar = barPx(id, index, effort);
          const cost = costUsd(id, index, effort);
          const topY = BASE_Y - bar.base - bar.extra - 13;
          const ratio = ratioToSonnet(id, index);
          const priceText = id === "haiku" && step === 1 ? `from ${formatPrice(PRICE.haiku)}` : formatPrice(price);
          const priceBn = id === "haiku" && step === 1 ? `থেকে ${formatPrice(PRICE.haiku)}` : formatPrice(price);
          return (
            <g key={id}>
              <Tile x={p.x} y={CUBE_Y + CUBE_W * 1.155 + 4} w={CUBE_W * 1.5} active={step === 4 && id === "opus"} />
              <IsoCube
                x={p.x}
                y={CUBE_Y}
                w={CUBE_W}
                tone={p.tone}
                icon={p.icon}
                active={step === 4 && id === "opus"}
                lines={[<SvgT key="n" en={p.name} bn={p.name} />, <SvgT key="v" en={p.version} bn={p.version} />]}
              />
              {showPrices ? <Pill className="dts-hop" x={p.x} y={180} en={priceText} bn={priceBn} /> : null}

              <Tile x={p.x} y={BASE_Y} w={50} active={showBars && id === "fable" && step === 3} />
              {showBars ? (
                <g>
                  <Prism x={p.x} y={BASE_Y} h={bar.base} fill={p.fill} />
                  {bar.extra > 0 ? <Prism x={p.x} y={BASE_Y - bar.base} h={bar.extra} fill={step >= 6 ? "#e8956a" : "#f2c9b3"} edge="#d0683a" /> : null}
                  <Pill className="dts-hop" x={p.x} y={topY - 20} en={formatUsd(cost)} bn={formatUsd(cost)} tone={id === "fable" && step >= 3 ? "paper" : "green"} />
                </g>
              ) : (
                <polygon
                  points={`${p.x - 26},${BASE_Y} ${p.x},${BASE_Y + 13} ${p.x + 26},${BASE_Y} ${p.x + 26},${BASE_Y - FABLE_PX} ${p.x},${BASE_Y - FABLE_PX - 13} ${p.x - 26},${BASE_Y - FABLE_PX}`}
                  fill="none"
                  stroke="#b7ab9a"
                  strokeWidth={2}
                  strokeDasharray="5 6"
                  strokeLinejoin="round"
                />
              )}

              {step === 3 ? <Pill className="dts-hop" x={p.x} y={484} en={`${formatRatio(ratio)} Sonnet`} bn={`Sonnet-এর ${formatRatio(ratio)}`} /> : null}
              {step === 4 ? <Pill className="dts-hop" x={p.x} y={484} en={p.job.en} bn={p.job.bn} tone={id === "opus" ? "green" : "paper"} /> : null}
              {id === "haiku" && showBars && longHaiku ? <Pill className="dts-hop" x={p.x} y={212} en="prompt over 100K" bn="প্রম্পট 100K-এর বেশি" /> : null}
            </g>
          );
        })}

        {step === 5 ? <Pill className="dts-hop" x={400} y={484} en="extra thinking · example" bn="বাড়তি চিন্তা · নমুনা" /> : null}
        {step >= 6 ? <Pill className="dts-hop" x={400} y={484} en="max may overthink: test first" bn="max বেশি ভাবতে পারে: আগে পরীক্ষা" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Task size" bn="কাজের আকার" />
          </span>
          <input
            type="range"
            min={0}
            max={SIZES.length - 1}
            step={1}
            value={index}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampSize(Number(e.target.value));
              setSize(v);
              onLive(v);
            }}
          />
          <output aria-hidden="true">
            <T en={`${sizeText} tokens`} bn={`${sizeText} টোকেন`} />
          </output>
        </label>
      </div>
    </div>
  );
}
