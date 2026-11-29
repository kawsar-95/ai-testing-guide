"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { HOOK_CAP, MAX_BUDGET_USD, MAX_TURNS, endReason, failingTests, hookContinues, hookDecision, turnsSoFar } from "@/lib/visuals/ai-concepts-agentic-loops";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const GATHER = { x: 230, y: 175, w: 46 };
const ACT = { x: 570, y: 175, w: 46 };
const VERIFY = { x: 400, y: 385, w: 46 };
const HOOK = { x: 690, y: 385, w: 46 };
const LAPTOP = { x: 400, y: 215 };

type Pt = readonly [number, number];
type Spot = { x: number; y: number; w: number };

/** A point on the edge of a cube, on the line toward another point. */
function edge(from: Spot, toward: Pt): Pt {
  const dx = toward[0] - from.x;
  const dy = toward[1] - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = from.w + 10;
  return [Math.round((from.x + (dx / len) * r) * 100) / 100, Math.round((from.y + (dy / len) * r) * 100) / 100];
}

/** The middle of the curve that linkPath draws. */
function curveMid(a: Pt, b: Pt, bend: number): Pt {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [Math.round((0.25 * a[0] + 0.5 * cx + 0.25 * b[0]) * 100) / 100, Math.round((0.25 * a[1] + 0.5 * cy + 0.25 * b[1]) * 100) / 100];
}

type LinkState = "idle" | "request" | "response" | "skipped";

/** The agent loop: gather, act, verify, then the Stop hook. A switch makes the tests pass or never pass. */
export function AiConceptsAgenticLoopsStage({ step, reduced, onLive }: StageProps) {
  const [stuck, setStuck] = useState(false);
  const turns = turnsSoFar(step, stuck);
  const failing = failingTests(step, stuck);
  const continues = hookContinues(step, stuck);
  const decision = hookDecision(step, stuck);
  const end = endReason(step, stuck);

  const label = useBn(
    `Agent loop at step ${step + 1}: gather, act, verify, Stop hook. Turns ${turns} of ${MAX_TURNS}.`,
    `ধাপ ${step + 1}-এ agent loop: সংগ্রহ, কাজ, যাচাই, Stop hook। টার্ন ${turns} / ${MAX_TURNS}।`,
  );
  const group = useBn("Tests", "টেস্ট");
  const canPass = useBn("Tests can pass", "টেস্ট pass করতে পারে");
  const neverPass = useBn("Tests never pass", "টেস্ট কখনো pass করে না");

  const gA = edge(GATHER, [ACT.x, ACT.y]);
  const aG = edge(ACT, [GATHER.x, GATHER.y]);
  const aV = edge(ACT, [VERIFY.x, VERIFY.y]);
  const vA = edge(VERIFY, [ACT.x, ACT.y]);
  const vG = edge(VERIFY, [GATHER.x, GATHER.y]);
  const gV = edge(GATHER, [VERIFY.x, VERIFY.y]);
  const vH = edge(VERIFY, [HOOK.x, HOOK.y]);
  const hV = edge(HOOK, [VERIFY.x, VERIFY.y]);
  const hA = edge(HOOK, [ACT.x, ACT.y]);
  const aH = edge(ACT, [HOOK.x, HOOK.y]);

  const loopStates: { gatherAct: LinkState; actVerify: LinkState; verifyGather: LinkState; verifyHook: LinkState; hookAct: LinkState } = {
    gatherAct: step === 2 ? "request" : step > 2 ? "response" : "idle",
    actVerify: step === 3 ? "request" : step > 3 ? "response" : "idle",
    verifyGather: step === 6 && stuck ? "request" : "idle",
    verifyHook: step === 4 ? "request" : step === 5 && !stuck ? "response" : step >= 5 ? "response" : "idle",
    hookAct: step === 6 && stuck ? "request" : step >= 7 && stuck ? "skipped" : "idle",
  };

  const pGA = linkPath(gA, aG, -0.3);
  const pAV = linkPath(aV, vA, -0.2);
  const pVG = linkPath(vG, gV, -0.2);
  const pVH = linkPath(vH, hV, 0);
  const pHA = linkPath(hA, aH, -0.2);
  const midGA = curveMid(gA, aG, -0.3);
  const midAV = curveMid(aV, vA, -0.2);
  const midVH = curveMid(vH, hV, 0);
  const midHA = curveMid(hA, aH, -0.2);

  const verifyNote = failing === null || step < 3 ? null : failing === 0 ? { en: "tests pass", bn: "টেস্ট pass" } : { en: `${failing} tests still fail`, bn: `${failing}টা এখনও ব্যর্থ` };
  const hookNote =
    decision === "allow"
      ? { en: "allowed · success", bn: "অনুমতি · সফল" }
      : decision === "block"
        ? end === "hook-cap"
          ? { en: `cap ${continues} / ${HOOK_CAP} · ends`, bn: `সীমা ${continues} / ${HOOK_CAP} · শেষ` }
          : { en: `blocked · ${continues} / ${HOOK_CAP}`, bn: `আটকানো · ${continues} / ${HOOK_CAP}` }
        : step === 5
          ? { en: "tests fail?", bn: "টেস্ট ব্যর্থ?" }
          : null;

  const turnPill = { en: `turns ${turns} / ${MAX_TURNS}`, bn: `টার্ন ${turns} / ${MAX_TURNS}` };
  const limitsOn = step >= 7;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={GATHER.x} y={GATHER.y + GATHER.w * 0.75} w={GATHER.w * 1.55} active={step === 1} />
        <Tile x={ACT.x} y={ACT.y + ACT.w * 0.75} w={ACT.w * 1.55} active={step === 2 || (step === 6 && stuck)} />
        <Tile x={VERIFY.x} y={VERIFY.y + VERIFY.w * 0.75} w={VERIFY.w * 1.55} active={step === 3} />
        <Tile x={HOOK.x} y={HOOK.y + HOOK.w * 0.75} w={HOOK.w * 1.55} active={step >= 5 && step <= 6} />

        <Link id="loop-link-ga" from={gA} to={aG} state={loopStates.gatherAct} bend={-0.3} />
        <Link id="loop-link-av" from={aV} to={vA} state={loopStates.actVerify} bend={-0.2} />
        <Link id="loop-link-vg" from={vG} to={gV} state={loopStates.verifyGather} bend={-0.2} />
        <Link id="loop-link-vh" from={vH} to={hV} state={loopStates.verifyHook} bend={0} />
        <Link id="loop-link-ha" from={hA} to={aH} state={loopStates.hookAct} bend={-0.2} />
        {!reduced && step === 2 ? <Traveller path={pGA} /> : null}
        {!reduced && step === 3 ? <Traveller path={pAV} /> : null}
        {!reduced && step === 4 ? <Traveller path={pVH} /> : null}
        {!reduced && step === 6 && stuck ? <Traveller path={pHA} /> : null}
        {!reduced && step === 6 && stuck ? <Traveller path={pVG} /> : null}
        {step >= 1 && step <= 3 ? <Pill className="dts-hop" x={step === 2 ? midGA[0] : step === 3 ? midAV[0] : midGA[0]} y={step === 2 ? midGA[1] : step === 3 ? midAV[1] : midGA[1]} en="tool result" bn="tool ফলাফল" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={midVH[0]} y={midVH[1] - 22} en="no tool calls" bn="tool call নেই" /> : null}
        {step === 6 && stuck ? <Pill className="dts-hop" x={midHA[0] + 40} y={midHA[1]} en="reason" bn="কারণ (reason)" /> : null}

        <Pill x={400} y={38} en="Task: fix login tests" bn="কাজ: login টেস্ট" tone="green" />
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />

        <IsoCube x={GATHER.x} y={GATHER.y} w={GATHER.w} tone="blue" icon="download" active={step === 1} dim={step < 1} lines={[<SvgT key="a" en="Gather" bn="সংগ্রহ" />]} />
        {step >= 1 ? <Pill className="dts-hop" x={GATHER.x} y={GATHER.y - GATHER.w * 1.155 - 18} en="turns 1-2 · 3 fail" bn="টার্ন 1-2 · 3 ব্যর্থ" /> : null}

        <IsoCube x={ACT.x} y={ACT.y} w={ACT.w} tone="yellow" icon="change" active={step === 2} dim={step < 2} lines={[<SvgT key="a" en="Act" bn="কাজ" />]} />
        {step >= 2 ? <Pill className="dts-hop" x={ACT.x} y={ACT.y - ACT.w * 1.155 - 18} en="turn 3 · edit" bn="টার্ন 3 · edit" /> : null}

        <IsoCube x={VERIFY.x} y={VERIFY.y} w={VERIFY.w} tone="green" icon="tick" active={step === 3} dim={step < 3} lines={[<SvgT key="a" en="Verify" bn="যাচাই" />]} />
        {verifyNote ? <Pill className="dts-hop" x={VERIFY.x} y={VERIFY.y + VERIFY.w * 1.155 + 22} en={verifyNote.en} bn={verifyNote.bn} tone={failing === 0 ? "green" : "paper"} /> : null}

        <IsoCube x={HOOK.x} y={HOOK.y} w={HOOK.w} tone="violet" icon="server" active={step >= 5 && step <= 6} dim={step < 5} lines={[<SvgT key="a" en="Stop hook" bn="স্টপ hook" />, <SvgT key="b" en="npm test" bn="npm টেস্ট" />]} />
        {hookNote ? <Pill className="dts-hop" x={HOOK.x} y={HOOK.y + HOOK.w * 1.155 + 22} en={hookNote.en} bn={hookNote.bn} tone={decision === "allow" ? "green" : "paper"} /> : null}

        <text x={105} y={372} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="CI limits" bn="CI সীমা" />
        </text>
        <Pill x={105} y={405} en={turnPill.en} bn={turnPill.bn} tone={limitsOn ? "green" : "paper"} />
        <Pill x={105} y={445} en={`max_budget_usd ${MAX_BUDGET_USD}`} bn={`বাজেট সীমা ${MAX_BUDGET_USD}`} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!stuck} aria-label={canPass} onClick={() => { setStuck(false); onLive(false); }}>
          <T en="Tests can pass" bn="টেস্ট pass করতে পারে" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={stuck} aria-label={neverPass} onClick={() => { setStuck(true); onLive(true); }}>
          <T en="Tests never pass" bn="টেস্ট কখনো pass করে না" />
        </button>
      </div>
    </div>
  );
}
