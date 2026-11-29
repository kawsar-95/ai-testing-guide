"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BASE_GENERAL,
  BASE_NEW_TASK,
  DEFAULT_EPOCHS,
  LORA_PARAM_FACTOR,
  MAX_EPOCHS,
  MIN_EPOCHS,
  TEST_SIZE,
  TRAIN_ROW_SCORE,
  epochsFrom,
  heldOutRows,
  showAdapter,
  showBase,
  showSplit,
  showTrainRows,
  showTunedGeneral,
  showTunedNew,
  trainRows,
  tunedGeneral,
  tunedNewTask,
} from "@/lib/visuals/fine-tuning";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Obj = "data" | "sft" | "adapter" | "test" | "base" | "eval";
type Spot = { x: number; y: number; w: number };

const SPOT: Record<Obj, Spot> = {
  data: { x: 100, y: 250, w: 52 },
  sft: { x: 310, y: 110, w: 50 },
  adapter: { x: 520, y: 110, w: 50 },
  test: { x: 320, y: 380, w: 46 },
  base: { x: 710, y: 200, w: 46 },
  eval: { x: 560, y: 320, w: 52 },
};

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(id: Obj, toward: Obj): readonly [number, number] {
  const a = SPOT[id];
  const b = SPOT[toward];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = a.w + 10;
  return [Math.round((a.x + (dx / len) * r) * 100) / 100, Math.round((a.y + (dy / len) * r) * 100) / 100];
}

type LinkDef = { id: string; from: Obj; to: Obj; appears: number; active: readonly number[]; kind: "request" | "response"; bend: number };
const LINKS: readonly LinkDef[] = [
  { id: "split-train", from: "data", to: "sft", appears: 1, active: [1], kind: "request", bend: 0.1 },
  { id: "split-test", from: "data", to: "test", appears: 1, active: [1], kind: "request", bend: 0.1 },
  { id: "sft-adapter", from: "sft", to: "adapter", appears: 2, active: [2], kind: "request", bend: 0 },
  { id: "base-eval", from: "base", to: "eval", appears: 3, active: [3], kind: "response", bend: 0 },
  { id: "test-eval", from: "test", to: "eval", appears: 3, active: [3, 4, 6], kind: "request", bend: 0.1 },
  { id: "adapter-eval", from: "adapter", to: "eval", appears: 4, active: [4, 5], kind: "response", bend: 0 },
];

const ACTIVE_OBJ: readonly (readonly Obj[])[] = [["data"], ["sft", "test"], ["sft", "adapter"], ["base", "eval"], ["adapter", "eval"], ["adapter", "eval"], ["test", "eval"]];

/** The middle of a curved link, so a label can sit on it. */
function midOf(a: readonly [number, number], b: readonly [number, number], bend: number): readonly [number, number] {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const px = -(b[1] - a[1]) * bend * 0.5;
  const py = (b[0] - a[0]) * bend * 0.5;
  return [Math.round((mx + px) * 100) / 100, Math.round((my + py) * 100) / 100];
}

const BAR_X = 30;
const BAR_W = 180;

function Bar({ y, en, bn, base, value, colour, reduced }: { y: number; en: string; bn: string; base: number | null; value: number; colour: string; reduced: boolean }) {
  const w = Math.round(((value * BAR_W) / 100) * 100) / 100;
  const tick = base === null ? null : Math.round(((base * BAR_W) / 100) * 100) / 100;
  return (
    <g>
      <text x={BAR_X} y={y} fontSize="12" fontWeight="700" fill="#34302b">
        <SvgT en={en} bn={bn} />
      </text>
      <rect x={BAR_X} y={y + 6} width={BAR_W} height={10} rx={5} fill="none" stroke="#c6bbac" strokeWidth={1.5} />
      <rect x={BAR_X} y={y + 6} width={w} height={10} rx={5} fill={colour} stroke="#46413b" strokeWidth={1.5} style={reduced ? undefined : { transition: "width 300ms ease, fill 300ms ease" }} />
      {tick === null ? null : <path d={`M${BAR_X + tick} ${y + 2}V${y + 20}`} stroke="#1d1b18" strokeWidth={2} strokeDasharray="3 2" />}
    </g>
  );
}

const TONE: Record<Obj, Tone> = { data: "yellow", sft: "blue", adapter: "green", test: "violet", base: "blue", eval: "yellow" };
const ICON: Record<Obj, IconName> = { data: "db", sft: "change", adapter: "plus", test: "tick", base: "globe", eval: "level" };

/** The split, the adapter and the two evals of a fine-tune, with a slider for the epochs. */
export function FineTuningStage({ step, reduced, onLive }: StageProps) {
  const [epochsState, setEpochs] = useState(DEFAULT_EPOCHS);
  const epochs = epochsFrom(epochsState);
  const held = heldOutRows();
  const train = trainRows();
  const newTuned = tunedNewTask(epochs);
  const generalTuned = tunedGeneral(epochs);
  const broken = showTrainRows(step);
  const active = ACTIVE_OBJ[Math.max(0, Math.min(step, ACTIVE_OBJ.length - 1))] ?? [];

  const label = useBn(
    `Fine-tune: split, train an adapter, score base and tuned model. Epochs ${epochs}`,
    `fine-tune: ভাগ, adapter ট্রেইন, বেস ও টিউন করা মডেলের স্কোর। এপক ${epochs}`,
  );
  const group = useBn("Training epochs", "ট্রেইনিংয়ের এপক");
  const sliderLabel = useBn("Training epochs, 0 to 5", "ট্রেইনিংয়ের এপক, 0 থেকে 5");

  const row1 = broken
    ? { en: `held-out · ${newTuned}%`, bn: `হেল্ড-আউট · ${newTuned}%` }
    : showTunedNew(step)
      ? { en: `new task · ${BASE_NEW_TASK}% → ${newTuned}%`, bn: `নতুন কাজ · ${BASE_NEW_TASK}% → ${newTuned}%` }
      : showBase(step)
        ? { en: `new task · ${BASE_NEW_TASK}%`, bn: `নতুন কাজ · ${BASE_NEW_TASK}%` }
        : null;
  const row2 = broken
    ? { en: `train rows · ${TRAIN_ROW_SCORE}%`, bn: `train রো · ${TRAIN_ROW_SCORE}%` }
    : showTunedGeneral(step)
      ? { en: `general · ${BASE_GENERAL}% → ${generalTuned}%`, bn: `সাধারণ · ${BASE_GENERAL}% → ${generalTuned}%` }
      : showBase(step)
        ? { en: `general · ${BASE_GENERAL}%`, bn: `সাধারণ · ${BASE_GENERAL}%` }
        : null;

  const linkText: Record<string, { en: string; bn: string }> = {
    "split-train": { en: `train · ${train}`, bn: `ট্রেইন · ${train}` },
    "split-test": { en: `test · ${held}`, bn: `টেস্ট · ${held}` },
    "base-eval": { en: "base", bn: "বেস" },
    "test-eval": broken ? { en: "train rows", bn: "train রো" } : { en: `${held} cases`, bn: `${held} কেস` },
    "adapter-eval": { en: "tuned", bn: "টিউন" },
  };

  const dim: Record<Obj, boolean> = { data: false, sft: !showSplit(step), test: !showSplit(step), adapter: !showAdapter(step), base: step < 2, eval: step < 3 };
  const newBarValue = showTunedNew(step) ? newTuned : BASE_NEW_TASK;
  const genBarValue = showTunedGeneral(step) ? generalTuned : BASE_GENERAL;
  const loraText = `${LORA_PARAM_FACTOR.toLocaleString("en-US")}× fewer params`;
  const loraTextBn = `${LORA_PARAM_FACTOR.toLocaleString("en-US")}× কম প্যারাম`;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {(Object.keys(SPOT) as Obj[]).map((id) => {
          const s = SPOT[id];
          return <Tile key={id} x={s.x} y={s.y + s.w * 0.75} w={s.w * 1.55} active={active.includes(id)} />;
        })}

        {LINKS.map((l) => {
          const a = anchor(l.from, l.to);
          const b = anchor(l.to, l.from);
          const shown = step >= l.appears;
          const going = l.active.includes(step);
          const path = linkPath(a, b, l.bend);
          const mid = midOf(a, b, l.bend);
          const text = linkText[l.id];
          const colour = l.kind === "response" ? "#4f9a58" : "#d0683a";
          return (
            <g key={l.id}>
              <Link id={`ft-link-${l.id}`} from={a} to={b} state={shown ? l.kind : "idle"} bend={l.bend} />
              {!reduced && going ? <Traveller path={path} colour={colour} /> : null}
              {shown && text ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={text.en} bn={text.bn} /> : null}
            </g>
          );
        })}

        <IsoCube x={SPOT.data.x} y={SPOT.data.y} w={SPOT.data.w} tone={TONE.data} icon={ICON.data} active={active.includes("data")} lines={[<SvgT key="a" en="Labeled" bn="লেবেল করা" />, <SvgT key="b" en="examples" bn="উদাহরণ" />]} />
        <Pill className="dts-hop" x={SPOT.data.x} y={SPOT.data.y - SPOT.data.w * 1.155 - 18} en={`${held + train} rows`} bn={`${held + train} রো`} />
        {showSplit(step) ? <Pill className="dts-hop" x={SPOT.data.x} y={SPOT.data.y + SPOT.data.w * 1.155 + 40} en={`test_size ${TEST_SIZE}`} bn={`test_size ${TEST_SIZE}`} /> : null}

        <IsoCube x={SPOT.sft.x} y={SPOT.sft.y} w={SPOT.sft.w} tone={TONE.sft} icon={ICON.sft} dim={dim.sft} active={active.includes("sft")} lines={[<SvgT key="a" en="SFT" bn="SFT" />, <SvgT key="b" en="+ LoRA" bn="+ LoRA" />]} />
        {showAdapter(step) ? <Pill className="dts-hop" x={SPOT.sft.x} y={SPOT.sft.y + SPOT.sft.w * 1.155 + 24} en={`epochs · ${epochs}`} bn={`এপক · ${epochs}`} /> : null}

        <IsoCube x={SPOT.adapter.x} y={SPOT.adapter.y} w={SPOT.adapter.w} tone={TONE.adapter} icon={ICON.adapter} dim={dim.adapter} active={active.includes("adapter")} lines={[<SvgT key="a" en="Adapter" bn="অ্যাডাপ্টার" />, <SvgT key="b" en="new model" bn="নতুন মডেল" />]} />
        {showAdapter(step) ? <Pill className="dts-hop" x={SPOT.adapter.x} y={SPOT.adapter.y - SPOT.adapter.w * 1.155 - 18} en={loraText} bn={loraTextBn} tone="green" /> : null}

        <IsoCube x={SPOT.base.x} y={SPOT.base.y} w={SPOT.base.w} tone={TONE.base} icon={ICON.base} dim={dim.base} active={active.includes("base")} lines={[<SvgT key="a" en="Base" bn="বেস" />, <SvgT key="b" en="model" bn="মডেল" />]} />
        {showAdapter(step) ? <Pill className="dts-hop" x={SPOT.base.x} y={SPOT.base.y + SPOT.base.w * 1.155 + 24} en="frozen" bn="জমানো" /> : null}

        <IsoCube
          x={SPOT.test.x}
          y={SPOT.test.y}
          w={SPOT.test.w}
          tone={broken ? "yellow" : TONE.test}
          icon={ICON.test}
          dim={dim.test}
          active={active.includes("test")}
          lines={broken ? [<SvgT key="a" en="Train" bn="ট্রেইন" />, <SvgT key="b" en="rows" bn="রো" />] : [<SvgT key="a" en="Held-out" bn="হেল্ড-আউট" />, <SvgT key="b" en="test set" bn="test set" />]}
        />
        {showSplit(step) ? (
          <Pill
            className="dts-hop"
            x={SPOT.test.x}
            y={SPOT.test.y + SPOT.test.w * 1.155 + 24}
            en={broken ? "seen in training" : `locked · ${held} rows`}
            bn={broken ? "ট্রেইনে দেখা" : `তালাবন্ধ · ${held} রো`}
          />
        ) : null}

        <IsoCube x={SPOT.eval.x} y={SPOT.eval.y} w={SPOT.eval.w} tone={TONE.eval} icon={ICON.eval} dim={dim.eval} active={active.includes("eval")} lines={[<SvgT key="a" en="Eval" bn="ইভ্যাল" />]} />
        {row1 ? <Pill className="dts-hop" x={SPOT.eval.x} y={432} en={row1.en} bn={row1.bn} tone={broken || newTuned > BASE_NEW_TASK ? "green" : "paper"} /> : null}
        {row2 ? <Pill className="dts-hop" x={SPOT.eval.x} y={464} en={row2.en} bn={row2.bn} /> : null}

        {showBase(step) ? <Bar y={392} en="new task (┆ base)" bn="নতুন কাজ (┆ বেস)" base={BASE_NEW_TASK} value={newBarValue} colour="#4f9a58" reduced={reduced} /> : null}
        {showBase(step) ? <Bar y={422} en="general (┆ base)" bn="সাধারণ (┆ বেস)" base={BASE_GENERAL} value={genBarValue} colour={genBarValue < BASE_GENERAL ? "#d0683a" : "#4f9a58"} reduced={reduced} /> : null}
        {broken ? <Bar y={452} en="train rows" bn="train রো" base={null} value={TRAIN_ROW_SCORE} colour="#e0b040" reduced={reduced} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <T en="Epochs" bn="এপক (epochs)" />
          <input
            type="range"
            min={MIN_EPOCHS}
            max={MAX_EPOCHS}
            step={1}
            value={epochs}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = epochsFrom(Number(e.target.value));
              setEpochs(v);
              onLive(v);
            }}
          />
          <strong>{epochs}</strong>
        </label>
      </div>
    </div>
  );
}
