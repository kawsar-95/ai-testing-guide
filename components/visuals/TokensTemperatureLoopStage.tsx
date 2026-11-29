"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CANDIDATES,
  DEFAULT_TENTHS,
  DRAW,
  INPUT_TOKENS,
  MAX_TENTHS,
  MAX_TOKENS,
  MIN_TENTHS,
  PROMPT_TOKENS,
  STEP_CUT,
  STEP_DRAW,
  STEP_JOIN,
  STEP_SCORES,
  STEP_SLIDER,
  STEP_ZERO,
  STEP_TENTHS,
  effectiveTenths,
  generated,
  percents,
  probabilities,
  stopReason,
  topShare,
  winnerIndex,
} from "@/lib/visuals/tokens-temperature-loop";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const BOX = { x: 30, y: 52, w: 740, h: 108 };
const PANEL = { x: 40, y: 196, w: 400, h: 256 };
const BAR_X = 130;
const BAR_MAX = 240;
const ROW_Y = (i: number) => 225 + i * 40;
const STRIP = { x: 100, y: 422, w: 310, h: 18 };
const CUBE = { x: 610, y: 320, w: 58 };
const LOOP_FROM = [684, 292] as const;
const LOOP_TO = [722, 168] as const;
const SCORES_FROM = [448, 310] as const;
const SCORES_TO = [540, 310] as const;

const r2 = (n: number) => Math.round(n * 100) / 100;

type Placed = { tok: string; x: number; w: number };

/** Lay tokens out in one row, left to right. */
function layout(tokens: readonly string[], x0: number): { items: readonly Placed[]; end: number } {
  const items: Placed[] = [];
  let x = x0;
  for (const tok of tokens) {
    const w = tok.length * 8 + 18;
    items.push({ tok, x, w });
    x += w + 6;
  }
  return { items, end: x - 6 };
}

/** The text so far, the five candidate bars, and the service that draws one token and loops. */
export function TokensTemperatureLoopStage({ step, reduced, onLive }: StageProps) {
  const [tenths, setTenths] = useState(DEFAULT_TENTHS);
  const shown = effectiveTenths(step, tenths);
  const probs = probabilities(shown);
  const pcts = percents(shown);
  const win = winnerIndex(shown);
  const winName = CANDIDATES[win] ?? "";
  const topName = CANDIDATES[0] ?? "";
  const out = generated(step, shown);
  const tempText = (shown / 10).toFixed(1);
  const drawText = DRAW.toFixed(2);
  const showBars = step >= STEP_SCORES;
  const showStrip = step >= STEP_DRAW;
  const cut = step >= STEP_CUT;
  const loopOn = step >= STEP_JOIN;
  const winnerShown = step === STEP_ZERO ? 0 : step >= STEP_DRAW ? win : -1;
  const sliderOn = step >= STEP_SLIDER;
  const total = INPUT_TOKENS + out.length;

  const prompt = layout(PROMPT_TOKENS, 50);
  const answer = layout(out, 50);

  const label = useBn(
    `Next-token bars at temperature ${tempText}, the top token has ${topShare(shown)} percent`,
    `তাপমাত্রা ${tempText}-এ পরের টোকেনের বার, সেরা টোকেনের ভাগ ${topShare(shown)} শতাংশ`,
  );
  const group = useBn("Temperature", "তাপমাত্রা (temperature)");
  const sliderName = useBn("Temperature in tenths", "তাপমাত্রা, দশমাংশে (temperature)");

  const scoresPath = linkPath(SCORES_FROM, SCORES_TO, 0);
  const loopPath = linkPath(LOOP_FROM, LOOP_TO, 0);
  const scoresState = step >= STEP_SCORES && step <= STEP_DRAW ? "request" : "idle";
  const loopState = step === STEP_JOIN ? "response" : "idle";
  const markerX = r2(STRIP.x + DRAW * STRIP.w);
  const segs = probs.reduce<{ x: number; w: number }[]>((acc, p) => {
    const prev = acc[acc.length - 1];
    const x = prev ? prev.x + prev.w : STRIP.x;
    return [...acc, { x: r2(x), w: r2(p * STRIP.w) }];
  }, []);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CUBE.x} y={CUBE.y + CUBE.w * 0.75} w={CUBE.w * 1.55} active={step === STEP_ZERO || step === STEP_DRAW || step === STEP_JOIN} />

        {/* The text so far: the prompt tokens, then the answer tokens. */}
        <rect x={BOX.x + 2} y={BOX.y + 3.5} width={BOX.w} height={BOX.h} rx={14} fill="#1d1b18" opacity={0.18} />
        <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={14} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
        {prompt.items.map((it) => (
          <g key={`p-${it.x}`}>
            <rect x={it.x} y={75} width={it.w} height={26} rx={7} fill="#e8f1fb" stroke="#46413b" strokeWidth={1.8} />
            <text x={r2(it.x + it.w / 2)} y={92.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1d1b18">
              <SvgT en={it.tok} bn={it.tok} />
            </text>
          </g>
        ))}
        {answer.items.map((it, i) => (
          <g key={`a-${it.x}`}>
            <rect x={it.x} y={117} width={it.w} height={26} rx={7} fill={i === 0 ? "#f6d9c6" : "#eaf4d8"} stroke={i === 0 ? "#d0683a" : "#46413b"} strokeWidth={1.8} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
            <text x={r2(it.x + it.w / 2)} y={134.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1d1b18">
              <SvgT en={it.tok} bn={it.tok} />
            </text>
          </g>
        ))}
        {cut ? <Pill className="dts-hop" x={r2(answer.end + 100)} y={130} en={`✂ cut off · ${out.length} / ${MAX_TOKENS}`} bn={`✂ কেটে গেছে · ${out.length} / ${MAX_TOKENS}`} /> : null}
        <Pill x={110} y={BOX.y} en="text so far" bn="এখনকার লেখা" tone="green" />
        <Pill className="dts-hop" x={690} y={BOX.y} en={`tokens · ${total}`} bn={`টোকেন · ${total}`} />

        {/* The five candidate bars. */}
        {showBars ? (
          <g>
            <rect x={PANEL.x + 2} y={PANEL.y + 3.5} width={PANEL.w} height={PANEL.h} rx={14} fill="#1d1b18" opacity={0.18} />
            <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={14} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
            {CANDIDATES.map((name, i) => {
              const isWin = i === winnerShown;
              const width = r2((probs[i] ?? 0) * BAR_MAX);
              return (
                <g key={name} opacity={cut ? 0.45 : 1}>
                  <text x={58} y={ROW_Y(i) + 5} fontSize={14} fontWeight={isWin ? 800 : 600} fill="#1d1b18">
                    <SvgT en={name} bn={name} />
                  </text>
                  <rect x={BAR_X} y={ROW_Y(i) - 12} width={BAR_MAX} height={24} rx={6} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 4" />
                  <rect x={BAR_X} y={ROW_Y(i) - 12} width={width} height={24} rx={6} fill={isWin ? "#4f9a58" : "#9dbde4"} stroke="#46413b" strokeWidth={width > 0 ? 1.8 : 0} style={reduced ? undefined : { transition: "width 300ms ease, fill 300ms ease" }} />
                  <text x={BAR_X + BAR_MAX + 10} y={ROW_Y(i) + 5} fontSize={13} fontWeight={700} fill="#1d1b18">
                    {pcts[i]}%
                  </text>
                </g>
              );
            })}
            {showStrip ? (
              <g opacity={cut ? 0.45 : 1}>
                <text x={58} y={STRIP.y + 14} fontSize={12} fontWeight={700} fill="#34302b">
                  <SvgT en="draw" bn="টান" />
                </text>
                {segs.map((s, i) => (
                  <rect key={CANDIDATES[i]} x={s.x} y={STRIP.y} width={s.w} height={STRIP.h} fill={i === win ? "#4f9a58" : i % 2 === 0 ? "#9dbde4" : "#c9d9ee"} stroke="#46413b" strokeWidth={s.w > 0 ? 1.5 : 0} />
                ))}
                <polygon points={`${markerX - 6},${STRIP.y - 12} ${markerX + 6},${STRIP.y - 12} ${markerX},${STRIP.y - 1}`} fill="#d0683a" stroke="#1d1b18" strokeWidth={1.5} />
              </g>
            ) : null}
            <Pill x={140} y={PANEL.y} en="next token" bn="পরের টোকেন" />
          </g>
        ) : null}

        {/* The links: scores to the service, and the loop back to the text. */}
        <Link id="ttl-link-scores" from={SCORES_FROM} to={SCORES_TO} state={scoresState} bend={0} />
        {!reduced && scoresState === "request" ? <Traveller path={scoresPath} /> : null}
        {showBars ? <Pill className="dts-hop" x={494} y={286} en="scores" bn="স্কোর" /> : null}
        <Link id="ttl-link-loop" from={LOOP_FROM} to={LOOP_TO} state={loopState} bend={0} />
        {!reduced && step === STEP_JOIN ? <Traveller path={loopPath} colour="#4f9a58" /> : null}
        {loopOn ? <Pill className="dts-hop" x={702} y={229} en="joins the text" bn="লেখায় যোগ" tone="green" /> : null}

        {/* The service that does the sampling. */}
        <IsoCube x={CUBE.x} y={CUBE.y} w={CUBE.w} tone="violet" icon="level" active={step === STEP_ZERO || step === STEP_DRAW || step === STEP_JOIN} dim={!showBars} lines={[<SvgT key="a" en="Service" bn="সার্ভিস" />, <SvgT key="b" en="sampler" bn="স্যাম্পলার" />]} />
        {showBars ? <Pill className="dts-hop" x={CUBE.x} y={420} en={`temperature ${tempText}`} bn={`তাপমাত্রা ${tempText}`} /> : null}
        {step === STEP_ZERO ? <Pill className="dts-hop" x={CUBE.x} y={452} en={`argmax: ${topName}`} bn={`argmax: ${topName}`} tone="green" /> : null}
        {step === STEP_SLIDER ? <Pill className="dts-hop" x={CUBE.x} y={452} en={`top bar · ${topShare(shown)}%`} bn={`সেরা বার · ${topShare(shown)}%`} /> : null}
        {step === STEP_DRAW || step === STEP_JOIN ? <Pill className="dts-hop" x={CUBE.x} y={452} en={`draw ${drawText} → ${winName}`} bn={`টান ${drawText} → ${winName}`} tone="green" /> : null}
        {cut ? <Pill className="dts-hop" x={CUBE.x} y={452} en={`stop_reason: ${stopReason(step)}`} bn={`থামার কারণ: ${stopReason(step)}`} /> : null}
      </svg>
      {sliderOn ? (
        <div className="dts-controls" role="group" aria-label={group}>
          <label className="flex w-full flex-col gap-1 text-sm">
            <span>
              <T en="Temperature" bn="তাপমাত্রা (temperature)" />: <strong>{(tenths / 10).toFixed(1)}</strong>
            </span>
            <input
              type="range"
              min={MIN_TENTHS}
              max={MAX_TENTHS}
              step={STEP_TENTHS}
              value={tenths}
              aria-label={sliderName}
              onChange={(e) => {
                const next = Number(e.target.value);
                setTenths(next);
                onLive(next);
              }}
              className="w-full"
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
