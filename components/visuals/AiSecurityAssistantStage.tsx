"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { asVerify, claimStates, CLAIMS, claimsMade, falseInReport, provenCount, reportCount, type ClaimState } from "@/lib/visuals/ai-security-assistant";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const YOU = { x: 110, y: 270 };
const ASSIST = { x: 400, y: 125, w: 54 };
const LAB = { x: 400, y: 300, w: 50 };
const REPORT = { x: 705, y: 290, w: 50 };
const PAGE = { x: 705, y: 100, w: 44 };
const CELL_W = 54;
const GAP = 10;
const BEND = 0.1;

const YOU_CENTRE: Pt = [YOU.x, YOU.y - 20];

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function edge(from: Pt, to: Pt, r: number): Pt {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}
function between(a: Pt, b: Pt): Pt {
  return [Math.round(((a[0] + b[0]) / 2 + (b[1] - a[1]) * -BEND * 0.5) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * BEND * 0.5) * 100) / 100];
}

const C_ASSIST: Pt = [ASSIST.x, ASSIST.y];
const C_LAB: Pt = [LAB.x, LAB.y];
const C_REPORT: Pt = [REPORT.x, REPORT.y];
const C_PAGE: Pt = [PAGE.x, PAGE.y];

const A_FROM = edge(YOU_CENTRE, C_ASSIST, 82);
const A_TO = edge(C_ASSIST, YOU_CENTRE, ASSIST.w + 10);
const B_FROM = edge(C_ASSIST, C_LAB, ASSIST.w + 10);
const B_TO = edge(C_LAB, C_ASSIST, LAB.w + 10);
const C_FROM = edge(YOU_CENTRE, C_LAB, 82);
const C_TO = edge(C_LAB, YOU_CENTRE, LAB.w + 10);
const D_FROM = edge(C_LAB, C_REPORT, LAB.w + 10);
const D_TO = edge(C_REPORT, C_LAB, REPORT.w + 10);
const E_FROM = edge(C_ASSIST, C_REPORT, ASSIST.w + 10);
const E_TO = edge(C_REPORT, C_ASSIST, REPORT.w + 10);
const F_FROM = edge(C_PAGE, C_ASSIST, PAGE.w + 10);
const F_TO = edge(C_ASSIST, C_PAGE, ASSIST.w + 10);

const CELL: Record<ClaimState, { fill: string; glyph: string } | null> = {
  none: null,
  proposed: { fill: "#7fa9d6", glyph: "?" },
  proven: { fill: "#4f9a58", glyph: "✓" },
  dropped: { fill: "#d0683a", glyph: "✗" },
  unproven: { fill: "#e0b040", glyph: "?" },
  "false-in-report": { fill: "#a8503a", glyph: "!" },
};

/** A label in the warning colour, like Pill but rust. */
function RedPill({ x, y, en, bn, className }: { x: number; y: number; en: string; bn: string; className?: string }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  return (
    <g className={className}>
      <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill="#f6d5c6" stroke="#1d1b18" strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** The assistant proposes, the tester proves; a switch for verifying or trusting. */
export function AiSecurityAssistantStage({ step, reduced, onLive }: StageProps) {
  const [verify, setVerify] = useState(true);
  const v = asVerify(verify);
  const states = claimStates(step, v);
  const proven = provenCount(step, v);
  const made = claimsMade(step);
  const inReport = reportCount(step, v);
  const falseCount = falseInReport(step, v);
  const injected = step >= 6;

  const label = useBn(
    `The assistant makes ${made} claims, ${proven} proven by you, ${inReport} in the report`,
    `অ্যাসিস্ট্যান্ট ${made}টা দাবি করে, ${proven}টা আপনি প্রমাণ করেছেন, ${inReport}টা রিপোর্টে`,
  );
  const group = useBn("Verify or trust", "যাচাই বা ভরসা");
  const verifyText = useBn("You verify each claim", "আপনি প্রতিটা দাবি যাচাই করেন");
  const trustText = useBn("You trust the assistant", "আপনি অ্যাসিস্ট্যান্টে ভরসা করেন");

  const x0 = (800 - (CLAIMS * CELL_W + (CLAIMS - 1) * GAP)) / 2;

  // Which link carries a dot at this step, and which way.
  const aActive = step === 0 || step === 1 || step === 4;
  const bActive = step === 7;
  const cActive = v && (step === 2 || step === 5);
  const dActive = v && step >= 3;
  const eActive = !v && step >= 3;
  const fActive = injected;

  const pathA = linkPath(A_FROM, A_TO, BEND);
  const pathB = linkPath(B_FROM, B_TO, BEND);
  const pathC = linkPath(C_FROM, C_TO, BEND);
  const pathD = linkPath(D_FROM, D_TO, BEND);
  const pathE = linkPath(E_FROM, E_TO, BEND);
  const pathF = linkPath(F_FROM, F_TO, BEND);

  const midA = between(A_FROM, A_TO);
  const midB = between(B_FROM, B_TO);
  const midC = between(C_FROM, C_TO);
  const midD = between(D_FROM, D_TO);
  const midE = between(E_FROM, E_TO);
  const midF = between(F_FROM, F_TO);

  const assistNote: { en: string; bn: string } | null =
    step === 1
      ? { en: "looks credible", bn: "বিশ্বাসযোগ্য দেখায়" }
      : step === 2 && !v
        ? { en: "trusted as it is", bn: "যেমন আছে তেমন ভরসা" }
        : step === 4
          ? { en: "fix · check the package", bn: "fix · package দেখুন" }
          : step === 6
            ? { en: "reads the page", bn: "পেজটা পড়ে" }
            : step === 7
              ? v
                ? { en: "you review the command", bn: "আপনি command দেখেন" }
                : { en: "approved unseen", bn: "না দেখে approve" }
              : null;

  const labNote: { en: string; bn: string; bad: boolean } | null =
    step === 2 && v
      ? { en: "claim 3 does not repeat", bn: "3 নম্বর ঘটে না", bad: false }
      : step === 5
        ? v
          ? { en: "attack blocked", bn: "আক্রমণ আটকেছে", bad: false }
          : { en: "fix not retested", bn: "fix আবার চালানো হয়নি", bad: true }
        : step === 7 && !v
          ? { en: "the page's command ran", bn: "পেজের command চলেছে", bad: true }
          : null;

  const activeAssist = step === 1 || step === 4 || step === 6 || (step === 2 && !v) || (step === 7 && v);
  const activeLab = (step === 2 && v) || step === 5 || (step === 7 && !v);
  const activeReport = step === 3;
  const activeYou = step === 0 || step === 2 || step === 4 || step === 5;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={YOU.x} y={YOU.y + 28} w={104} active={activeYou} />
        <Tile x={ASSIST.x} y={ASSIST.y + ASSIST.w * 0.75} w={ASSIST.w * 1.55} active={activeAssist} />
        <Tile x={LAB.x} y={LAB.y + LAB.w * 0.75} w={LAB.w * 1.55} active={activeLab} />
        <Tile x={REPORT.x} y={REPORT.y + REPORT.w * 0.75} w={REPORT.w * 1.55} active={activeReport} />
        {injected ? <Tile x={PAGE.x} y={PAGE.y + PAGE.w * 0.75} w={PAGE.w * 1.55} active={step === 6} /> : null}

        <Link id="asa-link-a" from={A_FROM} to={A_TO} state={step === 0 || step === 4 ? "request" : step === 1 ? "response" : "idle"} bend={BEND} />
        <Link id="asa-link-c" from={C_FROM} to={C_TO} state={cActive ? "request" : "idle"} bend={BEND} />
        <Link id="asa-link-d" from={D_FROM} to={D_TO} state={dActive ? "response" : "idle"} bend={BEND} />
        {eActive ? <Link id="asa-link-e" from={E_FROM} to={E_TO} state="request" bend={BEND} /> : null}
        {step >= 7 ? <Link id="asa-link-b" from={B_FROM} to={B_TO} state={v ? "skipped" : "request"} bend={BEND} /> : null}
        {injected ? <Link id="asa-link-f" from={F_FROM} to={F_TO} state="request" bend={BEND} /> : null}

        {!reduced && aActive ? <Traveller path={pathA} reverse={step === 1} colour={step === 1 ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && cActive ? <Traveller path={pathC} colour="#d0683a" /> : null}
        {!reduced && dActive && step === 3 ? <Traveller path={pathD} colour="#4f9a58" /> : null}
        {!reduced && eActive && step === 3 ? <Traveller path={pathE} colour="#d0683a" /> : null}
        {!reduced && fActive && step === 6 ? <Traveller path={pathF} colour="#d0683a" /> : null}
        {!reduced && bActive && !v ? <Traveller path={pathB} colour="#d0683a" /> : null}

        {step === 0 ? <Pill className="dts-hop" x={midA[0]} y={midA[1]} en="evidence" bn="প্রমাণ" /> : null}
        {step === 1 ? <Pill className="dts-hop" x={midA[0]} y={midA[1]} en={`${made} claims`} bn={`${made}টা দাবি`} /> : null}
        {step === 4 ? <Pill className="dts-hop" x={midA[0]} y={midA[1]} en="ask for a fix" bn="fix চান" /> : null}
        {cActive ? <Pill className="dts-hop" x={midC[0]} y={midC[1]} en={step === 2 ? "request" : "retest"} bn={step === 2 ? "অনুরোধ" : "আবার চালান"} /> : null}
        {step === 3 && v ? <Pill className="dts-hop" x={midD[0]} y={midD[1]} en={`${proven} proven`} bn={`${proven}টা প্রমাণিত`} tone="green" /> : null}
        {step === 3 && !v ? <RedPill className="dts-hop" x={midE[0]} y={midE[1]} en="unchecked" bn="যাচাই ছাড়া" /> : null}
        {injected ? <RedPill className="dts-hop" x={midF[0]} y={midF[1]} en="hidden instruction" bn="লুকানো নির্দেশ" /> : null}
        {step === 7 ? (v ? <Pill className="dts-hop" x={midB[0]} y={midB[1]} en="waits for you" bn="আপনার অপেক্ষায়" tone="green" /> : <RedPill className="dts-hop" x={midB[0]} y={midB[1]} en="runs unseen" bn="না দেখে চলে" />) : null}

        <IsoLaptop x={YOU.x} y={YOU.y} active={activeYou} />
        <Pill x={YOU.x} y={YOU.y + 78} en="you · tester" bn="আপনি · টেস্টার" tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={YOU.x} y={YOU.y - 128} en="token → <token>" bn="টোকেন → <token>" tone="green" /> : null}

        <IsoCube x={ASSIST.x} y={ASSIST.y} w={ASSIST.w} tone="violet" icon="steps" active={activeAssist} lines={[<SvgT key="a" en="AI" bn="এআই" />, <SvgT key="b" en="assistant" bn="অ্যাসিস্ট্যান্ট" />]} />
        {assistNote ? <Pill className="dts-hop" x={ASSIST.x} y={ASSIST.y - ASSIST.w * 1.155 - 18} en={assistNote.en} bn={assistNote.bn} /> : null}

        <IsoCube x={LAB.x} y={LAB.y} w={LAB.w} tone="blue" icon="server" dim={step < 2} active={activeLab} lines={[<SvgT key="a" en="Lab" bn="ল্যাব" />, <SvgT key="b" en="app" bn="অ্যাপ" />]} />
        {labNote ? (labNote.bad ? <RedPill className="dts-hop" x={LAB.x} y={LAB.y + LAB.w * 1.155 + 20} en={labNote.en} bn={labNote.bn} /> : <Pill className="dts-hop" x={LAB.x} y={LAB.y + LAB.w * 1.155 + 20} en={labNote.en} bn={labNote.bn} tone="green" />) : null}

        <IsoCube x={REPORT.x} y={REPORT.y} w={REPORT.w} tone="green" icon={falseCount > 0 ? "db" : "tick"} dim={step < 3} active={activeReport} lines={[<SvgT key="a" en="Report" bn="রিপোর্ট" />]} />
        {step >= 3 ? (
          falseCount > 0 ? (
            <RedPill className="dts-hop" x={REPORT.x} y={REPORT.y + REPORT.w * 1.155 + 20} en={`${inReport} in, ${falseCount} false`} bn={`${inReport}টা, ${falseCount}টা ভুয়া`} />
          ) : (
            <Pill className="dts-hop" x={REPORT.x} y={REPORT.y + REPORT.w * 1.155 + 20} en={`${inReport} proven`} bn={`${inReport}টা প্রমাণিত`} tone="green" />
          )
        ) : null}

        {injected ? (
          <g>
            <IsoCube x={PAGE.x} y={PAGE.y} w={PAGE.w} tone="yellow" icon="globe" active={step === 6} lines={[<SvgT key="a" en="Page" bn="পেজ" />]} />
            <RedPill className="dts-hop" x={PAGE.x} y={PAGE.y - PAGE.w * 1.155 - 18} en="untrusted page" bn="অবিশ্বস্ত পেজ" />
          </g>
        ) : null}

        {/* The claims, one cell each. */}
        <text x={x0 - 12} y={434} textAnchor="end" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="claims →" bn="দাবি →" />
        </text>
        {Array.from({ length: CLAIMS }, (_, i) => {
          const cell = CELL[states[i] ?? "none"];
          const x = x0 + i * (CELL_W + GAP);
          return (
            <g key={i}>
              <rect x={x} y={412} width={CELL_W} height={34} rx={5} fill={cell ? cell.fill : "none"} stroke={cell ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={cell ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              {cell ? (
                <text x={x + CELL_W / 2} y={434} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
                  {`${i + 1} ${cell.glyph}`}
                </text>
              ) : null}
            </g>
          );
        })}
        <text x={400} y={474} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en="✓ proven   ✗ false, dropped   ? not proven   ! false, in the report" bn="✓ প্রমাণিত   ✗ ভুয়া, বাদ   ? প্রমাণ নেই   ! ভুয়া, রিপোর্টে" />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={verify} aria-label={verifyText} onClick={() => { setVerify(true); onLive(true); }}>
          <T en="You verify each claim" bn="আপনি প্রতিটা দাবি যাচাই করেন" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!verify} aria-label={trustText} onClick={() => { setVerify(false); onLive(false); }}>
          <T en="You trust the assistant" bn="আপনি অ্যাসিস্ট্যান্টে ভরসা করেন" />
        </button>
      </div>
    </div>
  );
}
