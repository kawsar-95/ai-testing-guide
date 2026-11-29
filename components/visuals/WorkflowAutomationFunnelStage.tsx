"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  alertsSoFar,
  commentsPosted,
  droppedByFilter,
  eventsAtNode,
  eventsIn,
  looksQuiet,
  passedFilter,
  reachedNode,
  LAST_STEP,
  type EventState,
  type NodeIdx,
} from "@/lib/visuals/workflow-automation-funnel";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Box = { x: number; tone: Tone; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const ROW_Y = 190;
const W = 38;
const BOXES: readonly Box[] = [
  { x: 70, tone: "blue", icon: "globe", face: [{ en: "Webhook", bn: "ওয়েবহুক" }, { en: "trigger", bn: "ট্রিগার" }] },
  { x: 235, tone: "violet", icon: "level", face: [{ en: "Filter", bn: "ফিল্টার" }, { en: "“bug”", bn: "“bug”" }] },
  { x: 400, tone: "yellow", icon: "server", face: [{ en: "AI step", bn: "AI ধাপ" }, { en: "JSON", bn: "JSON" }] },
  { x: 565, tone: "blue", icon: "steps", face: [{ en: "Comment", bn: "কমেন্ট" }, { en: "action", bn: "অ্যাকশন" }] },
  { x: 730, tone: "green", icon: "user", face: [{ en: "Human", bn: "মানুষ" }, { en: "check", bn: "যাচাই" }] },
];
const ERR = { x: 400, y: 410, w: 40 };

/** Where a link between two neighbouring boxes starts and ends: on the edge of the cubes. */
function rowLink(i: number): { a: readonly [number, number]; b: readonly [number, number] } {
  return { a: [BOXES[i]!.x + W + 10, ROW_Y], b: [BOXES[i + 1]!.x - W - 10, ROW_Y] };
}

const ERR_A: readonly [number, number] = [BOXES[2]!.x, ROW_Y + 52];
const ERR_B: readonly [number, number] = [ERR.x, ERR.y - 52];

function dotStyle(state: EventState): { fill: string; stroke: string; text: string; opacity: number } {
  switch (state) {
    case "dropped":
      return { fill: "#e3d8c8", stroke: "#c6bbac", text: "#46413b", opacity: 0.7 };
    case "failed":
    case "alerted":
      return { fill: "#d0683a", stroke: "#1d1b18", text: "#fffaf2", opacity: 1 };
    case "posted":
    case "ok":
      return { fill: "#cfe3b2", stroke: "#4f9a58", text: "#1d1b18", opacity: 1 };
    default:
      return { fill: "#fffaf2", stroke: "#1d1b18", text: "#1d1b18", opacity: 1 };
  }
}

/** The bug triage flow, with a switch for the error workflow. */
export function WorkflowAutomationFunnelStage({ step, reduced, onLive }: StageProps) {
  const [errorOn, setErrorOn] = useState(false);
  const reached = reachedNode(step);
  const last = step >= LAST_STEP;
  const quiet = looksQuiet(step, errorOn);
  const alerted = alertsSoFar(step, errorOn) > 0;
  const label = useBn("Bug triage workflow: five events pass a trigger, a filter, an AI step, a comment and a human check", "বাগ triage workflow: পাঁচটা ইভেন্ট trigger, filter, AI ধাপ, কমেন্ট আর মানুষের যাচাইয়ের ভেতর দিয়ে যায়");
  const group = useBn("Error workflow", "এরর workflow");
  const offLabel = useBn("No error workflow", "এরর workflow নেই");
  const onLabel = useBn("Error workflow set", "এরর workflow সেট");

  const noteFor = (i: number): { en: string; bn: string; tone: "paper" | "green" } | null => {
    if (i === 0) return { en: `${eventsIn()} events`, bn: `${eventsIn()} ইভেন্ট`, tone: "paper" };
    if (i === 1 && step >= 1) return { en: `${passedFilter()} pass · ${droppedByFilter()} drop`, bn: `${passedFilter()} পাস · ${droppedByFilter()} বাদ`, tone: "paper" };
    if (i === 3 && step >= 4) return { en: `${commentsPosted()} posted`, bn: `${commentsPosted()} পোস্ট`, tone: "green" };
    if (i === 4 && step >= 5) return { en: "tester decides", bn: "টেস্টার ঠিক করেন", tone: "green" };
    return null;
  };
  const linkCounts = [eventsIn(), passedFilter(), commentsPosted(), commentsPosted()];
  const errState = last && errorOn ? "request" : last ? "skipped" : "idle";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {BOXES.map((b, i) => (
          <Tile key={`t${i}`} x={b.x} y={ROW_Y + W * 0.75} w={W * 1.55} active={i === reached && !last} />
        ))}
        <Tile x={ERR.x} y={ERR.y + ERR.w * 0.75} w={ERR.w * 1.55} active={last && errorOn} />

        {BOXES.slice(0, 4).map((_, i) => {
          const { a, b } = rowLink(i);
          const isReached = reached >= i + 1;
          const mid: readonly [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 6];
          const showDot = !reduced && isReached && i === reached - 1 && !last;
          return (
            <g key={`l${i}`}>
              <Link id={`wf-link-${i}`} from={a} to={b} state={isReached ? "request" : "idle"} />
              {showDot ? <Traveller path={linkPath(a, b)} /> : null}
              {isReached && (i !== 2 || step >= 4) ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={`×${linkCounts[i]}`} bn={`×${linkCounts[i]}`} /> : null}
            </g>
          );
        })}

        <Link id="wf-link-err" from={ERR_A} to={ERR_B} state={errState} bend={0} />
        {!reduced && last && errorOn ? <Traveller path={linkPath(ERR_A, ERR_B, 0)} /> : null}
        {step >= 3 && !last ? <Pill className="dts-hop" x={ERR.x} y={305} en="bad JSON" bn="ভুল JSON" /> : null}
        {last && errorOn ? <Pill className="dts-hop" x={ERR.x} y={305} en="Error Trigger" bn="এরর ট্রিগার" tone="green" /> : null}
        {last && !errorOn ? <Pill className="dts-hop" x={ERR.x} y={305} en="no error path" bn="এরর পথ নেই" /> : null}

        {BOXES.map((b, i) => {
          const dots = eventsAtNode(i as NodeIdx, step, errorOn);
          const note = noteFor(i);
          return (
            <g key={`b${i}`}>
              <IsoCube x={b.x} y={ROW_Y} w={W} tone={b.tone} icon={b.icon} active={i === reached && !last} dim={i > reached} lines={b.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
              {dots.map((d, k) => {
                const s = dotStyle(d.state);
                const dx = b.x + (k - (dots.length - 1) / 2) * 22;
                return (
                  <g key={d.id}>
                    <circle cx={dx} cy={118} r={10} fill={s.fill} stroke={s.stroke} strokeWidth={2} opacity={s.opacity} />
                    <text x={dx} y={122.5} textAnchor="middle" fontSize="12" fontWeight="800" fill={s.text} opacity={s.opacity}>
                      <SvgT en={`${d.id}`} bn={`${d.id}`} />
                    </text>
                  </g>
                );
              })}
              {note ? <Pill className="dts-hop" x={b.x} y={266} en={note.en} bn={note.bn} tone={note.tone} /> : null}
            </g>
          );
        })}

        <IsoCube x={ERR.x} y={ERR.y} w={ERR.w} tone="violet" icon="change" active={last && errorOn} dim={!(last && errorOn)} lines={[<SvgT key="e1" en="Error" bn="এরর" />, <SvgT key="e2" en="workflow" bn="workflow" />]} />
        {alerted ? <Pill className="dts-hop" x={590} y={ERR.y} en="alert sent" bn="অ্যালার্ট গেছে" tone="green" /> : null}
        {quiet ? <Pill className="dts-hop" x={205} y={382} en="what you see" bn="আপনি যা দেখেন" /> : null}
        {quiet ? <Pill className="dts-hop" x={205} y={ERR.y} en="“no bugs today”" bn="“আজ বাগ নেই”" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!errorOn} aria-label={offLabel} onClick={() => { setErrorOn(false); onLive(false); }}>
          <T en="No error workflow" bn="এরর workflow নেই" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={errorOn} aria-label={onLabel} onClick={() => { setErrorOn(true); onLive(true); }}>
          <T en="Error workflow set" bn="এরর workflow সেট" />
        </button>
      </div>
    </div>
  );
}
