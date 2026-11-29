"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ADDED_AT, PART_ORDER, hasPart, outputKind, passRate, sceneAt, spreadAt, type Language, type OutputKind, type PartId, type Spread } from "@/lib/visuals/prompt-four-parts";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Bi = { en: string; bn: string };

const SLAB_X = 190;
const SLAB_W = 78;
const SLAB_Y: Record<PartId, number> = { role: 80, task: 170, format: 260, examples: 350 };
const SLAB_TOP: Record<PartId, string> = { role: "#f2ebfa", task: "#fff1c4", format: "#e8f1fb", examples: "#eaf4d8" };
const SLAB_SIDE: Record<PartId, string> = { role: "#c7b5e6", task: "#f0c460", format: "#9dbde4", examples: "#a9d08a" };
const PART_LABEL: Record<PartId, Bi> = {
  role: { en: "1 · role", bn: "1 · ভূমিকা" },
  task: { en: "2 · task", bn: "2 · কাজ" },
  format: { en: "3 · format", bn: "3 · ফরম্যাট" },
  examples: { en: "4 · examples", bn: "4 · উদাহরণ" },
};
const BAD_LABEL: Bi = { en: "4 · bad example", bn: "4 · ভুল উদাহরণ" };

const MODEL = { x: 440, y: 170, w: 62 };
const CARD = { x: 545, y: 262, w: 225, h: 166 };

const SPREAD_LABEL: Record<Spread, Bi> = {
  loose: { en: "loose", bn: "ঢিলেঢালা" },
  narrower: { en: "narrower", bn: "একটু সংকীর্ণ" },
  narrow: { en: "narrow", bn: "সংকীর্ণ" },
  tight: { en: "tight", bn: "সুনির্দিষ্ট" },
  wrong: { en: "wrong pattern", bn: "ভুল প্যাটার্ন" },
};

const LANG_NAME: Record<Language, Bi> = { en: { en: "English", bn: "ইংরেজি" }, bn: { en: "Bangla", bn: "বাংলা" } };

/** The sample answer on the output card, line by line (code lines are the same in both languages). */
const OUTPUT: Record<OutputKind, readonly Bi[]> = {
  loose: [
    { en: "Sure! Policies vary a lot,", bn: "অবশ্যই! নিয়ম নানা রকম," },
    { en: "and it depends. A refund", bn: "আর তা ঘটনার ওপর নির্ভর।" },
    { en: "might be possible. Please", bn: "রিফান্ড হতেও পারে।" },
    { en: "check the site or contact us…", bn: "সাইট দেখুন বা যোগাযোগ করুন…" },
  ],
  role: [
    { en: "As a support agent: refunds", bn: "সাপোর্ট এজেন্ট হিসেবে: রিফান্ড" },
    { en: "follow our policy. Please", bn: "আমাদের নিয়ম মেনে হয়।" },
    { en: "share your order id.", bn: "অর্ডার id দিন।" },
  ],
  json: [
    { en: "{", bn: "{" },
    { en: "  \"answer\": \"see policy\",", bn: "  \"answer\": \"see policy\"," },
    { en: "  \"source\": \"refunds\"", bn: "  \"source\": \"refunds\"" },
    { en: "}", bn: "}" },
  ],
  example: [
    { en: "{", bn: "{" },
    { en: "  \"answer\": \"No refund\",", bn: "  \"answer\": \"No refund\"," },
    { en: "  \"source\": \"policy.3\"", bn: "  \"source\": \"policy.3\"" },
    { en: "}", bn: "}" },
  ],
  copied: [
    { en: "{", bn: "{" },
    { en: "  \"answer\": \"Refund approved\",", bn: "  \"answer\": \"Refund approved\"," },
    { en: "  \"source\": \"policy.3\"", bn: "  \"source\": \"policy.3\"" },
    { en: "}", bn: "}" },
  ],
  reasoned: [
    { en: "reasoning: policy.3 allows", bn: "যুক্তি: policy.3 বলছে" },
    { en: "30 days; the order is day 41.", bn: "30 দিন; অর্ডার 41 দিনের।" },
    { en: "answer: No refund", bn: "উত্তর: No refund" },
  ],
};

const STATUS: Partial<Record<OutputKind, { text: Bi; good: boolean }>> = {
  json: { text: { en: "format followed", bn: "ফরম্যাট মানা হয়েছে" }, good: true },
  example: { text: { en: "follows the example", bn: "উদাহরণ অনুসরণ করে" }, good: true },
  copied: { text: { en: "copies the bad example", bn: "ভুল উদাহরণ কপি করে" }, good: false },
  reasoned: { text: { en: "check reasoning, then answer", bn: "আগে যুক্তি, পরে উত্তর যাচাই" }, good: true },
};

/** One flat slab of the prompt: a diamond with a thin side. (x, y) is the middle of the top face. */
function Slab({ x, y, part, present, bad, active }: { x: number; y: number; part: PartId; present: boolean; bad: boolean; active: boolean }) {
  const w = SLAB_W;
  const h = w / 2;
  const t = 12;
  const top = `${x},${y - h} ${x + w},${y} ${x},${y + h} ${x - w},${y}`;
  const left = `${x - w},${y} ${x},${y + h} ${x},${y + h + t} ${x - w},${y + t}`;
  const right = `${x},${y + h} ${x + w},${y} ${x + w},${y + t} ${x},${y + h + t}`;
  const topFill = !present ? "#f4ece0" : bad ? "#fbe0d6" : SLAB_TOP[part];
  const sideFill = !present ? "#e3d8c8" : bad ? "#d0683a" : SLAB_SIDE[part];
  const dash = present ? undefined : "5 6";
  return (
    <g opacity={present ? 1 : 0.55}>
      <polygon points={top} transform="translate(2.5 4)" fill="#1d1b18" opacity={present ? 0.18 : 0} />
      <polygon points={left} fill={sideFill} stroke="#46413b" strokeWidth="2" strokeLinejoin="round" strokeDasharray={dash} />
      <polygon points={right} fill={sideFill} stroke="#46413b" strokeWidth="2" strokeLinejoin="round" strokeDasharray={dash} opacity="0.85" />
      <polygon points={top} fill={topFill} stroke={bad ? "#a8503a" : "#46413b"} strokeWidth={active ? 3.2 : 2.2} strokeLinejoin="round" strokeDasharray={dash} />
    </g>
  );
}

/** The four parts of a prompt feeding a model, and the answer that comes out. */
export function PromptFourPartsStage({ step, reduced, onLive }: StageProps) {
  const [language, setLanguage] = useState<Language>("en");
  const scene = sceneAt(step);
  const kind = outputKind(step);
  const spread = spreadAt(step);
  const status = STATUS[kind];
  const rate = passRate(step, language);
  const showBoth = step >= 6;
  const modelNote: Bi = scene.badExample
    ? { en: "copies the example", bn: "উদাহরণ কপি করে" }
    : scene.cot
      ? { en: "reasons, then answers", bn: "আগে যুক্তি, পরে উত্তর" }
      : { en: "predicts next token", bn: "পরের token অনুমান" };

  const label = useBn(
    `A prompt with ${scene.parts.length} of 4 parts feeds a model; the output card shows the answer`,
    `4টির মধ্যে ${scene.parts.length}টি অংশ নিয়ে prompt একটা model-কে দিচ্ছে; আউটপুট কার্ডে উত্তর দেখা যাচ্ছে`,
  );
  const group = useBn("Language", "ভাষা");
  const enLabel = useBn("English", "ইংরেজি");
  const bnLabel = useBn("Bangla", "বাংলা");

  const modelA: readonly [number, number] = [496, 222];
  const cardB: readonly [number, number] = [585, 256];
  const outPath = linkPath(modelA, cardB, 0.1);
  const cx = CARD.x + 14;
  const barW = CARD.w - 28;
  const bars: readonly { lang: Language; pct: number }[] = showBoth ? [{ lang: "en", pct: passRate(step, "en") }, { lang: "bn", pct: passRate(step, "bn") }] : [{ lang: language, pct: rate }];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={SLAB_X} y={402} w={112} active={scene.parts.length === 4} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active />
        <Tile x={CARD.x + CARD.w / 2} y={CARD.y + CARD.h - 6} w={128} active={showBoth} />

        {PART_ORDER.map((part, k) => {
          const present = hasPart(step, part);
          const b: readonly [number, number] = [366, 150 + k * 14];
          const a: readonly [number, number] = [SLAB_X + SLAB_W + 4, SLAB_Y[part]];
          return (
            <g key={part}>
              <Link id={`pfp-link-${part}`} from={a} to={b} state={present ? "request" : "skipped"} bend={0} />
              {!reduced && present ? <Traveller path={linkPath(a, b, 0)} colour={part === "examples" && scene.badExample ? "#a8503a" : "#d0683a"} /> : null}
            </g>
          );
        })}

        <Link id="pfp-link-out" from={modelA} to={cardB} state="response" bend={0.1} />
        {!reduced ? <Traveller path={outPath} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={540} y={239} en="answer" bn="উত্তর" tone="green" />

        {PART_ORDER.map((part) => {
          const present = hasPart(step, part);
          const bad = part === "examples" && scene.badExample;
          const lab = bad ? BAD_LABEL : PART_LABEL[part];
          const active = step === ADDED_AT[part] || bad;
          return (
            <g key={part}>
              <Slab x={SLAB_X} y={SLAB_Y[part]} part={part} present={present} bad={bad} active={active} />
              <g opacity={present ? 1 : 0.6}>
                <Pill x={SLAB_X} y={SLAB_Y[part]} en={lab.en} bn={lab.bn} tone={present && !bad ? "green" : "paper"} />
              </g>
            </g>
          );
        })}

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="globe" active lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en={modelNote.en} bn={modelNote.bn} />
        <Pill className="dts-hop" x={MODEL.x} y={270} en={SPREAD_LABEL[spread].en} bn={SPREAD_LABEL[spread].bn} tone={spread === "tight" ? "green" : "paper"} />

        <g>
          <rect x={CARD.x + 3} y={CARD.y + 4} width={CARD.w} height={CARD.h} rx="10" fill="#1d1b18" opacity="0.18" />
          <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx="10" fill="#fffaf2" stroke={scene.badExample ? "#a8503a" : "#46413b"} strokeWidth="2.2" />
          <text x={cx} y={CARD.y + 21} fontSize="12" fontWeight="800" fill="#1d1b18">
            <SvgT en={`Output · ${LANG_NAME[language].en}`} bn={`আউটপুট · ${LANG_NAME[language].bn}`} />
          </text>
          <path d={`M${cx} ${CARD.y + 29}H${CARD.x + CARD.w - 14}`} stroke="#c6bbac" strokeWidth="1.5" />
          {OUTPUT[kind].map((line, i) => (
            <text key={`${kind}-${i}`} x={cx} y={CARD.y + 46 + i * 15} fontSize="11" fontWeight="500" fill={kind === "copied" && i === 1 ? "#a8503a" : "#1d1b18"} fontFamily={kind === "loose" || kind === "role" || kind === "reasoned" ? "inherit" : "ui-monospace, monospace"}>
              <SvgT en={line.en} bn={line.bn} />
            </text>
          ))}
          {status ? (
            <text x={cx} y={CARD.y + 112} fontSize="11" fontWeight="800" fill={status.good ? "#3d7a46" : "#a8503a"}>
              <SvgT en={status.text.en} bn={status.text.bn} />
            </text>
          ) : null}
          {bars.map((row, i) => {
            const y = CARD.y + (showBoth ? 128 : 136) + i * 22;
            const mine = row.lang === language;
            return (
              <g key={row.lang}>
                <text x={cx} y={y} fontSize="11" fontWeight="700" fill="#1d1b18">
                  <SvgT en={`${LANG_NAME[row.lang].en} pass rate · ${row.pct}%`} bn={`${LANG_NAME[row.lang].bn} পাস রেট · ${row.pct}%`} />
                </text>
                <rect x={cx} y={y + 4} width={barW} height="7" rx="3.5" fill="#e3d8c8" />
                <rect x={cx} y={y + 4} width={Math.round((barW * row.pct) / 100)} height="7" rx="3.5" fill={mine ? "#4f9a58" : "#9fbf94"} stroke="#46413b" strokeWidth="1" />
              </g>
            );
          })}
        </g>
        {showBoth ? <Pill className="dts-hop" x={SLAB_X} y={462} en="own eval set per language" bn="প্রতি ভাষায় আলাদা eval set" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={language === "en"} aria-label={enLabel} onClick={() => { setLanguage("en"); onLive("en"); }}>
          <T en="English" bn="ইংরেজি" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={language === "bn"} aria-label={bnLabel} onClick={() => { setLanguage("bn"); onLive("bn"); }}>
          <T en="Bangla" bn="বাংলা" />
        </button>
      </div>
    </div>
  );
}
