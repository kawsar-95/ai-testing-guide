"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { PARTS, RETURNED, TOTAL_PARTS, cardMode, defaultDiverse, edgeCases, exampleCount, examplesOn, layerOn, partsOn, tableOn, usableCases, type CardMode } from "@/lib/visuals/prompting-brief";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Bi = { en: string; bn: string };

const LAYER_NAME: readonly Bi[] = [
  { en: "Role", bn: "ভূমিকা" },
  { en: "Context", bn: "প্রেক্ষাপট" },
  { en: "Task", bn: "কাজ" },
  { en: "Examples", bn: "উদাহরণ" },
  { en: "Format", bn: "ফরম্যাট" },
  { en: "Limits", bn: "সীমা" },
];

const STACK = { x: 52, y: 66, w: 170, pitch: 52 };
const CUBE = { x: 400, y: 230, w: 60 };
const CARD = { x: 560, y: 66, w: 220, h: 300 };

const HEAD: Record<CardMode, { text: Bi; fill: string }> = {
  generic: { text: { en: "Generic text", bn: "সাধারণ লেখা" }, fill: "#e3d8c8" },
  role: { text: { en: "A tester's tone", bn: "টেস্টারের সুর" }, fill: "#e3d8c8" },
  context: { text: { en: "Aimed at your goal", bn: "লক্ষ্যের দিকে" }, fill: "#fff1c4" },
  task: { text: { en: "Numbered steps", bn: "সংখ্যা দেওয়া ধাপ" }, fill: "#fff1c4" },
  style: { text: { en: "Copies your style", bn: "আপনার ধরন নকল" }, fill: "#eaf4d8" },
  pattern: { text: { en: "Copies one pattern", bn: "একটাই ধাঁচ নকল" }, fill: "#f3c9b4" },
  table: { text: { en: "Table, fixed columns", bn: "টেবিল, নির্দিষ্ট কলাম" }, fill: "#cfe3b2" },
  tablePattern: { text: { en: "Table, one pattern", bn: "টেবিল, একই ধাঁচ" }, fill: "#f3c9b4" },
};

const LINES: Record<Exclude<CardMode, "table" | "tablePattern">, readonly Bi[]> = {
  generic: [
    { en: "Test login works", bn: "লগইন চলে কি না" },
    { en: "Test login fails", bn: "লগইন ব্যর্থ হয় কি না" },
    { en: "Test the login page", bn: "লগইন পেজ পরীক্ষা" },
  ],
  role: [
    { en: "Valid user logs in", bn: "ঠিক ব্যবহারকারী ঢোকে" },
    { en: "Wrong password", bn: "ভুল পাসওয়ার্ড" },
    { en: "Locked account", bn: "তালা দেওয়া অ্যাকাউন্ট" },
  ],
  context: [
    { en: "Valid login, bank app", bn: "ঠিক লগইন, ব্যাংক অ্যাপ" },
    { en: "3 wrong tries, lockout", bn: "3 বার ভুল, তালা" },
    { en: "Why: protect money", bn: "কারণ: টাকা রক্ষা" },
  ],
  task: [
    { en: "1. Open the login page", bn: "1. লগইন পেজ খুলুন" },
    { en: "2. Enter the data", bn: "2. ডেটা দিন" },
    { en: "3. Check the result", bn: "3. ফল দেখুন" },
  ],
  style: [
    { en: "TC-01 empty password", bn: "TC-01 খালি পাসওয়ার্ড" },
    { en: "TC-02 Unicode name", bn: "TC-02 Unicode নাম" },
    { en: "TC-03 maximum length", bn: "TC-03 সর্বোচ্চ দৈর্ঘ্য" },
  ],
  pattern: [
    { en: "TC-01 valid login", bn: "TC-01 ঠিক লগইন" },
    { en: "TC-02 valid login", bn: "TC-02 ঠিক লগইন" },
    { en: "TC-03 valid login", bn: "TC-03 ঠিক লগইন" },
  ],
};

const COLS = [
  { en: "ID", bn: "ID", x: 576, w: 30 },
  { en: "Step", bn: "ধাপ", x: 606, w: 40 },
  { en: "Data", bn: "ডেটা", x: 646, w: 64 },
  { en: "Result", bn: "ফল", x: 710, w: 56 },
] as const;
const DATA_DIVERSE: readonly [Bi, Bi, Bi] = [{ en: "empty", bn: "খালি" }, { en: "Unicode", bn: "ইউনিকোড" }, { en: "max len", bn: "সর্বোচ্চ" }];
const DATA_ALIKE: readonly [Bi, Bi, Bi] = [{ en: "valid", bn: "ঠিক" }, { en: "valid", bn: "ঠিক" }, { en: "valid", bn: "ঠিক" }];
const RESULT_DIVERSE: readonly [Bi, Bi, Bi] = [{ en: "error", bn: "ত্রুটি" }, { en: "ok", bn: "ঠিক" }, { en: "error", bn: "ত্রুটি" }];
const RESULT_ALIKE: readonly [Bi, Bi, Bi] = [{ en: "ok", bn: "ঠিক" }, { en: "ok", bn: "ঠিক" }, { en: "ok", bn: "ঠিক" }];
const STEP_CELL: Bi = { en: "login", bn: "লগইন" };

/** The colour of each of the 12 returned cases. */
function squareFill(i: number, usable: number, edge: number, alike: boolean): string {
  if (i < usable - edge) return "#a9d08a";
  if (i < usable) return "#9dbde4";
  return alike ? "#f0b99c" : "#e3d8c8";
}

/** A raised block that stands for one part of the brief. */
function Slab({ y, label, on, fresh, flag }: { y: number; label: Bi; on: boolean; fresh: boolean; flag: boolean }) {
  const x0 = STACK.x;
  const x1 = STACK.x + STACK.w;
  const h = 32;
  const fill = !on ? "#f4ece0" : flag ? "#f3c9b4" : "#fff1c4";
  const stroke = "#46413b";
  return (
    <g opacity={on ? 1 : 0.5}>
      <polygon points={`${x0 + 14},${y - 8} ${x1 + 14},${y - 8} ${x1 + 14},${y + h - 8} ${x1},${y + h} ${x1},${y} ${x0},${y}`} fill="#1d1b18" opacity="0.18" transform="translate(3 4)" />
      <polygon points={`${x0},${y} ${x0 + 14},${y - 8} ${x1 + 14},${y - 8} ${x1},${y}`} fill="#ffffff" opacity={on ? 0.7 : 0.4} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points={`${x1},${y} ${x1 + 14},${y - 8} ${x1 + 14},${y + h - 8} ${x1},${y + h}`} fill={on ? "#e3c88a" : "#e3d8c8"} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
      <rect x={x0} y={y} width={STACK.w} height={h} rx="3" fill={fill} stroke={stroke} strokeWidth={fresh ? 3.2 : 2.2} strokeDasharray={on ? undefined : "5 5"} />
      {on ? <Glyph name="tick" x={x0 + 18} y={y + h / 2} size={16} colour="#4f9a58" /> : null}
      <text x={x0 + 36} y={y + h / 2 + 5} fontSize="14" fontWeight="800" fill="#1d1b18">
        <SvgT en={label.en} bn={label.bn} />
      </text>
    </g>
  );
}

function CellText({ x, y, t, bold = false, anchor = "start" }: { x: number; y: number; t: Bi; bold?: boolean; anchor?: "start" | "middle" }) {
  return (
    <text x={x} y={y} fontSize="11" fontWeight={bold ? 800 : 500} textAnchor={anchor} fill="#1d1b18">
      <SvgT en={t.en} bn={t.bn} />
    </text>
  );
}

/** Six parts of a brief on the left, a model in the middle, a result card on the right. */
export function PromptingBriefStage({ step, reduced, onLive }: StageProps) {
  const [choice, setChoice] = useState<boolean | null>(null);
  const diverse = choice ?? defaultDiverse(step);
  const parts = partsOn(step);
  const usable = usableCases(step, diverse);
  const edge = edgeCases(step, diverse);
  const withExamples = examplesOn(step);
  const alike = withExamples && !diverse;
  const mode = cardMode(step, diverse);
  const isTable = tableOn(step);
  const head = HEAD[mode];
  const lines = isTable ? null : LINES[mode as Exclude<CardMode, "table" | "tablePattern">];
  const dataCells = diverse ? DATA_DIVERSE : DATA_ALIKE;
  const resultCells = diverse ? RESULT_DIVERSE : RESULT_ALIKE;

  const label = useBn("A brief with six parts, a model, and the test cases it returns", "ছয় অংশের একটা ব্রিফ, একটা মডেল, আর তার ফেরত দেওয়া টেস্ট কেস");
  const group = useBn("Examples", "উদাহরণ");
  const diverseLabel = useBn("Diverse examples", "ভিন্ন ভিন্ন উদাহরণ");
  const alikeLabel = useBn("All alike", "সব একই রকম");

  const linkIn = linkPath([STACK.x + STACK.w + 28, 200] as const, [CUBE.x - CUBE.w - 12, CUBE.y] as const);
  const linkOut = linkPath([CUBE.x + CUBE.w + 12, CUBE.y] as const, [CARD.x - 8, CUBE.y] as const);
  const working = !reduced && step >= 0;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={STACK.x + 100} y={405} w={130} active={step > 0 && step < 6} />
        <Tile x={CUBE.x} y={CUBE.y + CUBE.w * 0.75} w={CUBE.w * 1.55} active />
        <Tile x={CARD.x + CARD.w / 2} y={415} w={120} active={isTable} />

        <Link id="pb-link-in" from={[STACK.x + STACK.w + 28, 200]} to={[CUBE.x - CUBE.w - 12, CUBE.y]} state="request" />
        <Link id="pb-link-out" from={[CUBE.x + CUBE.w + 12, CUBE.y]} to={[CARD.x - 8, CUBE.y]} state="response" />
        {working ? <Traveller path={linkIn} colour="#d0683a" /> : null}
        {working ? <Traveller path={linkOut} colour="#4f9a58" /> : null}

        {PARTS.map((p, i) => (
          <Slab key={p} y={STACK.y + (5 - i) * STACK.pitch} label={LAYER_NAME[i] as Bi} on={layerOn(i, step)} fresh={layerOn(i, step) && !layerOn(i, step - 1)} flag={alike && p === "examples"} />
        ))}
        <Pill x={STACK.x + 100} y={452} en={step === 0 ? "“Write tests for login”" : `brief · ${parts} of ${TOTAL_PARTS} parts`} bn={step === 0 ? "“Write tests for login”" : `ব্রিফ · ${parts}/${TOTAL_PARTS} অংশ`} tone={step === 0 ? "paper" : "green"} />

        <IsoCube x={CUBE.x} y={CUBE.y} w={CUBE.w} tone="yellow" icon="server" active={step > 0} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        {step >= 5 ? <Pill className="dts-hop" x={CUBE.x} y={CUBE.y - CUBE.w * 1.155 - 22} en="may say “I don't know”" bn="বলতে পারে “I don't know”" tone="green" /> : null}
        {withExamples ? (
          <Pill className="dts-hop" x={CUBE.x} y={CUBE.y + CUBE.w * 1.155 + 26} en={`${exampleCount(step)} ${diverse ? "diverse" : "alike"} examples`} bn={`${exampleCount(step)}টা ${diverse ? "ভিন্ন" : "একই"} উদাহরণ`} tone={diverse ? "green" : "paper"} />
        ) : null}

        <g>
          <rect x={CARD.x + 4} y={CARD.y + 5} width={CARD.w} height={CARD.h} rx="8" fill="#1d1b18" opacity="0.18" />
          <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx="8" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2.2" />
          <path d={`M${CARD.x} ${CARD.y + 34}V${CARD.y + 8}a8 8 0 0 1 8 -8H${CARD.x + CARD.w - 8}a8 8 0 0 1 8 8V${CARD.y + 34}z`} fill={head.fill} stroke="#1d1b18" strokeWidth="2.2" style={reduced ? undefined : { transition: "fill 300ms ease" }} />
          <text x={CARD.x + CARD.w / 2} y={CARD.y + 22} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d1b18">
            <SvgT en={head.text.en} bn={head.text.bn} />
          </text>

          {lines
            ? lines.map((l, i) => (
                <g key={`${mode}-${i}`} className="dts-hop">
                  <rect x={CARD.x + 14} y={CARD.y + 52 + i * 34} width={CARD.w - 28} height="26" rx="5" fill={mode === "generic" ? "#efe6d8" : mode === "pattern" ? "#f9dccb" : "#f4f9e8"} stroke="#46413b" strokeWidth="1.2" />
                  <text x={CARD.x + 24} y={CARD.y + 69 + i * 34} fontSize="12" fontWeight="600" fill="#1d1b18">
                    <SvgT en={l.en} bn={l.bn} />
                  </text>
                </g>
              ))
            : (
              <g className="dts-hop">
                <rect x={CARD.x + 14} y={CARD.y + 46} width={CARD.w - 28} height="22" fill="#e3d8c8" stroke="#46413b" strokeWidth="1.2" />
                {COLS.map((c) => (
                  <CellText key={c.en} x={c.x + 4} y={CARD.y + 61} t={c} bold />
                ))}
                {[0, 1, 2].map((r) => (
                  <g key={r}>
                    <rect x={CARD.x + 14} y={CARD.y + 68 + r * 28} width={CARD.w - 28} height="28" fill={r % 2 ? "#f4f9e8" : "#fffaf2"} stroke="#46413b" strokeWidth="1" />
                    <text x={COLS[0].x + 4} y={CARD.y + 86 + r * 28} fontSize="11" fontWeight="500" fill="#1d1b18">{`0${r + 1}`}</text>
                    <CellText x={COLS[1].x + 4} y={CARD.y + 86 + r * 28} t={STEP_CELL} />
                    <CellText x={COLS[2].x + 4} y={CARD.y + 86 + r * 28} t={dataCells[r] as Bi} />
                    <CellText x={COLS[3].x + 4} y={CARD.y + 86 + r * 28} t={resultCells[r] as Bi} />
                  </g>
                ))}
              </g>
            )}

          {Array.from({ length: RETURNED }, (_, i) => (
            <rect key={i} x={CARD.x + 20 + (i % 6) * 30} y={CARD.y + 176 + Math.floor(i / 6) * 34} width="24" height="26" rx="5" fill={squareFill(i, usable, edge, alike)} stroke="#46413b" strokeWidth="1.6" strokeDasharray={i < usable ? undefined : "4 3"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
          ))}
          <text x={CARD.x + CARD.w / 2} y={CARD.y + 268} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d1b18">
            <SvgT en={`${usable} of ${RETURNED} usable`} bn={`${RETURNED}-এর মধ্যে ${usable}টা কাজের`} />
          </text>
          <text x={CARD.x + CARD.w / 2} y={CARD.y + 288} textAnchor="middle" fontSize="11" fontWeight="500" fill="#46413b">
            <SvgT en="example numbers" bn="উদাহরণ সংখ্যা" />
          </text>
        </g>
        {withExamples ? (
          <Pill className="dts-hop" x={CARD.x + CARD.w / 2} y={448} en={alike ? "0 edge cases · same pattern" : `${edge} edge cases`} bn={alike ? "0 এজ কেস · একই ধাঁচ" : `${edge}টা এজ কেস`} tone={alike ? "paper" : "green"} />
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={diverse} aria-label={diverseLabel} onClick={() => { setChoice(true); onLive(true); }}>
          <T en="Diverse examples" bn="ভিন্ন ভিন্ন উদাহরণ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!diverse} aria-label={alikeLabel} onClick={() => { setChoice(false); onLive(false); }}>
          <T en="All alike" bn="সব একই রকম" />
        </button>
      </div>
    </div>
  );
}
