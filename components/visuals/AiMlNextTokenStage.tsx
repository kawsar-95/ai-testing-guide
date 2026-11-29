"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { PASS_LINE, PROMPT, RUNS, T_DEFAULT, T_MAX, T_MIN, T_STEP, TOKENS, clampT, distinct, meetsPassLine, odds, passes, pct, runs, runsShown, score } from "@/lib/visuals/ai-ml-next-token";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const MODEL = { x: 110, y: 170, w: 52 };
const SAMPLER = { x: 690, y: 190, w: 50 };
const EXAMPLES = { x: 415, y: 190, w: 50 };
const BARS = { x0: 273, base: 290, max: 150, w: 50, gap: 28 };
const CELL = { w: 92, gap: 10, y: 398, h: 34 };
const KNOBS_BEFORE = [14, 38, 9, 30, 22, 40, 12];
const KNOBS_AFTER = [30, 24, 36, 18, 34, 26, 32];
const BAR_FILL = ["#7fa9d6", "#9dbde4", "#b9cfe9", "#d0683a"];

/** Token odds, a sampler and five runs; the slider is the temperature. */
export function AiMlNextTokenStage({ step, reduced, onLive }: StageProps) {
  const [temp, setTemp] = useState(T_DEFAULT);
  const t = clampT(temp);
  const p = odds(t);
  const picks = runs(t);
  const shown = runsShown(step);
  const same = distinct(t) === 1;
  const scored = step >= 5;
  const okLine = meetsPassLine(t);
  const showBars = step >= 1;
  const training = step === 0;
  const sampling = step >= 2;

  const label = useBn(`Next-token odds at temperature ${t.toFixed(1)}, ${distinct(t)} distinct answers in ${RUNS} runs`, `তাপমাত্রা ${t.toFixed(1)}-এ পরের টোকেনের সম্ভাবনা, ${RUNS}টা run-এ ${distinct(t)}টা আলাদা উত্তর`);
  const group = useBn("Temperature", "তাপমাত্রা (temperature)");
  const sliderLabel = useBn("Temperature slider", "temperature স্লাইডার");

  const x0 = (800 - (RUNS * CELL.w + (RUNS - 1) * CELL.gap)) / 2;
  const a1: readonly [number, number] = [MODEL.x + MODEL.w + 10, MODEL.y + 4];
  const b1: readonly [number, number] = training ? [EXAMPLES.x - EXAMPLES.w - 10, EXAMPLES.y] : [BARS.x0 - 12, 215];
  const trainFrom: readonly [number, number] = [EXAMPLES.x - EXAMPLES.w - 10, EXAMPLES.y];
  const trainTo: readonly [number, number] = [MODEL.x + MODEL.w + 10, MODEL.y + 6];
  const inferPath = linkPath(a1, [BARS.x0 - 12, 215], 0);
  const trainPath = linkPath(trainFrom, trainTo, 0.1);
  const s1: readonly [number, number] = [BARS.x0 + 4 * BARS.w + 3 * BARS.gap + 12, 225];
  const s2: readonly [number, number] = [SAMPLER.x - SAMPLER.w - 10, SAMPLER.y + 4];
  const samplePath = linkPath(s1, s2, 0);
  const knobs = training ? KNOBS_BEFORE : KNOBS_AFTER;
  const first = picks[0] ?? 0;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active />
        {training ? <Tile x={EXAMPLES.x} y={EXAMPLES.y + EXAMPLES.w * 0.75} w={EXAMPLES.w * 1.55} active /> : null}
        <Tile x={SAMPLER.x} y={SAMPLER.y + SAMPLER.w * 0.75} w={SAMPLER.w * 1.55} active={sampling} />

        {/* Training: examples flow into the model. Later: the model hands odds to the chart. */}
        {training ? (
          <g>
            <Link id="nt-link-train" from={trainFrom} to={trainTo} state="request" bend={0.1} />
            {!reduced ? <Traveller path={trainPath} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={(trainFrom[0] + trainTo[0]) / 2} y={(trainFrom[1] + trainTo[1]) / 2 - 24} en="learns from" bn="শেখে" />
          </g>
        ) : (
          <g>
            <Link id="nt-link-infer" from={a1} to={b1} state="request" bend={0} />
            {!reduced && step === 1 ? <Traveller path={inferPath} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 24} en="inference" bn="inference" />
          </g>
        )}

        {/* Model, with the prompt or the training note. */}
        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="server" active lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        {training ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en="training" bn="training" /> : <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en={PROMPT} bn={PROMPT} tone="green" />}
        <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + MODEL.w * 1.155 + 24} en={training ? "error · nudge · repeat" : "parameters fixed"} bn={training ? "ভুল · সরান · আবার" : "প্যারামিটার স্থির"} />

        {/* The parameters: random heights while training, settled afterwards. */}
        {knobs.map((h, i) => (
          <rect key={i} x={50 + i * 20} y={338 - h} width={12} height={h} rx={3} fill={training ? "#e0b040" : "#a9d08a"} stroke="#46413b" strokeWidth={1.5} style={reduced ? undefined : { transition: "height 300ms ease, y 300ms ease, fill 300ms ease" }} />
        ))}
        <Pill x={110} y={358} en="parameters" bn="প্যারামিটার" />

        {/* Step 0: the training examples. */}
        {training ? (
          <g>
            <IsoCube x={EXAMPLES.x} y={EXAMPLES.y} w={EXAMPLES.w} tone="green" icon="db" active lines={[<SvgT key="a" en="Examples" bn="উদাহরণ" />]} />
            <Pill className="dts-hop" x={EXAMPLES.x} y={EXAMPLES.y + EXAMPLES.w * 1.155 + 24} en="labelled data" bn="লেবেল করা ডেটা" />
          </g>
        ) : null}

        {/* Next-token odds. */}
        {showBars ? (
          <g>
            <line x1={BARS.x0 - 10} y1={BARS.base} x2={BARS.x0 + 4 * BARS.w + 3 * BARS.gap + 10} y2={BARS.base} stroke="#46413b" strokeWidth={2} strokeLinecap="round" />
            <Pill x={BARS.x0 + (4 * BARS.w + 3 * BARS.gap) / 2} y={96} en="next-token odds" bn="পরের টোকেনের সম্ভাবনা" />
            {TOKENS.map((tok, i) => {
              const prob = p[i] ?? 0;
              const h = Math.max(3, Math.round(prob * BARS.max * 100) / 100);
              const x = BARS.x0 + i * (BARS.w + BARS.gap);
              const chosen = sampling && picks[0] === i && step === 2;
              return (
                <g key={tok.word}>
                  <rect x={x + 3} y={BARS.base - h + 3} width={BARS.w} height={h} rx={5} fill="#1d1b18" opacity={0.18} />
                  <rect x={x} y={BARS.base - h} width={BARS.w} height={h} rx={5} fill={BAR_FILL[i]} stroke="#46413b" strokeWidth={chosen ? 3.2 : 2} style={reduced ? undefined : { transition: "height 300ms ease, y 300ms ease" }} />
                  <text x={x + BARS.w / 2} y={BARS.base - h - 8} textAnchor="middle" fontSize={13} fontWeight={800} fill="#1d1b18">{`${pct(prob)}%`}</text>
                  <text x={x + BARS.w / 2} y={BARS.base + 20} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1d1b18">{tok.word}</text>
                </g>
              );
            })}
            <Pill className="dts-hop" x={BARS.x0 + (4 * BARS.w + 3 * BARS.gap) / 2} y={332} en={`T = ${t.toFixed(1)} · top ${pct(Math.max(...p))}%`} bn={`T = ${t.toFixed(1)} · সেরা ${pct(Math.max(...p))}%`} tone={same ? "green" : "paper"} />
          </g>
        ) : null}

        {/* The sampler. */}
        {sampling ? (
          <g>
            <Link id="nt-link-sample" from={s1} to={s2} state="request" bend={0} />
            {!reduced && step === 2 ? <Traveller path={samplePath} colour="#d0683a" /> : null}
          </g>
        ) : null}
        <IsoCube x={SAMPLER.x} y={SAMPLER.y} w={SAMPLER.w} tone="yellow" icon="change" dim={!sampling} lines={[<SvgT key="a" en="Sampler" bn="স্যাম্পলার" />]} />
        {sampling ? <Pill className="dts-hop" x={SAMPLER.x} y={SAMPLER.y - SAMPLER.w * 1.155 - 18} en={`picks: ${TOKENS[first]?.word ?? ""}`} bn={`বাছে: ${TOKENS[first]?.word ?? ""}`} tone="green" /> : null}
        {sampling ? <Pill className="dts-hop" x={SAMPLER.x} y={SAMPLER.y + SAMPLER.w * 1.155 + 24} en="one token, run 1" bn="একটা টোকেন, রান 1" /> : null}

        {/* The runs of the same prompt. */}
        {shown >= RUNS ? (
          <g>
            <text x={x0} y={386} fontSize={12} fontWeight={700} fill="#34302b">
              <SvgT en={`same prompt, ${RUNS} runs →`} bn={`একই prompt, ${RUNS}টা run →`} />
            </text>
            {picks.map((idx, k) => {
              const tok = TOKENS[idx];
              const x = x0 + k * (CELL.w + CELL.gap);
              const fill = !scored ? "#fffaf2" : tok?.ok ? "#cfe3b2" : "#f3c1a4";
              return (
                <g key={k} className="dts-hop">
                  <rect x={x + 1.5} y={CELL.y + 2.5} width={CELL.w} height={CELL.h} rx={8} fill="#1d1b18" />
                  <rect x={x} y={CELL.y} width={CELL.w} height={CELL.h} rx={8} fill={fill} stroke="#1d1b18" strokeWidth={2} />
                  <text x={x + CELL.w / 2 - (scored ? 8 : 0)} y={CELL.y + 22} textAnchor="middle" fontSize={13} fontWeight={800} fill="#1d1b18">{tok?.word ?? ""}</text>
                  {scored ? <text x={x + CELL.w - 14} y={CELL.y + 22} textAnchor="middle" fontSize={14} fontWeight={800} fill={tok?.ok ? "#4f9a58" : "#a8503a"}>{tok?.ok ? "✓" : "✗"}</text> : null}
                </g>
              );
            })}
          </g>
        ) : null}
        {!scored && shown >= RUNS ? <Pill className="dts-hop" x={400} y={462} en={same ? "same answer every run" : `${distinct(t)} different answers`} bn={same ? "প্রতি run-এ একই উত্তর" : `${distinct(t)}টা আলাদা উত্তর`} tone={same ? "green" : "paper"} /> : null}
        {scored ? (
          <g>
            <Pill className="dts-hop" x={step === 5 ? 400 : 290} y={462} en={`property score ${passes(t)} / ${RUNS} = ${Math.round(score(t) * 100)}%`} bn={`প্রপার্টি স্কোর ${passes(t)} / ${RUNS} = ${Math.round(score(t) * 100)}%`} tone={okLine ? "green" : "paper"} />
            {step >= 6 ? <Pill className="dts-hop" x={600} y={462} en={`pass line ${Math.round(PASS_LINE * 100)}% · fixed first`} bn={`পাস লাইন ${Math.round(PASS_LINE * 100)}% · আগে ঠিক`} tone={okLine ? "green" : "paper"} /> : null}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span>
            <T en="Temperature" bn="তাপমাত্রা (temperature)" /> {t.toFixed(1)}
          </span>
          <input
            type="range"
            aria-label={sliderLabel}
            min={T_MIN}
            max={T_MAX}
            step={T_STEP}
            value={t}
            onChange={(e) => {
              const v = clampT(Number(e.currentTarget.value));
              setTemp(v);
              onLive(v);
            }}
          />
          <span>
            <T en="some newer models reject it" bn="কিছু নতুন model এটা নেয় না" />
          </span>
        </label>
      </div>
    </div>
  );
}
