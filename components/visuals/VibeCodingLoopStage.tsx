"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { bugHiddenInPreview, bugOpen, roundsDone } from "@/lib/visuals/vibe-coding-loop";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const YOU = { x: 400, y: 385 };
const AGENT = { x: 130, y: 150, w: 56 };
const CHECK = { x: 400, y: 150, w: 50 };
const PREVIEW = { x: 670, y: 150, w: 56 };
const GIT = { x: 90, y: 410, w: 46 };

const noteY = (c: { y: number; w: number }) => c.y - c.w * 1.155 - 18;

type LinkState = "idle" | "request" | "response" | "skipped";
type Pt = readonly [number, number];
type Note = { en: string; bn: string; green?: boolean };

/** The middle of a curved link, so a pill sits on it. */
function mid(a: Pt, b: Pt, bend: number): Pt {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [Math.round((0.25 * a[0] + 0.5 * cx + 0.25 * b[0]) * 100) / 100, Math.round((0.25 * a[1] + 0.5 * cy + 0.25 * b[1]) * 100) / 100];
}

const DESCRIBE: { a: Pt; b: Pt; bend: number } = { a: [340, 368], b: [160, 232], bend: 0.18 };
const BUILD: { a: Pt; b: Pt; bend: number } = { a: [196, 150], b: [340, 150], bend: 0 };
const PASSES: { a: Pt; b: Pt; bend: number } = { a: [460, 150], b: [604, 150], bend: 0 };
const BYPASS: { a: Pt; b: Pt; bend: number } = { a: [196, 192], b: [604, 192], bend: 0.3 };
const TRY: { a: Pt; b: Pt; bend: number } = { a: [690, 228], b: [480, 372], bend: 0.18 };
const COMMIT: { a: Pt; b: Pt; bend: number } = { a: [322, 402], b: [148, 410], bend: 0 };

/** The loop of one build: you, the agent, an optional check, the preview, and Git. */
export function VibeCodingLoopStage({ step, reduced, onLive }: StageProps) {
  const [check, setCheck] = useState(false);
  const rounds = roundsDone(step, check);
  const hidden = bugHiddenInPreview(step, check);
  const open = bugOpen(step, check);
  const group = useBn("Check", "চেক");
  const noCheckText = useBn("No check", "চেক নেই");
  const withCheckText = useBn("Test command", "টেস্ট কমান্ড");
  const label = useBn(
    `Vibe coding loop, ${check ? "with a test command" : "with no check"}, ${rounds} rounds done`,
    `Vibe coding লুপ, ${check ? "টেস্ট কমান্ডসহ" : "চেক ছাড়া"}, ${rounds} রাউন্ড শেষ`,
  );

  // State of each link at this step.
  const describeState: LinkState = step === 0 || (step === 5 && !check) ? "request" : "idle";
  const buildState: LinkState = !check ? "skipped" : step === 1 || step === 2 ? "request" : "idle";
  const passesState: LinkState = !check ? "skipped" : step === 3 ? "request" : "idle";
  const bypassState: LinkState = check ? "idle" : step === 2 || step === 3 ? "request" : "idle";
  const tryState: LinkState = step === 4 ? "response" : "idle";
  const commitState: LinkState = step === 6 ? "request" : "idle";

  // What each object says at this step.
  let agentNote: Note | null = null;
  if (step >= 1) agentNote = { en: "checkpoint saved", bn: "checkpoint রাখা", green: true };
  if (step === 5 && !check) agentNote = { en: "round 2: the fix", bn: "রাউন্ড 2: ঠিক করা" };
  if (step === 6) agentNote = { en: "checkpoint: files only", bn: "checkpoint: শুধু ফাইল" };

  let checkNote: Note | null = null;
  if (step >= 2 && !check) checkNote = { en: "no check to run", bn: "চেক চালানো নেই" };
  if (step === 2 && check) checkNote = { en: "FAIL · empty file", bn: "ব্যর্থ · খালি ফাইল" };
  if (step >= 3 && check) checkNote = { en: "passes now", bn: "এখন পাস", green: true };

  let previewNote: Note | null = null;
  if (step >= 3 && check) previewNote = { en: "export works", bn: "export কাজ করে", green: true };
  if (step === 3 && !check) previewNote = { en: "bug hidden inside", bn: "বাগ লুকানো" };
  if (step === 4 && !check) previewNote = { en: "empty file", bn: "খালি ফাইল" };
  if (step >= 5 && !check) previewNote = { en: "fixed · round 2", bn: "ঠিক · রাউন্ড 2", green: true };

  const gitNote: Note | null = step >= 6 ? { en: "1 commit", bn: "1টি commit", green: true } : null;

  const describePill: Note | null = step === 0 ? { en: "describe the tool", bn: "টুল বর্ণনা" } : step === 5 ? (check ? { en: "nothing to report", bn: "জানানোর কিছু নেই", green: true } : { en: "report the bug", bn: "বাগ জানান" }) : null;
  const tryPill: Note | null = step === 4 ? (check ? { en: "flow works", bn: "flow ঠিক", green: true } : { en: "bug found", bn: "বাগ পাওয়া" }) : null;

  const travellers: { path: string; colour: string; reverse?: boolean }[] = [];
  if (describeState === "request") travellers.push({ path: linkPath(DESCRIBE.a, DESCRIBE.b, DESCRIBE.bend), colour: "#d0683a" });
  if (buildState === "request") travellers.push({ path: linkPath(BUILD.a, BUILD.b, BUILD.bend), colour: "#d0683a" });
  if (passesState === "request") travellers.push({ path: linkPath(PASSES.a, PASSES.b, PASSES.bend), colour: "#4f9a58" });
  if (bypassState === "request") travellers.push({ path: linkPath(BYPASS.a, BYPASS.b, BYPASS.bend), colour: "#d0683a" });
  if (tryState === "response") travellers.push({ path: linkPath(TRY.a, TRY.b, TRY.bend), colour: "#4f9a58" });
  if (commitState === "request") travellers.push({ path: linkPath(COMMIT.a, COMMIT.b, COMMIT.bend), colour: "#d0683a" });

  const youActive = step === 0 || step === 4 || step === 6 || (step === 5 && !check);
  const agentActive = step === 1 || (step === 5 && !check);
  const checkActive = check && step === 2;
  const previewActive = step === 3;
  const gitActive = step === 6;

  const bugMark = hidden || open;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={YOU.x} y={YOU.y + 28} w={104} active={youActive} />
        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.55} active={agentActive} />
        <Tile x={CHECK.x} y={CHECK.y + CHECK.w * 0.75} w={CHECK.w * 1.55} active={checkActive} />
        <Tile x={PREVIEW.x} y={PREVIEW.y + PREVIEW.w * 0.75} w={PREVIEW.w * 1.55} active={previewActive} />
        <Tile x={GIT.x} y={GIT.y + GIT.w * 0.75} w={GIT.w * 1.55} active={gitActive} />

        {!check ? <Link id="vcl-bypass" from={BYPASS.a} to={BYPASS.b} state={bypassState === "request" ? "request" : step >= 2 ? "idle" : "skipped"} bend={BYPASS.bend} /> : null}
        <Link id="vcl-describe" from={DESCRIBE.a} to={DESCRIBE.b} state={describeState} />
        <Link id="vcl-build" from={BUILD.a} to={BUILD.b} state={buildState} bend={0} />
        <Link id="vcl-passes" from={PASSES.a} to={PASSES.b} state={passesState} bend={0} />
        <Link id="vcl-try" from={TRY.a} to={TRY.b} state={tryState} />
        <Link id="vcl-commit" from={COMMIT.a} to={COMMIT.b} state={commitState} bend={0} />
        {!reduced ? travellers.map((t) => <Traveller key={t.path} path={t.path} colour={t.colour} reverse={t.reverse} />) : null}

        {describePill ? <Pill className="dts-hop" x={mid(DESCRIBE.a, DESCRIBE.b, DESCRIBE.bend)[0]} y={mid(DESCRIBE.a, DESCRIBE.b, DESCRIBE.bend)[1]} en={describePill.en} bn={describePill.bn} tone={describePill.green ? "green" : "paper"} /> : null}
        {check && step === 2 ? <Pill className="dts-hop" x={268} y={150} en="runs the check" bn="চেক চালায়" /> : null}
        {check && step === 3 ? <Pill className="dts-hop" x={532} y={150} en="bug fixed" bn="বাগ ঠিক" tone="green" /> : null}
        {!check && (step === 2 || step === 3) ? <Pill className="dts-hop" x={mid(BYPASS.a, BYPASS.b, BYPASS.bend)[0]} y={mid(BYPASS.a, BYPASS.b, BYPASS.bend)[1]} en="looks done" bn="শেষ মনে হয়" /> : null}
        {tryPill ? <Pill className="dts-hop" x={mid(TRY.a, TRY.b, TRY.bend)[0]} y={mid(TRY.a, TRY.b, TRY.bend)[1]} en={tryPill.en} bn={tryPill.bn} tone={tryPill.green ? "green" : "paper"} /> : null}
        {step === 6 ? <Pill className="dts-hop" x={235} y={406} en="commit" bn="কমিট" /> : null}

        <IsoLaptop x={YOU.x} y={YOU.y} active={youActive} />
        <Pill x={YOU.x} y={YOU.y + 90} en="you · tester" bn="আপনি · টেস্টার" tone="green" />

        <IsoCube x={AGENT.x} y={AGENT.y} w={AGENT.w} tone="yellow" icon="change" active={agentActive} dim={step < 1} lines={[<SvgT key="a" en="AI agent" bn="AI এজেন্ট" />, <SvgT key="b" en="builds" bn="বানায়" />]} />
        {agentNote ? <Pill className="dts-hop" x={AGENT.x} y={noteY(AGENT)} en={agentNote.en} bn={agentNote.bn} tone={agentNote.green ? "green" : "paper"} /> : null}

        <IsoCube x={CHECK.x} y={CHECK.y} w={CHECK.w} tone="blue" icon="tick" active={checkActive} dim={!check || step < 2} lines={[<SvgT key="a" en="Test" bn="টেস্ট" />, <SvgT key="b" en="command" bn="কমান্ড" />]} />
        {checkNote ? <Pill className="dts-hop" x={CHECK.x} y={noteY(CHECK)} en={checkNote.en} bn={checkNote.bn} tone={checkNote.green ? "green" : "paper"} /> : null}

        <IsoCube x={PREVIEW.x} y={PREVIEW.y} w={PREVIEW.w} tone="violet" icon="globe" active={previewActive} dim={step < 3} lines={[<SvgT key="a" en="Preview" bn="প্রিভিউ" />, <SvgT key="b" en="of the tool" bn="টুলের" />]} />
        {previewNote ? <Pill className="dts-hop" x={PREVIEW.x} y={noteY(PREVIEW)} en={previewNote.en} bn={previewNote.bn} tone={previewNote.green ? "green" : "paper"} /> : null}
        {bugMark ? (
          <g opacity={hidden ? 0.5 : 1}>
            <circle cx={PREVIEW.x + PREVIEW.w - 2} cy={PREVIEW.y - 30} r={13} fill="#d0683a" stroke="#1d1b18" strokeWidth={2} />
            <path d={`M${PREVIEW.x + PREVIEW.w - 2} ${PREVIEW.y - 37}V${PREVIEW.y - 29}M${PREVIEW.x + PREVIEW.w - 2} ${PREVIEW.y - 24}V${PREVIEW.y - 23.5}`} stroke="#fffaf2" strokeWidth={3} strokeLinecap="round" fill="none" />
          </g>
        ) : null}

        <IsoCube x={GIT.x} y={GIT.y} w={GIT.w} tone="green" icon="db" active={gitActive} dim={step < 6} lines={[<SvgT key="a" en="Git" bn="Git" />, <SvgT key="b" en="history" bn="ইতিহাস" />]} />
        {gitNote ? <Pill className="dts-hop" x={GIT.x} y={GIT.y - GIT.w * 1.155 - 18} en={gitNote.en} bn={gitNote.bn} tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!check} aria-label={noCheckText} onClick={() => { setCheck(false); onLive(false); }}>
          <T en="No check" bn="চেক নেই" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={check} aria-label={withCheckText} onClick={() => { setCheck(true); onLive(true); }}>
          <T en="Test command" bn="টেস্ট কমান্ড" />
        </button>
      </div>
    </div>
  );
}
