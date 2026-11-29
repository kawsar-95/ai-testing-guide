"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  KEEP_MESSAGES,
  ORDER,
  SUMMARY_TOKENS,
  MSG_TOKENS,
  WINDOW_TOKENS,
  firstMessageSent,
  fullMessages,
  hasSummary,
  keptMessages,
  orderState,
  threadsShown,
  tokensSent,
  trimActive,
  turnAt,
  windowPercent,
  type OrderState,
} from "@/lib/visuals/building-chatbots";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 170 };
const BOT = { x: 420, y: 170, w: 62 };
const STORE = { x: 690, y: 170, w: 52 };

/** The context window bar: 80 slots of 7.5 px, one slot for one message of 200 tokens (example). */
const BAR = { x: 100, y: 344, h: 28, pitch: 7.5 };
const SLOTS = WINDOW_TOKENS / MSG_TOKENS;
const COLOUR = { user: "#f0b898", bot: "#b9d9a0", summary: "#c7b5e6", order: "#4f9a58", badSummary: "#fffaf2" };

const ORDER_NOTE: Record<OrderState, { en: string; bn: string; green: boolean }> = {
  known: { en: `bot knows order ${ORDER}`, bn: `বট জানে অর্ডার ${ORDER}`, green: true },
  buried: { en: `order ${ORDER} forgotten`, bn: `${ORDER} ভুলে গেছে`, green: false },
  cut: { en: `order ${ORDER} cut off`, bn: `${ORDER} কাটা পড়েছে`, green: false },
  summary: { en: `${ORDER} kept in summary`, bn: `সারাংশে ${ORDER} আছে`, green: true },
  lost: { en: `summary skips ${ORDER}`, bn: `সারাংশে ${ORDER} নেই`, green: false },
};

/** The chat history as a bar of messages inside the context window, with a trimming switch. */
export function BuildingChatbotsStage({ step, reduced, onLive }: StageProps) {
  const [trim, setTrim] = useState(true);
  const turn = turnAt(step);
  const total = fullMessages(turn);
  const kept = keptMessages(step, trim);
  const summary = hasSummary(step, trim);
  const trimming = trimActive(step, trim);
  const state = orderState(step, trim);
  const note = ORDER_NOTE[state];
  const percent = windowPercent(step, trim);
  const tokens = tokensSent(step, trim);
  const orderSent = firstMessageSent(step, trim);
  const threads = threadsShown(step);
  const badSummary = summary && state === "lost";
  const itemsText = kept + (summary ? 1 : 0);
  const rot = !trimming && step >= 3;

  const label = useBn(
    `Chat history at turn ${turn}: ${itemsText} messages in the request, window ${percent}% full`,
    `পালা ${turn}-এর চ্যাট ইতিহাস: অনুরোধে ${itemsText}টা মেসেজ, উইন্ডো ${percent}% ভরা`,
  );
  const group = useBn("Trimming", "ছাঁটাই");
  const offLabel = useBn("Trimming off", "ছাঁটাই বন্ধ");
  const onLabel = useBn("Trimming on", "ছাঁটাই চালু");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [BOT.x - BOT.w - 10, BOT.y] as const;
  const a2 = [BOT.x + BOT.w + 10, BOT.y] as const;
  const b2 = [STORE.x - STORE.w - 10, STORE.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);

  const cells: { x: number; w: number; fill: string; mark: boolean }[] = [];
  let cursor = 0;
  if (summary) {
    const w = (SUMMARY_TOKENS / MSG_TOKENS) * BAR.pitch - 1.2;
    cells.push({ x: BAR.x + cursor, w: Math.round(w * 100) / 100, fill: badSummary ? COLOUR.badSummary : COLOUR.order, mark: !badSummary });
    cursor += (SUMMARY_TOKENS / MSG_TOKENS) * BAR.pitch;
  }
  for (let k = 0; k < kept; k++) {
    const index = total - kept + k;
    const isOrder = index === 0;
    cells.push({ x: Math.round((BAR.x + cursor + k * BAR.pitch) * 100) / 100, w: BAR.pitch - 1.2, fill: isOrder ? COLOUR.order : index % 2 === 0 ? COLOUR.user : COLOUR.bot, mark: isOrder });
  }
  const barWidth = SLOTS * BAR.pitch;
  const fillEnd = Math.round((BAR.x + (tokens / MSG_TOKENS) * BAR.pitch) * 100) / 100;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={BOT.x} y={BOT.y + BOT.w * 0.75} w={BOT.w * 1.55} active={!rot || trimming} />
        {threads ? <Tile x={STORE.x} y={STORE.y + STORE.w * 0.75} w={STORE.w * 1.55} active /> : null}

        <Link id="chat-link-in" from={a1} to={b1} state="request" bend={0} />
        {!reduced ? <Traveller path={path1} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 24} en={`${itemsText} ${itemsText === 1 ? "message" : "messages"}`} bn={`${itemsText}টা মেসেজ`} />
        {threads ? (
          <g>
            <Link id="chat-link-store" from={a2} to={b2} state="response" bend={0} />
            {!reduced ? <Traveller path={path2} colour="#4f9a58" /> : null}
            <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en="thread_id" bn="thread_id" />
          </g>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 90} en={`turn ${turn}`} bn={`পালা ${turn}`} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en={threads ? "User A" : "User"} bn={threads ? "ব্যবহারকারী A" : "ব্যবহারকারী"} tone="green" />

        <IsoCube x={BOT.x} y={BOT.y} w={BOT.w} tone={state === "known" || state === "summary" ? "green" : "yellow"} icon="server" active lines={[<SvgT key="a" en="Bot API" bn="বট API" />, <SvgT key="b" en="stateless" bn="স্টেটলেস" />]} />
        <Pill className="dts-hop" x={BOT.x} y={BOT.y - BOT.w * 1.155 - 18} en={`order ${ORDER} in input: ${orderSent || state === "summary" ? "yes" : "no"}`} bn={`ইনপুটে ${ORDER}: ${orderSent || state === "summary" ? "আছে" : "নেই"}`} tone={orderSent || state === "summary" ? "green" : "paper"} />
        <Pill className="dts-hop" x={BOT.x} y={BOT.y + BOT.w * 1.155 + 22} en={note.en} bn={note.bn} tone={note.green ? "green" : "paper"} />

        {threads ? (
          <g>
            <IsoCube x={STORE.x} y={STORE.y} w={STORE.w} tone="violet" icon="db" active lines={[<SvgT key="a" en="Threads" bn="থ্রেড" />]} />
            <Pill className="dts-hop" x={STORE.x} y={STORE.y - STORE.w * 1.155 - 18} en="thread A · own list" bn="থ্রেড A · নিজের" tone="green" />
            <Pill className="dts-hop" x={STORE.x} y={STORE.y + STORE.w * 1.155 + 22} en="thread B · own list" bn="থ্রেড B · নিজের" />
          </g>
        ) : null}

        {/* The context window: one slot for each message. */}
        <text x={BAR.x} y={BAR.y - 14} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en={`context window · ${WINDOW_TOKENS} tokens (example)`} bn={`কনটেক্সট উইন্ডো · ${WINDOW_TOKENS} টোকেন (উদাহরণ)`} />
        </text>
        <Pill className="dts-hop" x={BAR.x + barWidth - 52} y={BAR.y - 20} en={`${percent}% full`} bn={`${percent}% ভরা`} tone={percent >= 90 ? "paper" : "green"} />
        <rect x={BAR.x - 4} y={BAR.y - 4} width={barWidth + 8} height={BAR.h + 8} rx={7} fill="#fffaf2" stroke="#46413b" strokeWidth={2} />
        {cells.map((cell, i) => (
          <rect key={i} x={cell.x} y={BAR.y} width={cell.w} height={BAR.h} rx={1.5} fill={cell.fill} stroke={cell.fill === COLOUR.badSummary ? "#d0683a" : "none"} strokeWidth={cell.fill === COLOUR.badSummary ? 1.5 : 0} strokeDasharray={cell.fill === COLOUR.badSummary ? "3 2" : undefined} />
        ))}
        <line x1={fillEnd} x2={fillEnd} y1={BAR.y - 4} y2={BAR.y + BAR.h + 4} stroke="#d0683a" strokeWidth={2} />
        <text x={BAR.x} y={BAR.y + BAR.h + 26} fontSize="12" fill="#34302b">
          <SvgT
            en={trimming ? `request: last ${KEEP_MESSAGES} messages${summary ? " + summary" : ""}` : `request: all ${total} messages`}
            bn={trimming ? `অনুরোধ: শেষ ${KEEP_MESSAGES}টা মেসেজ${summary ? " + সারাংশ" : ""}` : `অনুরোধ: সব ${total}টা মেসেজ`}
          />
        </text>

        {[
          { x: 100, c: COLOUR.user, en: "user", bn: "ব্যবহারকারী" },
          { x: 230, c: COLOUR.bot, en: "bot reply", bn: "বটের উত্তর" },
          { x: 370, c: COLOUR.order, en: `turn 1 · order ${ORDER}`, bn: `পালা 1 · অর্ডার ${ORDER}` },
          { x: 590, c: COLOUR.summary, en: "summary", bn: "সারাংশ" },
        ].map((item) => (
          <g key={item.en}>
            <rect x={item.x} y={436} width={14} height={14} rx={3} fill={item.c} stroke="#46413b" strokeWidth={1.2} />
            <text x={item.x + 20} y={448} fontSize="12" fill="#34302b">
              <SvgT en={item.en} bn={item.bn} />
            </text>
          </g>
        ))}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!trim} aria-label={offLabel} onClick={() => { setTrim(false); onLive(false); }}>
          <T en="Trimming off" bn="ছাঁটাই বন্ধ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={trim} aria-label={onLabel} onClick={() => { setTrim(true); onLive(true); }}>
          <T en="Trimming on" bn="ছাঁটাই চালু" />
        </button>
      </div>
    </div>
  );
}
