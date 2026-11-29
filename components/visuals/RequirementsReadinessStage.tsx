"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { MAX_ANSWERS, TOTAL, clampAnswers, gapCount, gateKnown, gateReady, metCount, states, type ItemState } from "@/lib/visuals/requirements-readiness";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const GRID = { x: 400, y: 235, s: 64 };
const BAR_W = 20;
const LAPTOP = { x: 115, y: 400 };
const OWNER = { x: 690, y: 395, w: 46 };

const COLOURS: Record<ItemState, { top: string; left: string; right: string; h: number }> = {
  unjudged: { top: "#efe7da", left: "#d8cbb9", right: "#c9bba7", h: 16 },
  met: { top: "#cfe3b2", left: "#8fc47f", right: "#79b36a", h: 46 },
  gap: { top: "#f3c4a8", left: "#e08a5c", right: "#cd7444", h: 28 },
};

/** One bar of the checklist: a small isometric prism standing on (x, y). */
function Bar({ x, y, state, n, hot }: { x: number; y: number; state: ItemState; n: number; hot: boolean }) {
  const c = COLOURS[state];
  const b = BAR_W;
  const h = c.h;
  const stroke = hot ? "#1d1b18" : "#46413b";
  const sw = hot ? 2.6 : 1.5;
  return (
    <g>
      <polygon points={`${x - b},${y} ${x},${y + b / 2} ${x + b},${y} ${x},${y - b / 2}`} fill="#1d1b18" opacity="0.14" transform="translate(3 4)" />
      <polygon points={`${x - b},${y} ${x},${y + b / 2} ${x},${y + b / 2 - h} ${x - b},${y - h}`} fill={c.left} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={`${x},${y + b / 2} ${x + b},${y} ${x + b},${y - h} ${x},${y + b / 2 - h}`} fill={c.right} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={`${x},${y - h - b / 2} ${x + b},${y - h} ${x},${y - h + b / 2} ${x - b},${y - h}`} fill={c.top} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <text x={x + b / 2} y={y - h / 2 + 6} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
        {n}
      </text>
    </g>
  );
}

/** The note under the checklist at each step. */
function note(step: number, gaps: number, met: number): { en: string; bn: string } {
  if (step === 0) return { en: "read-only · plan mode", bn: "শুধু পড়া · plan mode" };
  if (step === 1) return { en: "“fast transfer”: how fast?", bn: "“fast transfer”: কত দ্রুত?" };
  if (step === 2) return { en: "each rule has a criterion", bn: "প্রতিটা rule-এ criterion আছে" };
  if (step === 3) return { en: "negative cases are missing", bn: "negative case নেই" };
  if (step === 4) return { en: `${met} met · ${gaps} gaps`, bn: `${met}টা ঠিক · ${gaps}টা ফাঁক` };
  if (step === 5) return { en: "numbered, with the quote", bn: "নম্বর দেওয়া, quote-সহ" };
  if (step === 6) return { en: "people answer, not Claude", bn: "উত্তর দেন মানুষ, Claude নয়" };
  return gaps > 0 ? { en: `${gaps} gaps still open`, bn: `${gaps}টা ফাঁক এখনও খোলা` } : { en: "ready for test design", bn: "test design-এর জন্য তৈরি" };
}

/** The nine-point checklist as nine bars, the gate, and the questions that go to the product owner. */
export function RequirementsReadinessStage({ step, reduced, onLive }: StageProps) {
  const [answered, setAnswered] = useState(0);
  const items = states(step, answered);
  const met = metCount(step, answered);
  const gaps = gapCount(step, answered);
  const known = gateKnown(step);
  const ready = gateReady(step, answered);
  const hotIndex = step >= 1 && step <= 3 ? step : -1;
  const asking = step === 5;
  const replying = step === 6;
  const talking = asking || replying;
  const text = note(step, gaps, met);

  const label = useBn("Nine-point ready-for-test checklist, the gate and the product owner", "নয় পয়েন্টের ready-for-test checklist, গেট আর product owner");
  const sliderGroup = useBn("Answers from the product owner", "product owner-এর উত্তর");
  const sliderLabel = useBn("Answers from the product owner", "product owner-এর উত্তর");

  const a: readonly [number, number] = [LAPTOP.x + 72, LAPTOP.y - 5];
  const b: readonly [number, number] = [OWNER.x - OWNER.w - 8, OWNER.y];
  const path = linkPath(a, b, 0.1);
  const mid: readonly [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + ((b[0] - a[0]) * 0.1) / 2];
  const linkState = asking ? "request" : replying ? "response" : "idle";
  const order = Array.from({ length: TOTAL }, (_, i) => i).sort((p, q) => (p % 3) + Math.floor(p / 3) - ((q % 3) + Math.floor(q / 3)));

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={GRID.x} y={GRID.y} w={190} active={step === 4} />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 3} />
        <Tile x={OWNER.x} y={OWNER.y + OWNER.w * 0.75} w={OWNER.w * 1.55} active={talking} />

        <Pill x={150} y={150} en="Story checklist" bn="Story চেকলিস্ট" />
        <Pill className="dts-hop" x={400} y={40} en={known ? (ready ? "Gate: READY" : "Gate: BLOCKED") : "Gate: waiting"} bn={known ? (ready ? "গেট: READY" : "গেট: BLOCKED") : "গেট: অপেক্ষায়"} tone={ready ? "green" : "paper"} />

        {order.map((i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = GRID.x + (col - row) * GRID.s;
          const y = GRID.y + ((col + row - 2) * GRID.s) / 2;
          return <Bar key={i} x={x} y={y} state={items[i] ?? "unjudged"} n={i + 1} hot={i === hotIndex || (step === 4 && items[i] === "gap")} />;
        })}

        <Pill className="dts-hop" x={400} y={358} en={text.en} bn={text.bn} tone={step === 7 && ready ? "green" : "paper"} />

        <Link id="rr-link" from={a} to={b} state={linkState} bend={0.1} />
        {!reduced && talking ? <Traveller path={path} reverse={replying} colour={replying ? "#4f9a58" : "#d0683a"} /> : null}
        {talking ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={asking ? `${gaps} questions` : `${answered} / ${MAX_ANSWERS} answered`} bn={asking ? `${gaps}টা প্রশ্ন` : `${answered} / ${MAX_ANSWERS} উত্তর`} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 3} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="Claude · read-only" bn="Claude · শুধু পড়া" tone="green" />
        <IsoCube x={OWNER.x} y={OWNER.y} w={OWNER.w} tone="violet" icon="user" active={talking} lines={[<SvgT key="a" en="Product" bn="প্রোডাক্ট" />, <SvgT key="b" en="owner" bn="owner" />]} />
      </svg>
      <div className="dts-controls" role="group" aria-label={sliderGroup}>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span>
            <T en={`Answers from the owner: ${answered} / ${MAX_ANSWERS}`} bn={`owner-এর উত্তর: ${answered} / ${MAX_ANSWERS}`} />
          </span>
          <input
            type="range"
            min={0}
            max={MAX_ANSWERS}
            step={1}
            value={answered}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampAnswers(Number(e.target.value));
              setAnswered(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
