"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { chainReached, fixCost, foundFor, LAST_STAGE, ORIGIN, STAGES } from "@/lib/visuals/fundamentals-defects-principles";
import type { IconName } from "./icons";
import { Glyph, IsoCube, IsoDefs, Link, Pill, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const W = 38;
const H = W * 1.155;
const ICONS: readonly IconName[] = ["steps", "level", "server", "tick", "globe"];
const TONES: readonly Tone[] = ["violet", "blue", "yellow", "green", "blue"];
const POS = STAGES.map((_, i) => ({ x: 100 + 150 * i, y: 330 - 35 * i }));
const BAR_UNIT = 4;

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(from: number, to: number): readonly [number, number] {
  const a = POS[from];
  const b = POS[to];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((a.x + (dx / len) * (W + 10)) * 100) / 100, Math.round((a.y + (dy / len) * (W + 10)) * 100) / 100];
}

function note(step: number, found: number): { en: string; bn: string } | null {
  if (step >= 5) return { en: "failure: user sees it", bn: "failure: ব্যবহারকারী দেখে" };
  if (step >= 3) {
    if (found <= 1) return { en: "fix: minutes", bn: "ঠিক করা: মিনিট" };
    if (found === LAST_STAGE) return { en: "rewrite + rollback", bn: "rewrite + rollback" };
    return { en: "fix costs more", bn: "ঠিক করতে বেশি খরচ" };
  }
  return null;
}

/** A timeline of five stages, a defect that travels along it, and cost bars that grow with the stage where it is found. */
export function FundamentalsDefectsPrinciplesStage({ step, reduced, onLive }: StageProps) {
  const [slid, setSlid] = useState(1);
  const found = foundFor(step, slid);
  const reachedChain = chainReached(step);
  const label = useBn("Timeline from requirements to release with a defect and the cost to fix it", "চাহিদা থেকে রিলিজ পর্যন্ত টাইমলাইন, একটা ডিফেক্ট আর তা ঠিক করার খরচ");
  const sliderLabel = useBn("Stage where the defect is found", "যে ধাপে ডিফেক্ট ধরা পড়ে");
  const groupLabel = useBn("Where the defect is found", "ডিফেক্ট কোথায় ধরা পড়ে");
  const stageNames = STAGES.map((s) => s.name);
  const text = note(step, found);
  const spreadTo = step <= 0 ? -1 : step === 1 ? ORIGIN : found;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {POS.map((p, i) => (
          <Tile key={STAGES[i].id} x={p.x} y={p.y + W * 0.75} w={W * 1.55} active={i === (step <= 1 ? ORIGIN : found)} />
        ))}

        {POS.slice(1).map((p, k) => {
          const i = k + 1;
          const a = anchor(k, i);
          const b = anchor(i, k);
          const infected = step >= 2 && k < found;
          const path = linkPath(a, b);
          return (
            <g key={STAGES[i].id}>
              <Link id={`defects-link-${STAGES[i].id}`} from={a} to={b} state={infected ? "request" : "idle"} />
              {!reduced && infected && (step === 2 || step >= 5) ? <Traveller path={path} colour="#d0683a" /> : null}
            </g>
          );
        })}

        <g>
          <Pill x={60} y={30} en="Error" bn="ভুল" tone={reachedChain >= 1 ? "green" : "paper"} />
          <path d="M94 30H122" stroke="#46413b" strokeWidth="2" fill="none" markerEnd="url(#dts-arrow-faint)" />
          <Pill x={160} y={30} en="Defect" bn="ডিফেক্ট" tone={reachedChain >= 2 ? "green" : "paper"} />
          <path d="M198 30H228" stroke="#46413b" strokeWidth="2" fill="none" markerEnd="url(#dts-arrow-faint)" />
          <Pill x={270} y={30} en="Failure" bn="ব্যর্থতা" tone={reachedChain >= 3 ? "green" : "paper"} />
        </g>

        {POS.map((p, i) => {
          const dim = step >= 2 && i > found;
          const carried = step >= 1 && i <= spreadTo && !(step >= 3 && step < 5 && i === found);
          const fixedHere = step >= 3 && step < 5 && i === found;
          const showBar = step >= 4 || (step === 3 && i === found);
          const cost = fixCost(i);
          const barH = BAR_UNIT * cost;
          const base = p.y - H - 10;
          const current = i === found;
          return (
            <g key={STAGES[i].id}>
              <IsoCube x={p.x} y={p.y} w={W} tone={TONES[i]} icon={ICONS[i]} active={i === (step <= 1 ? ORIGIN : found)} dim={dim} lines={[]} />
              {carried ? (
                <g>
                  <circle cx={p.x - W + 4} cy={p.y - H / 2 - 2} r="11" fill="#d0683a" stroke="#1d1b18" strokeWidth="2" />
                  <path d={`M${p.x - W + 4} ${p.y - H / 2 - 8}V${p.y - H / 2 - 1}M${p.x - W + 4} ${p.y - H / 2 + 2.5}v.01`} stroke="#fffaf2" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                </g>
              ) : null}
              {fixedHere ? (
                <g>
                  <circle cx={p.x - W + 4} cy={p.y - H / 2 - 2} r="11" fill="#cfe3b2" stroke="#1d1b18" strokeWidth="2" />
                  <Glyph name="tick" x={p.x - W + 4} y={p.y - H / 2 - 2} size={14} />
                </g>
              ) : null}
              {showBar ? (
                <g>
                  <rect x={p.x - 12} y={base - barH} width="24" height={barH} rx="3" fill={current ? "#d0683a" : "#e3d8c8"} stroke="#1d1b18" strokeWidth="2" />
                  <text x={p.x} y={base - barH - 7} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">{`×${cost}`}</text>
                </g>
              ) : null}
              <Pill x={p.x} y={p.y + H + 22} en={stageNames[i].en} bn={stageNames[i].bn} tone={current && step >= 2 ? "green" : "paper"} />
              {text && i === found ? <Pill className="dts-hop" x={p.x} y={p.y + H + 54} en={text.en} bn={text.bn} tone={step >= 5 ? "paper" : "green"} /> : null}
            </g>
          );
        })}

        {step === 0 ? <PersonMark x={POS[0].x - W - 24} y={POS[0].y} /> : null}
        {step === 1 ? <Pill className="dts-hop" x={POS[0].x} y={POS[0].y + H + 54} en="defect: limit 10,000" bn="ডিফেক্ট: সীমা 10,000" /> : null}
        {step === 0 ? <Pill className="dts-hop" x={POS[0].x} y={POS[0].y + H + 54} en="error: misread limit" bn="ভুল: সীমা ভুল পড়া" /> : null}
        {step === 2 ? <Pill className="dts-hop" x={POS[found].x} y={POS[found].y + H + 54} en="missed so far" bn="এখনো ধরা পড়েনি" /> : null}
        {step >= 5 ? <PersonMark x={POS[LAST_STAGE].x + W + 24} y={POS[LAST_STAGE].y} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <label className="dts-slider">
          <span>
            <T en="Found at: " bn="ধরা পড়ল: " />
            <T en={stageNames[found].en} bn={stageNames[found].bn} />
          </span>
          <input
            type="range"
            min={0}
            max={LAST_STAGE}
            step={1}
            value={slid}
            aria-label={sliderLabel}
            onChange={(event) => {
              const next = Number(event.target.value);
              setSlid(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}

function PersonMark({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="19" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
      <Glyph name="user" x={x} y={y} size={22} />
    </g>
  );
}
