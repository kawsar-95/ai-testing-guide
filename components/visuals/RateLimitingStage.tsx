"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BURST,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  MIN_LIMIT,
  refillSeconds,
  retryAfterSeconds,
  runBurst,
  sceneFor,
} from "@/lib/visuals/rate-limiting";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAST_STEP = 6;
const LAPTOP = { x: 105, y: 200 };
const BUCKET = { x: 400, y: 190, w: 62 };
const SERVER = { x: 690, y: 190, w: 52 };
const ROW_Y = 345;
const CELL_W = 44;
const CELL_GAP = 8;

/** The bucket, the burst, and the answers of the rate-limiting visual. */
export function RateLimitingStage({ step, reduced, onLive }: StageProps) {
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const live = step === LAST_STEP;
  const scene = sceneFor(step, live ? limit : DEFAULT_LIMIT);
  const run = runBurst(scene.limit);
  const transition = reduced ? undefined : "fill 340ms cubic-bezier(.2,.7,.2,1), stroke 340ms cubic-bezier(.2,.7,.2,1)";
  const empty = scene.tokens === 0;
  const passedNow = scene.results.some((r) => r === "ok");
  const rejectedNow = scene.results.some((r) => r === "429");

  const slotGap = Math.min(40, 300 / scene.limit);
  const slotX = (i: number) => 400 + (i - (scene.limit - 1) / 2) * slotGap;
  const cellsX0 = (800 - (BURST * CELL_W + (BURST - 1) * CELL_GAP)) / 2;

  const label = useBn(
    `Token bucket with ${scene.tokens} of ${scene.limit} tokens`,
    `${scene.limit}টির মধ্যে ${scene.tokens}টি টোকেন নিয়ে টোকেন বাকেট`,
  );
  const group = useBn("Limit per 5 minutes", "5 মিনিটে limit");
  const sliderLabel = useBn("Limit per 5 minutes", "5 মিনিটে limit");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [BUCKET.x - BUCKET.w - 10, BUCKET.y] as const;
  const a2 = [BUCKET.x + BUCKET.w + 10, BUCKET.y] as const;
  const b2 = [SERVER.x - SERVER.w - 10, SERVER.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={scene.burstHere} />
        <Tile x={BUCKET.x} y={BUCKET.y + BUCKET.w * 0.75} w={BUCKET.w * 1.55} active />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={passedNow} />

        <Link id="rl-link-in" from={a1} to={b1} state={scene.burstHere ? "request" : "idle"} bend={0} />
        <Link id="rl-link-out" from={a2} to={b2} state={passedNow ? "response" : "idle"} bend={0} />
        {!reduced && scene.burstHere ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && passedNow ? <Traveller path={path2} colour="#4f9a58" /> : null}
        {scene.burstHere ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 22} en={`${BURST} requests`} bn={`${BURST}টি request`} /> : null}
        {passedNow ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 22} en={`${run.passed} pass`} bn={`${run.passed}টি pass`} tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={scene.burstHere} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="client" bn="client" tone="green" />

        <IsoCube x={BUCKET.x} y={BUCKET.y} w={BUCKET.w} tone={empty ? "yellow" : "green"} icon="level" active lines={[<SvgT key="a" en="Bucket" bn="বাকেট" />, <SvgT key="b" en={`${scene.tokens} / ${scene.limit}`} bn={`${scene.tokens} / ${scene.limit}`} />]} />
        <Pill className="dts-hop" x={BUCKET.x} y={BUCKET.y - BUCKET.w * 1.155 - 18} en={`tokens ${scene.tokens} / ${scene.limit}`} bn={`টোকেন ${scene.tokens} / ${scene.limit}`} />

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone="violet" icon="server" dim={!passedNow} lines={[<SvgT key="a" en="API" bn="API" />, <SvgT key="b" en={passedNow ? "serves" : "idle"} bn={passedNow ? "সাড়া দেয়" : "অলস"} />]} />
        <Pill x={SERVER.x} y={SERVER.y + 108} en={passedNow ? "200 OK" : "waiting"} bn={passedNow ? "200 OK" : "অপেক্ষায়"} tone={passedNow ? "green" : "paper"} />
        {rejectedNow ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y + 130} en={`429 × ${run.rejected}`} bn={`429 × ${run.rejected}`} /> : null}

        {/* The tokens in the bucket */}
        <text x={400} y={ROW_Y - 30} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="tokens" bn="টোকেন" />
        </text>
        {Array.from({ length: scene.limit }, (_, i) => {
          const full = i < scene.tokens;
          return (
            <circle
              key={i}
              cx={slotX(i)}
              cy={ROW_Y}
              r={13}
              fill={full ? "#4f9a58" : "none"}
              stroke={full ? "#46413b" : "#c6bbac"}
              strokeWidth={1.5}
              strokeDasharray={full ? undefined : "4 4"}
              style={{ transition }}
            />
          );
        })}

        {/* The answers to the burst */}
        {scene.burstHere ? (
          <g>
            <text x={cellsX0} y={394} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="answers →" bn="উত্তর →" />
            </text>
            {Array.from({ length: BURST }, (_, i) => {
              const answer = scene.results[i];
              const fill = answer === "ok" ? "#4f9a58" : answer === "429" ? "#d0683a" : "none";
              const x = cellsX0 + i * (CELL_W + CELL_GAP);
              return (
                <g key={i}>
                  <rect x={x} y={402} width={CELL_W} height={32} rx={5} fill={fill} stroke={answer ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={answer ? undefined : "4 4"} style={{ transition }} />
                  {answer ? (
                    <text x={x + CELL_W / 2} y={423} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fffaf2">
                      {answer === "ok" ? "200" : "429"}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        ) : null}

        {/* The footer: Retry-After, the refill, or the result of the slider */}
        {step === 3 ? <Pill x={400} y={472} en={`Retry-After: ${retryAfterSeconds(DEFAULT_LIMIT)}`} bn={`Retry-After: ${retryAfterSeconds(DEFAULT_LIMIT)}`} /> : null}
        {step === 4 || step === 5 ? (
          <Pill x={400} y={472} en={`+${scene.tokens - run.tokensLeft} token after ${scene.waited} s`} bn={`${scene.waited} s পরে +${scene.tokens - run.tokensLeft} টোকেন`} tone="green" />
        ) : null}
        {live ? <Pill x={400} y={472} en={`${run.passed} pass, ${run.rejected} get 429`} bn={`${run.passed}টি pass, ${run.rejected}টি 429 পায়`} /> : null}
      </svg>
      {live ? (
        <div className="dts-controls" role="group" aria-label={group}>
          <label className="flex flex-col gap-1 text-sm">
            <span>
              <T en="Limit per 5 minutes" bn="5 মিনিটে limit" />: <strong>{limit}</strong>
            </span>
            <input
              type="range"
              min={MIN_LIMIT}
              max={MAX_LIMIT}
              step={1}
              value={limit}
              aria-label={sliderLabel}
              onChange={(e) => {
                const next = Number(e.target.value);
                setLimit(next);
                onLive(next);
              }}
              className="w-full"
            />
          </label>
          <ul className="m-0 mt-2 flex list-none flex-wrap justify-center gap-x-4 gap-y-1 p-0 text-sm">
            <li className="mb-0">
              <T en="Passed" bn="pass" />: <strong>{run.passed} / {BURST}</strong>
            </li>
            <li className="mb-0">
              <T en="429 answers" bn="429 উত্তর" />: <strong>{run.rejected} / {BURST}</strong>
            </li>
            <li className="mb-0">
              <T en="One token every" bn="একটি টোকেন ফেরে প্রতি" />: <strong>{refillSeconds(limit)} s</strong>
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
