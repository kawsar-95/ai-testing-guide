"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CHUNK_COUNT,
  FAITHFULNESS_OK,
  K_DEFAULT,
  K_MAX,
  K_MIN,
  clampK,
  faithfulness,
  fmt,
  isNeeded,
  recall,
  retrieved,
  verdict,
  STEP_NO_ANSWER,
} from "@/lib/visuals/rag-retrieval-vs-answer";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const DOCS = { x: 110, y: 130 };
const STORE = { x: 330, y: 140, w: 58 };
const MODEL = { x: 690, y: 350, w: 58 };
const LAPTOP = { x: 110, y: 360 };
const ROW_Y = 360;
const CARD_X0 = 235;
const CARD_GAP = 46;
const cardX = (i: number): number => CARD_X0 + i * CARD_GAP;

type Pt = readonly [number, number];
const L_DOCS: readonly [Pt, Pt] = [[162, 132], [264, 138]];
const L_ASK: readonly [Pt, Pt] = [[150, 318], [288, 186]];
const L_FIND: readonly [Pt, Pt] = [[335, 214], [388, 318]];
const L_CTX: readonly [Pt, Pt] = [[582, 360], [628, 352]];

function midOf(a: Pt, b: Pt, bend = 0.18): Pt {
  const k = bend / 2;
  return [Math.round((a[0] + b[0]) / 2 - (b[1] - a[1]) * k), Math.round((a[1] + b[1]) / 2 + (b[0] - a[0]) * k)];
}

/** A sheet stack for the documents. */
function DocsStack({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g>
      {[2, 1, 0].map((i) => (
        <g key={i}>
          <rect x={x - 28 + i * 7 + 2.5} y={y - 36 - i * 7 + 4} width={56} height={72} rx={4} fill="#1d1b18" opacity={0.15} />
          <rect x={x - 28 + i * 7} y={y - 36 - i * 7} width={56} height={72} rx={4} fill={i === 0 ? "#fffaf2" : "#f1e8da"} stroke="#46413b" strokeWidth={i === 0 && active ? 3.2 : 2} />
        </g>
      ))}
      <path d={`M${x - 18} ${y - 22}H${x + 18}M${x - 18} ${y - 10}H${x + 18}M${x - 18} ${y + 2}H${x + 6}M${x - 18} ${y + 14}H${x + 14}`} stroke="#46413b" strokeWidth={2} strokeLinecap="round" opacity={0.55} />
    </g>
  );
}

/** A bar gauge from 0 to 1. `value` null draws an empty bar. */
function Gauge({ x, y, value, en, bn, good }: { x: number; y: number; value: number | null; en: string; bn: string; good: boolean }) {
  const w = 140;
  return (
    <g>
      <text x={x} y={y - 8} fontSize={12} fontWeight={700} fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
      <rect x={x} y={y} width={w} height={10} rx={5} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
      {value !== null && value > 0 ? <rect x={x + 1} y={y + 1} width={Math.max(8, Math.round((w - 2) * value))} height={8} rx={4} fill={good ? "#4f9a58" : "#d0683a"} /> : null}
    </g>
  );
}

/** Index once, then retrieve and answer: a top-k slider moves the two scores apart. */
export function RagRetrievalVsAnswerStage({ step, reduced, onLive }: StageProps) {
  const [k, setK] = useState(K_DEFAULT);
  const noAnswer = step >= STEP_NO_ANSWER;
  const picked = retrieved(k);
  const rankOf = (chunk: number): number => picked.indexOf(chunk);
  const needed = (chunk: number): boolean => !noAnswer && isNeeded(chunk);
  const rec = recall(k);
  const faith = faithfulness(k, noAnswer);
  const out = verdict(k, noAnswer);
  const showFind = step >= 3;
  const showModel = step >= 4;
  const showTests = step >= 5;
  const indexed = step >= 1;

  const label = useBn("A question finds its chunks in a vector store, then the model answers from them", "একটা প্রশ্ন vector store-এ তার chunk খোঁজে, তারপর মডেল সেগুলো থেকে উত্তর দেয়");
  const group = useBn("Top-k", "টপ-k");
  const sliderLabel = useBn("Top-k, chunks sent to the model", "টপ-k, মডেলের কাছে পাঠানো chunk");

  const rowLabel =
    step === 0
      ? { en: `${CHUNK_COUNT} chunks (example)`, bn: `${CHUNK_COUNT}টা chunk (উদাহরণ)` }
      : step < 3
        ? { en: `${CHUNK_COUNT} chunks as vectors`, bn: `vector হিসেবে ${CHUNK_COUNT} chunk` }
        : noAnswer
          ? { en: "no chunk has the answer", bn: "কোনো chunk-এ উত্তর নেই" }
          : { en: "top-k chunks · green = needed", bn: "টপ-k chunk · সবুজ = দরকারি" };
  const answerPill = noAnswer ? { en: "made-up answer", bn: "বানানো উত্তর" } : { en: "answer + citation", bn: "উত্তর + citation" };
  const verdictText =
    out === "search"
      ? { en: "search broke · low recall", bn: "খোঁজা ভেঙেছে · রিকল কম" }
      : out === "answer"
        ? { en: "answer broke · low faithfulness", bn: "উত্তর ভেঙেছে · faithfulness কম" }
        : { en: "both parts fine", bn: "দুটো অংশই ঠিক" };
  const laptopName = noAnswer ? { en: "you · not in docs", bn: "আপনি · ডকে নেই" } : { en: "you · question", bn: "আপনি · প্রশ্ন" };
  const recallText = noAnswer ? "n/a" : fmt(rec);
  const faithText = fmt(faith);
  const askMid = midOf(L_ASK[0], L_ASK[1]);
  const docsMid = midOf(L_DOCS[0], L_DOCS[1]);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={DOCS.x} y={DOCS.y + 40} w={80} active={step === 0} />
        <Tile x={STORE.x} y={STORE.y + 52} w={100} active={step === 1 || step === 3} />
        <Tile x={396} y={ROW_Y + 4} w={200} active={step === 3} />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 26} w={104} active={step === 2} />
        <Tile x={MODEL.x} y={MODEL.y + 52} w={100} active={step === 4} />

        <Link id="rag-link-docs" from={L_DOCS[0]} to={L_DOCS[1]} state={step <= 1 ? "request" : "idle"} />
        <Link id="rag-link-ask" from={L_ASK[0]} to={L_ASK[1]} state={step === 2 ? "request" : "idle"} />
        <Link id="rag-link-find" from={L_FIND[0]} to={L_FIND[1]} state={step === 3 ? "response" : "idle"} />
        <Link id="rag-link-ctx" from={L_CTX[0]} to={L_CTX[1]} state={showModel ? "request" : "idle"} bend={0} />
        {!reduced && step <= 1 ? <Traveller path={linkPath(L_DOCS[0], L_DOCS[1])} /> : null}
        {!reduced && step === 2 ? <Traveller path={linkPath(L_ASK[0], L_ASK[1])} /> : null}
        {!reduced && step === 3 ? <Traveller path={linkPath(L_FIND[0], L_FIND[1])} colour="#4f9a58" /> : null}
        {!reduced && step === 4 ? <Traveller path={linkPath(L_CTX[0], L_CTX[1], 0)} /> : null}
        {step <= 1 ? <Pill className="dts-hop" x={docsMid[0]} y={docsMid[1] - 22} en={step === 0 ? "split" : "embed"} bn={step === 0 ? "ভাগ" : "embed"} /> : null}
        {step === 2 ? <Pill className="dts-hop" x={askMid[0]} y={askMid[1]} en="embedding" bn="embedding" /> : null}

        <DocsStack x={DOCS.x} y={DOCS.y} active={step === 0} />
        <Pill x={DOCS.x} y={DOCS.y + 84} en="your docs" bn="আপনার ডকুমেন্ট" tone="green" />

        <IsoCube x={STORE.x} y={STORE.y} w={STORE.w} tone="blue" icon="db" active={step === 1 || step === 3} dim={step === 0} lines={[<SvgT key="a" en="Vector" bn="ভেক্টর" />, <SvgT key="b" en="store" bn="স্টোর" />]} />

        {Array.from({ length: CHUNK_COUNT }, (_, i) => {
          const x = cardX(i);
          const rank = showFind ? rankOf(i) : -1;
          const isPicked = rank >= 0;
          const isNeed = showFind && needed(i);
          const fill = isPicked ? (isNeed ? "#cfe3b2" : "#f6d9c9") : "#fffaf2";
          const stroke = isPicked ? (isNeed ? "#4f9a58" : "#d0683a") : isNeed ? "#d0683a" : "#46413b";
          return (
            <g key={i} opacity={showFind && !isPicked && !isNeed ? 0.55 : 1}>
              <rect x={x - 20 + 1.5} y={ROW_Y - 17 + 2.5} width={40} height={34} rx={6} fill="#1d1b18" opacity={0.18} />
              <rect x={x - 20} y={ROW_Y - 17} width={40} height={34} rx={6} fill={fill} stroke={stroke} strokeWidth={isPicked ? 3 : 1.8} strokeDasharray={step === 0 || (isNeed && !isPicked) ? "4 3" : undefined} />
              {indexed ? (
                <path d={[0, 1, 2, 3].map((j) => `M${x - 12 + j * 8} ${ROW_Y + 9}V${ROW_Y + 9 - (5 + ((i * 7 + j * 5) % 4) * 4)}`).join("")} stroke="#46413b" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
              ) : (
                <path d={`M${x - 11} ${ROW_Y - 6}H${x + 11}M${x - 11} ${ROW_Y + 3}H${x + 11}M${x - 11} ${ROW_Y + 12}H${x + 2}`} stroke="#46413b" strokeWidth={1.6} strokeLinecap="round" opacity={0.5} />
              )}
              {isPicked ? (
                <g>
                  <circle cx={x} cy={ROW_Y - 29} r={9} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
                  <text x={x} y={ROW_Y - 25} textAnchor="middle" fontSize={11} fontWeight={800} fill="#1d1b18">
                    <SvgT en={`${rank + 1}`} bn={`${rank + 1}`} />
                  </text>
                </g>
              ) : null}
              {showModel && isPicked && isNeed ? <Glyph name="tick" x={x} y={ROW_Y + 30} size={14} colour="#2f6a3a" /> : null}
            </g>
          );
        })}
        <Pill className="dts-hop" x={396} y={ROW_Y + 72} en={rowLabel.en} bn={rowLabel.bn} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 2} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en={laptopName.en} bn={laptopName.bn} tone="green" />

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="yellow" icon="server" active={step === 4} dim={step < 4} lines={[<SvgT key="m" en="Model" bn="মডেল" />]} />
        {showModel ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + 92} en={answerPill.en} bn={answerPill.bn} tone={noAnswer || faith < FAITHFULNESS_OK ? "paper" : "green"} /> : null}

        {showFind ? <Gauge x={410} y={132} value={noAnswer ? null : rec} en={`Context recall ${recallText}`} bn={`কনটেক্সট রিকল ${recallText}`} good={!noAnswer && rec >= 1} /> : null}
        {showModel ? <Gauge x={625} y={262} value={faith} en={`Faithfulness ${faithText}`} bn={`ফেইথফুলনেস ${faithText}`} good={faith >= FAITHFULNESS_OK} /> : null}
        {showTests && !noAnswer ? <Pill className="dts-hop" x={480} y={96} en="search test" bn="খোঁজা টেস্ট" /> : null}
        {showTests && !noAnswer ? <Pill className="dts-hop" x={MODEL.x} y={226} en="answer test" bn="উত্তর টেস্ট" /> : null}
        {noAnswer ? <Pill className="dts-hop" x={640} y={64} en="right reply: “not in docs”" bn="ঠিক জবাব: “ডকে নেই”" tone="green" /> : null}
        {showTests ? <Pill className="dts-hop" x={400} y={470} en={verdictText.en} bn={verdictText.bn} tone={out === "ok" ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Top-k" bn="টপ-k" /> · {k}
          </span>
          <input
            type="range"
            min={K_MIN}
            max={K_MAX}
            step={1}
            value={k}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampK(Number(e.target.value));
              setK(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
