"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_S, MAX_S, MIN_S, SLEEP_S, clampSeconds, linesAt, progressAt, sendLocked, sleepPasses, waitPasses, waitTimeS, wastedS } from "@/lib/visuals/chatbot-ui-wait";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 190 };
const WIN = { x: 240, y: 40, w: 280, h: 272 };
const SLEEP_CUBE = { x: 660, y: 110, w: 50 };
const WAIT_CUBE = { x: 660, y: 270, w: 50 };
const AXIS = { x0: 200, px: 46 };
const ROW = { sleep: 415, wait: 455 };
const LINE_W = [196, 176, 190, 150, 184, 160, 192, 140, 178, 170, 188, 120];
const CLIP_BOTTOM = 250;
const BUBBLE_Y = 116;

/** The chat window, a streaming answer, and two tests that wait for it in different ways. */
export function ChatbotUiWaitStage({ step, reduced, onLive }: StageProps) {
  const [answerS, setAnswerS] = useState(DEFAULT_S);
  const label = useBn("A chat window with a streaming answer and two tests: a fixed sleep and a wait for a condition", "চ্যাট উইন্ডোতে stream হওয়া উত্তর আর দুটো টেস্ট: নির্দিষ্ট sleep এবং শর্তের অপেক্ষা");
  const group = useBn("Answer time", "উত্তরের সময়");
  const sliderLabel = useBn("Answer time in seconds", "উত্তরের সময় (সেকেন্ডে)");

  const progress = progressAt(step, answerS);
  const lines = linesAt(step, answerS);
  const locked = sendLocked(step, answerS);
  const streaming = step >= 2 && progress < 1;
  const done = step >= 2 && progress >= 1;
  const sleepOk = sleepPasses(answerS);
  const waitOk = waitPasses(answerS);
  const wasted = wastedS(answerS);
  const bubbleH = 22 + lines * 14 + (streaming ? 16 : 0);
  const bubbleBottom = BUBBLE_Y + bubbleH;
  const shift = Math.max(0, bubbleBottom - CLIP_BOTTOM);
  const thumbH = Math.round((172 * 172) / (172 + shift + 40));
  const markerX = AXIS.x0 + AXIS.px * answerS;
  const pillX = Math.max(270, Math.min(735, markerX));
  const sleepEndX = AXIS.x0 + AXIS.px * SLEEP_S;
  const sleepSolidX = AXIS.x0 + AXIS.px * Math.min(answerS, SLEEP_S);
  const waitEndX = AXIS.x0 + AXIS.px * waitTimeS(answerS);

  const sendA = linkPath([192, 178], [238, 170]);
  const sleepA: readonly [number, number] = [528, 140];
  const sleepB: readonly [number, number] = [604, 115];
  const waitA: readonly [number, number] = [528, 232];
  const waitB: readonly [number, number] = [604, 262];
  const sleepPath = linkPath(sleepA, sleepB);
  const waitPath = linkPath(waitA, waitB);
  const sendActive = step <= 1 || step === 5;

  const note =
    step === 1 ? { en: "button disabled", bn: "বাটন disabled" } : step === 5 ? { en: "second Enter blocked", bn: "দ্বিতীয় Enter আটকানো" } : step === 6 ? { en: "last message visible", bn: "শেষ বার্তা দেখা যাচ্ছে" } : null;
  const showSleepNote = step >= 3;
  const showWaitNote = step >= 4;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <defs>
          <clipPath id="cbw-clip">
            <rect x={WIN.x + 2} y={70} width={WIN.w - 4} height={184} />
          </clipPath>
        </defs>

        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={sendActive} />
        <Tile x={WIN.x + WIN.w / 2} y={300} w={160} active={step >= 2 && step <= 4} />
        <Tile x={SLEEP_CUBE.x} y={SLEEP_CUBE.y + SLEEP_CUBE.w * 0.75} w={SLEEP_CUBE.w * 1.55} active={step === 3} />
        <Tile x={WAIT_CUBE.x} y={WAIT_CUBE.y + WAIT_CUBE.w * 0.75} w={WAIT_CUBE.w * 1.55} active={step === 4} />

        <Link id="cbw-link-send" from={[192, 178]} to={[238, 170]} state={sendActive ? "request" : "idle"} />
        {sendActive && !reduced ? <Traveller path={sendA} colour="#d0683a" /> : null}
        <Link id="cbw-link-sleep" from={sleepA} to={sleepB} state={step === 3 ? "request" : "idle"} />
        {step === 3 && !reduced ? <Traveller path={sleepPath} colour="#d0683a" /> : null}
        <Link id="cbw-link-wait" from={waitA} to={waitB} state={step >= 4 ? "response" : "idle"} />
        {step === 4 && !reduced ? <Traveller path={waitPath} colour="#4f9a58" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={sendActive} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 85} en="test · Playwright" bn="টেস্ট · Playwright" tone="green" />
        {step === 5 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y + 122} en="Enter pressed twice" bn="Enter দুইবার" /> : null}

        {/* the chat window */}
        <rect x={WIN.x + 7} y={WIN.y + 9} width={WIN.w} height={WIN.h} rx={12} fill="#d8cbb9" stroke="#46413b" strokeWidth={2} />
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={12} fill="#fffaf2" stroke="#46413b" strokeWidth={step >= 2 && step <= 3 ? 3.2 : 2.2} />
        <path d={`M${WIN.x} ${WIN.y + 28}V${WIN.y + 12}a12 12 0 0 1 12 -12H${WIN.x + WIN.w - 12}a12 12 0 0 1 12 12V${WIN.y + 28}z`} fill="#efe6d8" stroke="#46413b" strokeWidth={2} />
        <text x={WIN.x + 16} y={WIN.y + 19} fontSize="12" fontWeight="800" fill="#1d1b18">
          <SvgT en="Chat window" bn="চ্যাট উইন্ডো" />
        </text>
        {streaming || done ? (
          <text x={WIN.x + WIN.w - 14} y={WIN.y + 19} textAnchor="end" fontSize="11" fontWeight="700" fill={streaming ? "#d0683a" : "#4f9a58"}>
            {streaming ? <SvgT en="streaming…" bn="stream হচ্ছে…" /> : <SvgT en="answer done" bn="উত্তর শেষ" />}
          </text>
        ) : null}

        <g clipPath="url(#cbw-clip)">
          <rect x={WIN.x + 145} y={80} width={121} height={26} rx={10} fill="#cfe3b2" stroke="#46413b" strokeWidth={1.8} />
          <text x={WIN.x + 205.5} y={97} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1d1b18">
            <SvgT en="Return window?" bn="ফেরতের সময়?" />
          </text>
          {lines > 0 ? (
            <g transform={`translate(0 ${-shift})`}>
              <rect x={WIN.x + 14} y={BUBBLE_Y} width={216} height={bubbleH} rx={10} fill="#fffaf2" stroke="#46413b" strokeWidth={1.8} />
              {Array.from({ length: lines }, (_, i) => (
                <rect key={i} x={WIN.x + 24} y={BUBBLE_Y + 14 + i * 14} width={Math.min(196, LINE_W[i] ?? 150)} height={7} rx={3.5} fill="#c6bbac" />
              ))}
              {streaming ? (
                <g>
                  {[0, 1, 2].map((d) => (
                    <circle key={d} cx={WIN.x + 32 + d * 12} cy={BUBBLE_Y + 14 + lines * 14 + 6} r={3} fill="#d0683a">
                      {reduced ? null : <animate attributeName="opacity" values="0.25;1;0.25" dur="1.2s" begin={`${d * 0.2}s`} repeatCount="indefinite" />}
                    </circle>
                  ))}
                </g>
              ) : null}
            </g>
          ) : null}
          {step === 5 ? (
            <g transform={`translate(0 ${-shift})`}>
              <rect x={WIN.x + 145} y={bubbleBottom + 8} width={121} height={26} rx={10} fill="none" stroke="#d0683a" strokeWidth={1.8} strokeDasharray="4 4" />
              <text x={WIN.x + 205.5} y={bubbleBottom + 25} textAnchor="middle" fontSize="12" fontWeight="600" fill="#d0683a">
                <SvgT en="blocked" bn="আটকানো" />
              </text>
            </g>
          ) : null}
        </g>
        {shift > 0 ? (
          <g>
            <rect x={WIN.x + WIN.w - 8} y={76} width={4} height={172} rx={2} fill="#efe6d8" />
            <rect x={WIN.x + WIN.w - 8} y={248 - thumbH} width={4} height={thumbH} rx={2} fill="#46413b" />
          </g>
        ) : null}

        {/* the input and the send button */}
        <rect x={WIN.x + 10} y={266} width={190} height={36} rx={8} fill="#ffffff" stroke="#46413b" strokeWidth={1.8} />
        <text x={WIN.x + 22} y={289} fontSize="12" fontWeight={step === 0 ? 600 : 500} fill={step === 0 ? "#1d1b18" : "#9a8f80"}>
          {step === 0 ? <SvgT en="Return window?" bn="ফেরতের সময়?" /> : <SvgT en="Message" bn="বার্তা" />}
        </text>
        <rect x={WIN.x + 208} y={266} width={62} height={36} rx={8} fill={locked ? "#e3d8c8" : "#cfe3b2"} stroke={locked ? "#9a8f80" : "#46413b"} strokeWidth={1.8} strokeDasharray={locked ? "4 3" : undefined} />
        <text x={WIN.x + 239} y={289} textAnchor="middle" fontSize="12" fontWeight="700" fill={locked ? "#9a8f80" : "#1d1b18"}>
          <SvgT en="Send" bn="পাঠান" />
        </text>
        {note ? <Pill className="dts-hop" x={WIN.x + WIN.w / 2} y={338} en={note.en} bn={note.bn} tone={step === 1 ? "paper" : "green"} /> : null}

        {/* the two tests */}
        <IsoCube x={SLEEP_CUBE.x} y={SLEEP_CUBE.y} w={SLEEP_CUBE.w} tone="yellow" icon="clock" active={step === 3} dim={step < 3} lines={[<SvgT key="a" en="Sleep" bn="স্লিপ" />, <SvgT key="b" en="5 s" bn="5 s" />]} />
        <IsoCube x={WAIT_CUBE.x} y={WAIT_CUBE.y} w={WAIT_CUBE.w} tone="green" icon="tick" active={step === 4} dim={step < 4} lines={[<SvgT key="a" en="Wait for" bn="অপেক্ষা" />, <SvgT key="b" en="condition" bn="শর্ত" />]} />
        {showSleepNote ? (
          <Pill
            className="dts-hop"
            x={SLEEP_CUBE.x}
            y={SLEEP_CUBE.y + SLEEP_CUBE.w * 1.155 + 22}
            en={sleepOk ? `passes · ${wasted} s wasted` : "fails · text cut off"}
            bn={sleepOk ? `পাস · ${wasted} s নষ্ট` : "ব্যর্থ · লেখা কাটা"}
            tone={sleepOk ? "green" : "paper"}
          />
        ) : null}
        {showWaitNote ? (
          <Pill className="dts-hop" x={WAIT_CUBE.x} y={WAIT_CUBE.y + WAIT_CUBE.w * 1.155 + 22} en={waitOk ? `passes · ${waitTimeS(answerS)} s` : "fails · timeout"} bn={waitOk ? `পাস · ${waitTimeS(answerS)} s` : "ব্যর্থ · timeout"} tone={waitOk ? "green" : "paper"} />
        ) : null}

        {/* the timeline */}
        <Pill x={100} y={ROW.sleep} en="Sleep 5 s" bn="স্লিপ 5 s" />
        <Pill x={100} y={ROW.wait} en="Wait for condition" bn="অপেক্ষা (শর্ত)" />
        {[ROW.sleep, ROW.wait].map((y) => (
          <rect key={y} x={AXIS.x0} y={y - 11} width={AXIS.px * MAX_S} height={22} rx={6} fill="#efe6d8" stroke="#c6bbac" strokeWidth={1.5} />
        ))}
        {[0, 5, 10].map((t) => (
          <text key={t} x={AXIS.x0 + AXIS.px * t} y={486} textAnchor="middle" fontSize="11" fontWeight="600" fill="#6b6256">
            <SvgT en={`${t} s`} bn={`${t} s`} />
          </text>
        ))}
        {step >= 3 ? (
          <g>
            <rect x={AXIS.x0} y={ROW.sleep - 11} width={sleepSolidX - AXIS.x0} height={22} rx={6} fill="#d0683a" stroke="#46413b" strokeWidth={1.8} />
            {wasted > 0 ? <rect x={sleepSolidX} y={ROW.sleep - 11} width={sleepEndX - sleepSolidX} height={22} rx={6} fill="#f6d9c9" stroke="#d0683a" strokeWidth={1.8} strokeDasharray="4 3" /> : null}
          </g>
        ) : null}
        {step >= 4 ? <rect x={AXIS.x0} y={ROW.wait - 11} width={waitEndX - AXIS.x0} height={22} rx={6} fill="#4f9a58" stroke="#46413b" strokeWidth={1.8} /> : null}
        {step >= 2 ? (
          <g>
            <line x1={markerX} y1={398} x2={markerX} y2={470} stroke="#1d1b18" strokeWidth={2} strokeDasharray="5 4" />
            <Pill x={pillX} y={382} en={`done · ${answerS} s`} bn={`শেষ · ${answerS} s`} tone="green" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <T en="Answer time" bn="উত্তরের সময়" />
          <input
            type="range"
            min={MIN_S}
            max={MAX_S}
            step={1}
            value={answerS}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampSeconds(Number(e.target.value));
              setAnswerS(v);
              onLive(v);
            }}
          />
          <span aria-hidden="true">{answerS} s</span>
        </label>
      </div>
    </div>
  );
}
