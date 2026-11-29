"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CHECKS,
  HANDOFF_AGENT,
  RUNS,
  STOP_REASON,
  SUBTYPE,
  accepted,
  acceptedCount,
  focusRun,
  handedOff,
  lastAgentLogged,
  marks,
  reviewCount,
  runsSeen,
  type Check,
  type Mark,
} from "@/lib/visuals/ai-agents-final-output";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const AGENT = { x: 110, y: 190, w: 52 };
const RESULT = { x: 350, y: 190, w: 58 };
const TICKET = { x: 640, y: 90, w: 46 };
const REVIEW = { x: 640, y: 255, w: 46 };
const SECURITY = { x: 110, y: 415, w: 42 };
const GATE = { x: 250, y: 282, w: 200, h: 108 };

const CHECK_TEXT: Record<Check, { en: string; bn: string }> = {
  subtype: { en: "subtype = success", bn: "subtype = success" },
  isError: { en: "is_error = false", bn: "is_error = false" },
  structured: { en: "structured_output", bn: "structured_output" },
  stopReason: { en: "stop_reason ≠ refusal", bn: "stop_reason ≠ refusal" },
};

const MARK_FILL: Record<Mark, string> = { ok: "#4f9a58", fail: "#d0683a", na: "none" };
const MARK_GLYPH: Record<Mark, string> = { ok: "✓", fail: "✗", na: "–" };

/** Three runs go through the result message; a gate of four checks decides ticket or review. */
export function AiAgentsFinalOutputStage({ step, reduced, onLive }: StageProps) {
  const [present, setPresent] = useState(true);
  const seen = runsSeen(step);
  const okCount = acceptedCount(step, present);
  const reviewN = reviewCount(step, present);
  const focus = focusRun(step);
  const security = handedOff(step);
  const logged = lastAgentLogged(step);
  const focusMarks = focus === 0 ? null : marks(focus, present);
  const focusAccepted = focus !== 0 && accepted(focus, present);

  const subtype = focus === 0 ? null : SUBTYPE[focus];
  const stopReason = focus === 0 ? null : STOP_REASON[focus];
  const pillText = focus === 0 ? "subtype: ?" : stopReason && !subtype ? `stop_reason: ${stopReason}` : `subtype: ${subtype ?? "?"}`;

  const label = useBn(
    `Three agent runs go through the result message: ${okCount} accepted, ${reviewN} in review`,
    `তিনটা এজেন্ট রান result message-এর ভেতর দিয়ে যায়: ${okCount}টা গ্রহণ, ${reviewN}টা review-তে`,
  );
  const group = useBn("Structured output of run 1", "রান 1-এর structured output");
  const presentText = useBn("Present", "আছে");
  const missingText = useBn("Missing", "নেই");

  const a1 = [AGENT.x + AGENT.w + 10, AGENT.y] as const;
  const b1 = [RESULT.x - RESULT.w - 10, RESULT.y] as const;
  const a2 = [RESULT.x + RESULT.w + 10, RESULT.y] as const;
  const b2 = [TICKET.x - TICKET.w - 10, TICKET.y] as const;
  const b3 = [REVIEW.x - REVIEW.w - 10, REVIEW.y] as const;
  const a4 = [AGENT.x, AGENT.y + AGENT.w * 1.155 + 12] as const;
  const b4 = [SECURITY.x, SECURITY.y - SECURITY.w * 1.155 - 8] as const;
  const mid = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
  const m1 = mid(a1, b1);
  const m2 = mid(a2, b2);
  const m3 = mid(a2, b3);
  const m4 = mid(a4, b4);

  const ticketOn = okCount > 0;
  const reviewOn = reviewN > 0;
  const tween = reduced ? undefined : { transition: "fill 300ms ease" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.55} active={step === 0} />
        <Tile x={RESULT.x} y={RESULT.y + RESULT.w * 0.75} w={RESULT.w * 1.55} active={focus !== 0 && step <= 3} />
        <Tile x={TICKET.x} y={TICKET.y + TICKET.w * 0.75} w={TICKET.w * 1.55} active={ticketOn} />
        <Tile x={REVIEW.x} y={REVIEW.y + REVIEW.w * 0.75} w={REVIEW.w * 1.55} active={reviewOn} />
        <Tile x={SECURITY.x} y={SECURITY.y + SECURITY.w * 0.75} w={SECURITY.w * 1.55} active={security} />

        <Link id="afo-link-result" from={a1} to={b1} state="request" bend={0} />
        <Link id="afo-link-ticket" from={a2} to={b2} state={ticketOn ? "response" : "idle"} bend={0} />
        <Link id="afo-link-review" from={a2} to={b3} state={reviewOn ? "request" : "idle"} bend={0} />
        <Link id="afo-link-handoff" from={a4} to={b4} state={security ? "request" : "idle"} bend={0} />
        {!reduced && step <= 1 ? <Traveller path={linkPath(a1, b1, 0)} colour="#d0683a" /> : null}
        {!reduced && ticketOn && (step === 1 || step >= 4) ? <Traveller path={linkPath(a2, b2, 0)} colour="#4f9a58" /> : null}
        {!reduced && reviewOn && (step === 2 || step === 3 || step >= 4) && !(step === 1) ? <Traveller path={linkPath(a2, b3, 0)} colour="#d0683a" /> : null}
        {!reduced && security && !logged ? <Traveller path={linkPath(a4, b4, 0)} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={m1[0]} y={m1[1] - 22} en="result" bn="ফলাফল" />
        {ticketOn ? <Pill className="dts-hop" x={m2[0]} y={m2[1]} en="accepted" bn="গ্রহণ" tone="green" /> : null}
        {reviewOn ? <Pill className="dts-hop" x={m3[0]} y={m3[1]} en="to review" bn="review-তে" /> : null}
        {security ? <Pill className="dts-hop" x={m4[0]} y={m4[1]} en="handoff" bn="handoff" /> : null}

        {/* The three runs: one cell each, filled when the run has been shown. */}
        {RUNS.map((run, i) => {
          const x = 213 + i * 95;
          const shown = run <= seen;
          const ok = shown && accepted(run, present);
          return (
            <g key={run}>
              <rect x={x} y={25} width={84} height={30} rx={8} fill={shown ? (ok ? "#cfe3b2" : "#f6d4c0") : "none"} stroke={shown ? "#1d1b18" : "#c6bbac"} strokeWidth={run === focus ? 3 : 1.8} strokeDasharray={shown ? undefined : "4 4"} style={tween} />
              <text x={x + 42} y={45} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
                <SvgT en={`Run ${run}${shown ? (ok ? " ✓" : " ✗") : ""}`} bn={`রান ${run}${shown ? (ok ? " ✓" : " ✗") : ""}`} />
              </text>
            </g>
          );
        })}

        <IsoCube x={AGENT.x} y={AGENT.y} w={AGENT.w} tone="violet" icon="user" active={step === 0} lines={[<SvgT key="a" en="Agent" bn="এজেন্ট" />, <SvgT key="b" en="triage" bn="triage" />]} />
        <IsoCube x={RESULT.x} y={RESULT.y} w={RESULT.w} tone="yellow" icon="download" active={focus !== 0} lines={[<SvgT key="a" en="Result" bn="ফলাফল" />, <SvgT key="b" en="Message" bn="Message" />]} />
        <Pill className="dts-hop" x={RESULT.x} y={RESULT.y - RESULT.w * 1.155 - 18} en={pillText} bn={pillText} tone={focus !== 0 && subtype === "success" ? "green" : "paper"} />

        <IsoCube x={TICKET.x} y={TICKET.y} w={TICKET.w} tone="green" icon="tick" dim={!ticketOn} lines={[<SvgT key="a" en="Ticket" bn="টিকেট" />, <SvgT key="b" en="updated" bn="আপডেট" />]} />
        <Pill className="dts-hop" x={TICKET.x} y={18} en={`runs · ${okCount}`} bn={`রান · ${okCount}`} tone={ticketOn ? "green" : "paper"} />
        <IsoCube x={REVIEW.x} y={REVIEW.y} w={REVIEW.w} tone="blue" icon="steps" dim={!reviewOn} lines={[<SvgT key="a" en="Review" bn="Review" />, <SvgT key="b" en="queue" bn="কিউ" />]} />
        <Pill className="dts-hop" x={REVIEW.x} y={182} en={`runs · ${reviewN}`} bn={`রান · ${reviewN}`} />

        <IsoCube x={SECURITY.x} y={SECURITY.y} w={SECURITY.w} tone="blue" icon="server" dim={!security} active={security && !logged} lines={[<SvgT key="a" en="Security" bn="Security" />, <SvgT key="b" en="agent" bn="এজেন্ট" />]} />
        {logged ? <Pill className="dts-hop" x={300} y={420} en={`last_agent · ${HANDOFF_AGENT}`} bn={`last_agent · ${HANDOFF_AGENT}`} tone="green" /> : null}

        {/* The gate: four checks for the run in focus. */}
        <g opacity={step >= 5 ? 0.55 : 1}>
          <rect x={GATE.x + 1.5} y={GATE.y + 2.5} width={GATE.w} height={GATE.h} rx={10} fill="#1d1b18" />
          <rect x={GATE.x} y={GATE.y} width={GATE.w} height={GATE.h} rx={10} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
          <text x={GATE.x + 14} y={GATE.y + 21} fontSize="12" fontWeight="800" fill="#1d1b18">
            <SvgT en={focus === 0 ? "Gate · four checks" : `Gate · run ${step >= 4 ? 1 : focus}`} bn={focus === 0 ? "গেট · চারটা চেক" : `গেট · রান ${step >= 4 ? 1 : focus}`} />
          </text>
          {CHECKS.map((check, i) => {
            const mark: Mark = focusMarks ? focusMarks[check] : "na";
            const cy = GATE.y + 44 + i * 21;
            return (
              <g key={check}>
                <circle cx={GATE.x + 20} cy={cy - 4} r={8} fill={MARK_FILL[mark]} stroke={mark === "na" ? "#c6bbac" : "#1d1b18"} strokeWidth={1.5} strokeDasharray={mark === "na" ? "3 3" : undefined} style={tween} />
                <text x={GATE.x + 20} y={cy} textAnchor="middle" fontSize="11" fontWeight="800" fill={mark === "na" ? "#8a7f70" : "#fffaf2"}>
                  {MARK_GLYPH[mark]}
                </text>
                <text x={GATE.x + 36} y={cy} fontSize="12" fontWeight="500" fill="#1d1b18">
                  <SvgT en={CHECK_TEXT[check].en} bn={CHECK_TEXT[check].bn} />
                </text>
              </g>
            );
          })}
        </g>
        {focus !== 0 ? (
          <Pill className="dts-hop" x={GATE.x + GATE.w + 70} y={GATE.y + 54} en={focusAccepted ? "all four pass" : "a check fails"} bn={focusAccepted ? "চারটাই পাস" : "একটা চেক ব্যর্থ"} tone={focusAccepted ? "green" : "paper"} />
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={present} aria-label={presentText} onClick={() => { setPresent(true); onLive(true); }}>
          <T en="structured_output present" bn="structured_output আছে" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!present} aria-label={missingText} onClick={() => { setPresent(false); onLive(false); }}>
          <T en="structured_output missing" bn="structured_output নেই" />
        </button>
      </div>
    </div>
  );
}
