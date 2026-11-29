"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BUDGET_CENTS, DEFAULT_MAX_TURNS, HOOK_CAP, MAX_TURNS_SLIDER, MIN_TURNS, clampTurns, money, sceneFor, type Exit } from "@/lib/visuals/ai-agents-stop-check";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type P = readonly [number, number];

const LOOP = { x: 170, y: 235, w: 62 };
const HOOK = { x: 410, y: 120, w: 34 };
const DONE = { x: 650, y: 90, w: 46 };
const LIMIT = { x: 650, y: 245, w: 46 };
const BUDGET = { x: 650, y: 400, w: 46 };

const CELL_W = 14;
const CELL_GAP = 2;
const BAR_X = 30;
const BAR_Y = 418;

/** A link starts or ends on the edge of a cube, not in its middle. */
function anchor(c: P, r: number, toward: P): P {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((c[0] + (dx / len) * r) * 100) / 100, Math.round((c[1] + (dy / len) * r) * 100) / 100];
}

const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const cubeBottom = (y: number, w: number) => y + w * 1.155 + 22;

type LinkState = "idle" | "request" | "response" | "skipped";

/** One run of the loop with a turn counter, three exits and a Stop hook on the done path. */
export function AiAgentsStopCheckStage({ step, reduced, onLive }: StageProps) {
  const [maxTurns, setMaxTurns] = useState(DEFAULT_MAX_TURNS);
  const scene = sceneFor(step, maxTurns);
  const exit: Exit | null = scene.exit;
  const runNo = scene.run === "run1" ? 1 : scene.run === "run2" ? 2 : 3;
  const cells = Math.min(maxTurns, MAX_TURNS_SLIDER);
  const toolTurnsShown = exit === "success" ? scene.turns - 1 : scene.turns;
  const noRoom = exit === "error_max_turns" && scene.run === "run1";

  const label = useBn(
    `Agent loop, max_turns ${maxTurns}, turn ${scene.turns}, exit ${exit ?? "none yet"}`,
    `এজেন্ট লুপ, max_turns ${maxTurns}, টার্ন ${scene.turns}, বের হওয়া ${exit ?? "এখনো নয়"}`,
  );
  const group = useBn("Turn cap", "টার্নের সীমা");
  const sliderLabel = useBn("max_turns, from 1 to 30", "max_turns, 1 থেকে 30");

  const centre = { loop: [LOOP.x, LOOP.y] as P, hook: [HOOK.x, HOOK.y] as P, done: [DONE.x, DONE.y] as P, limit: [LIMIT.x, LIMIT.y] as P, budget: [BUDGET.x, BUDGET.y] as P };
  const r = (w: number) => w + 12;
  const lh1 = anchor(centre.loop, r(LOOP.w), centre.hook);
  const lh2 = anchor(centre.hook, r(HOOK.w), centre.loop);
  const hd1 = anchor(centre.hook, r(HOOK.w), centre.done);
  const hd2 = anchor(centre.done, r(DONE.w), centre.hook);
  const ll1 = anchor(centre.loop, r(LOOP.w), centre.limit);
  const ll2 = anchor(centre.limit, r(LIMIT.w), centre.loop);
  const lb1 = anchor(centre.loop, r(LOOP.w), centre.budget);
  const lb2 = anchor(centre.budget, r(BUDGET.w), centre.loop);

  const hookBlocking = scene.hookStep && scene.hookReached && step < 7;
  const succeeded = exit === "success";
  const loopHook: LinkState = succeeded ? "response" : hookBlocking ? "request" : "idle";
  const hookDone: LinkState = succeeded ? "response" : "idle";
  const toLimit: LinkState = exit === "error_max_turns" ? "request" : exit ? "skipped" : "idle";
  const toBudget: LinkState = exit === "error_max_budget_usd" ? "request" : exit ? "skipped" : "idle";

  const p = {
    lh: linkPath(lh1, lh2, 0),
    hd: linkPath(hd1, hd2, 0),
    ll: linkPath(ll1, ll2, 0),
    lb: linkPath(lb1, lb2, 0),
  };
  const dim = (which: Exit) => step > 0 && exit !== which;
  const midHd = mid(hd1, hd2);
  const midLl = mid(ll1, ll2);
  const midLb = mid(lb1, lb2);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LOOP.x} y={LOOP.y + LOOP.w * 0.75} w={LOOP.w * 1.55} active={step > 0} />
        <Tile x={HOOK.x} y={HOOK.y + HOOK.w * 0.75} w={HOOK.w * 1.55} active={hookBlocking} />
        <Tile x={DONE.x} y={DONE.y + DONE.w * 0.75} w={DONE.w * 1.55} active={succeeded} />
        <Tile x={LIMIT.x} y={LIMIT.y + LIMIT.w * 0.75} w={LIMIT.w * 1.55} active={exit === "error_max_turns"} />
        <Tile x={BUDGET.x} y={BUDGET.y + BUDGET.w * 0.75} w={BUDGET.w * 1.55} active={exit === "error_max_budget_usd"} />

        <Link id="sc-link-lh" from={lh1} to={lh2} state={loopHook} bend={0} />
        <Link id="sc-link-hd" from={hd1} to={hd2} state={hookDone} bend={0} />
        <Link id="sc-link-ll" from={ll1} to={ll2} state={toLimit} bend={0} />
        <Link id="sc-link-lb" from={lb1} to={lb2} state={toBudget} bend={0} />
        {!reduced && loopHook !== "idle" ? <Traveller path={p.lh} colour={succeeded ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && hookDone === "response" ? <Traveller path={p.hd} colour="#4f9a58" /> : null}
        {!reduced && toLimit === "request" ? <Traveller path={p.ll} colour="#d0683a" /> : null}
        {!reduced && toBudget === "request" ? <Traveller path={p.lb} colour="#d0683a" /> : null}
        {succeeded ? <Pill className="dts-hop" x={midHd[0]} y={midHd[1] - 2} en="no tool call" bn="tool call নেই" tone="green" /> : null}
        {toLimit === "request" ? <Pill className="dts-hop" x={midLl[0]} y={midLl[1]} en="cap hit" bn="সীমায় পৌঁছাল" /> : null}
        {toBudget === "request" ? <Pill className="dts-hop" x={midLb[0]} y={midLb[1]} en={`${money(scene.cents)} > ${money(BUDGET_CENTS)}`} bn={`${money(scene.cents)} > ${money(BUDGET_CENTS)}`} /> : null}

        <IsoCube x={LOOP.x} y={LOOP.y} w={LOOP.w} tone="yellow" icon="steps" active={step > 0} lines={[<SvgT key="a" en="Agent" bn="এজেন্ট" />, <SvgT key="b" en="loop" bn="লুপ" />]} />
        {scene.run ? <Pill className="dts-hop" x={LOOP.x} y={LOOP.y - LOOP.w * 1.155 - 48} en={`Run ${runNo}`} bn={`রান ${runNo}`} tone="green" /> : null}
        <Pill className="dts-hop" x={LOOP.x} y={LOOP.y - LOOP.w * 1.155 - 18} en={`turn ${scene.turns} / ${maxTurns}`} bn={`টার্ন ${scene.turns} / ${maxTurns}`} />
        {scene.run ? <Pill className="dts-hop" x={LOOP.x} y={cubeBottom(LOOP.y, LOOP.w)} en={`spent ${money(scene.cents)}`} bn={`খরচ ${money(scene.cents)}`} /> : null}
        {exit ? <Pill className="dts-hop" x={LOOP.x} y={cubeBottom(LOOP.y, LOOP.w) + 32} en={succeeded ? "final answer" : "no final answer"} bn={succeeded ? "চূড়ান্ত উত্তর" : "চূড়ান্ত উত্তর নেই"} tone={succeeded ? "green" : "paper"} /> : null}

        <IsoCube x={HOOK.x} y={HOOK.y} w={HOOK.w} tone="violet" icon="tick" active={hookBlocking} dim={!scene.hookStep} lines={[<SvgT key="a" en="Stop" bn="স্টপ" />, <SvgT key="b" en="hook" bn="হুক" />]} />
        {scene.hookStep && scene.hookReached ? <Pill className="dts-hop" x={HOOK.x} y={HOOK.y - HOOK.w * 1.155 - 18} en={`hook continues ${scene.hook} / ${HOOK_CAP}`} bn={`হুক continue ${scene.hook} / ${HOOK_CAP}`} /> : null}
        {scene.hookStep && !scene.hookReached ? <Pill className="dts-hop" x={HOOK.x} y={HOOK.y - HOOK.w * 1.155 - 18} en="hook never runs" bn="হুক চলেনি" /> : null}
        {scene.hookActive ? <Pill className="dts-hop" x={HOOK.x} y={cubeBottom(HOOK.y, HOOK.w)} en="stop_hook_active = true" bn="stop_hook_active = true" /> : null}

        <IsoCube x={DONE.x} y={DONE.y} w={DONE.w} tone="green" icon="tick" active={succeeded} dim={dim("success")} lines={[<SvgT key="a" en="Done" bn="কাজ শেষ" />]} />
        <Pill className="dts-hop" x={DONE.x} y={cubeBottom(DONE.y, DONE.w)} en="success" bn="success" tone={succeeded ? "green" : "paper"} />
        {step >= 7 && scene.hookReached ? <Pill className="dts-hop" x={DONE.x} y={DONE.y - DONE.w * 1.155 - 18} en="the turn ends" bn="turn শেষ" tone="green" /> : null}

        <IsoCube x={LIMIT.x} y={LIMIT.y} w={LIMIT.w} tone="blue" icon="clock" active={exit === "error_max_turns"} dim={dim("error_max_turns")} lines={[<SvgT key="a" en="Turn limit" bn="turn সীমা" />]} />
        <Pill className="dts-hop" x={LIMIT.x} y={cubeBottom(LIMIT.y, LIMIT.w)} en="error_max_turns" bn="error_max_turns" />

        <IsoCube x={BUDGET.x} y={BUDGET.y} w={BUDGET.w} tone="blue" icon="download" active={exit === "error_max_budget_usd"} dim={dim("error_max_budget_usd")} lines={[<SvgT key="a" en="Budget limit" bn="budget সীমা" />]} />
        <Pill className="dts-hop" x={BUDGET.x} y={cubeBottom(BUDGET.y, BUDGET.w)} en="error_max_budget_usd" bn="error_max_budget_usd" />

        {/* One cell for each turn the cap allows. */}
        <text x={BAR_X} y={BAR_Y - 10} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="turns →" bn="টার্ন →" />
        </text>
        {Array.from({ length: cells }, (_, i) => {
          const x = BAR_X + i * (CELL_W + CELL_GAP);
          const used = i < scene.turns;
          const final = succeeded && i === scene.turns - 1;
          const tool = used && !final && i < Math.max(toolTurnsShown, 0);
          return (
            <rect key={i} x={x} y={BAR_Y} width={CELL_W} height={26} rx={4} fill={final ? "#4f9a58" : tool ? "#d0683a" : "none"} stroke={used ? "#46413b" : "#c6bbac"} strokeWidth="1.5" strokeDasharray={used ? undefined : "3 3"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
          );
        })}
        {noRoom ? (
          <g>
            <rect x={BAR_X + cells * (CELL_W + CELL_GAP)} y={BAR_Y} width={CELL_W} height={26} rx={4} fill="none" stroke="#a8503a" strokeWidth="2" strokeDasharray="3 3" />
            <text x={BAR_X + cells * (CELL_W + CELL_GAP) + CELL_W / 2} y={BAR_Y + 18} textAnchor="middle" fontSize="13" fontWeight="800" fill="#a8503a">
              ✗
            </text>
          </g>
        ) : null}
        <text x={BAR_X} y={470} fontSize="12" fill="#34302b">
          <SvgT en="orange = tool turn   green = final answer   ✗ = no room for it" bn="কমলা = tool turn   সবুজ = চূড়ান্ত উত্তর   ✗ = জায়গা নেই" />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="max_turns" bn="max_turns (সীমা)" /> · {maxTurns}
          </span>
          <input
            type="range"
            min={MIN_TURNS}
            max={MAX_TURNS_SLIDER}
            step={1}
            value={maxTurns}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampTurns(Number(e.target.value));
              setMaxTurns(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
