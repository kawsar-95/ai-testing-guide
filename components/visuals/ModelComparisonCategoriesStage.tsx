"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CATEGORY_IDS,
  DATASET_PAIRS,
  MODEL_IDS,
  barsShown,
  defaultByCategory,
  delta,
  fmt,
  fmtDelta,
  isWeak,
  runFor,
  shownScore,
  totalCases,
  categoryScore,
  overallScore,
  type CategoryId,
  type ModelId,
} from "@/lib/visuals/model-comparison-categories";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const DS = { x: 95, y: 240, w: 48 };
const MODEL_X = 300;
const MODEL_W = 46;
const ROW_Y: Record<ModelId, number> = { sonnet: 90, haiku: 240, luna: 390 };
const TONE: Record<ModelId, Tone> = { sonnet: "violet", haiku: "yellow", luna: "blue" };
const TRACK_X = 400;
const TRACK_W = 290;
const CAT_NAME: Record<CategoryId, { en: string; bn: string }> = {
  short: { en: "short fact", bn: "ছোট তথ্য" },
  policy: { en: "policy lookup", bn: "policy খোঁজা" },
  multihop: { en: "multi-hop", bn: "মাল্টি-হপ" },
};
const CAT_TOP: Record<CategoryId, number> = { short: -42, policy: -14, multihop: 14 };
const WEAK = "#e8956c";
const GOOD = "#a9d08a";

type BarProps = {
  step: number;
  model: ModelId;
  category: CategoryId | "overall";
  reduced: boolean;
  focus: boolean;
};

/** One bar: a track, a fill to the score, a value, and (after the re-run) a tick and a diff cell. */
function Bar({ step, model, category, reduced, focus }: BarProps) {
  const cy = ROW_Y[model];
  const overall = category === "overall";
  const top = cy + (overall ? -16 : CAT_TOP[category]);
  const h = overall ? 32 : 22;
  const score = shownScore(step, model, category);
  const old = overall ? overallScore(model) : categoryScore(model, category);
  const width = (TRACK_W * score) / 100;
  const name = overall ? { en: "overall", bn: "গড়" } : CAT_NAME[category];
  const moved = runFor(step, model) === "rerun" && old !== score;
  const d = delta(model, category);
  return (
    <g>
      <rect x={TRACK_X} y={top} width={TRACK_W} height={h} rx={4} fill="#f4ece0" stroke="#46413b" strokeWidth={focus ? 3 : 1.5} />
      <rect x={TRACK_X} y={top} width={width} height={h} rx={4} fill={isWeak(score) ? WEAK : GOOD} stroke="#46413b" strokeWidth={1.5} style={reduced ? undefined : { transition: "width 400ms ease, fill 300ms ease" }} />
      <text x={TRACK_X + 8} y={top + h / 2 + 4} fontSize={11} fontWeight={700} fill="#1d1b18">
        <SvgT en={name.en} bn={name.bn} />
      </text>
      {moved ? <line x1={TRACK_X + (TRACK_W * old) / 100} x2={TRACK_X + (TRACK_W * old) / 100} y1={top - 3} y2={top + h + 3} stroke="#1d1b18" strokeWidth={2.5} strokeDasharray="3 3" /> : null}
      <text x={TRACK_X + TRACK_W + 10} y={top + h / 2 + 5} fontSize={13} fontWeight={800} fill="#1d1b18">
        {fmt(score)}
      </text>
      {step >= 6 && model === "sonnet" ? (
        <g>
          <rect x={748} y={top + 1} width={46} height={h - 2} rx={4} fill={d < 0 ? "#d0683a" : "#e3d8c8"} stroke="#46413b" strokeWidth={1.5} />
          <text x={771} y={top + h / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={800} fill={d < 0 ? "#fffaf2" : "#1d1b18"}>
            {fmtDelta(d)}
          </text>
        </g>
      ) : null}
    </g>
  );
}

/** Three models scored on one golden dataset: an overall bar, then a bar per category. */
export function ModelComparisonCategoriesStage({ step, reduced, onLive }: StageProps) {
  const [choice, setChoice] = useState<boolean | null>(null);
  const byCategory = choice ?? defaultByCategory(step);
  const showBars = barsShown(step);
  const running = step === 1 || step === 5;
  const label = useBn(
    `Three models scored on a golden dataset of ${DATASET_PAIRS} pairs, ${byCategory && showBars ? "per category" : "overall"}`,
    `${DATASET_PAIRS} জোড়ার golden dataset-এ তিনটা মডেলের স্কোর, ${byCategory && showBars ? "ধরন অনুযায়ী" : "সামগ্রিক"}`,
  );
  const group = useBn("View", "দৃশ্য");
  const overallLabel = useBn("Overall average", "গড় স্কোর");
  const categoryLabel = useBn("Per category", "ধরন অনুযায়ী");
  const dsPill = step >= 5 ? { en: "same pairs again", bn: "একই জোড়া আবার" } : { en: `${DATASET_PAIRS} fixed pairs`, bn: `${DATASET_PAIRS}টি নির্দিষ্ট জোড়া` };
  const casesPill = { en: `${totalCases()} cases scored`, bn: `${totalCases()}টি কেস স্কোর` };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={DS.x} y={DS.y + DS.w * 0.75} w={DS.w * 1.55} active={step === 0 || running} />
        {MODEL_IDS.map((id) => (
          <Tile key={id} x={MODEL_X} y={ROW_Y[id] + MODEL_W * 0.75} w={MODEL_W * 1.55} active={running && (step === 1 || id === "sonnet")} />
        ))}

        {MODEL_IDS.map((id) => {
          const a: readonly [number, number] = [DS.x + DS.w + 8, DS.y + (ROW_Y[id] - DS.y) * 0.1];
          const b: readonly [number, number] = [MODEL_X - MODEL_W - 8, ROW_Y[id]];
          const live = step === 1 || (step === 5 && id === "sonnet");
          const state = step === 0 ? "idle" : live ? "request" : "response";
          return (
            <g key={id}>
              <Link id={`mcc-link-${id}`} from={a} to={b} state={state} />
              {!reduced && live ? <Traveller path={linkPath(a, b)} colour="#d0683a" /> : null}
            </g>
          );
        })}

        <IsoCube x={DS.x} y={DS.y} w={DS.w} tone="green" icon="db" active={step === 0} lines={[<SvgT key="a" en="Golden" bn="গোল্ডেন" />, <SvgT key="b" en="dataset" bn="dataset" />]} />
        <Pill className="dts-hop" x={DS.x} y={DS.y + DS.w * 1.155 + 22} en={dsPill.en} bn={dsPill.bn} tone="green" />

        {MODEL_IDS.map((id) => (
          <IsoCube key={id} x={MODEL_X} y={ROW_Y[id]} w={MODEL_W} tone={TONE[id]} icon="server" dim={step === 0} active={running && (step === 1 || id === "sonnet")} lines={[<SvgT key="a" en={id} bn={id} />]} />
        ))}

        {showBars
          ? MODEL_IDS.map((id) => (
              <g key={id} opacity={step === 4 && id !== "haiku" ? 0.4 : 1} style={reduced ? undefined : { transition: "opacity 300ms ease" }}>
                {byCategory ? (
                  CATEGORY_IDS.map((c) => <Bar key={c} step={step} model={id} category={c} reduced={reduced} focus={step === 4 && id === "haiku" && c === "multihop"} />)
                ) : (
                  <Bar step={step} model={id} category="overall" reduced={reduced} focus={false} />
                )}
              </g>
            ))
          : null}

        {step === 2 && !byCategory ? <Pill className="dts-hop" x={MODEL_X} y={ROW_Y.haiku + MODEL_W * 1.155 + 22} en="looks fine" bn="ঠিকই লাগে" tone="green" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={MODEL_X} y={ROW_Y.haiku + MODEL_W * 1.155 + 22} en="multi-hop: 0.68" bn="মাল্টি-হপ: 0.68" /> : null}
        {step === 5 ? <Pill className="dts-hop" x={MODEL_X} y={ROW_Y.sonnet - MODEL_W * 1.155 - 18} en="new version (example)" bn="নতুন ভার্সন (উদাহরণ)" /> : null}
        {step >= 6 ? <Pill className="dts-hop" x={MODEL_X} y={ROW_Y.sonnet - MODEL_W * 1.155 - 18} en="regression found" bn="regression ধরা পড়ল" /> : null}
        {showBars && step !== 4 && step < 5 ? <Pill className="dts-hop" x={TRACK_X + TRACK_W / 2} y={ROW_Y.luna + 62} en={casesPill.en} bn={casesPill.bn} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!byCategory} aria-label={overallLabel} onClick={() => { setChoice(false); onLive(false); }}>
          <T en="Overall average" bn="গড় স্কোর" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={byCategory} aria-label={categoryLabel} onClick={() => { setChoice(true); onLive(true); }}>
          <T en="Per category" bn="ধরন অনুযায়ী" />
        </button>
      </div>
    </div>
  );
}
