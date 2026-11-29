"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BUG_ID, DECISION, DROPPED_RULE, SUMMARY_RULES, TRANSCRIPT_RULES, gap, testKeepsAdminRule, testRules } from "@/lib/visuals/meeting-intelligence";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const MEETING = { x: 100, y: 130, w: 46 };
const BOT = { x: 290, y: 130, w: 46 };
const TRANSCRIPT = { x: 480, y: 130, w: 50 };
const SUMMARY = { x: 690, y: 130, w: 50 };
const TICKET = { x: 280, y: 410, w: 44 };
const LAPTOP = { x: 100, y: 400 };
const CARD_H = 117;
const TRANSCRIPT_CARD = { x: 480, y: 215, w: 150 };
const SUMMARY_CARD = { x: 690, y: 215, w: 150 };
const TEST_CARD = { x: 600, y: 365, w: 190 };

type RowKind = "plain" | "admin" | "missing";
const BAR_WIDTHS = [96, 74, 104, 84];

/** A small document card: a title and one bar for each rule sentence. */
function RuleCard({ x, y, w, en, bn, rows, outline }: { x: number; y: number; w: number; en: string; bn: string; rows: readonly RowKind[]; outline?: string }) {
  const left = x - w / 2;
  return (
    <g>
      <rect x={left + 2} y={y + 3} width={w} height={CARD_H} rx="8" fill="#1d1b18" opacity="0.18" />
      <rect x={left} y={y} width={w} height={CARD_H} rx="8" fill="#fffaf2" stroke={outline ?? "#1d1b18"} strokeWidth={outline ? 3 : 2} />
      <text x={left + 10} y={y + 17} fontSize="11" fontWeight="800" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
      {rows.map((kind, i) => {
        const cy = y + 36 + i * 15.5;
        if (kind === "plain") {
          return (
            <g key={i}>
              <circle cx={left + 14} cy={cy} r="3.2" fill="#4f9a58" />
              <rect x={left + 24} y={cy - 4} width={BAR_WIDTHS[i % BAR_WIDTHS.length]} height="8" rx="4" fill="#d9cfbf" />
            </g>
          );
        }
        if (kind === "admin") {
          return (
            <g key={i}>
              <rect x={left + 6} y={cy - 8} width={w - 12} height="16" rx="5" fill="#f7d9c4" stroke="#d0683a" strokeWidth="1.5" />
              <text x={left + 14} y={cy + 3.5} fontSize="10" fontWeight="700" fill="#1d1b18">
                <SvgT en={DROPPED_RULE} bn="শুধু admin ইউজারের" />
              </text>
            </g>
          );
        }
        return (
          <g key={i}>
            <rect x={left + 6} y={cy - 8} width={w - 12} height="16" rx="5" fill="none" stroke="#a8503a" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x={left + 14} y={cy + 3.5} fontSize="10" fontWeight="700" fill="#a8503a" textDecoration="line-through">
              <SvgT en={DROPPED_RULE} bn="শুধু admin ইউজারের" />
            </text>
          </g>
        );
      })}
    </g>
  );
}

const plainRows = (n: number): RowKind[] => Array.from({ length: n }, () => "plain" as const);

/** The path from meeting audio to checked tests, with a switch: trust the summary or check the transcript. */
export function MeetingIntelligenceStage({ step, reduced, onLive }: StageProps) {
  const [checked, setChecked] = useState(false);
  const hasBot = true;
  const hasTranscript = step >= 2;
  const hasSummary = step >= 3;
  const searching = step >= 4;
  const decided = step >= 5;
  const testing = step >= 6;
  const keepsAdmin = testKeepsAdminRule(step, checked);
  const tests = testRules(step, checked);
  const holeSize = gap(step, checked);

  const label = useBn(
    `Meeting to tests: transcript ${hasTranscript ? TRANSCRIPT_RULES : 0} rules, summary ${hasSummary ? SUMMARY_RULES : 0} rules, gap ${holeSize}`,
    `মিটিং থেকে টেস্ট: ট্রান্সক্রিপ্টে ${hasTranscript ? TRANSCRIPT_RULES : 0}টা নিয়ম, সারাংশে ${hasSummary ? SUMMARY_RULES : 0}টা নিয়ম, ফাঁক ${holeSize}`,
  );
  const group = useBn("Test source", "টেস্টের উৎস");
  const trustLabel = useBn("Trust the summary", "সারাংশে ভরসা");
  const checkLabel = useBn("Check against the transcript", "ট্রান্সক্রিপ্টে যাচাই");

  const meetingToBot = linkPath([MEETING.x + MEETING.w + 8, MEETING.y], [BOT.x - BOT.w - 8, BOT.y], 0);
  const botToTranscript = linkPath([BOT.x + BOT.w + 8, BOT.y], [TRANSCRIPT.x - TRANSCRIPT.w - 8, TRANSCRIPT.y], 0);
  const transcriptToSummary = linkPath([TRANSCRIPT.x + TRANSCRIPT.w + 8, TRANSCRIPT.y], [SUMMARY.x - SUMMARY.w - 8, SUMMARY.y], 0);
  const searchFrom = [TRANSCRIPT_CARD.x - 62, TRANSCRIPT_CARD.y + CARD_H + 4] as const;
  const searchTo = [TICKET.x + 56, TICKET.y - 26] as const;
  const searchPath = linkPath(searchFrom, searchTo, 0.12);
  const searchMid: readonly [number, number] = [(searchFrom[0] + searchTo[0]) / 2 - 2, (searchFrom[1] + searchTo[1]) / 2 - 2];
  const laptopFrom = [LAPTOP.x + 84, LAPTOP.y + 4] as const;
  const laptopTo = [TICKET.x - TICKET.w - 10, TICKET.y + 4] as const;
  const trustFrom = [SUMMARY_CARD.x - 30, SUMMARY_CARD.y + CARD_H + 4] as const;
  const trustTo = [TEST_CARD.x + 50, TEST_CARD.y - 4] as const;
  const checkFrom = [TRANSCRIPT_CARD.x + 30, TRANSCRIPT_CARD.y + CARD_H + 4] as const;
  const checkTo = [TEST_CARD.x - 40, TEST_CARD.y - 4] as const;
  const testFrom = [TICKET.x + TICKET.w + 10, TICKET.y + 4] as const;
  const testTo = [TEST_CARD.x - TEST_CARD.w / 2 - 6, TEST_CARD.y + 58] as const;

  const summaryRows: RowKind[] = [...plainRows(SUMMARY_RULES), "missing"];
  const transcriptRows: RowKind[] = [...plainRows(TRANSCRIPT_RULES - 1), "admin"];
  const testRows: RowKind[] = keepsAdmin ? transcriptRows : summaryRows;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={MEETING.x} y={MEETING.y + MEETING.w * 0.75} w={MEETING.w * 1.55} active={step <= 1} />
        <Tile x={BOT.x} y={BOT.y + BOT.w * 0.75} w={BOT.w * 1.55} active={step <= 1} />
        {hasTranscript ? <Tile x={TRANSCRIPT.x} y={TRANSCRIPT.y + TRANSCRIPT.w * 0.75} w={TRANSCRIPT.w * 1.55} active={step === 2} /> : null}
        {hasSummary ? <Tile x={SUMMARY.x} y={SUMMARY.y + SUMMARY.w * 0.75} w={SUMMARY.w * 1.55} active={step === 3} /> : null}
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step >= 4} />
        <Tile x={TICKET.x} y={TICKET.y + TICKET.w * 0.75} w={TICKET.w * 1.55} active={searching} />

        <Link id="mi-link-bot" from={[MEETING.x + MEETING.w + 8, MEETING.y]} to={[BOT.x - BOT.w - 8, BOT.y]} state={step <= 1 ? "request" : "idle"} bend={0} />
        {step <= 1 && !reduced ? <Traveller path={meetingToBot} colour="#d0683a" /> : null}
        {hasTranscript ? <Link id="mi-link-transcript" from={[BOT.x + BOT.w + 8, BOT.y]} to={[TRANSCRIPT.x - TRANSCRIPT.w - 8, TRANSCRIPT.y]} state={step === 2 ? "request" : "response"} bend={0} /> : null}
        {step === 2 && !reduced ? <Traveller path={botToTranscript} colour="#d0683a" /> : null}
        {hasSummary ? <Link id="mi-link-summary" from={[TRANSCRIPT.x + TRANSCRIPT.w + 8, TRANSCRIPT.y]} to={[SUMMARY.x - SUMMARY.w - 8, SUMMARY.y]} state={step === 3 ? "request" : "response"} bend={0} /> : null}
        {step === 3 && !reduced ? <Traveller path={transcriptToSummary} colour="#d0683a" /> : null}
        {searching ? <Link id="mi-link-search" from={searchFrom} to={searchTo} state={step === 4 ? "request" : "response"} bend={0.12} /> : null}
        {step === 4 && !reduced ? <Traveller path={searchPath} colour="#d0683a" /> : null}
        {decided ? <Link id="mi-link-laptop" from={laptopFrom} to={laptopTo} state={step === 5 ? "request" : "response"} bend={0} /> : null}
        {testing ? <Link id="mi-link-test" from={testFrom} to={testTo} state="response" bend={-0.1} /> : null}
        {testing ? <Link id="mi-link-trust" from={trustFrom} to={trustTo} state={checked ? "skipped" : "request"} bend={0} /> : null}
        {testing ? <Link id="mi-link-check" from={checkFrom} to={checkTo} state={checked ? "response" : "skipped"} bend={0} /> : null}

        <IsoCube x={MEETING.x} y={MEETING.y} w={MEETING.w} tone="blue" icon="globe" active={step <= 1} lines={[<SvgT key="a" en="Meeting" bn="মিটিং" />, <SvgT key="b" en="audio" bn="অডিও" />]} />
        {hasBot ? <IsoCube x={BOT.x} y={BOT.y} w={BOT.w} tone="violet" icon="server" active={step <= 2} lines={[<SvgT key="a" en="Notetaker" bn="নোটটেকার" />, <SvgT key="b" en="bot" bn="বট" />]} /> : null}
        {hasTranscript ? <IsoCube x={TRANSCRIPT.x} y={TRANSCRIPT.y} w={TRANSCRIPT.w} tone="yellow" icon="download" active={step === 2} lines={[<SvgT key="a" en="Transcript" bn="ট্রান্সক্রিপ্ট" />]} /> : null}
        {hasSummary ? <IsoCube x={SUMMARY.x} y={SUMMARY.y} w={SUMMARY.w} tone="green" icon="steps" active={step === 3} lines={[<SvgT key="a" en="AI summary" bn="AI সারাংশ" />]} /> : null}
        <IsoCube x={TICKET.x} y={TICKET.y} w={TICKET.w} tone="blue" icon="tick" active={decided} dim={!searching} lines={[<SvgT key="a" en="Ticket" bn="টিকেট" />, <SvgT key="b" en={BUG_ID} bn={BUG_ID} />]} />
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step >= 4} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · tester" bn="আপনি · টেস্টার" tone="green" />

        {hasTranscript ? <RuleCard x={TRANSCRIPT_CARD.x} y={TRANSCRIPT_CARD.y} w={TRANSCRIPT_CARD.w} en="Transcript" bn="ট্রান্সক্রিপ্ট" rows={transcriptRows} outline={testing && checked ? "#4f9a58" : undefined} /> : null}
        {hasSummary ? <RuleCard x={SUMMARY_CARD.x} y={SUMMARY_CARD.y} w={SUMMARY_CARD.w} en="Summary" bn="সারাংশ" rows={summaryRows} outline={step === 3 || (testing && !checked) ? "#d0683a" : undefined} /> : null}
        {testing ? <RuleCard x={TEST_CARD.x} y={TEST_CARD.y} w={TEST_CARD.w} en={`Test cases · ${tests}`} bn={`টেস্ট কেস · ${tests}`} rows={testRows} outline={keepsAdmin ? "#4f9a58" : "#d0683a"} /> : null}

        {step <= 1 ? <Pill className="dts-hop" x={BOT.x} y={BOT.y - BOT.w * 1.155 - 18} en="joins as participant" bn="অংশগ্রহণকারী হিসেবে" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={MEETING.x} y={MEETING.y - MEETING.w * 1.155 - 18} en="consent notice" bn="সম্মতির নোটিশ" tone="green" /> : null}
        {step === 2 ? <Pill className="dts-hop" x={BOT.x} y={BOT.y - BOT.w * 1.155 - 18} en="hears the meeting" bn="মিটিং শোনে" /> : null}
        {hasTranscript ? <Pill className="dts-hop" x={TRANSCRIPT.x} y={TRANSCRIPT.y - TRANSCRIPT.w * 1.155 - 18} en={`${TRANSCRIPT_RULES} rules`} bn={`${TRANSCRIPT_RULES}টা নিয়ম`} /> : null}
        {hasSummary ? <Pill className="dts-hop" x={SUMMARY.x} y={SUMMARY.y - SUMMARY.w * 1.155 - 18} en={`keeps ${SUMMARY_RULES} of ${TRANSCRIPT_RULES}`} bn={`${TRANSCRIPT_RULES}-এর ${SUMMARY_RULES}টা রাখে`} /> : null}
        {step === 4 ? <Pill className="dts-hop" x={searchMid[0]} y={searchMid[1]} en={`search ${BUG_ID}`} bn={`সার্চ ${BUG_ID}`} /> : null}
        {decided ? <Pill className="dts-hop" x={searchMid[0]} y={searchMid[1]} en={DECISION} bn="এখনই ঠিক" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!checked} aria-label={trustLabel} onClick={() => { setChecked(false); onLive(false); }}>
          <T en="Trust the summary" bn="সারাংশে ভরসা" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={checked} aria-label={checkLabel} onClick={() => { setChecked(true); onLive(true); }}>
          <T en="Check against the transcript" bn="ট্রান্সক্রিপ্টে যাচাই" />
        </button>
      </div>
    </div>
  );
}
