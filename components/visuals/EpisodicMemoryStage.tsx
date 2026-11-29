"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ageOf, clampDays, DEFAULT_DAYS, EPISODES, existing, K, MAX_DAYS, partsOf, promptIds, ranked, savedCount, savedIds, SCORE_STEP, type EpisodeId } from "@/lib/visuals/episodic-memory";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 190 };
const LOG = { x: 400, y: 190, w: 62 };
const AGENT = { x: 690, y: 190, w: 52 };

const NAME: Record<EpisodeId, { en: string; bn: string }> = {
  fixedWait: { en: "Mon · fixed wait", bn: "সোম · fixed wait" },
  networkWait: { en: "Mon · network wait", bn: "সোম · network wait" },
  otherFile: { en: "Wed · other file", bn: "বুধ · অন্য file" },
};
const OUTCOME: Record<EpisodeId, { en: string; bn: string }> = {
  fixedWait: { en: "failed ✗", bn: "ব্যর্থ ✗" },
  networkWait: { en: "passed ✓", bn: "সফল ✓" },
  otherFile: { en: "example", bn: "নমুনা" },
};

const ROW_Y = [352, 392, 432];
const BAR_X = 212;
const SCALE = 150;
const BAR_H = 22;
const COLOURS = { relevance: "#7fa9d6", recency: "#4f9a58", importance: "#e0b040" };

/** The diary: episodes are written to a log, scored, and the top one goes into the prompt. */
export function EpisodicMemoryStage({ step, reduced, onLive }: StageProps) {
  const [days, setDays] = useState(DEFAULT_DAYS);
  const saved = savedCount(step);
  const present = existing(step);
  const savedNow = savedIds(step);
  const scored = step >= SCORE_STEP;
  const inPrompt = promptIds(step, days);
  const order = ranked(step, days);
  const winner = inPrompt[0];

  const label = useBn(
    `Episode log with ${saved} episodes, scored and sent to the agent prompt, Monday episodes ${days} days old`,
    `${saved}টা এপিসোডসহ episode log, স্কোর দেওয়া হয়ে প্রম্পটে যায়, সোমবারের এপিসোড ${days} দিনের পুরোনো`,
  );
  const group = useBn("Age of the episodes", "এপিসোডের বয়স");
  const sliderLabel = useBn("Days since the Monday episodes", "সোমবারের এপিসোডের পর কত দিন");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [LOG.x - LOG.w - 10, LOG.y] as const;
  const a2 = [LOG.x + LOG.w + 10, LOG.y] as const;
  const b2 = [AGENT.x - AGENT.w - 10, AGENT.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const writeActive = step <= 2;
  const recallActive = step >= 5;
  const mid1 = (a1[0] + b1[0]) / 2;
  const mid2 = (a2[0] + b2[0]) / 2;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={writeActive} />
        <Tile x={LOG.x} y={LOG.y + LOG.w * 0.75} w={LOG.w * 1.55} active={saved > 0} />
        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.55} active={recallActive} />

        <Link id="em-link-write" from={a1} to={b1} state={writeActive ? "request" : "idle"} bend={0} />
        <Link id="em-link-recall" from={a2} to={b2} state={recallActive ? "response" : "idle"} bend={0} />
        {!reduced && writeActive ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && recallActive ? <Traveller path={path2} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={mid1} y={a1[1] - 22} en="write" bn="লেখা" />
        <Pill className="dts-hop" x={mid2} y={a2[1] - 22} en="recall" bn="মনে করা" tone={recallActive ? "green" : "paper"} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={writeActive} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="tester" bn="টেস্টার" tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={LAPTOP.x + 20} y={LAPTOP.y - 92} en="checkout.spec.ts" bn="checkout.spec.ts" /> : null}
        {step === 1 ? <Pill className="dts-hop" x={LAPTOP.x + 20} y={LAPTOP.y - 92} en="network wait ✓" bn="network wait ✓" tone="green" /> : null}
        {step >= 3 ? <Pill className="dts-hop" x={LAPTOP.x + 20} y={LAPTOP.y - 92} en="cart.spec.ts flaky" bn="cart.spec.ts flaky" /> : null}

        <IsoCube x={LOG.x} y={LOG.y} w={LOG.w} tone="yellow" icon="db" active={saved > 0} dim={saved === 0} lines={[<SvgT key="a" en="Episode log" bn="এপিসোড লগ" />]} />
        <Pill className="dts-hop" x={LOG.x} y={LOG.y - LOG.w * 1.155 - 18} en={`episodes · ${saved}`} bn={`এপিসোড · ${saved}`} />

        <IsoCube x={AGENT.x} y={AGENT.y} w={AGENT.w} tone="violet" icon="server" active={recallActive} dim={step < 3} lines={[<SvgT key="a" en="Agent" bn="এজেন্ট" />, <SvgT key="b" en="prompt" bn="প্রম্পট" />]} />
        <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - AGENT.w * 1.155 - 18} en={`in prompt · ${inPrompt.length} / ${K}`} bn={`প্রম্পটে · ${inPrompt.length} / ${K}`} tone={winner ? "green" : "paper"} />
        {winner ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y + 108} en={NAME[winner].en} bn={NAME[winner].bn} tone="green" /> : null}

        {/* One row for each episode: a status before scoring, a stacked score bar after. */}
        <text x={40} y={322} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="score = relevance + recency + importance" bn="স্কোর = relevance + recency + importance" />
        </text>
        {EPISODES.map((e, i) => {
          const y = ROW_Y[i] ?? 0;
          const here = present.includes(e.id);
          const isSaved = savedNow.includes(e.id);
          const parts = partsOf(e.id, days);
          const isWinner = scored && winner === e.id;
          const place = order.indexOf(e.id) + 1;
          const rel = parts.relevance * SCALE;
          const rec = parts.recency * SCALE;
          const imp = parts.importance * SCALE;
          const tr = reduced ? undefined : { transition: "width 300ms ease, x 300ms ease" };
          return (
            <g key={e.id} opacity={here ? 1 : 0.35}>
              <text x={40} y={y + 5} fontSize="13" fontWeight="700" fill="#1d1b18">
                <SvgT en={NAME[e.id].en} bn={NAME[e.id].bn} />
              </text>
              {scored && here ? (
                <g>
                  <rect x={BAR_X} y={y - BAR_H / 2} width={rel} height={BAR_H} fill={COLOURS.relevance} stroke="#46413b" strokeWidth="1.5" style={tr} />
                  <rect x={BAR_X + rel} y={y - BAR_H / 2} width={rec} height={BAR_H} fill={COLOURS.recency} stroke="#46413b" strokeWidth="1.5" style={tr} />
                  <rect x={BAR_X + rel + rec} y={y - BAR_H / 2} width={imp} height={BAR_H} fill={COLOURS.importance} stroke="#46413b" strokeWidth="1.5" style={tr} />
                  {isWinner ? <rect x={BAR_X - 4} y={y - BAR_H / 2 - 4} width={rel + rec + imp + 8} height={BAR_H + 8} rx="4" fill="none" stroke="#d0683a" strokeWidth="3" /> : null}
                  <text x={BAR_X + rel + rec + imp + 12} y={y + 5} fontSize="13" fontWeight="800" fill="#1d1b18">
                    {parts.score.toFixed(2)}
                  </text>
                  <text x={BAR_X + rel + rec + imp + 62} y={y + 5} fontSize="12" fill="#34302b">
                    <SvgT en={isWinner ? "→ prompt" : `#${place} · ${ageOf(e.id, days)} d`} bn={isWinner ? "→ প্রম্পট" : `#${place} · ${ageOf(e.id, days)} d`} />
                  </text>
                </g>
              ) : here ? (
                <text x={BAR_X} y={y + 5} fontSize="12" fill="#34302b">
                  <SvgT en={`${OUTCOME[e.id].en}${isSaved ? " · saved" : ""}`} bn={`${OUTCOME[e.id].bn}${isSaved ? " · সেভ হয়েছে" : ""}`} />
                </text>
              ) : (
                <text x={BAR_X} y={y + 5} fontSize="12" fill="#8a8073">
                  <SvgT en="not yet" bn="এখনো না" />
                </text>
              )}
            </g>
          );
        })}
        <g fontSize="12" fill="#34302b">
          <rect x={212} y={462} width={12} height={12} fill={COLOURS.relevance} stroke="#46413b" />
          <text x={230} y={473}><SvgT en="relevance" bn="relevance" /></text>
          <rect x={330} y={462} width={12} height={12} fill={COLOURS.recency} stroke="#46413b" />
          <text x={348} y={473}><SvgT en="recency" bn="recency" /></text>
          <rect x={430} y={462} width={12} height={12} fill={COLOURS.importance} stroke="#46413b" />
          <text x={448} y={473}><SvgT en="importance" bn="importance" /></text>
          <text x={560} y={473}><SvgT en="example numbers" bn="নমুনা সংখ্যা" /></text>
        </g>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="mb-0 flex items-center justify-between gap-3 text-sm">
          <span>
            <T en="Monday episodes are" bn="সোমবারের এপিসোড" /> <strong>{days} <T en="days old" bn="দিনের পুরোনো" /></strong>
          </span>
          <span>
            <T en="Prompt slot" bn="প্রম্পটের জায়গা" />: <strong>{winner ? <T en={NAME[winner].en} bn={NAME[winner].bn} /> : "–"}</strong>
          </span>
        </label>
        <input
          type="range"
          min={0}
          max={MAX_DAYS}
          step={1}
          value={days}
          aria-label={sliderLabel}
          onChange={(e) => {
            const v = clampDays(Number(e.target.value));
            setDays(v);
            onLive(v);
          }}
          className="mt-2 w-full"
          style={{ accentColor: "#d0683a" }}
        />
      </div>
    </div>
  );
}
