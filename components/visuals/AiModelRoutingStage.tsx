"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_SHARE, HARD_STEP, OPUS_ONLY_PER_SOLVED, QUESTIONS_PER_DAY, ROUTED_FROM, CASCADE_FROM, sceneFor, usd4 } from "@/lib/visuals/ai-model-routing";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 100, y: 230 };
const ROUTER = { x: 345, y: 230, w: 56 };
const HAIKU = { x: 650, y: 120, w: 50 };
const OPUS = { x: 650, y: 380, w: 50 };
const PER_DAY = QUESTIONS_PER_DAY.toLocaleString("en-US");
const BAR_X = 40;
const BAR_MAX = 230;

type Pt = readonly [number, number];
/** The point on the edge of a cube, `r` away from its centre toward another point. */
function edge(from: Pt, toward: Pt, r: number): Pt {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round(from[0] + (dx / len) * r), Math.round(from[1] + (dy / len) * r)];
}
const mid = (a: Pt, b: Pt): Pt => [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];

/** A router that splits the questions between a cheap and a strong model, with a cascade check. */
export function AiModelRoutingStage({ step, reduced, onLive }: StageProps) {
  const [share, setShare] = useState(DEFAULT_SHARE);
  const scene = sceneFor(step, share);
  const routed = step >= ROUTED_FROM;
  const toHaiku = routed && scene.share > 0;
  const toOpus = step >= 3 && scene.share < 100;
  const cascade = step >= CASCADE_FROM;
  const hard = step >= HARD_STEP;
  const compare = step >= 5;

  const label = useBn(
    `Model routing: ${scene.share} % of ${QUESTIONS_PER_DAY} questions to Haiku, cost $${scene.dayUsd} a day`,
    `মডেল রাউটিং: ${QUESTIONS_PER_DAY}টি প্রশ্নের ${scene.share} % Haiku-তে, দৈনিক খরচ $${scene.dayUsd}`,
  );
  const group = useBn("Share to Haiku", "Haiku-তে ভাগ");
  const sliderLabel = useBn("Share of questions to Haiku, percent", "Haiku-তে যাওয়া প্রশ্নের ভাগ, শতাংশ");

  const laptopOut: Pt = [LAPTOP.x + 92, LAPTOP.y + 4];
  const routerIn: Pt = [ROUTER.x - ROUTER.w - 10, ROUTER.y];
  const routerC: Pt = [ROUTER.x, ROUTER.y];
  const haikuC: Pt = [HAIKU.x, HAIKU.y];
  const opusC: Pt = [OPUS.x, OPUS.y];
  const toHaikuA = edge(routerC, haikuC, ROUTER.w + 10);
  const toHaikuB = edge(haikuC, routerC, HAIKU.w + 10);
  const toOpusA = edge(routerC, opusC, ROUTER.w + 10);
  const toOpusB = edge(opusC, routerC, OPUS.w + 10);
  const checkA: Pt = [HAIKU.x, HAIKU.y + HAIKU.w * 1.155 + 12];
  const checkB: Pt = [OPUS.x, OPUS.y - OPUS.w * 1.155 - 12];
  const directA: Pt = [LAPTOP.x + 60, LAPTOP.y + 50];
  const directB = edge(opusC, [LAPTOP.x, LAPTOP.y + 150], OPUS.w + 10);
  const directPath = linkPath(directA, directB, 0.18);
  // The point half way along the curved direct link: (P0 + 2C + P2) / 4.
  const dcx = (directA[0] + directB[0]) / 2 - (directB[1] - directA[1]) * 0.18;
  const dcy = (directA[1] + directB[1]) / 2 + (directB[0] - directA[0]) * 0.18;
  const directMid: Pt = [Math.round((directA[0] + 2 * dcx + directB[0]) / 4), Math.round((directA[1] + 2 * dcy + directB[1]) / 4)];

  const pathIn = linkPath(laptopOut, routerIn, 0);
  const pathHaiku = linkPath(toHaikuA, toHaikuB, 0);
  const pathOpus = linkPath(toOpusA, toOpusB, 0);
  const pathCheck = linkPath(checkA, checkB, 0);
  const hm = mid(toHaikuA, toHaikuB);
  const om = mid(toOpusA, toOpusB);

  const opusBar = Math.round((BAR_MAX * OPUS_ONLY_PER_SOLVED) / OPUS_ONLY_PER_SOLVED);
  const routedBar = Math.max(4, Math.round((BAR_MAX * scene.perSolvedMicro) / OPUS_ONLY_PER_SOLVED));

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={ROUTER.x} y={ROUTER.y + ROUTER.w * 0.75} w={ROUTER.w * 1.55} active={step >= 1} />
        <Tile x={HAIKU.x} y={HAIKU.y + HAIKU.w * 0.75} w={HAIKU.w * 1.55} active={toHaiku} />
        <Tile x={OPUS.x} y={OPUS.y + OPUS.w * 0.75} w={OPUS.w * 1.55} active={step === 0 || toOpus} />

        {step === 0 ? (
          <g>
            <Link id="amr-link-direct" from={directA} to={directB} state="request" bend={0.18} />
            {!reduced ? <Traveller path={directPath} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={directMid[0]} y={directMid[1] + 22} en="100 % to Opus" bn="100 % Opus-এ" />
          </g>
        ) : (
          <g>
            <Link id="amr-link-in" from={laptopOut} to={routerIn} state="request" bend={0} />
            <Link id="amr-link-haiku" from={toHaikuA} to={toHaikuB} state={toHaiku ? "request" : "idle"} bend={0} />
            <Link id="amr-link-opus" from={toOpusA} to={toOpusB} state={toOpus ? "request" : "idle"} bend={0} />
            {!reduced && routed ? <Traveller path={pathIn} colour="#d0683a" /> : null}
            {!reduced && toHaiku ? <Traveller path={pathHaiku} colour="#d0683a" /> : null}
            {!reduced && toOpus ? <Traveller path={pathOpus} colour="#d0683a" /> : null}
            {routed ? <Pill className="dts-hop" x={hm[0]} y={hm[1] - 20} en={`${scene.share} % simple`} bn={`${scene.share} % সহজ`} /> : null}
            {step >= 3 ? <Pill className="dts-hop" x={om[0]} y={om[1] + 20} en={`${100 - scene.share} % hard`} bn={`${100 - scene.share} % কঠিন`} /> : null}
          </g>
        )}
        {cascade ? (
          <g>
            <Link id="amr-link-check" from={checkA} to={checkB} state="request" bend={0} />
            {!reduced && toHaiku ? <Traveller path={pathCheck} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={HAIKU.x} y={(checkA[1] + checkB[1]) / 2} en={`check fails · ${scene.failPct} %`} bn={`চেক ব্যর্থ · ${scene.failPct} %`} />
          </g>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en={`you · ${PER_DAY}/day`} bn={`আপনি · ${PER_DAY}/দিন`} tone="green" />

        <IsoCube x={ROUTER.x} y={ROUTER.y} w={ROUTER.w} tone="yellow" icon="hops" dim={step === 0} active={step >= 1} lines={[<SvgT key="a" en="Router" bn="রাউটার" />, <SvgT key="b" en="rules" bn="নিয়ম" />]} />
        {step >= 1 ? <Pill className="dts-hop" x={ROUTER.x} y={ROUTER.y - ROUTER.w * 1.155 - 18} en="type · length" bn="ধরন · দৈর্ঘ্য" /> : null}

        <IsoCube x={HAIKU.x} y={HAIKU.y} w={HAIKU.w} tone="green" icon="server" dim={!toHaiku} active={toHaiku} lines={[<SvgT key="a" en="Haiku 5.5" bn="Haiku 5.5" />, <SvgT key="b" en="cheap" bn="সস্তা" />]} />
        <Pill className="dts-hop" x={HAIKU.x} y={HAIKU.y - HAIKU.w * 1.155 - 18} en="from $0.10 / $0.50" bn="$0.10 / $0.50 থেকে" />

        <IsoCube x={OPUS.x} y={OPUS.y} w={OPUS.w} tone="violet" icon="server" active={step === 0 || toOpus} lines={[<SvgT key="a" en="Opus 5.5" bn="Opus 5.5" />, <SvgT key="b" en="strong" bn="শক্তিশালী" />]} />
        <Pill className="dts-hop" x={OPUS.x} y={OPUS.y + OPUS.w * 1.155 + 20} en="$4 / $20 per M tokens" bn="$4 / $20 প্রতি M টোকেন" />

        {compare ? (
          <g>
            <text x={BAR_X} y={372} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="cost per solved question" bn="প্রতি সমাধান হওয়া প্রশ্নের খরচ" />
            </text>
            <rect x={BAR_X} y={382} width={opusBar} height={22} rx={5} fill="#c7b5e6" stroke="#46413b" strokeWidth="1.5" />
            <text x={BAR_X + 8} y={398} fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={`all Opus ${usd4(OPUS_ONLY_PER_SOLVED)}`} bn={`সব Opus ${usd4(OPUS_ONLY_PER_SOLVED)}`} />
            </text>
            <rect x={BAR_X} y={414} width={routedBar} height={22} rx={5} fill={hard ? "#e8b08c" : "#a9d08a"} stroke="#46413b" strokeWidth="1.5" />
            <text x={BAR_X + routedBar + 8} y={430} fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={`routed ${usd4(scene.perSolvedMicro)}`} bn={`রাউটেড ${usd4(scene.perSolvedMicro)}`} />
            </text>
            <text x={BAR_X} y={458} fontSize="11" fill="#34302b">
              <SvgT en={hard ? "hard cases · example numbers" : "easy cases · example numbers"} bn={hard ? "কঠিন কেস · উদাহরণ সংখ্যা" : "সহজ কেস · উদাহরণ সংখ্যা"} />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span>
            <T en={`Share to Haiku · ${share} %`} bn={`Haiku-তে ভাগ · ${share} %`} />
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={10}
            value={share}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setShare(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
