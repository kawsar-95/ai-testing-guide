"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_WEIGHT, FORMAT_CASES, FORMAT_PASSED, GAINED, REGRESSED, SCORE, clampWeight, costCentsPer1k, delta, dollars, extraCostCents, netHundredths, shows, signed, signedInt, worthIt, type Dataset, type Model } from "@/lib/visuals/finetune-vs-base";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CX: Record<Model, number> = { base: 170, tuned: 630 };
const CUBE_Y = 150;
const CUBE_W = 52;
const BAR_W = 200;
const ROWS: { dataset: Dataset; y: number; en: string; bn: string }[] = [
  { dataset: "target", y: 300, en: "target-task", bn: "টার্গেট টাস্ক" },
  { dataset: "general", y: 352, en: "general-reasoning", bn: "সাধারণ রিজনিং" },
];

function barColour(model: Model, dataset: Dataset): string {
  if (model === "base") return "#9dbde4";
  return dataset === "general" ? "#d0683a" : "#4f9a58";
}

/** Two cubes, two score bars each, a cost pill, and a slider for how much general capability matters. */
export function FinetuneVsBaseStage({ step, reduced, onLive }: StageProps) {
  const [weight, setWeight] = useState(DEFAULT_WEIGHT);
  const s = shows(step);
  const net = netHundredths(weight);
  const ok = worthIt(weight);
  const label = useBn("Base model and fine-tuned model compared on a target task and general reasoning", "টার্গেট টাস্ক ও সাধারণ রিজনিংয়ে base মডেল আর fine-tuned মডেলের তুলনা");
  const group = useBn("General capability weight", "সাধারণ সক্ষমতার ওজন");
  const sliderLabel = useBn("Weight of general capability, percent", "সাধারণ সক্ষমতার ওজন, শতাংশ");
  const weightPill = `${weight}%`;
  const transition = reduced ? undefined : "width 400ms ease";

  const left: readonly [number, number] = [CX.base + CUBE_W + 8, CUBE_Y];
  const right: readonly [number, number] = [CX.tuned - CUBE_W - 8, CUBE_Y];
  const midL: readonly [number, number] = [346, CUBE_Y];
  const midR: readonly [number, number] = [454, CUBE_Y];
  const linkState = step === 0 ? "request" : "idle";
  const pathL = linkPath(midL, left, 0);
  const pathR = linkPath(midR, right, 0);
  const regressionCells = Array.from({ length: REGRESSED + GAINED }, (_, i) => i < REGRESSED);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CX.base} y={CUBE_Y + 40} w={84} active={step === 0} />
        <Tile x={CX.tuned} y={CUBE_Y + 40} w={84} active={step === 0} />

        <Link id="ftb-link-base" from={midL} to={left} state={linkState} bend={0} />
        <Link id="ftb-link-tuned" from={midR} to={right} state={linkState} bend={0} />
        {step === 0 && !reduced ? <Traveller path={pathL} /> : null}
        {step === 0 && !reduced ? <Traveller path={pathR} /> : null}

        <IsoCube x={CX.base} y={CUBE_Y} w={CUBE_W} tone="blue" icon="server" active={step === 0} lines={[<SvgT key="a" en="Base" bn="বেস" />, <SvgT key="b" en="model" bn="মডেল" />]} />
        <IsoCube x={CX.tuned} y={CUBE_Y} w={CUBE_W} tone="yellow" icon="server" active={s.verdict} lines={[<SvgT key="a" en="Fine-tuned" bn="ফাইন-টিউনড" />, <SvgT key="b" en="model" bn="মডেল" />]} />

        {s.verdict ? (
          <Pill x={400} y={CUBE_Y} en={`net ${signed(net)} · ${ok ? "worth it" : "not worth it"}`} bn={`নেট ${signed(net)} · ${ok ? "লাভজনক" : "লাভ নেই"}`} tone={ok ? "green" : "paper"} />
        ) : (
          <Pill x={400} y={CUBE_Y} en="same datasets" bn="একই ডেটাসেট" />
        )}
        {step >= 2 ? <Pill x={400} y={CUBE_Y + 44} en={`general weight ${weightPill}`} bn={`সাধারণ ওজন ${weightPill}`} /> : null}

        {ROWS.map((row) => {
          const shown = row.dataset === "target" ? s.target : s.general;
          return (
            <g key={row.dataset}>
              {(["base", "tuned"] as const).map((model) => {
                const x0 = CX[model] - BAR_W / 2;
                const score = SCORE[model][row.dataset];
                const baseScore = SCORE.base[row.dataset];
                return (
                  <g key={model}>
                    <text x={x0} y={row.y - 8} fontSize="12" fontWeight="700" fill="#1d1b18">
                      <SvgT en={row.en} bn={row.bn} />
                    </text>
                    {shown ? (
                      <text x={x0 + BAR_W} y={row.y - 8} textAnchor="end" fontSize="13" fontWeight="800" fill="#1d1b18">
                        {score}
                      </text>
                    ) : null}
                    <rect x={x0} y={row.y} width={BAR_W} height="16" rx="8" fill="#fffaf2" stroke="#46413b" strokeWidth="1.5" />
                    <rect x={x0 + 1.5} y={row.y + 1.5} width={shown ? Math.max(0, (score / 100) * (BAR_W - 3)) : 0} height="13" rx="6.5" fill={barColour(model, row.dataset)} style={{ transition }} />
                    {shown && model === "tuned" ? <rect x={x0 + 1.5 + (baseScore / 100) * (BAR_W - 3) - 1} y={row.y - 3} width="2.5" height="22" fill="#1d1b18" /> : null}
                  </g>
                );
              })}
              {shown ? <Pill x={400} y={row.y + 8} en={`Δ ${signedInt(delta(row.dataset))}`} bn={`Δ ${signedInt(delta(row.dataset))}`} tone={delta(row.dataset) >= 0 ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        {s.format ? <Pill x={CX.tuned} y={52} en={`format ✓ ${FORMAT_PASSED} / ${FORMAT_CASES}`} bn={`ফরম্যাট ✓ ${FORMAT_PASSED} / ${FORMAT_CASES}`} tone="green" /> : null}

        {s.cost ? (
          <g>
            <Pill x={CX.base} y={405} en={`${dollars(costCentsPer1k("base"))} / 1k queries`} bn={`${dollars(costCentsPer1k("base"))} / 1k কোয়েরি`} />
            <Pill x={CX.tuned} y={405} en={`${dollars(costCentsPer1k("tuned"))} / 1k queries`} bn={`${dollars(costCentsPer1k("tuned"))} / 1k কোয়েরি`} />
            <Pill x={400} y={405} en={`+${dollars(extraCostCents())}`} bn={`+${dollars(extraCostCents())}`} />
            <Glyph name="clock" x={400} y={387} size={16} />
          </g>
        ) : null}

        {s.regressions ? (
          <g>
            <Pill x={400} y={440} en={`${REGRESSED} regressed · ${GAINED} gained`} bn={`${REGRESSED} রিগ্রেস্ড · ${GAINED} নতুন`} />
            {regressionCells.map((bad, i) => (
              <rect key={i} x={400 - (regressionCells.length * 18) / 2 + i * 18 + 2} y={458} width="14" height="14" rx="3" fill={bad ? "#d0683a" : "#4f9a58"} stroke="#46413b" strokeWidth="1.5" />
            ))}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="General capability weight" bn="সাধারণ সক্ষমতার ওজন" /> · {weight}%
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={weight}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampWeight(Number(e.target.value));
              setWeight(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
