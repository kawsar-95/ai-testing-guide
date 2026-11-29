"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BROWSER_DEFAULT,
  BROWSER_MAX,
  BROWSER_MIN,
  PARAM_IDS,
  allCombinations,
  clampBrowsers,
  formula,
  pairCount,
  pairLowerBound,
  pairsPerCase,
  pairwiseSize,
  reductionPct,
  showsCompare,
  showsFull,
  showsPairs,
  showsSet,
  totalValues,
  valuesFor,
  type ParamId,
} from "@/lib/visuals/foundations-test-design";
import type { IconName } from "./icons";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Param = { x: number; tone: Tone; icon: IconName; name: { en: string; bn: string } };

const PARAMS: Record<ParamId, Param> = {
  browser: { x: 130, tone: "blue", icon: "globe", name: { en: "Browser", bn: "ব্রাউজার" } },
  os: { x: 310, tone: "violet", icon: "server", name: { en: "OS", bn: "ওএস" } },
  role: { x: 490, tone: "yellow", icon: "user", name: { en: "Role", bn: "ভূমিকা" } },
  locale: { x: 670, tone: "green", icon: "change", name: { en: "Locale", bn: "লোকেল" } },
};

const CUBE_Y = 100;
const CUBE_W = 46;
const BASE_Y = 425;
const BAR_HALF = 44;
const BAR_SLOPE = 22;
/** Pixels of bar height for one test case. */
const PX_PER_CASE = 2.2;
const FULL_X = 230;
const SET_X = 570;

type BarColours = { top: string; left: string; right: string };
const FULL_COLOURS: BarColours = { top: "#f2b08a", left: "#e39465", right: "#c8703f" };
const SET_COLOURS: BarColours = { top: "#bfe0b8", left: "#93c88b", right: "#6fae6c" };

/** An isometric bar. `h` is its height in pixels; (x, base) is the middle of its foot. */
function Bar({ x, base, h, colours, active }: { x: number; base: number; h: number; colours: BarColours; active: boolean }) {
  const top = base - h;
  const w = BAR_HALF;
  const s = BAR_SLOPE;
  const stroke = "#46413b";
  const sw = active ? 3 : 2.2;
  return (
    <g>
      <polygon points={`${x - w},${base} ${x},${base + s} ${x + w},${base} ${x},${base - s}`} fill="#1d1b18" opacity="0.16" transform="translate(3 5)" />
      <polygon points={`${x - w},${base} ${x},${base + s} ${x},${top + s} ${x - w},${top}`} fill={colours.left} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={`${x},${base + s} ${x + w},${base} ${x + w},${top} ${x},${top + s}`} fill={colours.right} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={`${x - w},${top} ${x},${top + s} ${x + w},${top} ${x},${top - s}`} fill={colours.top} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
}

const SCRIPT_FROM: readonly [number, number] = [650, 172];
const SCRIPT_TO: readonly [number, number] = [580, 295];
const CUT_FROM: readonly [number, number] = [284, 400];
const CUT_TO: readonly [number, number] = [516, 400];

/** Four parameters, all their combinations, and the much smaller pairwise set. */
export function FoundationsTestDesignStage({ step, reduced, onLive }: StageProps) {
  const [browsers, setBrowsers] = useState(BROWSER_DEFAULT);
  const values = valuesFor(browsers);
  const full = allCombinations(values);
  const set = pairwiseSize(values);
  const pairs = pairCount(values);
  const bound = pairLowerBound(values);
  const fullShown = showsFull(step);
  const pairsShown = showsPairs(step);
  const setShown = showsSet(step);
  const compareShown = showsCompare(step);
  const checked = step >= 5;

  const label = useBn("Four parameters, all their combinations and a smaller pairwise set", "চারটা প্যারামিটার, সব কম্বিনেশন আর ছোট একটা pairwise সেট");
  const sliderGroup = useBn("Number of browsers", "ব্রাউজারের সংখ্যা");
  const sliderLabel = useBn("Browsers", "ব্রাউজার");

  const fullH = full * PX_PER_CASE;
  const setH = set * PX_PER_CASE;
  const boundH = bound * PX_PER_CASE;
  const scriptPath = linkPath(SCRIPT_FROM, SCRIPT_TO, 0);
  const scriptMid: readonly [number, number] = [(SCRIPT_FROM[0] + SCRIPT_TO[0]) / 2, (SCRIPT_FROM[1] + SCRIPT_TO[1]) / 2];

  let note: { en: string; bn: string; green?: boolean } | null = null;
  if (step === 0) note = { en: `${PARAM_IDS.length} parameters · ${totalValues(values)} values`, bn: `${PARAM_IDS.length} প্যারামিটার · ${totalValues(values)} ভ্যালু` };
  else if (step === 1) note = { en: formula(values), bn: formula(values), green: false };
  else if (step === 2) note = { en: `${pairs} pairs of values`, bn: `${pairs}টা ভ্যালু-জোড়া` };
  else if (step === 3) note = { en: `1 case = ${pairsPerCase(values)} pairs`, bn: `1 কেস = ${pairsPerCase(values)} জোড়া` };
  else if (checked) note = { en: `${pairs} of ${pairs} pairs`, bn: `${pairs}-এর ${pairs}টা জোড়া`, green: true };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        {PARAM_IDS.map((id) => (
          <Tile key={id} x={PARAMS[id].x} y={CUBE_Y + CUBE_W * 0.75} w={CUBE_W * 1.55} active={step === 0 || step === 2} />
        ))}
        <Tile x={FULL_X} y={BASE_Y + 3} w={96} active={step === 1} />
        <Tile x={SET_X} y={BASE_Y + 3} w={96} active={step === 3 || step === 4} />

        {PARAM_IDS.map((id, k) => {
          const p = PARAMS[id];
          const count = values[k] ?? 0;
          return (
            <g key={id}>
              <IsoCube
                x={p.x}
                y={CUBE_Y}
                w={CUBE_W}
                tone={p.tone}
                icon={p.icon}
                active={step === 0 || step === 2}
                lines={[<SvgT key="n" en={p.name.en} bn={p.name.bn} />, <SvgT key="v" en={`${count} values`} bn={`${count} ভ্যালু`} />]}
              />
            </g>
          );
        })}

        {step === 1 ? [220, 400, 580].map((x) => <Pill key={x} className="dts-hop" x={x} y={CUBE_Y} en="×" bn="×" />) : null}
        {step === 2 ? [220, 400, 580].map((x) => <Pill key={x} className="dts-hop" x={x} y={CUBE_Y} en="pair" bn="জোড়া" />) : null}

        {note ? <Pill className="dts-hop" x={400} y={190} en={note.en} bn={note.bn} tone={note.green ? "green" : "paper"} /> : null}

        {fullShown ? (
          <g>
            <Bar x={FULL_X} base={BASE_Y} h={fullH} colours={FULL_COLOURS} active={step === 1} />
            <Pill x={FULL_X} y={BASE_Y - fullH - BAR_SLOPE - 22} en={`${full}`} bn={`${full}`} />
          </g>
        ) : null}
        {setShown ? (
          <g>
            <Bar x={SET_X} base={BASE_Y} h={setH} colours={SET_COLOURS} active={step === 3} />
            <Pill x={SET_X} y={BASE_Y - setH - BAR_SLOPE - 22} en={`${set}`} bn={`${set}`} tone="green" />
            {compareShown ? (
              <g>
                <line x1={SET_X - BAR_HALF} x2={SET_X + BAR_HALF + 12} y1={BASE_Y - boundH} y2={BASE_Y - boundH} stroke="#1d1b18" strokeWidth="2" strokeDasharray="5 4" />
                <Pill className="dts-hop" x={SET_X + BAR_HALF + 68} y={BASE_Y - boundH} en={`at least ${bound}`} bn={`অন্তত ${bound}`} />
              </g>
            ) : null}
          </g>
        ) : null}

        {setShown ? (
          <g>
            <Link id="td-script" from={SCRIPT_FROM} to={SCRIPT_TO} state={checked ? "response" : step === 3 ? "request" : "idle"} bend={0} />
            {!reduced && (step === 3 || checked) ? <Traveller path={scriptPath} reverse={checked} colour={checked ? "#4f9a58" : "#d0683a"} /> : null}
            <Pill className="dts-hop" x={scriptMid[0]} y={scriptMid[1]} en="script" bn="স্ক্রিপ্ট" />
          </g>
        ) : null}

        {compareShown && step === 4 ? (
          <g>
            <Link id="td-cut" from={CUT_FROM} to={CUT_TO} state="request" bend={0} />
            {!reduced ? <Traveller path={linkPath(CUT_FROM, CUT_TO, 0)} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={400} y={400} en={`cut −${reductionPct(values)}%`} bn={`কমল −${reductionPct(values)}%`} tone="green" />
          </g>
        ) : null}

        {checked ? <Glyph name="tick" x={SET_X + 50} y={BASE_Y - setH - BAR_SLOPE - 22} size={22} colour="#4f9a58" /> : null}

        <Pill x={FULL_X} y={490} en="All combinations" bn="সব কম্বিনেশন" />
        <Pill x={SET_X} y={490} en="Pairwise set" bn="pairwise সেট" tone="green" />
      </svg>
      <div className="dts-controls" role="group" aria-label={sliderGroup}>
        <label>
          <T en="Browsers" bn="ব্রাউজার" />{" "}
          <input
            type="range"
            min={BROWSER_MIN}
            max={BROWSER_MAX}
            step={1}
            value={browsers}
            aria-label={sliderLabel}
            onChange={(e) => {
              const n = clampBrowsers(Number(e.target.value));
              setBrowsers(n);
              onLive(n);
            }}
          />{" "}
          <span>{browsers}</span>
        </label>
      </div>
    </div>
  );
}
