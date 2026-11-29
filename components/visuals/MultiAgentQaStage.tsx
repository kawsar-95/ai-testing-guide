"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { AGENT_IDS, AMBIGUOUS_QUESTIONS, OUTPUT_FILE, agentsRun, chainStopped, gateAt, needsPerson, openQuestions, statusOf, type AgentId } from "@/lib/visuals/multi-agent-qa";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; tone: Tone; icon: IconName; name: { en: string; bn: string } };

const W = 44;
const ROW_Y = 300;
const POS: Record<AgentId, Place> = {
  analyst: { x: 100, tone: "violet", icon: "steps", name: { en: "Analyst", bn: "অ্যানালিস্ট" } },
  designer: { x: 300, tone: "blue", icon: "level", name: { en: "Designer", bn: "ডিজাইনার" } },
  executor: { x: 500, tone: "yellow", icon: "server", name: { en: "Executor", bn: "এক্সিকিউটর" } },
  reviewer: { x: 700, tone: "green", icon: "tick", name: { en: "Reviewer", bn: "রিভিউয়ার" } },
};
const HUMAN = { x: 690, y: 110 };
const H = W * 1.155;

/** The four-agent chain, with a switch for a clear or a vague story. */
export function MultiAgentQaStage({ step, reduced, onLive }: StageProps) {
  const [ambiguous, setAmbiguous] = useState(false);
  const run = agentsRun(step, ambiguous);
  const stopped = chainStopped(ambiguous);
  const gate = gateAt(step, ambiguous);
  const person = needsPerson(step, ambiguous);
  const questions = openQuestions(ambiguous);
  const label = useBn(
    `Four QA agents passing files, ${run} of 4 have run${stopped ? ", chain stopped" : ""}`,
    `চারটি QA এজেন্ট ফাইল পাঠাচ্ছে, ${run}টি চলেছে${stopped ? ", চেইন থেমেছে" : ""}`,
  );
  const group = useBn("Story", "স্টোরি");
  const clearText = useBn("Clear story", "স্পষ্ট স্টোরি");
  const vagueText = useBn("Vague story", "অস্পষ্ট স্টোরি");

  const gateEn = gate ? `Gate: ${gate}` : stopped ? "asks you" : "Gate: —";
  const gateBn = gate ? `Gate: ${gate}` : stopped ? "আপনাকে জিজ্ঞেস" : "Gate: —";
  const humanState = person && (stopped || step >= 5) ? "response" : gate ? "request" : "idle";
  const hFrom = [POS.reviewer.x, ROW_Y - H - 6] as const;
  const hTo = [HUMAN.x, HUMAN.y + 60] as const;
  const showGatePill = step >= 4 || stopped;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={HUMAN.x} y={HUMAN.y + 28} w={104} active={person && step >= 5} />
        {AGENT_IDS.map((id, k) => (
          <Tile key={id} x={POS[id].x} y={ROW_Y + W * 0.75} w={W * 1.55} active={k === run - 1 && step < 4} />
        ))}

        {AGENT_IDS.slice(0, 3).map((id, k) => {
          const next = AGENT_IDS[k + 1] as AgentId;
          const a: readonly [number, number] = [POS[id].x + W + 8, ROW_Y];
          const b: readonly [number, number] = [POS[next].x - W - 8, ROW_Y];
          const written = k < run;
          const latest = k === run - 1;
          const blocked = stopped && k === 0;
          const state = !written || blocked ? (blocked ? "skipped" : "idle") : latest && step < 4 ? "request" : "response";
          const file = OUTPUT_FILE[id] ?? "";
          return (
            <g key={id}>
              <Link id={`maq-link-${id}`} from={a} to={b} state={state} bend={0} />
              {!reduced && state === "request" ? <Traveller path={linkPath(a, b, 0)} colour="#d0683a" /> : null}
              {written ? <Pill className="dts-hop" x={(a[0] + b[0]) / 2} y={ROW_Y - 42} en={file} bn={file} tone={blocked ? "paper" : "green"} /> : null}
            </g>
          );
        })}

        <Link id="maq-link-human" from={hFrom} to={hTo} state={humanState} bend={0} />
        {!reduced && humanState === "request" ? <Traveller path={linkPath(hFrom, hTo, 0)} colour="#d0683a" /> : null}
        {showGatePill ? <Pill className="dts-hop" x={POS.reviewer.x} y={(hFrom[1] + hTo[1]) / 2} en={gateEn} bn={gateBn} tone={gate ? "green" : "paper"} /> : null}

        <IsoLaptop x={HUMAN.x} y={HUMAN.y} active={person && step >= 5} />
        <Pill x={HUMAN.x - 130} y={HUMAN.y - 40} en="you · human" bn="আপনি · মানুষ" tone="green" />
        {step >= 5 ? (
          <Pill className="dts-hop" x={HUMAN.x - 170} y={HUMAN.y + 10} en={stopped ? "answer questions" : "approve the post"} bn={stopped ? "প্রশ্নের উত্তর দিন" : "পোস্ট অনুমোদন করুন"} />
        ) : null}

        {AGENT_IDS.map((id, k) => {
          const place = POS[id];
          const reached = k < run;
          const status = statusOf(id, ambiguous);
          const isBlocked = reached && status === "blocked";
          const count = id === "analyst" ? questions : 0;
          return (
            <g key={id}>
              <IsoCube
                x={place.x}
                y={ROW_Y}
                w={W}
                tone={place.tone}
                icon={place.icon}
                active={k === run - 1 && step < 4}
                dim={!reached}
                lines={[<SvgT key="a" en={place.name.en} bn={place.name.bn} />, <SvgT key="b" en={`agent ${k + 1}`} bn={`এজেন্ট ${k + 1}`} />]}
              />
              {reached && id !== "reviewer" ? (
                <Pill
                  className="dts-hop"
                  x={place.x}
                  y={ROW_Y + H + 28}
                  en={`${status} · ${count} open`}
                  bn={`${isBlocked ? "ব্লকড" : "শেষ"} · ${count} প্রশ্ন`}
                  tone={isBlocked ? "paper" : "green"}
                />
              ) : null}
              {id === "reviewer" && step >= 3 && !stopped ? (
                <Pill className="dts-hop" x={place.x} y={ROW_Y + H + 28} en="reads files only" bn="শুধু ফাইল পড়ে" />
              ) : null}
              {!reached && stopped && k === 1 ? <Pill className="dts-hop" x={place.x + 100} y={ROW_Y + H + 70} en={`chain stops · ${AMBIGUOUS_QUESTIONS} open`} bn={`চেইন থামে · ${AMBIGUOUS_QUESTIONS} প্রশ্ন`} /> : null}
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!ambiguous} aria-label={clearText} onClick={() => { setAmbiguous(false); onLive(false); }}>
          <T en="Clear story" bn="স্পষ্ট স্টোরি" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={ambiguous} aria-label={vagueText} onClick={() => { setAmbiguous(true); onLive(true); }}>
          <T en="Vague story" bn="অস্পষ্ট স্টোরি" />
        </button>
      </div>
    </div>
  );
}
