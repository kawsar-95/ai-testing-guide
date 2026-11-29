"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ANSWER_STEP, CHANGE_STEP, UPDATE_STEP, WRITE_STEP, answerIsClear, conflictCount, factCount, factsAt, isConflict, type Fact } from "@/lib/visuals/semantic-memory";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 200 };
const BOT = { x: 400, y: 190, w: 62 };
const STORE = { x: 690, y: 190, w: 52 };
const SLOT_Y = [334, 370, 406] as const;
const SLOT_W = 156;

const FACT_TEXT: Record<string, { en: string; bn: string }> = {
  "tests:pytest": { en: "tests: pytest", bn: "টেস্ট: pytest" },
  "server:staging": { en: "server: staging", bn: "সার্ভার: staging" },
  "tests:new runner": { en: "tests: new runner", bn: "টেস্ট: নতুন runner" },
};

type Say = { en: string; bn: string };
const SAYS: readonly Say[] = [
  { en: "we use pytest + staging", bn: "আমাদের pytest + staging" },
  { en: "we use pytest + staging", bn: "আমাদের pytest + staging" },
  { en: "rerun failed tests?", bn: "failed test আবার চালাই?" },
  { en: "rerun failed tests?", bn: "failed test আবার চালাই?" },
  { en: "we moved to a new runner", bn: "আমরা নতুন runner-এ গেছি" },
  { en: "we moved to a new runner", bn: "আমরা নতুন runner-এ গেছি" },
  { en: "rerun failed tests?", bn: "failed test আবার চালাই?" },
];

function FactPill({ x, y, fact, conflict }: { x: number; y: number; fact: Fact; conflict: boolean }) {
  const text = FACT_TEXT[`${fact.subject}:${fact.value}`] ?? { en: fact.value, bn: fact.value };
  return (
    <g className="dts-hop">
      <rect x={x - SLOT_W / 2 + 1.5} y={y - 14 + 2.5} width={SLOT_W} height="28" rx="8" fill="#1d1b18" />
      <rect x={x - SLOT_W / 2} y={y - 14} width={SLOT_W} height="28" rx="8" fill={conflict ? "#f6d3c2" : "#fffaf2"} stroke={conflict ? "#d0683a" : "#1d1b18"} strokeWidth="2" />
      {conflict ? (
        <text x={x - SLOT_W / 2 + 14} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill="#a8503a">
          ≠
        </text>
      ) : null}
      <text x={x + (conflict ? 8 : 0)} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
        <SvgT en={text.en} bn={text.bn} />
      </text>
    </g>
  );
}

/** The user, the chatbot and its memory, with a switch for update or insert only. */
export function SemanticMemoryStage({ step, reduced, onLive }: StageProps) {
  const [update, setUpdate] = useState(true);
  const facts = factsAt(step, update);
  const count = factCount(step, update);
  const conflicts = conflictCount(step, update);
  const clear = answerIsClear(step, update);
  const session2 = step >= 2;
  const say: Say = SAYS[Math.max(0, Math.min(step, SAYS.length - 1))] ?? { en: "", bn: "" };
  const writing = step === WRITE_STEP || step === UPDATE_STEP;
  const reading = step === 2 || step === ANSWER_STEP;
  const answering = step === 3 || step === ANSWER_STEP;
  const speaking = step === 0 || step === 2 || step === CHANGE_STEP || step === UPDATE_STEP;

  const label = useBn(
    `Chatbot memory, step ${step + 1}: ${count} facts stored, ${conflicts} conflicts`,
    `চ্যাটবটের মেমরি, ধাপ ${step + 1}: ${count}টি fact জমানো, ${conflicts}টি বিরোধ`,
  );
  const group = useBn("Changed fact", "বদলানো fact");
  const updateLabel = useBn("Update the old fact", "পুরনো fact আপডেট");
  const insertLabel = useBn("Only insert", "শুধু insert");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [BOT.x - BOT.w - 10, BOT.y] as const;
  const a2 = [BOT.x + BOT.w + 10, BOT.y] as const;
  const b2 = [STORE.x - STORE.w - 10, STORE.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const link1State = answering ? "response" : speaking ? "request" : "idle";
  const link2State = writing ? "request" : reading ? "response" : "idle";
  const botNote = step === 1 ? { en: "writes 2 facts", bn: "2টা fact লেখে" }
    : step === 2 ? { en: "reads memory first", bn: "আগে মেমরি পড়ে" }
    : step === 3 ? { en: "answer: pytest option", bn: "উত্তর: pytest option" }
    : step === 4 ? { en: "old fact is stale", bn: "পুরনো fact বাসি" }
    : step === UPDATE_STEP ? (update ? { en: "updates the old fact", bn: "পুরনো fact আপডেট" } : { en: "inserts a new fact", bn: "নতুন fact insert" })
    : step === ANSWER_STEP ? (clear ? { en: "answer: new runner", bn: "উত্তর: নতুন runner" } : { en: "pytest or new runner?", bn: "pytest নাকি নতুন runner?" })
    : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={speaking || answering} />
        <Tile x={BOT.x} y={BOT.y + BOT.w * 0.75} w={BOT.w * 1.55} active={writing || reading || answering} />
        <Tile x={STORE.x} y={STORE.y + STORE.w * 0.75} w={STORE.w * 1.55} active={writing || reading} />

        <Link id="sm-link-user" from={a1} to={b1} state={link1State} bend={0} />
        <Link id="sm-link-store" from={a2} to={b2} state={link2State} bend={0} />
        {!reduced && link1State !== "idle" ? <Traveller path={path1} reverse={answering} colour={answering ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && link2State !== "idle" ? <Traveller path={path2} reverse={reading} colour={reading ? "#4f9a58" : "#d0683a"} /> : null}
        {link1State !== "idle" ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 22} en={answering ? "answer" : "says"} bn={answering ? "উত্তর" : "বলে"} tone={answering ? "green" : "paper"} /> : null}
        {link2State !== "idle" ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 22} en={writing ? "write" : "read"} bn={writing ? "লেখা" : "পড়া"} tone={writing ? "paper" : "green"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={speaking} />
        {speaking ? <Pill className="dts-hop" x={125} y={106} en={say.en} bn={say.bn} /> : null}
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en={session2 ? "session 2" : "session 1"} bn={session2 ? "সেশন 2" : "সেশন 1"} tone="green" />

        <IsoCube x={BOT.x} y={BOT.y} w={BOT.w} tone="yellow" icon="user" active={writing || reading || answering} lines={[<SvgT key="a" en="Chatbot" bn="চ্যাটবট" />]} />
        {botNote ? <Pill className="dts-hop" x={BOT.x} y={BOT.y + 122} en={botNote.en} bn={botNote.bn} tone={step === 3 || (step === ANSWER_STEP && clear) ? "green" : "paper"} /> : null}

        <IsoCube x={STORE.x} y={STORE.y} w={STORE.w} tone={conflicts > 0 ? "yellow" : "violet"} icon="db" dim={step < WRITE_STEP} active={writing || reading} lines={[<SvgT key="a" en="Memory" bn="মেমরি" />]} />
        <Pill className="dts-hop" x={STORE.x} y={STORE.y - STORE.w * 1.155 - 18} en={`facts · ${count}`} bn={`fact · ${count}`} tone={conflicts > 0 ? "paper" : "green"} />

        {SLOT_Y.map((y, i) => {
          const fact = facts[i];
          return fact ? (
            <FactPill key={`${i}-${fact.value}`} x={STORE.x} y={y} fact={fact} conflict={isConflict(fact, step, update)} />
          ) : (
            <rect key={`e${i}`} x={STORE.x - SLOT_W / 2} y={y - 14} width={SLOT_W} height="28" rx="8" fill="none" stroke="#c6bbac" strokeWidth="1.5" strokeDasharray="4 4" />
          );
        })}
        {conflicts > 0 ? (
          <text x={STORE.x} y={SLOT_Y[2] + 38} textAnchor="middle" fontSize="12" fontWeight="700" fill="#a8503a">
            <SvgT en={`≠ ${conflicts} facts disagree`} bn={`≠ ${conflicts}টা fact অমিল`} />
          </text>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={update} aria-label={updateLabel} onClick={() => { setUpdate(true); onLive(true); }}>
          <T en="Update the old fact" bn="পুরনো fact আপডেট" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!update} aria-label={insertLabel} onClick={() => { setUpdate(false); onLive(false); }}>
          <T en="Only insert" bn="শুধু insert" />
        </button>
      </div>
    </div>
  );
}
