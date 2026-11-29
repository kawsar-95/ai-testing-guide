"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DAYS, ERROR_RATE_PCT, LATENCY_P95_S, LAUNCH_DAY, TOKEN_JUMP_PCT, THUMBS_DOWN_MULT, EVAL_CARD_QUESTIONS, alertFires, dailyCostUsd, daysShown, tokensK, BASE_TOKENS_K, type View } from "@/lib/visuals/ai-production-monitoring";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const GREEN = "#4f9a58";
const RED = "#d0683a";
const BOT = { x: 400, y: 120, w: 50 };
const SVC = { x: 170, y: 150, w: 58 };
const AI = { x: 630, y: 150, w: 58 };
const ROW_W = 172;
const DAY_BN = ["সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র"] as const;
const BAR_X = 306;
const BAR_STEP = 40;
const BAR_W = 28;
const BASE_Y = 410;
const SCALE = 0.09;

type Row = { en: string; bn: string; ok: boolean; off?: boolean };

/** One gauge: a status dot and a short line, in a paper bar. (x, y) is the centre. */
function GaugeRow({ x, y, row }: { x: number; y: number; row: Row }) {
  const dot = row.off ? "#c6bbac" : row.ok ? GREEN : RED;
  return (
    <g opacity={row.off ? 0.55 : 1}>
      <rect x={x - ROW_W / 2 + 1.5} y={y - 13 + 2.5} width={ROW_W} height="26" rx="8" fill="#1d1b18" />
      <rect x={x - ROW_W / 2} y={y - 13} width={ROW_W} height="26" rx="8" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" strokeDasharray={row.off ? "4 4" : undefined} />
      <circle cx={x - ROW_W / 2 + 14} cy={y} r="6" fill={dot} stroke="#1d1b18" strokeWidth="1.5" />
      <text x={x - ROW_W / 2 + 28} y={y + 4.5} fontSize="12" fontWeight="700" fill="#1d1b18">
        <SvgT en={row.en} bn={row.bn} />
      </text>
    </g>
  );
}

/** Two dashboards for one chatbot, with a switch for the service view or the AI view. */
export function AiProductionMonitoringStage({ step, reduced, onLive }: StageProps) {
  const [view, setView] = useState<View>("service");
  const aiOn = step >= 1;
  const jumped = step >= 2;
  const thumbs = step >= 3;
  const drift = step >= 4;
  const fixed = step >= 5;
  const broken = step >= 6;
  const shown = daysShown(step);
  const cost = dailyCostUsd(step);
  const svcFocus = view === "service";

  const label = useBn("A chatbot with a service dashboard and an AI dashboard", "একটা চ্যাটবট, তার সার্ভিস ড্যাশবোর্ড আর AI ড্যাশবোর্ড");
  const group = useBn("Dashboard view", "ড্যাশবোর্ড ভিউ");
  const svcLabel = useBn("Service view", "সার্ভিস ভিউ");
  const aiLabel = useBn("AI view", "AI ভিউ");

  const svcRows: readonly Row[] = [
    { en: `latency p95 ${LATENCY_P95_S} s`, bn: `latency p95 ${LATENCY_P95_S} s`, ok: true },
    { en: "traffic · normal", bn: "traffic · স্বাভাবিক", ok: true },
    { en: `errors ${ERROR_RATE_PCT} %`, bn: `errors ${ERROR_RATE_PCT} %`, ok: true },
    { en: "saturation · normal", bn: "saturation · স্বাভাবিক", ok: true },
  ];
  const aiRows: readonly Row[] = [
    aiOn ? { en: `output tokens +${jumped ? TOKEN_JUMP_PCT : 0} %`, bn: `আউটপুট টোকেন +${jumped ? TOKEN_JUMP_PCT : 0} %`, ok: !jumped } : { en: "not watched yet", bn: "এখনও দেখা হয় না", ok: true, off: true },
    thumbs ? { en: `thumbs-down ${THUMBS_DOWN_MULT}x (card)`, bn: `thumbs-down ${THUMBS_DOWN_MULT}x (card)`, ok: false } : { en: "not watched yet", bn: "এখনও দেখা হয় না", ok: true, off: true },
    aiOn ? { en: `cost a day $${cost}`, bn: `দৈনিক খরচ $${cost}`, ok: !jumped } : { en: "not watched yet", bn: "এখনও দেখা হয় না", ok: true, off: true },
  ];

  const botL = [BOT.x - BOT.w - 10, BOT.y + 12] as const;
  const svcR = [SVC.x + SVC.w + 10, SVC.y - 6] as const;
  const botR = [BOT.x + BOT.w + 10, BOT.y + 12] as const;
  const aiL = [AI.x - AI.w - 10, AI.y - 6] as const;
  const pathSvc = linkPath(botL, svcR, 0.12);
  const pathAi = linkPath(botR, aiL, -0.12);

  const botNote = broken ? { en: "200 OK, wrong answer", bn: "200 OK, ভুল উত্তর" } : fixed ? { en: `+ docs · +${EVAL_CARD_QUESTIONS} evals`, bn: `+ ডক · +${EVAL_CARD_QUESTIONS} eval` } : drift ? { en: "drift vs baseline", bn: "baseline থেকে drift" } : null;
  const baseH = BASE_TOKENS_K * SCALE;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={SVC.x} y={SVC.y + SVC.w * 0.75} w={SVC.w * 1.55} active={svcFocus} />
        <Tile x={AI.x} y={AI.y + AI.w * 0.75} w={AI.w * 1.55} active={!svcFocus} />
        <Tile x={BOT.x} y={BOT.y + BOT.w * 0.75} w={BOT.w * 1.55} active={broken || drift} />

        <Link id="apm-link-svc" from={botL} to={svcR} state="response" bend={0.12} />
        <Link id="apm-link-ai" from={botR} to={aiL} state={!aiOn ? "idle" : jumped ? "request" : "response"} bend={-0.12} />
        {!reduced ? <Traveller path={pathSvc} reverse colour={GREEN} /> : null}
        {!reduced && aiOn ? <Traveller path={pathAi} colour={jumped ? RED : GREEN} /> : null}

        {/* the bar chart of output tokens by day */}
        <rect x="288" y="205" width="224" height="237" rx="14" fill="#fffaf2" fillOpacity="0.7" stroke="#b2d491" strokeWidth="1.5" />
        <Pill x={400} y={228} en="tokens per day" bn="প্রতিদিন টোকেন" />
        <line x1="296" y1={BASE_Y} x2="504" y2={BASE_Y} stroke="#46413b" strokeWidth="1.5" opacity="0.5" />
        {DAYS.map((d, i) => {
          const h = tokensK(i) * SCALE;
          const on = i < shown;
          return (
            <g key={d}>
              {on ? <rect x={BAR_X + i * BAR_STEP} y={BASE_Y - h} width={BAR_W} height={h} rx="3" fill={i >= LAUNCH_DAY && jumped ? RED : "#9dbde4"} stroke="#46413b" strokeWidth="1.8" /> : null}
              <text x={BAR_X + i * BAR_STEP + BAR_W / 2} y={BASE_Y + 18} textAnchor="middle" fontSize="11" fontWeight="600" fill="#46413b">
                <SvgT en={d} bn={DAY_BN[i] ?? d} />
              </text>
            </g>
          );
        })}
        {drift && shown > 0 ? <line x1="298" y1={BASE_Y - baseH} x2="502" y2={BASE_Y - baseH} stroke="#1d1b18" strokeWidth="2" strokeDasharray="6 5" /> : null}
        {jumped ? <Pill className="dts-hop" x={BAR_X + LAUNCH_DAY * BAR_STEP + 14} y={262} en="launch day" bn="লঞ্চের দিন" /> : null}

        <g opacity={svcFocus ? 1 : 0.5}>
          <IsoCube x={SVC.x} y={SVC.y} w={SVC.w} tone="green" icon="server" active={svcFocus} lines={[<SvgT key="a" en="Service" bn="সার্ভিস" />, <SvgT key="b" en="view" bn="ভিউ" />]} />
          {svcRows.map((r, i) => (
            <GaugeRow key={r.en} x={SVC.x} y={262 + i * 34} row={r} />
          ))}
          <Pill className="dts-hop" x={SVC.x} y={SVC.y - SVC.w * 1.155 - 18} en={broken ? "no page sent" : "all green"} bn={broken ? "পেজ যায়নি" : "সব সবুজ"} tone="green" />
        </g>

        <g opacity={svcFocus ? 0.5 : 1}>
          <IsoCube x={AI.x} y={AI.y} w={AI.w} tone="yellow" icon="level" active={!svcFocus} lines={[<SvgT key="a" en="AI" bn="AI" />, <SvgT key="b" en="view" bn="ভিউ" />]} />
          {aiRows.map((r, i) => (
            <GaugeRow key={i} x={AI.x} y={262 + i * 34} row={r} />
          ))}
          <Pill className="dts-hop" x={AI.x} y={AI.y - AI.w * 1.155 - 18} en={broken ? "quality alert" : jumped ? "needs a look" : "watching"} bn={broken ? "মানের অ্যালার্ট" : jumped ? "দেখা দরকার" : "নজরে আছে"} />
        </g>

        <IsoCube x={BOT.x} y={BOT.y} w={BOT.w} tone="violet" icon="user" active lines={[<SvgT key="a" en="Support" bn="সাপোর্ট" />, <SvgT key="b" en="chatbot" bn="চ্যাটবট" />]} />
        {botNote ? <Pill className="dts-hop" x={BOT.x} y={BOT.y + BOT.w * 1.155 + 22} en={botNote.en} bn={botNote.bn} tone={fixed && !broken ? "green" : "paper"} /> : null}
        {alertFires(view) && broken ? <Pill className="dts-hop" x={AI.x} y={400} en="alert fires" bn="অ্যালার্ট আসে" tone="green" /> : null}
        {!alertFires(view) && broken ? <Pill className="dts-hop" x={SVC.x} y={400} en="no alert" bn="অ্যালার্ট নেই" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={view === "service"} aria-label={svcLabel} onClick={() => { setView("service"); onLive("service"); }}>
          <T en="Service view" bn="সার্ভিস ভিউ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={view === "ai"} aria-label={aiLabel} onClick={() => { setView("ai"); onLive("ai"); }}>
          <T en="AI view" bn="AI ভিউ" />
        </button>
      </div>
    </div>
  );
}
