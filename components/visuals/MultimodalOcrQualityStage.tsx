"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CHART,
  DEFAULT_PCT,
  DEGRADE_PCT,
  FIELDS,
  INVENTED_DATE,
  QUESTIONS,
  answerFor,
  cer,
  cerText,
  extracted,
  fieldPasses,
  fieldsPassed,
  levelFor,
  peakIndex,
  wrongChars,
  type FieldId,
} from "@/lib/visuals/multimodal-ocr-quality";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 150 };
const MODEL = { x: 380, y: 150, w: 56 };
const CHECK = { x: 680, y: 150, w: 46 };

const INK = "#1d1b18";
const RUST = "#d0683a";
const GREEN = "#4f9a58";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

const MONTH_BN: Record<string, string> = { Jan: "জানু", Feb: "ফেব", Mar: "মার্চ", Apr: "এপ্রি", May: "মে", Jun: "জুন" };
const QUESTION_TEXT: Record<FieldId, { en: string; bn: string }> = {
  invoice_number: { en: "What is the invoice number?", bn: "ইনভয়েস নম্বর কত?" },
  total: { en: "What is the total?", bn: "মোট কত?" },
  due_date: { en: "What is the due date?", bn: "শেষ তারিখ কবে?" },
};

const ACTIVE_STEPS = [2, 3, 7];

function Header({ en, bn }: { en: string; bn: string }) {
  return (
    <text x={40} y={300} fontSize="12" fontWeight="800" fill="#34302b">
      <SvgT en={en} bn={bn} />
    </text>
  );
}

function Verdict({ x, y, ok }: { x: number; y: number; ok: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill={ok ? GREEN : RUST} stroke="#46413b" strokeWidth={1.5} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
        {ok ? "✓" : "✗"}
      </text>
    </g>
  );
}

/** One invoice image read by a model, then checked field by field, with question, chart and not-found tests. */
export function MultimodalOcrQualityStage({ step, reduced, onLive }: StageProps) {
  const [pct, setPct] = useState(DEFAULT_PCT);
  const level = levelFor(step, pct);
  const shownPct = DEGRADE_PCT[level] ?? 0;
  const passed = fieldsPassed(level);
  const tableScene = step <= 3;
  const sliderOn = ACTIVE_STEPS.includes(step);
  const noFail = passed === FIELDS.length;
  const peak = peakIndex();

  const label = useBn(
    `OCR test: ${passed} of ${FIELDS.length} fields pass at ${shownPct}% quality loss, step ${step + 1}`,
    `OCR টেস্ট: ${shownPct}% মান কমায় ${FIELDS.length}টির মধ্যে ${passed}টি ফিল্ড পাস, ধাপ ${step + 1}`,
  );
  const group = useBn("Image quality", "ছবির মান");
  const sliderLabel = useBn("Quality loss in percent", "মান কমার শতাংশ");
  const sliderValue = useBn(`${shownPct} percent lost`, `${shownPct} শতাংশ কমেছে`);

  const imageName = step === 5 ? "revenue-by-month.png" : step === 6 ? "receipt.png" : "inv-2024-091.png";
  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [MODEL.x - MODEL.w - 10, MODEL.y] as const;
  const a2 = [MODEL.x + MODEL.w + 10, MODEL.y] as const;
  const b2 = [CHECK.x - CHECK.w - 10, CHECK.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const link1 = step === 4 ? { en: "image + Q", bn: "ছবি + প্রশ্ন" } : step === 5 ? { en: "chart + Q", bn: "চার্ট + প্রশ্ন" } : step === 6 ? { en: "receipt + Q", bn: "রসিদ + প্রশ্ন" } : { en: "image", bn: "ছবি" };
  const link2 = step === 4 ? { en: "2 answers", bn: "২টি উত্তর" } : step === 5 ? { en: "a value", bn: "একটা মান" } : step === 6 ? { en: "an answer", bn: "একটা উত্তর" } : { en: "fields", bn: "ফিল্ড" };
  const modelFace = [<SvgT key="a" en="Model" bn="মডেল" />];
  const checkFace = [<SvgT key="a" en="Check" bn="যাচাই" />, <SvgT key="b" en="per field" bn="ফিল্ডপ্রতি" />];

  const cols = { field: 40, expected: 190, got: 300, bar: 520, limit: 676, mark: 752 };
  const rowY = [358, 398, 438];
  const barScale = 80;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 3 || step === 7} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active />
        <Tile x={CHECK.x} y={CHECK.y + CHECK.w * 0.75} w={CHECK.w * 1.55} active={tableScene || step === 7 ? noFail : true} />

        <Link id="ocr-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="ocr-link-out" from={a2} to={b2} state="response" bend={0} />
        {!reduced ? <Traveller path={path1} colour={RUST} /> : null}
        {!reduced ? <Traveller path={path2} colour={GREEN} reverse={false} /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 24} en={link1.en} bn={link1.bn} />
        <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en={link2.en} bn={link2.bn} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 3 || step === 7} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en={imageName} bn={imageName} tone="green" />
        {tableScene || step === 7 ? (
          <Pill
            className="dts-hop"
            x={LAPTOP.x}
            y={56}
            en={level === 0 ? "clean image" : `quality loss ${shownPct}%`}
            bn={level === 0 ? "পরিষ্কার ছবি" : `মান কমেছে ${shownPct}%`}
            tone={level === 0 ? "green" : "paper"}
          />
        ) : null}

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="blue" icon="globe" active lines={modelFace} />
        <IsoCube
          x={CHECK.x}
          y={CHECK.y}
          w={CHECK.w}
          tone={tableScene || step === 7 ? (noFail ? "green" : "yellow") : "green"}
          icon="tick"
          active
          lines={checkFace}
        />
        {tableScene || step === 7 ? (
          <Pill className="dts-hop" x={CHECK.x} y={CHECK.y - CHECK.w * 1.155 - 18} en={`${passed} / ${FIELDS.length} pass`} bn={`${passed} / ${FIELDS.length} পাস`} tone={noFail ? "green" : "paper"} />
        ) : null}

        {tableScene ? (
          <g>
            <Header en="Fields: expected value against what the model read" bn="ফিল্ড: প্রত্যাশিত মান বনাম model যা পড়ল" />
            <text x={cols.expected} y={324} fontSize="11" fontWeight="700" fill="#6b6359">
              <SvgT en="expected" bn="প্রত্যাশিত" />
            </text>
            <text x={cols.got} y={324} fontSize="11" fontWeight="700" fill="#6b6359">
              <SvgT en="extracted" bn="বের করা" />
            </text>
            {step >= 2 ? (
              <text x={cols.bar} y={324} fontSize="11" fontWeight="700" fill="#6b6359">
                <SvgT en="error rate" bn="ত্রুটির হার" />
              </text>
            ) : null}
            {step >= 3 ? (
              <text x={cols.limit} y={324} fontSize="11" fontWeight="700" fill="#6b6359">
                <SvgT en="limit" bn="সীমা" />
              </text>
            ) : null}
            {FIELDS.map((f, r) => {
              const got = extracted(f, level);
              const rate = cer(f, level);
              const ok = fieldPasses(f, level);
              const y = rowY[r] ?? 338;
              const bad = !ok;
              return (
                <g key={f.id}>
                  <rect x={28} y={y - 18} width={744} height={36} rx={8} fill={bad ? "#fbe6dc" : "#fffaf2"} stroke={bad ? RUST : "#d8cbb9"} strokeWidth={bad ? 2 : 1.5} />
                  <text x={cols.field} y={y + 5} fontSize="13" fontWeight="800" fill={INK} fontFamily={MONO}>
                    {f.id}
                  </text>
                  <text x={cols.expected} y={y + 5} fontSize="13" fill={INK} fontFamily={MONO}>
                    {f.expected}
                  </text>
                  {got.split("").map((ch, i) => {
                    const wrong = ch !== f.expected[i];
                    return (
                      <g key={i}>
                        <rect x={cols.got + i * 15} y={y - 11} width={14} height={22} rx={3} fill={wrong ? RUST : "#fffaf2"} stroke={wrong ? "#a8503a" : "#c6bbac"} strokeWidth={1.2} />
                        <text x={cols.got + i * 15 + 7} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill={wrong ? "#fffaf2" : INK} fontFamily={MONO}>
                          {ch}
                        </text>
                      </g>
                    );
                  })}
                  {step >= 2 ? (
                    <g>
                      <rect x={cols.bar} y={y - 5} width={barScale} height={10} rx={5} fill="#efe4d3" stroke="#c6bbac" strokeWidth={1} />
                      {rate > 0 ? <rect x={cols.bar} y={y - 5} width={Math.min(1, rate / 0.5) * barScale} height={10} rx={5} fill={RUST} /> : null}
                      <text x={cols.bar + barScale + 10} y={y + 5} fontSize="13" fontWeight="800" fill={rate > 0 ? RUST : GREEN} fontFamily={MONO}>
                        {cerText(rate)}
                      </text>
                    </g>
                  ) : null}
                  {step >= 3 ? (
                    <text x={cols.limit} y={y + 5} fontSize="13" fontWeight="700" fill="#34302b" fontFamily={MONO}>
                      {`≤ ${cerText(f.limit)}`}
                    </text>
                  ) : null}
                  <Verdict x={cols.mark} y={y} ok={ok} />
                </g>
              );
            })}
          </g>
        ) : null}

        {step === 4 ? (
          <g>
            <Header en="One image, two questions" bn="একটা ছবি, দুটো প্রশ্ন" />
            {QUESTIONS.map((q, i) => {
              const y = 352 + i * 56;
              const text = QUESTION_TEXT[q.field];
              return (
                <g key={q.id}>
                  <rect x={28} y={y - 24} width={744} height={48} rx={8} fill="#fffaf2" stroke="#d8cbb9" strokeWidth={1.5} />
                  <circle cx={60} cy={y} r={14} fill="#f0c460" stroke="#46413b" strokeWidth={1.5} />
                  <text x={60} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={INK}>
                    {q.id}
                  </text>
                  <text x={88} y={y + 5} fontSize="13" fontWeight="700" fill={INK}>
                    <SvgT en={text.en} bn={text.bn} />
                  </text>
                  <text x={330} y={y + 5} fontSize="16" fontWeight="800" fill="#34302b">
                    →
                  </text>
                  <rect x={360} y={y - 15} width={170} height={30} rx={8} fill="#eaf4d8" stroke={GREEN} strokeWidth={2} />
                  <text x={445} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={INK} fontFamily={MONO}>
                    {answerFor(q.field)}
                  </text>
                  <Verdict x={568} y={y} ok />
                  <text x={590} y={y + 5} fontSize="12" fontWeight="700" fill="#34302b">
                    <SvgT en="correct" bn="সঠিক" />
                  </text>
                </g>
              );
            })}
            <text x={400} y={470} textAnchor="middle" fontSize="13" fontWeight="800" fill="#34302b">
              <SvgT en="two different answers, each correct" bn="দুটো আলাদা উত্তর, দুটোই সঠিক" />
            </text>
          </g>
        ) : null}

        {step === 5 ? (
          <g>
            <Header en="Highest monthly revenue, and in which month?" bn="সর্বোচ্চ মাসিক আয় কত, কোন মাসে?" />
            <line x1={60} y1={452} x2={560} y2={452} stroke="#46413b" strokeWidth={1.5} />
            {CHART.map((c, i) => {
              const cx = 110 + i * 80;
              const h = c.value * 0.8;
              const hit = i === peak;
              return (
                <g key={c.month}>
                  <rect x={cx - 22} y={452 - h} width={44} height={h} rx={4} fill={hit ? GREEN : "#d8cbb9"} stroke="#46413b" strokeWidth={hit ? 2.2 : 1.5} />
                  <text x={cx} y={452 - h - 7} textAnchor="middle" fontSize="12" fontWeight="800" fill={hit ? GREEN : "#6b6359"} fontFamily={MONO}>
                    {c.value}
                  </text>
                  <text x={cx} y={470} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
                    <SvgT en={c.month} bn={MONTH_BN[c.month] ?? c.month} />
                  </text>
                </g>
              );
            })}
            <Pill className="dts-hop" x={680} y={376} en={`March · ${CHART[peak]?.value}`} bn={`মার্চ · ${CHART[peak]?.value}`} tone="green" />
            <Pill className="dts-hop" x={680} y={416} en="a value, not prose" bn="মান, বর্ণনা নয়" />
          </g>
        ) : null}

        {step === 6 ? (
          <g>
            <Header en="Question: what is the expiry date? (the receipt has none)" bn="প্রশ্ন: মেয়াদের তারিখ কবে? (রসিদে নেই)" />
            <rect x={40} y={322} width={350} height={100} rx={10} fill="#eaf4d8" stroke={GREEN} strokeWidth={2.5} />
            <text x={58} y={350} fontSize="13" fontWeight="800" fill={INK}>
              <SvgT en="Says it is not there" bn="নেই বলে" />
            </text>
            <Verdict x={362} y={346} ok />
            <text x={58} y={384} fontSize="14" fontWeight="700" fill={INK}>
              <SvgT en="no expiry date on the receipt" bn="রসিদে মেয়াদের তারিখ নেই" />
            </text>
            <text x={58} y={408} fontSize="12" fontWeight="800" fill={GREEN}>
              <SvgT en="pass" bn="পাস" />
            </text>

            <rect x={410} y={322} width={350} height={100} rx={10} fill="#fbe6dc" stroke={RUST} strokeWidth={2.5} />
            <text x={428} y={350} fontSize="13" fontWeight="800" fill={INK}>
              <SvgT en="Invents a date" bn="তারিখ বানায়" />
            </text>
            <Verdict x={732} y={346} ok={false} />
            <text x={428} y={384} fontSize="14" fontWeight="700" fill={INK}>
              <SvgT en={`expiry date: ${INVENTED_DATE}`} bn={`মেয়াদের তারিখ: ${INVENTED_DATE}`} />
            </text>
            <text x={428} y={408} fontSize="12" fontWeight="800" fill={RUST}>
              <SvgT en="fail: confident invention" bn="ব্যর্থ: বানানো উত্তর" />
            </text>
            <text x={400} y={468} textAnchor="middle" fontSize="13" fontWeight="800" fill="#34302b">
              <SvgT en="pass only if the model says it is not there" bn="পাস শুধু তখনই, যখন model নেই বলে" />
            </text>
          </g>
        ) : null}

        {step === 7 ? (
          <g>
            <Header en="Wrong characters as the image gets worse" bn="ছবি খারাপ হলে ভুল অক্ষর" />
            <line x1={140} y1={436} x2={660} y2={436} stroke="#46413b" strokeWidth={1.5} />
            {DEGRADE_PCT.map((p, i) => {
              const n = wrongChars(i);
              const h = n * 14;
              const cx = 180 + i * 110;
              const now = i === level;
              return (
                <g key={p}>
                  {n > 0 ? <rect x={cx - 30} y={436 - h} width={60} height={h} rx={4} fill={now ? RUST : "#d8cbb9"} stroke="#46413b" strokeWidth={now ? 2.4 : 1.5} /> : null}
                  <text x={cx} y={436 - h - 7} textAnchor="middle" fontSize="13" fontWeight="800" fill={now ? RUST : "#6b6359"} fontFamily={MONO}>
                    {n}
                  </text>
                  <text x={cx} y={454} textAnchor="middle" fontSize="12" fontWeight={now ? 800 : 600} fill="#34302b" fontFamily={MONO}>
                    {`${p}%`}
                  </text>
                  <text x={cx} y={472} textAnchor="middle" fontSize="12" fontWeight={now ? 800 : 600} fill={fieldsPassed(i) === FIELDS.length ? GREEN : RUST} fontFamily={MONO}>
                    {`${fieldsPassed(i)} / ${FIELDS.length}`}
                  </text>
                </g>
              );
            })}
            <text x={40} y={454} fontSize="11" fontWeight="700" fill="#6b6359">
              <SvgT en="quality loss" bn="মান কমা" />
            </text>
            <text x={40} y={472} fontSize="11" fontWeight="700" fill="#6b6359">
              <SvgT en="fields pass" bn="ফিল্ড পাস" />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Quality loss" bn="মান কমা" />
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={25}
            value={pct}
            disabled={!sliderOn}
            aria-label={sliderLabel}
            aria-valuetext={sliderValue}
            onChange={(e) => {
              const v = Number(e.target.value);
              setPct(v);
              onLive(v);
            }}
          />
          <strong>{pct}%</strong>
          {sliderOn ? null : (
            <span>
              <T en="(used in the error rate, limit and degraded steps)" bn="(ত্রুটির হার, সীমা আর খারাপ কপির ধাপে কাজ করে)" />
            </span>
          )}
        </label>
      </div>
    </div>
  );
}
