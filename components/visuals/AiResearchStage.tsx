"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  KEY_FACTS,
  MAX_USES_DEFAULT,
  MAX_USES_MAX,
  MAX_USES_MIN,
  PAGES_PER_SEARCH,
  SEARCHES_NEEDED,
  capBites,
  citedCount,
  clampMaxUses,
  factsMissing,
  isCited,
  pagesAt,
  poisonedCard,
  poisonedSeen,
  searchesAt,
  searchesRun,
} from "@/lib/visuals/ai-research";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 400 };
const MODEL = { x: 340, y: 290, w: 56 };
const SEARCH = { x: 620, y: 150, w: 52 };
const GRID = { x: [580, 680] as const, y: [330, 382, 434] as const };

const LAPTOP_C: readonly [number, number] = [LAPTOP.x, LAPTOP.y - 20];
const MODEL_C: readonly [number, number] = [MODEL.x, MODEL.y];
const SEARCH_C: readonly [number, number] = [SEARCH.x, SEARCH.y];

/** A point on the edge of a shape, not in its middle. */
function anchor(c: readonly [number, number], r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((c[0] + (dx / len) * r) * 100) / 100, Math.round((c[1] + (dy / len) * r) * 100) / 100];
}

type Note = { en: string; bn: string };

/** What the model says at this step. */
function modelNote(step: number, max: number): Note | null {
  if (step === 1) return { en: "writes query 1", bn: "কোয়েরি 1 লেখে" };
  if (step === 2) return { en: "reads pages", bn: "পেজ পড়ে" };
  if (step === 3) return { en: "needs more", bn: "আরও দরকার" };
  if (step === 4) return { en: "writes query 2", bn: "কোয়েরি 2 লেখে" };
  if (step === 5) return capBites(max) ? { en: "max_uses reached", bn: "max_uses শেষ" } : { en: "question covered", bn: "প্রশ্ন পূর্ণ" };
  if (step === 6) {
    const missing = factsMissing(max);
    return missing > 0 ? { en: `gap: ${missing} fact${missing > 1 ? "s" : ""} missing`, bn: `ফাঁক: ${missing} তথ্য নেই` } : { en: `all ${KEY_FACTS} facts`, bn: `সব ${KEY_FACTS} তথ্য` };
  }
  if (step >= 7) {
    return poisonedSeen(max) ? { en: `steered by page ${poisonedCard() + 1}`, bn: `পেজ ${poisonedCard() + 1} দ্বারা চালিত` } : { en: "poison never read", bn: "বিষ পড়া হয়নি" };
  }
  return null;
}

/** One source page: a small card with a trust flag. */
function PageCard({ x, y, index, state, cited, flag }: { x: number; y: number; index: number; state: "page" | "ghost"; cited: boolean; flag: "none" | "ok" | "bad" }) {
  const ghost = state === "ghost";
  const bad = flag === "bad";
  return (
    <g opacity={ghost ? 0.55 : 1}>
      {ghost ? null : <rect x={x - 44 + 1.5} y={y - 17 + 2.5} width={88} height={34} rx={8} fill="#1d1b18" />}
      <rect x={x - 44} y={y - 17} width={88} height={34} rx={8} fill={bad ? "#f9d9c6" : "#fffaf2"} stroke={bad ? "#d0683a" : "#1d1b18"} strokeWidth={bad ? 3 : 2} strokeDasharray={ghost ? "5 5" : undefined} />
      {ghost ? (
        <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill="#46413b">
          <SvgT en="not run" bn="চলেনি" />
        </text>
      ) : (
        <>
          <Glyph name="steps" x={x - 28} y={y} size={15} />
          <text x={x + 2} y={y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="#1d1b18">
            <SvgT en={`page ${index + 1}`} bn={`পেজ ${index + 1}`} />
          </text>
          {flag === "ok" ? <Glyph name="tick" x={x + 32} y={y} size={15} colour="#4f9a58" /> : null}
          {bad ? (
            <text x={x + 32} y={y + 5} textAnchor="middle" fontSize={16} fontWeight={800} fill="#d0683a">
              <SvgT en="!" bn="!" />
            </text>
          ) : null}
          {cited ? (
            <g>
              <circle cx={x - 44} cy={y - 17} r={9} fill="#d0683a" stroke="#1d1b18" strokeWidth={1.5} />
              <text x={x - 44} y={y - 13} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fffaf2">
                <SvgT en={`${Math.floor(index / PAGES_PER_SEARCH) + 1}`} bn={`${Math.floor(index / PAGES_PER_SEARCH) + 1}`} />
              </text>
            </g>
          ) : null}
        </>
      )}
    </g>
  );
}

/** The search loop, with a slider for the max_uses cap. */
export function AiResearchStage({ step, reduced, onLive }: StageProps) {
  const [max, setMax] = useState(MAX_USES_DEFAULT);
  const used = searchesAt(step, max);
  const pages = pagesAt(step, max);
  const run = searchesRun(max);
  const answeredNow = step >= 6;
  const checking = step >= 7;
  const label = useBn("A search loop: question, model, search engine and source pages, with a cap on searches", "একটা সার্চ লুপ: প্রশ্ন, মডেল, search engine আর সোর্স পেজ, সার্চের ওপর সীমাসহ");
  const group = useBn("Search cap", "সার্চের সীমা");
  const sliderLabel = useBn("max_uses, the most searches in a turn", "max_uses, এক turn-এ সর্বোচ্চ সার্চ");

  const a1 = anchor(LAPTOP_C, 62, MODEL_C);
  const b1 = anchor(MODEL_C, 68, LAPTOP_C);
  const a2 = anchor(MODEL_C, 68, SEARCH_C);
  const b2 = anchor(SEARCH_C, 62, MODEL_C);
  const a3: readonly [number, number] = [SEARCH.x, SEARCH.y + SEARCH.w * 1.155 + 4];
  const b3: readonly [number, number] = [GRID.x[0] + 40, GRID.y[0] - 30];
  const mid1: readonly [number, number] = [Math.round(((a1[0] + b1[0]) / 2 + (b1[1] - a1[1]) * -0.09) * 100) / 100, Math.round(((a1[1] + b1[1]) / 2 + (b1[0] - a1[0]) * 0.09) * 100) / 100];
  const mid2: readonly [number, number] = [Math.round(((a2[0] + b2[0]) / 2 + (b2[1] - a2[1]) * -0.09) * 100) / 100, Math.round(((a2[1] + b2[1]) / 2 + (b2[0] - a2[0]) * 0.09) * 100) / 100];

  const newSearch = step === 1 || step === 4 || (step === 5 && searchesAt(5, max) > searchesAt(4, max));
  const returning = step === 2 || step === 3;
  const l1State = step < 1 ? "idle" : answeredNow ? "response" : "request";
  const l2State = step < 1 ? "idle" : newSearch ? "request" : returning || answeredNow ? "response" : step === 5 ? "skipped" : "idle";
  const l3State = pages > 0 ? "response" : "idle";
  const note = modelNote(step, max);
  const queryNo = Math.max(1, used);
  const cited = citedCount(max);

  const cards: { r: number; c: number; index: number }[] = [];
  for (let r = 0; r < SEARCHES_NEEDED; r++) for (let c = 0; c < PAGES_PER_SEARCH; c++) cards.push({ r, c, index: r * PAGES_PER_SEARCH + c });

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0 || answeredNow} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75 + 10} w={MODEL.w * 1.55} active={step === 3 || step === 6} />
        <Tile x={SEARCH.x} y={SEARCH.y + SEARCH.w * 0.75} w={SEARCH.w * 1.55} active={step === 2 || newSearch} />
        <Tile x={630} y={388} w={150} active={returning || newSearch} />

        <Link id="air-link-question" from={a1} to={b1} state={l1State} />
        <Link id="air-link-query" from={a2} to={b2} state={l2State} />
        <Link id="air-link-pages" from={a3} to={b3} state={l3State} bend={0} />
        {!reduced && answeredNow && step === 6 ? <Traveller path={linkPath(a1, b1)} reverse colour="#4f9a58" /> : null}
        {!reduced && step === 0 ? <Traveller path={linkPath(a1, b1)} /> : null}
        {!reduced && newSearch ? <Traveller path={linkPath(a2, b2)} /> : null}
        {!reduced && returning ? <Traveller path={linkPath(a2, b2)} reverse colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={mid1[0]} y={mid1[1]} en={answeredNow ? "answer" : "question"} bn={answeredNow ? "উত্তর" : "প্রশ্ন"} />
        {step >= 1 ? <Pill className="dts-hop" x={mid2[0]} y={mid2[1]} en={`query ${queryNo}`} bn={`কোয়েরি ${queryNo}`} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || answeredNow} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · tester" bn="আপনি · টেস্টার" tone="green" />
        {answeredNow ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 100} en={`answer · ${cited} cite${cited > 1 ? "s" : ""}`} bn={`উত্তর · ${cited} cite`} tone="green" /> : null}
        {step === 0 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 100} en={`question · ${KEY_FACTS} facts`} bn={`প্রশ্ন · ${KEY_FACTS} তথ্য`} /> : null}

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="server" active={step === 3 || step === 4 || step === 6} dim={step < 1} lines={[<SvgT key="m" en="Model" bn="মডেল" />]} />
        {note ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en={note.en} bn={note.bn} tone={step >= 7 && poisonedSeen(max) ? "paper" : "green"} /> : null}

        <IsoCube x={SEARCH.x} y={SEARCH.y} w={SEARCH.w} tone="blue" icon="globe" active={step === 2 || newSearch} dim={step < 1} lines={[<SvgT key="s1" en="Search" bn="সার্চ" />, <SvgT key="s2" en="engine" bn="ইঞ্জিন" />]} />
        {step >= 1 ? <Pill className="dts-hop" x={SEARCH.x} y={SEARCH.y - SEARCH.w * 1.155 - 18} en={`max_uses ${max}`} bn={`max_uses ${max}`} tone={step >= 5 && capBites(max) ? "paper" : "green"} /> : null}

        {cards.map(({ r, c, index }) => {
          const shown = index < pages;
          const ghost = step >= 5 && r >= run;
          if (!shown && !ghost) return null;
          const bad = checking && index === poisonedCard() && poisonedSeen(max);
          const citedCard = answeredNow && isCited(index, max);
          const flag = ghost ? "none" : bad ? "bad" : checking && citedCard ? "ok" : "none";
          return <PageCard key={index} x={GRID.x[c]} y={GRID.y[r]} index={index} state={ghost ? "ghost" : "page"} cited={citedCard} flag={flag} />;
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Cap: max_uses" bn="সীমা: max_uses" />
          </span>
          <input
            type="range"
            min={MAX_USES_MIN}
            max={MAX_USES_MAX}
            step={1}
            value={max}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampMaxUses(Number(e.target.value));
              setMax(next);
              onLive(next);
            }}
          />
          <strong>{max}</strong>
        </label>
      </div>
    </div>
  );
}
