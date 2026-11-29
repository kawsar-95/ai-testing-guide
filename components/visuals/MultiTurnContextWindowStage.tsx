"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { answerAt, firstTurnInWindow, keptTurns, MAX_TURNS, scratchpadActive, slotText, SLOTS, tokensInWindow, TOKENS_PER_TURN, turnsAt, WINDOW_LIMIT, CORRECTION_TURN } from "@/lib/visuals/multi-turn-context-window";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const USER = { x: 105, y: 190 };
const BOT = { x: 400, y: 190, w: 62 };
const PAD = { x: 690, y: 190, w: 52 };
const CELL_W = 40;
const PITCH = 44;
const X0 = 92;
const CELL_Y = 346;
const CELL_H = 40;

const slotX = (slot: number) => X0 + (slot - 1) * PITCH;

/** The bot's note: what it works with at this step. */
function botNote(answer: string): { en: string; bn: string; good: boolean } {
  if (answer === "1001") return { en: "knows order 1001", bn: "জানে অর্ডার 1001", good: true };
  if (answer === "1002") return { en: "uses order 1002", bn: "ব্যবহার করে 1002", good: true };
  if (answer === "empty") return { en: "history is empty", bn: "ইতিহাস খালি", good: false };
  return { en: "forgot the order id", bn: "অর্ডার id ভুলেছে", good: false };
}

/** A timeline of turns, a sliding window, a bot and a scratchpad. */
export function MultiTurnContextWindowStage({ step, reduced, onLive }: StageProps) {
  const [scratch, setScratch] = useState(true);
  const turns = turnsAt(step);
  const kept = keptTurns(turns);
  const first = firstTurnInWindow(turns);
  const tokens = tokensInWindow(turns);
  const answer = answerAt(step, scratch);
  const note = botNote(answer);
  const padOn = scratchpadActive(step, scratch);
  const padExists = step >= 4;
  const reset = step >= 6;
  const silent = step === 3 || (step >= 4 && step <= 5 && answer === "lost");
  const lostFact = first > 1 && !reset;

  const label = useBn(`Conversation at turn ${turns}: ${kept} turns in a window of ${MAX_TURNS}`, `কথোপকথনের টার্ন ${turns}: ${MAX_TURNS} টার্নের উইন্ডোতে ${kept}টি টার্ন`);
  const group = useBn("Scratchpad", "স্ক্র্যাচপ্যাড");
  const onLabel = useBn("Scratchpad on", "স্ক্র্যাচপ্যাড চালু");
  const offLabel = useBn("Scratchpad off", "স্ক্র্যাচপ্যাড বন্ধ");

  const a1 = [USER.x + 92, USER.y + 4] as const;
  const b1 = [BOT.x - BOT.w - 10, BOT.y] as const;
  const a2 = [BOT.x + BOT.w + 10, BOT.y] as const;
  const b2 = [PAD.x - PAD.w - 10, PAD.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);

  const winX = slotX(first) - 5;
  const winW = MAX_TURNS * PITCH - (PITCH - CELL_W) + 10;
  const winCentre = Math.max(150, Math.min(650, winX + winW / 2));
  const padLine = padExists ? (reset ? { en: "cleared", bn: "মুছে গেছে" } : padOn ? { en: "order_id", bn: "order_id" } : { en: "off", bn: "বন্ধ" }) : { en: "none yet", bn: "এখনো নেই" };
  const padNote = padOn ? { en: `order_id = ${answer === "1002" ? "1002" : "1001"}`, bn: `order_id = ${answer === "1002" ? "1002" : "1001"}` } : reset ? { en: "cleared", bn: "মুছে গেছে" } : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={USER.x} y={USER.y + 28} w={104} active />
        <Tile x={BOT.x} y={BOT.y + BOT.w * 0.75} w={BOT.w * 1.55} active={!reset} />
        <Tile x={PAD.x} y={PAD.y + PAD.w * 0.75} w={PAD.w * 1.55} active={padOn} />

        <Link id="mtcw-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="mtcw-link-out" from={a2} to={b2} state={padOn ? "response" : "skipped"} bend={0} />
        {!reduced ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && padOn ? <Traveller path={path2} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 22} en={`${kept} / ${kept - 1} msgs`} bn={`${kept} / ${kept - 1} বার্তা`} />
        {padOn ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 22} en="saved once" bn="একবার রাখা" tone="green" /> : null}

        <IsoLaptop x={USER.x} y={USER.y} active />
        <Pill x={USER.x} y={USER.y + 92} en="user" bn="ব্যবহারকারী" tone="green" />

        <IsoCube x={BOT.x} y={BOT.y} w={BOT.w} tone={note.good ? "yellow" : "violet"} icon="server" active lines={[<SvgT key="a" en="Bot" bn="বট" />]} />
        <Pill className="dts-hop" x={BOT.x} y={BOT.y - BOT.w * 1.155 - 18} en={note.en} bn={note.bn} tone={note.good ? "green" : "paper"} />
        {silent || (step === 3) ? <Pill className="dts-hop" x={BOT.x} y={BOT.y + 112} en="no error shown" bn="কোনো ত্রুটি নেই" /> : null}

        <IsoCube x={PAD.x} y={PAD.y} w={PAD.w} tone="green" icon="db" dim={!padOn} lines={[<SvgT key="a" en="Scratchpad" bn="স্ক্র্যাচপ্যাড" />, <SvgT key="b" en={padLine.en} bn={padLine.bn} />]} />
        {padNote ? <Pill className="dts-hop" x={PAD.x} y={PAD.y - PAD.w * 1.155 - 18} en={padNote.en} bn={padNote.bn} tone={padOn ? "green" : "paper"} /> : null}

        {/* The turns: one slot for each turn, and the window that slides over them. */}
        <rect x={winX} y={CELL_Y - 8} width={winW} height={CELL_H + 16} rx={10} fill="#cfe3b2" fillOpacity={0.35} stroke="#4f9a58" strokeWidth={3} style={reduced ? undefined : { transition: "x 400ms ease" }} />
        {Array.from({ length: SLOTS }, (_, i) => {
          const slot = i + 1;
          const x = slotX(slot);
          const exists = slot <= turns;
          const inWindow = exists && slot >= first;
          const fact = slot === 1 && !reset;
          const fill = !inWindow ? "none" : fact ? "#f0c460" : slot === CORRECTION_TURN && step === 5 ? "#e0b040" : "#9dbde4";
          const lostCell = exists && !inWindow;
          return (
            <g key={slot}>
              <rect x={x} y={CELL_Y} width={CELL_W} height={CELL_H} rx={6} fill={fill} stroke={inWindow ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={inWindow ? undefined : "4 4"} />
              {exists ? (
                <text x={x + CELL_W / 2} y={CELL_Y + 25} textAnchor="middle" fontSize={slotText(slot, step).length > 2 ? 12 : 14} fontWeight={800} fill={lostCell ? (fact || slot === 1 ? "#a8503a" : "#c6bbac") : "#1d1b18"} textDecoration={lostCell ? "line-through" : undefined}>
                  {slotText(slot, step)}
                </text>
              ) : null}
            </g>
          );
        })}
        {step <= 5 ? <Pill className="dts-hop" x={slotX(1) + CELL_W / 2} y={318} en="“order 1001”" bn="“অর্ডার 1001”" tone={lostFact ? "paper" : "green"} /> : <Pill className="dts-hop" x={slotX(1) + CELL_W / 2} y={318} en="new conversation" bn="নতুন কথোপকথন" tone="green" />}
        {step === 5 ? <Pill className="dts-hop" x={slotX(CORRECTION_TURN) + CELL_W / 2} y={318} en="“sorry, 1002”" bn="“sorry, 1002”" /> : null}
        <Pill className="dts-hop" x={winCentre} y={424} en={`window · ${tokens} / ${WINDOW_LIMIT}`} bn={`উইন্ডো · ${tokens} / ${WINDOW_LIMIT}`} tone={tokens >= WINDOW_LIMIT - TOKENS_PER_TURN ? "paper" : "green"} />
        <text x={400} y={470} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en={`example numbers: limit ${WINDOW_LIMIT} tokens, ${TOKENS_PER_TURN} per turn`} bn={`নমুনা সংখ্যা: সীমা ${WINDOW_LIMIT} টোকেন, প্রতি টার্নে ${TOKENS_PER_TURN}`} />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={scratch} aria-label={onLabel} disabled={step < 4} onClick={() => { setScratch(true); onLive(true); }}>
          <T en="Scratchpad on" bn="স্ক্র্যাচপ্যাড চালু" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!scratch} aria-label={offLabel} disabled={step < 4} onClick={() => { setScratch(false); onLive(false); }}>
          <T en="Scratchpad off" bn="স্ক্র্যাচপ্যাড বন্ধ" />
        </button>
      </div>
    </div>
  );
}
