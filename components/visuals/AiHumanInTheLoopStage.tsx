"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { amountAt, approved, AUTO_LIMIT, clampAmount, DEFAULT_AMOUNT, EXAMPLE_CLOSED_CHATS, notesAt, reviewSample, routeAt, SAMPLE_PERCENT, SLIDER_MAX, SLIDER_MIN } from "@/lib/visuals/ai-human-in-the-loop";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 240 };
const AGENT = { x: 320, y: 210, w: 56 };
const LEAD = { x: 630, y: 100, w: 50 };
const HUMAN = { x: 630, y: 350, w: 50 };
const QUEUE = { x: 320, y: 410, w: 50 };
const GAUGE = { x: 40, y: 400, per: 3.5 };

const RUST = "#d0683a";
const GREEN = "#4f9a58";

/** The refund request, the agent, the three routes and the review queue. */
export function AiHumanInTheLoopStage({ step, reduced, onLive }: StageProps) {
  const [slider, setSlider] = useState(DEFAULT_AMOUNT);
  const amount = amountAt(step, clampAmount(slider));
  const route = routeAt(step, amount);
  const resumed = approved(step, amount);
  const notes = notesAt(step);
  const showQueue = step >= 5;
  const sample = reviewSample();

  const label = useBn(
    `Refund of ${amount} USD, route ${route ?? "none yet"}`,
    `${amount} USD রিফান্ড, পথ ${route ?? "এখনও নেই"}`,
  );
  const group = useBn("Refund amount", "রিফান্ডের পরিমাণ");
  const sliderLabel = useBn("Refund amount in USD", "রিফান্ডের পরিমাণ, USD-তে");

  const laptopOut = [LAPTOP.x + 88, LAPTOP.y + 4] as const;
  const agentIn = [AGENT.x - AGENT.w - 12, AGENT.y + 8] as const;
  const toLeadA = [AGENT.x + AGENT.w + 10, AGENT.y - 14] as const;
  const toLeadB = [LEAD.x - LEAD.w - 8, LEAD.y + 10] as const;
  const toHumanA = [AGENT.x + AGENT.w + 10, AGENT.y + 14] as const;
  const toHumanB = [HUMAN.x - HUMAN.w - 8, HUMAN.y - 20] as const;
  const toQueueA = [AGENT.x, AGENT.y + AGENT.w * 1.155 + 8] as const;
  const toQueueB = [QUEUE.x, QUEUE.y - QUEUE.w * 1.155 - 8] as const;
  const humanQueueA = [HUMAN.x - HUMAN.w - 8, HUMAN.y + 14] as const;
  const humanQueueB = [QUEUE.x + QUEUE.w + 10, QUEUE.y - 4] as const;

  const reqPath = linkPath(laptopOut, agentIn, 0.1);
  const leadPath = linkPath(toLeadA, toLeadB, 0.1);
  const humanPath = linkPath(toHumanA, toHumanB, 0.1);

  const gx = (v: number) => GAUGE.x + v * GAUGE.per;
  const limitX = gx(AUTO_LIMIT);
  const markX = gx(amount);
  const over = amount > AUTO_LIMIT;

  const leadState = route === "interrupt" ? (resumed ? "response" : "request") : "idle";
  const humanState = route === "escalate" ? "request" : "idle";
  const reqState = route === "auto" ? "response" : "request";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={route === null || route === "auto"} />
        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.55} active />
        <Tile x={LEAD.x} y={LEAD.y + LEAD.w * 0.75} w={LEAD.w * 1.55} active={route === "interrupt"} />
        <Tile x={HUMAN.x} y={HUMAN.y + HUMAN.w * 0.75} w={HUMAN.w * 1.55} active={route === "escalate"} />
        <Tile x={QUEUE.x} y={QUEUE.y + QUEUE.w * 0.75} w={QUEUE.w * 1.55} active={showQueue} />

        <Link id="hitl-link-request" from={laptopOut} to={agentIn} state={reqState} bend={0.1} />
        {!reduced && (route === null || route === "auto") ? <Traveller path={reqPath} reverse={route === "auto"} colour={route === "auto" ? GREEN : RUST} /> : null}

        <Link id="hitl-link-lead" from={toLeadA} to={toLeadB} state={leadState} bend={0.1} />
        {!reduced && route === "interrupt" ? <Traveller path={leadPath} reverse={resumed} colour={resumed ? GREEN : RUST} /> : null}
        <Pill className="dts-hop" x={(toLeadA[0] + toLeadB[0]) / 2 - 6} y={(toLeadA[1] + toLeadB[1]) / 2 - 24} en={`> ${AUTO_LIMIT} USD`} bn={`> ${AUTO_LIMIT} USD`} />

        <Link id="hitl-link-human" from={toHumanA} to={toHumanB} state={humanState} bend={0.1} />
        {!reduced && route === "escalate" ? <Traveller path={humanPath} colour={RUST} /> : null}
        <Pill className="dts-hop" x={(toHumanA[0] + toHumanB[0]) / 2 + 6} y={(toHumanA[1] + toHumanB[1]) / 2 + 24} en="“lawyer”" bn="“lawyer”" />

        {showQueue ? (
          <g>
            <Link id="hitl-link-agent-queue" from={toQueueA} to={toQueueB} state="response" bend={0} />
            <Pill className="dts-hop" x={AGENT.x + 78} y={(toQueueA[1] + toQueueB[1]) / 2} en={`${SAMPLE_PERCENT} % sampled`} bn={`${SAMPLE_PERCENT} % নমুনা`} />
            <Link id="hitl-link-human-queue" from={humanQueueA} to={humanQueueB} state="response" bend={0.08} />
            <Pill className="dts-hop" x={(humanQueueA[0] + humanQueueB[0]) / 2} y={(humanQueueA[1] + humanQueueB[1]) / 2 + 24} en="closed chats" bn="বন্ধ চ্যাট" />
          </g>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={route === null} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="customer" bn="কাস্টমার" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 110} en={`refund ${amount} USD`} bn={`রিফান্ড ${amount} USD`} />

        <IsoCube x={AGENT.x} y={AGENT.y} w={AGENT.w} tone="yellow" icon="server" active lines={[<SvgT key="a" en="Agent" bn="এজেন্ট" />, <SvgT key="b" en="support" bn="সাপোর্ট" />]} />
        {route === "auto" ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - AGENT.w * 1.155 - 18} en="paid · logged" bn="দেওয়া · লগ" tone="green" /> : null}
        {route === "interrupt" && !resumed ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - AGENT.w * 1.155 - 18} en="paused · waits" bn="থামা · অপেক্ষা" /> : null}
        {resumed ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - AGENT.w * 1.155 - 18} en="resumed" bn="আবার চালু" tone="green" /> : null}
        {route === "escalate" ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - AGENT.w * 1.155 - 18} en="hands the chat over" bn="চ্যাট হস্তান্তর" /> : null}

        <IsoCube x={LEAD.x} y={LEAD.y} w={LEAD.w} tone="violet" icon="user" dim={step < 2} active={route === "interrupt"} lines={[<SvgT key="a" en="Support" bn="সাপোর্ট" />, <SvgT key="b" en="lead" bn="লিড" />]} />
        {step >= 2 ? <Pill className="dts-hop" x={LEAD.x} y={LEAD.y - LEAD.w * 1.155 - 18} en={resumed ? "approved ✓" : "interrupt"} bn={resumed ? "অনুমোদিত ✓" : "interrupt"} tone={resumed ? "green" : "paper"} /> : null}
        {notes !== null ? <Pill className="dts-hop" x={LEAD.x} y={LEAD.y + LEAD.w * 1.155 + 24} en={`ticket notes · ${notes}`} bn={`টিকিটে নোট · ${notes}`} tone={notes === 1 ? "green" : "paper"} /> : null}
        {step === 6 ? <Pill className="dts-hop" x={LEAD.x} y={LEAD.y + LEAD.w * 1.155 + 54} en="node ran twice" bn="node দুবার চলেছে" /> : null}

        <IsoCube x={HUMAN.x} y={HUMAN.y} w={HUMAN.w} tone="blue" icon="user" dim={step < 4} active={route === "escalate"} lines={[<SvgT key="a" en="Human" bn="মানুষ" />, <SvgT key="b" en="takes chat" bn="চ্যাট নেন" />]} />
        {route === "escalate" ? <Pill className="dts-hop" x={HUMAN.x} y={HUMAN.y + HUMAN.w * 1.155 + 24} en="with history" bn="ইতিহাসসহ" tone="green" /> : null}

        <IsoCube x={QUEUE.x} y={QUEUE.y} w={QUEUE.w} tone="green" icon="db" dim={!showQueue} active={showQueue} lines={[<SvgT key="a" en="Review" bn="রিভিউ" />, <SvgT key="b" en="queue" bn="queue" />]} />
        {showQueue ? <Pill className="dts-hop" x={QUEUE.x} y={QUEUE.y + QUEUE.w * 1.155 + 22} en={`${sample} of ${EXAMPLE_CLOSED_CHATS} reviewed`} bn={`${EXAMPLE_CLOSED_CHATS}-এর ${sample}টা রিভিউ`} tone="green" /> : null}

        {/* The amount gauge: the marker flips from auto to interrupt at the limit. */}
        <rect x={gx(0)} y={GAUGE.y - 6} width={limitX - gx(0)} height={12} rx={6} fill={GREEN} stroke="#46413b" strokeWidth={1.5} />
        <rect x={limitX} y={GAUGE.y - 6} width={gx(SLIDER_MAX) - limitX} height={12} rx={6} fill={RUST} stroke="#46413b" strokeWidth={1.5} />
        <path d={`M${limitX} ${GAUGE.y - 16}V${GAUGE.y + 16}`} stroke="#1d1b18" strokeWidth={2.5} />
        <text x={limitX} y={GAUGE.y - 22} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
          <SvgT en={`${AUTO_LIMIT} USD limit`} bn={`${AUTO_LIMIT} USD সীমা`} />
        </text>
        <text x={gx(0) + (limitX - gx(0)) / 2 - 8} y={GAUGE.y + 30} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en="auto" bn="অটো" />
        </text>
        <text x={limitX + (gx(SLIDER_MAX) - limitX) / 2} y={GAUGE.y + 30} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en="interrupt" bn="interrupt" />
        </text>
        <circle cx={markX} cy={GAUGE.y} r={9} fill="#fffaf2" stroke={over ? RUST : GREEN} strokeWidth={3.5} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label>
          <T en="Refund amount" bn="রিফান্ডের পরিমাণ" />: <strong>{clampAmount(slider)} USD</strong>{" "}
          <input
            type="range"
            min={SLIDER_MIN}
            max={SLIDER_MAX}
            step={1}
            value={clampAmount(slider)}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setSlider(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
