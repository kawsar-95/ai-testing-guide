"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  ASSERT_TIMEOUT_S,
  CHECK_IDS,
  READY_DEFAULT,
  READY_MAX,
  READY_MIN,
  checkState,
  checksPassed,
  coveredUntil,
  elapsedAt,
  matchesAt,
  messageVisible,
  assertionPasses,
  type CheckId,
  type CheckState,
} from "@/lib/visuals/playwright-ui-actionability";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 100, y: 170 };
const BTN_A = { x: 400, y: 110, w: 42 };
const BTN_B = { x: 400, y: 235, w: 42 };
const MSG = { x: 690, y: 110, w: 42 };

const BAR = { x: 80, y: 335, perSecond: 80 };
const px = (seconds: number) => BAR.x + seconds * BAR.perSecond;

const CHECK_LABEL: Record<CheckId, { en: string; bn: string }> = {
  one: { en: "one element", bn: "একটা element" },
  visible: { en: "visible", bn: "দৃশ্যমান" },
  stable: { en: "stable", bn: "স্থির" },
  covered: { en: "not covered", bn: "ঢাকা নয়" },
  enabled: { en: "enabled", bn: "চালু (enabled)" },
  inert: { en: "not inert", bn: "inert নয়" },
};

const BOX: Record<CheckState, { fill: string; stroke: string; glyph: string; colour: string }> = {
  idle: { fill: "none", stroke: "#c6bbac", glyph: "·", colour: "#34302b" },
  pass: { fill: "#cfe3b2", stroke: "#46413b", glyph: "✓", colour: "#2f6a38" },
  wait: { fill: "#fff1c4", stroke: "#46413b", glyph: "…", colour: "#8a5a10" },
  fail: { fill: "#f4cfc0", stroke: "#46413b", glyph: "✗", colour: "#a8503a" },
};

/** A click that waits for six checks, and an assertion that retries for 5 seconds. */
export function PlaywrightUiActionabilityStage({ step, reduced, onLive }: StageProps) {
  const [ready, setReady] = useState(READY_DEFAULT);
  const passed = checksPassed(step, ready);
  const t = elapsedAt(step, ready);
  const matches = matchesAt(step);
  const stable = checkState("stable", step, ready);
  const covered = checkState("covered", step, ready);
  const showCover = step === 4 && covered === "wait";
  const moving = step >= 3 && step <= 5 && stable === "wait";
  const visible = messageVisible(step, ready);
  const passes = assertionPasses(ready);
  const failedAtEnd = step >= 7 && !passes;
  const clickFired = step >= 5;
  const done = t >= ready;

  const label = useBn(
    `Playwright click and assertion, ${matches} matches, ${passed} of ${CHECK_IDS.length} checks passed, ${t} seconds`,
    `Playwright click আর assertion, ${matches}টি মিল, ${CHECK_IDS.length}টির মধ্যে ${passed}টি চেক পাস, ${t} সেকেন্ড`,
  );
  const group = useBn("Page ready time", "পেজ তৈরি হওয়ার সময়");
  const sliderLabel = useBn("Seconds until the page is ready", "পেজ তৈরি হতে কত সেকেন্ড");

  const a1 = [186, LAPTOP.y - 2] as const;
  const bA = [BTN_A.x - BTN_A.w - 10, BTN_A.y] as const;
  const bB = [BTN_B.x - BTN_B.w - 10, BTN_B.y] as const;
  const pathA = linkPath(a1, bA, 0);
  const pathB = linkPath(a1, bB, 0);
  const aMsg = [BTN_A.x + BTN_A.w + 10, BTN_A.y] as const;
  const bMsg = [MSG.x - MSG.w - 10, MSG.y] as const;
  const pathMsg = linkPath(aMsg, bMsg, 0);

  const actionEn = step === 0 ? "locator" : step === 1 ? "click() → error" : step >= 6 ? "expect()" : "click()";
  const actionBn = step === 0 ? "locator" : step === 1 ? "click() → error" : step >= 6 ? "expect()" : "click()";

  let noteA: { en: string; bn: string } | null = null;
  if (step <= 1) noteA = { en: "match 1 of 2", bn: "মিল ১ / ২" };
  else if (step === 2) noteA = { en: "one match", bn: "একটা মিল" };
  else if (step <= 5) noteA = passed === CHECK_IDS.length ? { en: "ready", bn: "তৈরি" } : stable === "wait" ? { en: "moving · wait", bn: "নড়ছে · অপেক্ষা" } : { en: "covered · wait", bn: "ঢাকা · অপেক্ষা" };

  let result: { en: string; bn: string; good: boolean } | null = null;
  if (step === 1) result = { en: "strict error: 2", bn: "কড়া error: 2 মিল", good: false };
  else if (step === 3 || step === 4) result = passed === CHECK_IDS.length ? { en: "all checks pass", bn: "সব চেক পাস", good: true } : { en: "waiting…", bn: "অপেক্ষা চলছে", good: false };
  else if (step === 5) result = { en: "click fires", bn: "click হয়", good: true };
  else if (step === 6) result = visible ? { en: "message visible", bn: "বার্তা দৃশ্যমান", good: true } : { en: `retrying · ${t} s`, bn: `আবার চেষ্টা · ${t} s`, good: false };
  else if (step === 7) result = passes ? { en: "expect passes", bn: "expect পাস", good: true } : { en: `TimeoutError · ${ASSERT_TIMEOUT_S} s`, bn: `TimeoutError · ${ASSERT_TIMEOUT_S} s`, good: false };

  const cx0 = 26;
  const boxW = 118;
  const boxGap = 8;
  const boxY = 388;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={BTN_A.x} y={BTN_A.y + BTN_A.w * 0.75} w={BTN_A.w * 1.55} active={step >= 2 && step <= 5} />
        <Tile x={BTN_B.x} y={BTN_B.y + BTN_B.w * 0.75} w={BTN_B.w * 1.55} active={step < 2} />
        {step >= 6 ? <Tile x={MSG.x} y={MSG.y + MSG.w * 0.75} w={MSG.w * 1.55} active={visible} /> : null}

        <Link id="pw-link-a" from={a1} to={bA} state={step >= 5 && step <= 5 ? "response" : failedAtEnd ? "skipped" : "request"} bend={0} />
        <Link id="pw-link-b" from={a1} to={bB} state={step < 2 ? "request" : "skipped"} bend={0} />
        {!reduced && step <= 6 ? <Traveller path={pathA} colour={step === 5 ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && step < 2 ? <Traveller path={pathB} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={(a1[0] + bA[0]) / 2} y={(a1[1] + bA[1]) / 2} en={actionEn} bn={actionBn} tone={step === 1 ? "paper" : "green"} />
        {step >= 6 ? (
          <g>
            <Link id="pw-link-msg" from={aMsg} to={bMsg} state={failedAtEnd ? "skipped" : visible ? "response" : "request"} bend={0} />
            {!reduced && !visible ? <Traveller path={pathMsg} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={(aMsg[0] + bMsg[0]) / 2} y={BTN_A.y} en="retries" bn="আবার চেষ্টা" />
          </g>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="test" bn="টেস্ট" tone="green" />

        {/* The button the locator finds (and a second one that makes it strict). */}
        <g>
          {moving && !reduced ? <animateTransform attributeName="transform" type="translate" values="0 0;6 -3;0 0" dur="0.8s" repeatCount="indefinite" /> : null}
          <IsoCube x={BTN_A.x} y={BTN_A.y} w={BTN_A.w} tone={clickFired ? "green" : "yellow"} icon="download" active={step >= 2 && step <= 5} lines={[<SvgT key="a" en="Save" bn="Save" />, <SvgT key="b" en="button" bn="বাটন" />]} />
        </g>
        {showCover ? (
          <g>
            <polygon points={`${BTN_A.x},${BTN_A.y - 60} ${BTN_A.x + 72},${BTN_A.y} ${BTN_A.x},${BTN_A.y + 60} ${BTN_A.x - 72},${BTN_A.y}`} fill="#fffaf2" fillOpacity={0.78} stroke="#d0683a" strokeWidth={2.5} strokeDasharray="6 5" strokeLinejoin="round" />
            <text x={BTN_A.x} y={BTN_A.y + 66 - 62 + 4} textAnchor="middle" fontSize={12} fontWeight={800} fill="#a8503a">
              <SvgT en="overlay" bn="ওভারলে" />
            </text>
          </g>
        ) : null}
        {noteA ? <Pill className="dts-hop" x={548} y={BTN_A.y} en={noteA.en} bn={noteA.bn} tone={noteA.en === "ready" ? "green" : "paper"} /> : null}

        <IsoCube x={BTN_B.x} y={BTN_B.y} w={BTN_B.w} tone="yellow" icon="download" dim={step >= 2} lines={[<SvgT key="a" en="Save" bn="Save" />, <SvgT key="b" en="button" bn="বাটন" />]} />
        {step < 2 ? <Pill className="dts-hop" x={548} y={BTN_B.y} en="match 2 of 2" bn="মিল ২ / ২" /> : null}

        {step >= 6 ? (
          <g>
            <IsoCube x={MSG.x} y={MSG.y} w={MSG.w} tone={visible ? "green" : "blue"} icon="tick" dim={!visible} lines={[<SvgT key="a" en="message" bn="বার্তা" />, <SvgT key="b" en={visible ? "visible" : "hidden"} bn={visible ? "দৃশ্যমান" : "লুকানো"} />]} />
            <Pill className="dts-hop" x={MSG.x} y={MSG.y - MSG.w * 1.155 - 18} en="toBeVisible()" bn="toBeVisible()" />
          </g>
        ) : null}

        {/* The clock: seconds from 0 to 8. */}
        <Glyph name="clock" x={48} y={BAR.y} size={22} />
        <rect x={BAR.x} y={BAR.y - 7} width={(READY_MAX - READY_MIN) * BAR.perSecond} height={14} rx={7} fill="#fffaf2" stroke="#46413b" strokeWidth={2} />
        {t > 0 ? <rect x={BAR.x} y={BAR.y - 7} width={t * BAR.perSecond} height={14} rx={7} fill={done ? "#4f9a58" : "#d0683a"} stroke="#46413b" strokeWidth={2} /> : null}
        {step >= 3 ? (
          <g>
            <line x1={px(coveredUntil(ready))} y1={BAR.y - 14} x2={px(coveredUntil(ready))} y2={BAR.y + 14} stroke="#4f9a58" strokeWidth={3} strokeLinecap="round" />
            <Pill className="dts-hop" x={px(ready)} y={311} en={`ready · ${ready} s`} bn={`তৈরি · ${ready} s`} tone="green" />
            <Pill className="dts-hop" x={150} y={362} en={`waited ${t} s`} bn={`অপেক্ষা ${t} s`} />
          </g>
        ) : null}
        {step >= 6 ? (
          <g>
            <line x1={px(ASSERT_TIMEOUT_S)} y1={BAR.y - 18} x2={px(ASSERT_TIMEOUT_S)} y2={BAR.y + 18} stroke="#d0683a" strokeWidth={4} strokeLinecap="round" />
            <Pill className="dts-hop" x={px(ASSERT_TIMEOUT_S)} y={362} en={`limit ${ASSERT_TIMEOUT_S} s`} bn={`সীমা ${ASSERT_TIMEOUT_S} s`} />
          </g>
        ) : null}

        {/* The six actionability checks of locator.click(). */}
        <g opacity={step >= 6 ? 0.55 : 1}>
          {CHECK_IDS.map((id, i) => {
            const state = checkState(id, step, ready);
            const box = BOX[state];
            const x = cx0 + i * (boxW + boxGap);
            return (
              <g key={id}>
                <rect x={x} y={boxY} width={boxW} height={46} rx={8} fill={box.fill} stroke={box.stroke} strokeWidth={state === "idle" ? 1.5 : 2} strokeDasharray={state === "idle" ? "4 4" : undefined} />
                <text x={x + boxW / 2} y={boxY + 19} textAnchor="middle" fontSize={12} fontWeight={700} fill="#1d1b18">
                  <SvgT en={CHECK_LABEL[id].en} bn={CHECK_LABEL[id].bn} />
                </text>
                <text x={x + boxW / 2} y={boxY + 38} textAnchor="middle" fontSize={15} fontWeight={800} fill={box.colour}>
                  {box.glyph}
                </text>
              </g>
            );
          })}
        </g>

        {result ? <Pill className="dts-hop" x={400} y={470} en={result.en} bn={result.bn} tone={result.good ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label>
          <T en="Seconds until ready" bn="তৈরি হতে সেকেন্ড" />: <strong>{ready} s</strong>{" "}
          <input
            type="range"
            min={READY_MIN}
            max={READY_MAX}
            step={1}
            value={ready}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setReady(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
