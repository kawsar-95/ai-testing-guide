"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_PICK,
  SESSION_PROMPTS,
  STEP_BAD,
  STEP_BASH,
  STEP_DB,
  STEP_EDIT,
  STEP_MENU,
  STEP_MORE_PROMPTS,
  STEP_RESTORED,
  editsLeft,
  editsSoFar,
  promptsKept,
  promptsSoFar,
} from "@/lib/visuals/harness-checkpointing";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const NODE_Y = 50;
const nodeX = (k: number) => 160 + 120 * (k - 1);

const FILES = { x: 110, y: 275, w: 50 };
const CHAT = { x: 275, y: 275, w: 50 };
const BASH = { x: 440, y: 275, w: 50 };
const DB = { x: 665, y: 275, w: 52 };
const noteY = (c: { y: number; w: number }) => c.y + c.w * 1.155 + 22;
const topY = (c: { y: number; w: number }) => c.y - c.w * 1.155 - 5;

/** A timeline of checkpoints, the files, the chat and the Bash file inside the box, and a remote database outside. */
export function HarnessCheckpointingStage({ step, reduced, onLive }: StageProps) {
  const [pick, setPick] = useState(DEFAULT_PICK);
  const prompts = promptsSoFar(step);
  const edits = editsSoFar(step);
  const rewound = step >= STEP_RESTORED;
  const menuOpen = step >= STEP_MENU;
  const bashMade = step >= STEP_BAD;

  const label = useBn("Checkpoints on a timeline, the files and chat that a rewind restores, and a Bash file and a remote database that it does not", "টাইমলাইনে checkpoint, rewind যে ফাইল ও চ্যাট ফেরায়, আর যে Bash ফাইল ও রিমোট ডেটাবেস ফেরায় না");
  const group = useBn("Rewind point", "rewind-এর বিন্দু");
  const sliderLabel = useBn("Checkpoint to rewind to", "যে checkpoint-এ ফিরবেন");

  const filesNote = rewound
    ? { en: `restored · ${editsLeft(pick)} edits`, bn: `ফিরল · ${editsLeft(pick)} এডিট`, green: true }
    : step >= STEP_BAD
      ? { en: "bad edit lands", bn: "খারাপ এডিট বসেছে", green: false }
      : edits > 0
        ? { en: `${edits} tracked ${edits === 1 ? "edit" : "edits"}`, bn: `${edits}টা ট্র্যাক এডিট`, green: false }
        : null;
  const chatNote = rewound
    ? { en: `back to ${promptsKept(pick)} prompts`, bn: `${promptsKept(pick)}টা prompt-এ ফিরল`, green: true }
    : { en: `${prompts} ${prompts === 1 ? "prompt" : "prompts"}`, bn: `${prompts}টা prompt`, green: false };
  const bashNote = !bashMade ? null : step >= STEP_BASH ? { en: "not tracked", bn: "ট্র্যাক হয় না" } : { en: "made by Bash", bn: "Bash বানিয়েছে" };
  const dbNote = !bashMade ? null : step >= STEP_DB ? { en: "row still there", bn: "সারি এখনো আছে" } : { en: "row written", bn: "সারি লেখা হয়েছে" };

  // The save link (step 0 and 1): the files go to the newest checkpoint.
  const saveFrom: readonly [number, number] = [FILES.x + 6, topY(FILES)];
  const saveTo: readonly [number, number] = [nodeX(prompts) - 4, NODE_Y + 20];
  const savePath = linkPath(saveFrom, saveTo);
  // The restore links (step 5): from the picked checkpoint back to the files and the chat.
  const fromPick: readonly [number, number] = [nodeX(pick), NODE_Y + 20];
  const toFiles: readonly [number, number] = [FILES.x - 4, topY(FILES)];
  const toChat: readonly [number, number] = [CHAT.x, topY(CHAT)];
  const filesPath = linkPath(fromPick, toFiles);
  const chatPath = linkPath(fromPick, toChat);
  // The remote write link (step 3).
  const dbFrom: readonly [number, number] = [BASH.x + BASH.w + 8, BASH.y];
  const dbTo: readonly [number, number] = [DB.x - DB.w - 10, DB.y];
  const dbPath = linkPath(dbFrom, dbTo);
  const dbMid: readonly [number, number] = [(dbFrom[0] + dbTo[0]) / 2 + (dbTo[1] - dbFrom[1]) * -0.09, (dbFrom[1] + dbTo[1]) / 2 + (dbTo[0] - dbFrom[0]) * 0.09 + 30];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* The box of the harness (the machine). Everything inside it is under the checkpoints; the database is outside. */}
        <rect x={20} y={128} width={505} height={312} rx={18} fill="none" stroke="#46413b" strokeWidth={2} strokeDasharray="7 6" />

        <Tile x={FILES.x} y={FILES.y + FILES.w * 0.75} w={FILES.w * 1.55} active={step === STEP_EDIT || step === STEP_RESTORED} />
        <Tile x={CHAT.x} y={CHAT.y + CHAT.w * 0.75} w={CHAT.w * 1.55} active={step === STEP_RESTORED} />
        <Tile x={BASH.x} y={BASH.y + BASH.w * 0.75} w={BASH.w * 1.55} active={step === STEP_BAD || step === STEP_BASH} />
        <Tile x={DB.x} y={DB.y + DB.w * 0.75} w={DB.w * 1.55} active={step === STEP_BAD || step === STEP_DB} />

        {/* Timeline of checkpoints */}
        <line x1={125} y1={NODE_Y} x2={nodeX(SESSION_PROMPTS) + 60} y2={NODE_Y} stroke="#c6bbac" strokeWidth={3} strokeDasharray="5 6" strokeLinecap="round" />
        {prompts > 1 ? <line x1={nodeX(1)} y1={NODE_Y} x2={nodeX(prompts)} y2={NODE_Y} stroke="#46413b" strokeWidth={3} strokeLinecap="round" /> : null}
        {Array.from({ length: SESSION_PROMPTS }, (_, i) => i + 1).map((k) => {
          const exists = k <= prompts;
          const gone = rewound && k > pick;
          const here = rewound ? k === pick : menuOpen && k === pick;
          const newest = !menuOpen && k === prompts;
          return (
            <g key={k} opacity={gone ? 0.35 : 1}>
              <circle cx={nodeX(k) + 2} cy={NODE_Y + 3.5} r={17} fill="#1d1b18" opacity={exists ? 1 : 0} />
              <circle cx={nodeX(k)} cy={NODE_Y} r={17} fill={here ? "#cfe3b2" : exists ? "#fffaf2" : "#f4ece0"} stroke={exists ? "#1d1b18" : "#c6bbac"} strokeWidth={newest || here ? 3.2 : 2} strokeDasharray={exists ? undefined : "4 4"} />
              <text x={nodeX(k)} y={NODE_Y + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill={exists ? "#1d1b18" : "#c6bbac"}>
                {k}
              </text>
            </g>
          );
        })}
        <Pill x={70} y={NODE_Y} en="checkpoints" bn="চেকপয়েন্ট" />
        {menuOpen ? <Pill className="dts-hop" x={nodeX(pick)} y={14} en={rewound ? "rewound here" : "rewind here"} bn={rewound ? "এখানে ফিরল" : "এখানে ফিরুন"} tone={rewound ? "green" : "paper"} /> : null}

        {/* Links */}
        {step < STEP_MORE_PROMPTS ? <Link id="hcp-link-save" from={saveFrom} to={saveTo} state="request" /> : null}
        {!reduced && step < STEP_MORE_PROMPTS ? <Traveller path={savePath} colour="#d0683a" /> : null}
        {step < STEP_MORE_PROMPTS ? <Pill className="dts-hop" x={(saveFrom[0] + saveTo[0]) / 2 + 52} y={(saveFrom[1] + saveTo[1]) / 2 + 12} en="snapshot saved" bn="স্ন্যাপশট সেভ" /> : null}
        {step === STEP_RESTORED ? <Link id="hcp-link-files" from={fromPick} to={toFiles} state="response" /> : null}
        {step === STEP_RESTORED ? <Link id="hcp-link-chat" from={fromPick} to={toChat} state="response" /> : null}
        {!reduced && step === STEP_RESTORED ? <Traveller path={filesPath} colour="#4f9a58" /> : null}
        {!reduced && step === STEP_RESTORED ? <Traveller path={chatPath} colour="#4f9a58" /> : null}
        {bashMade ? <Link id="hcp-link-db" from={dbFrom} to={dbTo} state={step === STEP_BAD ? "request" : "idle"} /> : null}
        {!reduced && step === STEP_BAD ? <Traveller path={dbPath} colour="#d0683a" /> : null}
        {step === STEP_BAD ? <Pill className="dts-hop" x={dbMid[0]} y={dbMid[1]} en="remote write" bn="রিমোট লেখা" /> : null}

        {/* Objects */}
        <IsoCube x={FILES.x} y={FILES.y} w={FILES.w} tone="blue" icon="steps" active={step === STEP_EDIT || step === STEP_RESTORED} lines={[<SvgT key="a" en="Files" bn="ফাইল" />, <SvgT key="b" en="app.py" bn="app.py" />]} />
        <IsoCube x={CHAT.x} y={CHAT.y} w={CHAT.w} tone="violet" icon="user" active={step === STEP_RESTORED} lines={[<SvgT key="a" en="Chat" bn="চ্যাট" />, <SvgT key="b" en="conversation" bn="কথোপকথন" />]} />
        <IsoCube x={BASH.x} y={BASH.y} w={BASH.w} tone="yellow" icon="plus" active={step === STEP_BAD || step === STEP_BASH} dim={!bashMade} lines={[<SvgT key="a" en="Bash" bn="Bash" />, <SvgT key="b" en="out.log" bn="out.log" />]} />
        <IsoCube x={DB.x} y={DB.y} w={DB.w} tone="green" icon="db" active={step === STEP_BAD || step === STEP_DB} dim={!bashMade} lines={[<SvgT key="a" en="Database" bn="ডেটাবেস" />, <SvgT key="b" en="remote" bn="রিমোট" />]} />

        {filesNote ? <Pill className="dts-hop" x={FILES.x} y={noteY(FILES)} en={filesNote.en} bn={filesNote.bn} tone={filesNote.green ? "green" : "paper"} /> : null}
        <Pill className="dts-hop" x={CHAT.x} y={noteY(CHAT)} en={chatNote.en} bn={chatNote.bn} tone={chatNote.green ? "green" : "paper"} />
        {bashNote ? <Pill className="dts-hop" x={BASH.x} y={noteY(BASH)} en={bashNote.en} bn={bashNote.bn} /> : null}
        {dbNote ? <Pill className="dts-hop" x={DB.x} y={noteY(DB)} en={dbNote.en} bn={dbNote.bn} /> : null}

        <Pill x={380} y={412} en="Claude Code · your machine" bn="Claude Code · আপনার মেশিন" />

        {/* The rewind menu */}
        {menuOpen ? (
          <g>
            <Pill className="dts-hop" x={60} y={476} en="/rewind" bn="/rewind" tone="green" />
            <Pill className="dts-hop" x={194} y={476} en="code + conversation" bn="কোড + কথোপকথন" tone={rewound ? "green" : "paper"} />
            <Pill className="dts-hop" x={366} y={476} en="conversation only" bn="শুধু কথোপকথন" />
            <Pill className="dts-hop" x={500} y={476} en="code only" bn="শুধু কোড" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Rewind to checkpoint" bn="যে checkpoint-এ ফিরবেন" />
          </span>
          <input
            type="range"
            min={1}
            max={SESSION_PROMPTS}
            step={1}
            value={pick}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setPick(v);
              onLive(v);
            }}
          />
          <output aria-hidden="true">
            {pick} / {SESSION_PROMPTS}
          </output>
        </label>
      </div>
    </div>
  );
}
